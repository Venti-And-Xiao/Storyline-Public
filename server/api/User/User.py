import re
import secrets
from datetime import date, timedelta

import pymysql
from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash

from server.api.judging.user.opApi import judgingUserAdd
from server.api.User.credentials import (
    code_matches, issue_code, password_matches, password_record, valid_email,
)
from server.config import webmaster
from server.sessions import local_now, session_token, verifyUserLogin
from server.SQL import sql

user = Blueprint('user', __name__, template_folder='templates')


def failed(message):
    return jsonify({'status': 'failed', 'message': message})


@user.route('/api/user/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if not isinstance(username, str) or not username:
        return failed('用户名或密码错误')
    with sql.transaction() as cursor:
        cursor.execute("SELECT uid, password, pwdSalt FROM users WHERE username = %s FOR UPDATE", (username,))
        account = cursor.fetchone()
        if not account or not password_matches(password, account[1], account[2]):
            return failed('用户名或密码错误')
        uid, stored, salt = account
        if salt or not stored.startswith('scrypt:'):
            cursor.execute(
                "UPDATE users SET password = %s, pwdSalt = NULL WHERE uid = %s",
                (generate_password_hash(password, method='scrypt'), uid),
            )
        token = secrets.token_hex(32)
        expiry = local_now() + timedelta(days=7 if data.get('rememberMe') is True else 1)
        cursor.execute(
            "INSERT INTO OnlineUser (uid, token, expireTime) VALUES (%s, %s, %s)",
            (uid, token, expiry),
        )
    return jsonify({'status': 'success', 'message': '登录成功', 'token': token})


def valid_username(username):
    return (isinstance(username, str) and re.fullmatch('[a-zA-Z0-9]{1,100}', username)
            and username.lower() != 'unknown')


@user.route('/api/user/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    if not valid_username(username):
        return failed('用户名应为 1 到 100 个字母或数字，不能使用保留名 unknown')
    if not valid_email(email):
        return failed('邮箱格式错误')
    record = password_record(data)
    if not record:
        return failed('密码为空或两次密码不一致')
    try:
        sql.executeUpdate(
            "INSERT INTO users (username, password, pwdSalt, email) VALUES (%s, %s, %s, %s)",
            (username, record[0], record[1], email),
        )
    except pymysql.err.IntegrityError:
        return failed('用户名或邮箱已被使用')
    return jsonify({'status': 'success', 'message': '注册成功'})


@user.route('/api/user/avatar', methods=['GET'])
def avatar():
    cookies = request.headers.get('Cookies')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    logged_in, uid = verifyUserLogin(cookies)
    if not logged_in:
        return failed('未登录')
    resultSet = sql.executeQuery("select avatar from users where uid = %s", (uid,))
    return jsonify({'status': 'success', 'avatar': resultSet[0][0]})


@user.route('/api/user/verifyLogin', methods=['GET'])
def verifyLogin():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from OnlineUser where token = %s and OnlineUser.expireTime > %s LIMIT 1",
        (token, local_now())
    )
    if len(resultSet) == 1:
        return jsonify({'status': 'success', 'message': '已登录'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/getUserInfo', methods=['GET'])
def getUserInfo():
    own_profile = 'uid' not in request.args
    team_profile = not own_profile and 'teamId' in request.args
    role = None
    if own_profile or team_profile:
        logged_in, viewer = verifyUserLogin(request.headers.get('Cookies'))
        if not logged_in:
            return failed('未登录')
    uid = viewer if own_profile else request.args.get('uid', type=int)
    if uid is None:
        return failed('用户编号无效')
    if team_profile:
        # The team view includes private contact details only for fellow members.
        membership = sql.executeQuery(
            "SELECT target.PermissionName FROM ThePermissionsOfTheUserInTheTeam AS target "
            "JOIN ThePermissionsOfTheUserInTheTeam AS viewer ON viewer.teamId = target.teamId "
            "WHERE target.teamId = %s AND target.uid = %s AND viewer.uid = %s",
            (request.args.get('teamId', type=int), uid, viewer),
        )
        if not membership:
            return failed('没有权限')
        role = membership[0][0]
    rows = sql.executeQuery(
        "SELECT uid, username, name, avatar, email, phone, sex, age, introduce, QQ, Wechat, location, "
        "displayEmail, displayPhone, displayQQ, displayWechat, isVerified FROM users WHERE uid = %s",
        (uid,),
    )
    if not rows:
        if own_profile:
            return failed('未登录')
        # The public profile page uses this sentinel when a user no longer exists.
        return jsonify({
            'status': 'success',
            'uid': '0000',
            'username': 'unknown',
            'name': 'unknown',
            'avatar': 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg',
            'phone': 'unknown',
            'email': 'unknown',
            'sex': 'unknown',
            'age': 'unknown',
            'signature': 'unknown',
            'QQ': 'unknown',
            'wechat': 'unknown',
            'location': 'unknown'
        })

    (uid, username, name, avatar, email, phone, sex, age, introduce, qq, wechat, location,
     display_email, display_phone, display_qq, display_wechat, verified) = rows[0]
    today = local_now().date()
    permissions = sql.executeQuery(
        "SELECT ROUId FROM permissionGiven WHERE uid = %s AND GivenDate <= %s AND expireTime >= %s",
        (uid, today, today),
    )
    private = own_profile or team_profile
    result = {
        'status': 'success', 'uid': uid, 'username': username, 'name': name, 'avatar': avatar,
        'sex': sex, 'age': age, 'introduce': introduce, 'location': location,
        'email': email if private or display_email else None,
        'phone': phone if private or display_phone else None,
        'QQ': qq if private or display_qq else None,
        'wechat': wechat if private or display_wechat else None,
        'hasJudgingPermission': (1,) in permissions,
        'hasPermissionManagePermission': (7,) in permissions,
        'isWebmaster': str(webmaster) == str(uid),
        'isVerified': verified,
    }
    if private:
        result.update({
            'displayEmail': '是' if display_email else '否',
            'displayPhone': '是' if display_phone else '否',
            'displayQQ': '是' if display_qq else '否',
            'displayWechat': '是' if display_wechat else '否',
        })
    if team_profile:
        result['role'] = role
    return jsonify(result)


def profile_uid():
    # Older single-field editors used a bare token in Cookies or a token header.
    cookies = request.headers.get('Cookies') or request.headers.get('token')
    if cookies and '=' not in cookies:
        cookies = 'token=' + cookies
    return verifyUserLogin(cookies)[1]


def profile_text(value, length):
    return isinstance(value, str) and len(value) <= length


@user.route('/api/user/updateQQ', methods=['POST'])
def updateQQ():
    uid = profile_uid()
    if uid is None:
        return failed('未登录')
    qq = request.get_json().get('QQ')
    if not profile_text(qq, 100):
        return failed('QQ 格式错误')
    sql.executeUpdate("UPDATE users SET QQ = %s WHERE uid = %s", (qq, uid))
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/updateWechat', methods=['POST'])
def updateWechat():
    uid = profile_uid()
    if uid is None:
        return failed('未登录')
    wechat = request.get_json().get('wechat')
    if not profile_text(wechat, 100):
        return failed('微信号格式错误')
    sql.executeUpdate("UPDATE users SET Wechat = %s WHERE uid = %s", (wechat, uid))
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/updatePhone', methods=['POST'])
def updatePhone():
    uid = profile_uid()
    if uid is None:
        return failed('未登录')
    phone = request.get_json().get('phone')
    if not profile_text(phone, 1024):
        return failed('手机号格式错误')
    sql.executeUpdate("UPDATE users SET phone = %s WHERE uid = %s", (phone, uid))
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/updateEmail', methods=['POST'])
def updateEmail():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    data = request.get_json()
    email = data.get('email')
    if not valid_email(email):
        return failed('邮箱格式错误')
    try:
        with sql.transaction() as cursor:
            cursor.execute("SELECT email FROM users WHERE uid = %s FOR UPDATE", (uid,))
            account = cursor.fetchone()
            if not account or not code_matches(cursor, email, data.get('code'), uid):
                return failed('验证码错误或已过期')
            cursor.execute("UPDATE users SET email = %s WHERE uid = %s", (email, uid))
            cursor.execute("DELETE FROM verifyCode WHERE uid = %s", (uid,))
            cursor.execute("DELETE FROM recoverCode WHERE email IN (%s, %s)", (account[0], email))
    except pymysql.err.IntegrityError:
        return failed('邮箱已被注册')
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/sendVerifyCode', methods=['POST'])
def sendVerifyCode():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    email = request.get_json().get('email')
    if not valid_email(email):
        return failed('邮箱格式错误')
    with sql.transaction() as cursor:
        cursor.execute("SELECT uid FROM users WHERE uid = %s FOR UPDATE", (uid,))
        if not cursor.fetchone():
            return failed('未登录')
        cursor.execute("SELECT uid FROM users WHERE email = %s", (email,))
        if cursor.fetchone():
            return failed('邮箱已被注册')
        error = issue_code(cursor, email, uid)
    if error:
        return failed(error)
    return jsonify({'status': 'success', 'message': '发送成功'})


@user.route('/api/user/updateAvatar', methods=['POST'])
def updateAvatar():
    uid = profile_uid()
    if uid is None:
        return failed('未登录')
    avatar = request.get_json().get('avatar')
    if not profile_text(avatar, 1024):
        return failed('头像地址格式错误')
    sql.executeUpdate("UPDATE users SET avatar = %s WHERE uid = %s", (avatar, uid))
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/updatePassword', methods=['POST'])
@user.route('/api/user/changePassword', methods=['POST'])
def user_change_password():
    data = request.get_json()
    old = data.get('oldPassword')
    new = data.get('newPassword')
    if not isinstance(new, str) or not new or len(new) > 1024:
        return failed('新密码格式错误')
    if request.path.endswith('/changePassword') and new != data.get('newPasswordAgain'):
        return failed('两次密码不一致')
    cookies = request.headers.get('Cookies', '')
    token = session_token(cookies) if '=' in cookies else cookies
    if not token:
        return failed('未登录')
    with sql.transaction() as cursor:
        cursor.execute(
            "SELECT users.uid, password, pwdSalt, email FROM users JOIN OnlineUser ON users.uid = OnlineUser.uid "
            "WHERE OnlineUser.token = %s AND OnlineUser.expireTime > %s FOR UPDATE", (token, local_now())
        )
        account = cursor.fetchone()
        if not account:
            return failed('未登录')
        if not password_matches(old, account[1], account[2]):
            return failed('原密码错误')
        cursor.execute(
            "UPDATE users SET password = %s, pwdSalt = NULL WHERE uid = %s",
            (generate_password_hash(new, method='scrypt'), account[0]),
        )
        cursor.execute("DELETE FROM OnlineUser WHERE uid = %s AND token <> %s", (account[0], token))
        cursor.execute("DELETE FROM recoverCode WHERE email = %s", (account[3],))
    return jsonify({'status': 'success', 'message': '修改成功'})


@user.route('/api/user/logout', methods=['GET'])
def logout():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        sql.executeUpdate("delete from OnlineUser where token = %s", (token,))
        return jsonify({'status': 'success', 'message': '登出成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/saveUserInfo', methods=['POST'])
def saveUserInfo():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    data = request.get_json()
    if not isinstance(data, dict) or not data.keys() & {
        'name', 'age', 'phone', 'sex', 'avatar', 'QQ', 'WeChat', 'wechat', 'location',
        'displayEmail', 'displayPhone', 'displayQQ', 'displayWechat', 'displayWeChat',
    }:
        return failed('缺少可更新的个人资料')
    name = data.get('name')
    if 'name' in data and (not profile_text(name, 100) or not name.strip()):
        return failed('艺名不能为空且不能超过 100 个字符')

    phone = data.get('phone')
    sex = data.get('sex')
    avatar = data.get('avatar')
    qq = data.get('QQ')
    wechat = data.get('WeChat', data.get('wechat'))
    location = data.get('location')
    fields = ((phone, 1024), (sex, 10), (avatar, 1024), (qq, 100), (wechat, 100))
    if any(value is not None and not profile_text(value, limit) for value, limit in fields):
        return failed('个人资料字段格式错误或过长')
    if location is not None and (not isinstance(location, str) or len(location.encode()) > 65535):
        return failed('地址格式错误或过长')
    age = data.get('age')
    if age is None or age == '':
        age = None
    elif not re.fullmatch('[0-9]{1,10}', str(age)) or int(age) > 2147483647:
        return failed('年龄应为非负整数')
    else:
        age = int(age)

    flags = [data.get('displayEmail'), data.get('displayPhone'), data.get('displayQQ'),
             data.get('displayWeChat', data.get('displayWechat'))]
    if any(flag not in ('是', '否', None) for flag in flags):
        return failed('公开设置无效')
    visibility = [None if flag is None else int(flag == '是') for flag in flags]

    # Missing fields must survive a partial edit. Email changes require a verified code.
    sql.executeUpdate(
        "UPDATE users SET name = COALESCE(%s, name), phone = COALESCE(%s, phone), sex = COALESCE(%s, sex), "
        "age = CASE WHEN %s THEN %s ELSE age END, avatar = COALESCE(%s, avatar), "
        "QQ = COALESCE(%s, QQ), Wechat = COALESCE(%s, Wechat), location = COALESCE(%s, location), "
        "displayEmail = COALESCE(%s, displayEmail), displayPhone = COALESCE(%s, displayPhone), "
        "displayQQ = COALESCE(%s, displayQQ), displayWechat = COALESCE(%s, displayWechat) WHERE uid = %s",
        (name, phone, sex, 'age' in data, age, avatar, qq, wechat, location, *visibility, uid),
    )
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/SearchUser', methods=['POST'])
def SearchUser():
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct uid, username, name, avatar from users where username LIKE %s or name LIKE %s",
        (f"%{keyword}%", f"%{keyword}%")
    )
    result = []
    for i in resultSet:
        result.append({
            'uid': i[0],
            'username': i[1],
            'name': i[2],
            'avatar': i[3]
        })
    return jsonify({'status': 'success', 'result': result})


@user.route('/api/user/follow', methods=['GET'])
def follow():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    target = request.args.get('uid', type=int)
    if target is None:
        return failed('用户编号无效')
    if uid == target:
        return failed('不能关注自己')
    with sql.transaction() as cursor:
        # This table has no unique index on the pair. Serialize concurrent
        # requests on the user rows so a double click creates one link.
        cursor.execute("SELECT uid FROM users WHERE uid IN (%s, %s) ORDER BY uid FOR UPDATE", (uid, target))
        if len(cursor.fetchall()) != 2:
            return failed('用户不存在')
        cursor.execute(
            "SELECT 1 FROM followingAndFollower WHERE followingUid = %s AND FollowerUid = %s LIMIT 1",
            (uid, target),
        )
        if not cursor.fetchone():
            cursor.execute(
                "INSERT INTO followingAndFollower (followingUid, FollowerUid) VALUES (%s, %s)",
                (uid, target),
            )
    return jsonify({'status': 'success', 'message': '关注成功'})


@user.route('/api/user/unfollow', methods=['GET'])
def unfollow():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    target = request.args.get('uid', type=int)
    if target is None:
        return failed('用户编号无效')
    sql.executeUpdate(
        "DELETE FROM followingAndFollower WHERE followingUid = %s AND FollowerUid = %s", (uid, target)
    )
    return jsonify({'status': 'success', 'message': '取消关注成功'})


@user.route('/api/user/getFollowing', methods=['GET'])
def getFollowing():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    target = request.args.get('uid', type=int)
    if target is None:
        return failed('用户编号无效')
    rows = sql.executeQuery(
        "SELECT 1 FROM followingAndFollower WHERE followingUid = %s AND FollowerUid = %s LIMIT 1", (uid, target)
    )
    return jsonify({'status': 'success', 'result': bool(rows)})


@user.route('/api/user/saveIntroduce', methods=['POST'])
def updateOtherThings():
    data = request.get_json()
    introduce = data.get('introduce')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = session_token(Cookies)
        resultSet = sql.executeQuery(
            "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if len(resultSet) == 1:
            currentUid = resultSet[0][0]
            sql.executeUpdate("update users set introduce = %s where uid = %s", (introduce, currentUid))
            return jsonify({'status': 'success', 'message': '更新成功'})
    return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/remove', methods=['POST'])
def user_remove():
    token = session_token(request.headers.get('Cookies'))
    if not token:
        return failed('未登录')
    password = request.get_json().get('password')
    with sql.transaction() as cursor:
        cursor.execute(
            "SELECT users.uid, password, pwdSalt, email FROM users JOIN OnlineUser ON users.uid = OnlineUser.uid "
            "WHERE OnlineUser.token = %s AND OnlineUser.expireTime > %s FOR UPDATE", (token, local_now())
        )
        account = cursor.fetchone()
        if not account:
            return failed('未登录')
        uid, stored, salt, email = account
        if not password_matches(password, stored, salt):
            return failed('密码错误')
        cursor.execute("SELECT teamId FROM teams WHERE teamCreatorId = %s LIMIT 1 FOR UPDATE", (uid,))
        if cursor.fetchone():
            return failed('请先处理自己创建的团队，再删除账号')

        # Following has a restrictive foreign key. The other linked records below
        # lack ON DELETE CASCADE in the published schema.
        cursor.execute("DELETE FROM followingAndFollower WHERE followingUid = %s OR FollowerUid = %s", (uid, uid))
        cursor.execute("DELETE FROM permissionGiven WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM recoverCode WHERE email = %s", (email,))
        cursor.execute("DELETE FROM Invitations WHERE receiverId = %s", (uid,))
        cursor.execute("DELETE FROM MessageForUser WHERE receiverId = %s", (uid,))
        cursor.execute("DELETE FROM Inspiration_Tag_inspirationText_relationship WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM Inspiration_Tag_inspirationScript_relationship WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM Inspiration_Tag WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM inspirationText WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM inspiration WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM OnlineUser WHERE uid = %s", (uid,))
        cursor.execute("DELETE FROM users WHERE uid = %s", (uid,))
    return jsonify({'status': 'success', 'message': '删除成功'})


@user.route('/api/user/list', methods=['GET'])
def list_user():
    resultSet = sql.executeQuery("select uid, username, name, avatar from users")
    result = []
    for i in resultSet:
        result.append({
            'uid': i[0],
            'username': i[1],
            'name': i[2],
            'avatar': i[3]
        })
    return jsonify({'status': 'success', 'result': result})


@user.route('/api/user/permissionList', methods=['GET'])
def permission_list():
    rows = sql.executeQuery("SELECT ROUId, PermissionName, Description FROM TheRoleOfUsers ORDER BY ROUId")
    return jsonify({'status': 'success', 'result': [
        {'PermissionName': name, 'Description': description, 'isRevocation': role_id == 4}
        for role_id, name, description in rows
    ]})


@user.route('/api/user/givePermission', methods=['POST'])
def givePermission():
    logged_in, operator = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    if operator != webmaster:
        return failed('没有权限')
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return failed('请求格式错误')
    uid = str(data.get('uid'))
    if not re.fullmatch(r'[1-9][0-9]{0,19}', uid) or int(uid) >= 2**64:
        return failed('用户编号无效')
    uid = int(uid)
    if operator == uid:
        return failed('不能给自己授权')
    permission = data.get('permission')
    if not isinstance(permission, str) or not permission:
        return failed('请选择权限')

    with sql.transaction() as cursor:
        cursor.execute("SELECT uid FROM users WHERE uid = %s FOR UPDATE", (uid,))
        if not cursor.fetchone():
            return failed('用户不存在')
        cursor.execute("SELECT ROUId FROM TheRoleOfUsers WHERE PermissionName = %s", (permission,))
        roles = cursor.fetchall()
        if len(roles) != 1:
            return failed('权限不存在或名称重复')
        role_id = roles[0][0]
        if role_id == 4:
            cursor.execute("DELETE FROM permissionGiven WHERE uid = %s", (uid,))
            return jsonify({'status': 'success', 'message': '取消成功'})

        reason = data.get('reason')
        if not isinstance(reason, str) or not reason.strip():
            return failed('请填写授权原因')
        today = local_now().date()
        try:
            expires = date.fromisoformat(data.get('expireTime'))
        except (TypeError, ValueError):
            return failed('请选择有效的到期日期')
        if expires < today:
            return failed('到期日期不能早于今天')
        # Keep the old grant if the replacement cannot be written.
        cursor.execute("DELETE FROM permissionGiven WHERE uid = %s", (uid,))
        cursor.execute(
            "INSERT INTO permissionGiven (uid, ROUId, Description, GivenDate, expireTime, OperatorId) "
            "VALUES (%s, %s, %s, %s, %s, %s)",
            (uid, role_id, reason.strip(), today, expires, operator),
        )
    return jsonify({'status': 'success', 'message': '授权成功'})


@user.route('/api/user/submitApplication', methods=['POST'])
def submitApplication():
    return judgingUserAdd()


@user.route('/api/user/uploadAvatar', methods=['POST'])
def uploadAvatar():
    return failed('暂不支持直接上传文件，请在个人资料中填写头像地址')


@user.route('/api/user/forgetPassword/getRecoverycode', methods=['POST'])
def forgetPassword():
    email = request.get_json().get('email')
    if not valid_email(email):
        return failed('邮箱格式错误')
    with sql.transaction() as cursor:
        cursor.execute("SELECT email FROM users WHERE email = %s FOR UPDATE", (email,))
        account = cursor.fetchone()
        if account:
            error = issue_code(cursor, account[0])
            if error:
                return failed(error)
    return jsonify({'status': 'success', 'message': '如邮箱已注册，请查收验证码'})


@user.route('/api/user/forgetPassword/verifyRecoverycode', methods=['POST'])
def verifyRecoverycode():
    data = request.get_json()
    email = data.get('email')
    if not valid_email(email):
        return failed('邮箱格式错误')
    with sql.transaction() as cursor:
        if not code_matches(cursor, email, data.get('code')):
            return failed('验证码错误或已过期')
    return jsonify({'status': 'success', 'message': '验证成功'})


@user.route('/api/user/forgetPassword/resetPassword', methods=['POST'])
def resetPassword():
    data = request.get_json()
    email = data.get('email')
    if not valid_email(email):
        return failed('邮箱格式错误')
    with sql.transaction() as cursor:
        cursor.execute("SELECT uid FROM users WHERE email = %s FOR UPDATE", (email,))
        account = cursor.fetchone()
        if not account or not code_matches(cursor, email, data.get('code')):
            return failed('验证码错误或已过期')
        record = password_record(data)
        if not record:
            return failed('密码为空或两次密码不一致')
        cursor.execute(
            "UPDATE users SET password = %s, pwdSalt = %s WHERE uid = %s", (record[0], record[1], account[0])
        )
        cursor.execute("DELETE FROM recoverCode WHERE email = %s", (email,))
        cursor.execute("DELETE FROM verifyCode WHERE uid = %s", (account[0],))
        cursor.execute("DELETE FROM OnlineUser WHERE uid = %s", (account[0],))
    return jsonify({'status': 'success', 'message': '重置成功'})


@user.route('/api/user/changeUsername', methods=['POST'])
def user_change_username():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    username = request.get_json().get('newUsername')
    if not valid_username(username):
        return failed('用户名应为 1 到 100 个字母或数字，不能使用保留名 unknown')
    try:
        with sql.transaction() as cursor:
            cursor.execute("SELECT username FROM users WHERE uid = %s FOR UPDATE", (uid,))
            account = cursor.fetchone()
            if not account:
                return failed('未登录')
            if username == account[0]:
                return failed('用户名未改变')
            cursor.execute("UPDATE users SET username = %s WHERE uid = %s", (username, uid))
    except pymysql.err.IntegrityError:
        return failed('用户名已存在')
    return jsonify({'status': 'success', 'message': '修改成功'})


@user.route('/api/user/countAllThings', methods=['GET'])
def countAllThings():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return failed('未登录')
    # Count each document once even if both personal and team links grant access.
    boards, unfinished_boards = sql.executeQuery(
        "SELECT COUNT(*), COUNT(CASE WHEN isFinished = 0 THEN 1 END) FROM storyboard "
        "WHERE isInTrashBin = 0 AND StoryboardId IN ("
        "SELECT storyboardId FROM storyboard_personal WHERE uid = %s UNION "
        "SELECT t.storyboardId FROM storyboard_team t "
        "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId WHERE m.uid = %s)",
        (uid, uid),
    )[0]
    scripts, unfinished_scripts = sql.executeQuery(
        "SELECT COUNT(*), COUNT(CASE WHEN isFinished = 0 THEN 1 END) FROM Script "
        "WHERE isInTrashBin = 0 AND ScriptId IN ("
        "SELECT ScriptId FROM script_personal WHERE uid = %s UNION "
        "SELECT t.ScriptId FROM script_team t "
        "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId WHERE m.uid = %s)",
        (uid, uid),
    )[0]
    stories, unfinished_stories = sql.executeQuery(
        "SELECT COUNT(*), COUNT(CASE WHEN isFinished = 0 THEN 1 END) FROM Storyline "
        "WHERE isInTrashBin = 0 AND StorylineId IN ("
        "SELECT StorylineId FROM Storyline_personal WHERE uid = %s UNION "
        "SELECT t.StorylineId FROM Storyline_team t "
        "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId WHERE m.uid = %s)",
        (uid, uid),
    )[0]
    return jsonify({
        'status': 'success',
        'storyboardCountAll': boards, 'storyboardCountUnfinished': unfinished_boards,
        'scriptCountAll': scripts, 'scriptCountUnfinished': unfinished_scripts,
        'storylineCountAll': stories, 'storylineCountUnfinished': unfinished_stories,
    })
