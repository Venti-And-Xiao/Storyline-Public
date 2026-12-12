import re
import secrets
from datetime import timedelta

import pymysql
from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash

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


@user.route('/api/user/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    if not isinstance(username, str) or not re.fullmatch('[a-zA-Z0-9]{1,100}', username):
        return failed('用户名只能包含字母和数字')
    if not valid_email(email):
        return failed('邮箱格式错误')
    record = password_record(data)
    if not record:
        return failed('密码为空或两次密码不一致')
    try:
        with sql.transaction() as cursor:
            cursor.execute("SELECT uid FROM users ORDER BY uid DESC LIMIT 1 FOR UPDATE")
            last = cursor.fetchone()
            uid = last[0] + 1 if last else 1
            cursor.execute(
                "INSERT INTO users (uid, username, password, pwdSalt, email) VALUES (%s, %s, %s, %s, %s)",
                (uid, username, record[0], record[1], email),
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
    onlyUseCookie = False
    if request.args.get('uid') is not None:
        uid = request.args.get('uid')
        teamId = request.args.get('teamId')
        onlyUseCookie = False
    else:
        Cookies = request.headers.get('Cookies')
        if Cookies is None or len(Cookies) == 0:
            return jsonify({'status': 'failed', 'message': '未登录'})
        token = session_token(Cookies)
        if token is None:
            return jsonify({'status': 'failed', 'message': '未登录'})
        resultSet = sql.executeQuery(
            "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if len(resultSet) == 1:
            uid = resultSet[0][0]
            onlyUseCookie = True
        else:
            return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select ROUId from permissionGiven where uid = %s", (uid,))
    if len(resultSet) != 0 and resultSet[0][0] == 1:
        canJudge = True
        hasPermissionManagePermission = False
    elif len(resultSet) != 0 and resultSet[0][0] == 7:
        hasPermissionManagePermission = True
        canJudge = False
    else:
        canJudge = False
        hasPermissionManagePermission = False
    if webmaster == uid:
        isWebmaster = True
    else:
        isWebmaster = False
    resultSet = sql.executeQuery(
        "select uid, username, name, avatar, email, phone, sex, age, introduce, QQ, Wechat, location, "
        "displayEmail, displayPhone, displayQQ, displayWechat, isVerified from users where uid = %s",
        (uid,)
    )
    if len(resultSet) == 1:
        if onlyUseCookie:
            if str(webmaster) == str(resultSet[0][0]):
                isWebmaster = True
            else:
                isWebmaster = False
            Email = resultSet[0][4]
            Phone = resultSet[0][5]
            QQ = resultSet[0][9]
            WeChat = resultSet[0][10]
            if resultSet[0][12] == 1:
                displayEmail = '是'
            else:
                displayEmail = '否'
            if resultSet[0][13] == 1:
                displayPhone = '是'
            else:
                displayPhone = '否'
            if resultSet[0][14] == 1:
                displayQQ = '是'
            else:
                displayQQ = '否'
            if resultSet[0][15] == 1:
                displayWeChat = '是'
            else:
                displayWeChat = '否'
            return jsonify({
                'status': 'success',
                'uid': resultSet[0][0],
                'username': resultSet[0][1],
                'name': resultSet[0][2],
                'avatar': resultSet[0][3],
                'email': Email,
                'phone': Phone,
                'sex': resultSet[0][6],
                'age': resultSet[0][7],
                'introduce': resultSet[0][8],
                'QQ': QQ,
                'wechat': WeChat,
                'location': resultSet[0][11],
                'displayEmail': displayEmail,
                'displayPhone': displayPhone,
                'displayQQ': displayQQ,
                'displayWechat': displayWeChat,
                'hasJudgingPermission': canJudge,
                'isWebmaster': isWebmaster,
                'hasPermissionManagePermission': hasPermissionManagePermission,
                'isVerified': resultSet[0][16]
            })
        elif not onlyUseCookie and teamId is not None:
            resultSet1 = sql.executeQuery(
                "select 1 from StorylineWeb.ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
                (uid, teamId)
            )
            if len(resultSet1) == 0:
                return jsonify({'status': 'failed', 'message': '没有权限'})
            else:
                resultSet2 = sql.executeQuery(
                    "select PermissionName from StorylineWeb.ThePermissionsOfTheUserInTheTeam where uid = %s and "
                    "teamId = %s",
                    (uid, teamId)
                )
                role = resultSet2[0][0]
                if str(webmaster) == str(resultSet[0][0]):
                    isWebmaster = True
                else:
                    isWebmaster = False
                Email = resultSet[0][4]
                Phone = resultSet[0][5]
                QQ = resultSet[0][9]
                WeChat = resultSet[0][10]
                if resultSet[0][12] == 1:
                    displayEmail = '是'
                else:
                    displayEmail = '否'
                if resultSet[0][13] == 1:
                    displayPhone = '是'
                else:
                    displayPhone = '否'
                if resultSet[0][14] == 1:
                    displayQQ = '是'
                else:
                    displayQQ = '否'
                if resultSet[0][15] == 1:
                    displayWeChat = '是'
                else:
                    displayWeChat = '否'
                return jsonify({
                    'status': 'success',
                    'uid': resultSet[0][0],
                    'username': resultSet[0][1],
                    'name': resultSet[0][2],
                    'avatar': resultSet[0][3],
                    'email': Email,
                    'phone': Phone,
                    'sex': resultSet[0][6],
                    'age': resultSet[0][7],
                    'introduce': resultSet[0][8],
                    'QQ': QQ,
                    'wechat': WeChat,
                    'location': resultSet[0][11],
                    'displayEmail': displayEmail,
                    'displayPhone': displayPhone,
                    'displayQQ': displayQQ,
                    'displayWechat': displayWeChat,
                    'hasJudgingPermission': canJudge,
                    'isWebmaster': isWebmaster,
                    'hasPermissionManagePermission': hasPermissionManagePermission,
                    'isVerified': resultSet[0][16],
                    'role': role
                })
        else:
            if resultSet[0][12] == 1:
                Email = resultSet[0][4]
            else:
                Email = None
            if resultSet[0][13] == 1:
                Phone = resultSet[0][5]
            else:
                Phone = None
            if resultSet[0][14] == 1:
                QQ = resultSet[0][9]
            else:
                QQ = None
            if resultSet[0][15] == 1:
                WeChat = resultSet[0][10]
            else:
                WeChat = None
            return jsonify({
                'status': 'success',
                'uid': resultSet[0][0],
                'username': resultSet[0][1],
                'name': resultSet[0][2],
                'avatar': resultSet[0][3],
                'email': Email,
                'phone': Phone,
                'sex': resultSet[0][6],
                'age': resultSet[0][7],
                'introduce': resultSet[0][8],
                'QQ': QQ,
                'wechat': WeChat,
                'location': resultSet[0][11],
                'hasJudgingPermission': canJudge,
                'isWebmaster': isWebmaster,
                'hasPermissionManagePermission': hasPermissionManagePermission,
                'isVerified': resultSet[0][16]
            })
    else:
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


@user.route('/api/user/updateQQ', methods=['POST'])
def updateQQ():
    token = request.headers.get('token')
    data = request.get_json()
    QQ = data.get('QQ')
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        sql.executeUpdate("update users set QQ = %s where uid = %s", (QQ, resultSet[0][0]))
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateWechat', methods=['POST'])
def updateWechat():
    token = request.headers.get('token')
    data = request.get_json()
    wechat = data.get('wechat')
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        sql.executeUpdate("update users set wechat = %s where uid = %s", (wechat, resultSet[0][0]))
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updatePhone', methods=['POST'])
def updatePhone():
    token = request.headers.get('Cookies')
    data = request.get_json()
    phone = data.get('phone')
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        sql.executeUpdate("update users set phone = %s where uid = %s", (phone, resultSet[0][0]))
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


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
    token = request.headers.get('Cookies')
    data = request.get_json()
    avatar = data.get('avatar')
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        sql.executeUpdate("update users set avatar = %s where uid = %s", (avatar, resultSet[0][0]))
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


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
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    name = data.get('name')
    phone = data.get('phone')
    sex = data.get('sex')
    age = data.get('age')
    avatar = data.get('avatar')
    QQ = data.get('QQ')
    WeChat = data.get('WeChat')
    location = data.get('location')
    if phone is None:
        phone = ''
    if name is None or len(name) == 0:
        return jsonify({'status': 'failed', 'message': '艺名不能为空'})
    if sex is None:
        sex = '未知'
    if age is None:
        age = 0
    if avatar is None:
        avatar = 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg'
    if QQ is None:
        QQ = ''
    if WeChat is None:
        WeChat = ''
    if location is None:
        location = ''
    displayEmail = data.get('displayEmail')
    if displayEmail == '是':
        displayEmail = 1
    else:
        displayEmail = 0
    displayPhone = data.get('displayPhone')
    if displayPhone == '是':
        displayPhone = 1
    else:
        displayPhone = 0
    displayQQ = data.get('displayQQ')
    if displayQQ == '是':
        displayQQ = 1
    else:
        displayQQ = 0
    displayWeChat = data.get('displayWeChat')
    if displayWeChat == '是':
        displayWeChat = 1
    else:
        displayWeChat = 0
    sql.executeUpdate(
        "update users set name = %s, phone = %s, sex = %s, age = %s, avatar = %s, QQ = %s, WeChat = "
        "%s, location = %s, displayEmail = %s, displayPhone = %s, displayQQ = %s, displayWeChat = %s where uid = "
        "%s",
        (
            name,
            phone,
            sex,
            age,
            avatar,
            QQ,
            WeChat,
            location,
            displayEmail,
            displayPhone,
            displayQQ,
            displayWeChat,
            currentUid,
        )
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
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    uid = request.args.get('uid')
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
        try:
            sql.executeUpdate(
                "insert into followingAndFollower (followingUid, FollowerUid) values (%s, %s)",
                (currentUid, uid)
            )
            return jsonify({'status': 'success', 'message': '关注成功'})
        except pymysql.err.OperationalError as e:
            return jsonify({'status': 'failed', 'message': '关注失败'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/unfollow', methods=['GET'])
def unfollow():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    uid = request.args.get('uid')
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
        sql.executeUpdate(
            "delete from followingAndFollower where followingUid = %s and FollowerUid = %s",
            (currentUid, uid)
        )
        return jsonify({'status': 'success', 'message': '取消关注成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/getFollowing', methods=['GET'])
def getFollowing():
    FollowerUid = request.args.get('uid')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = session_token(Cookies)
        resultSet = sql.executeQuery(
            "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if len(resultSet) == 1:
            FollowingUid = resultSet[0][0]
            resultSet = sql.executeQuery(
                "select distinct followingUid, FollowerUid from followingAndFollower where followingUid = %s and "
                "FollowerUid = %s",
                (FollowingUid, FollowerUid)
            )
            if len(resultSet) > 0:
                return jsonify({'status': 'success', 'result': True})
            else:
                return jsonify({'status': 'success', 'result': False})
    return jsonify({'status': 'failed', 'message': '未登录'})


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
    data = request.get_json()
    password = data.get('password')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = session_token(Cookies)
        resultSet = sql.executeQuery(
            "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if len(resultSet) == 1:
            currentUid = resultSet[0][0]
            resultSet = sql.executeQuery("select password, pwdSalt from users where uid = %s", (currentUid,))
            if resultSet and password_matches(password, *resultSet[0]):
                sql.executeUpdate("delete from users where uid = %s", (currentUid,))
                sql.executeUpdate("delete from OnlineUser where uid = %s", (currentUid,))
                sql.executeUpdate(
                    "delete from followingAndFollower where followingUid = %s or FollowerUid = %s",
                    (currentUid, currentUid)
                )
                sql.executeUpdate("delete from permissionGiven where uid = %s", (currentUid,))
                sql.executeUpdate(
                    "delete from ThePermissionsOfTheUserInTheTeam where uid = %s",
                    (currentUid,)
                )
                sql.executeUpdate("delete from inspiration where uid = %s", (currentUid,))
                return jsonify({'status': 'success', 'message': '删除成功'})
            else:
                return jsonify({'status': 'failed', 'message': '密码错误'})
    return jsonify({'status': 'failed', 'message': '未登录'})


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
def premissionList():
    resultSet = sql.executeQuery("select PermissionName, Description from TheRoleOfUsers")
    result = []
    for i in resultSet:
        result.append({
            'PermissionName': i[0],
            'Description': i[1]
        })
    return jsonify({'status': 'success', 'result': result})


@user.route('/api/user/givePermission', methods=['POST'])
def givePermission():
    data = request.get_json()
    uid = data.get('uid')
    permission = data.get('permission')
    reason = data.get('reason')
    giveTime = data.get('giveTime')
    expireTime = data.get('expireTime')
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
        if currentUid == uid:
            return jsonify({'status': 'failed', 'message': '不能给自己授权'})
        elif currentUid != webmaster:
            return jsonify({'status': 'failed', 'message': '没有权限'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select ROUId from TheRoleOfUsers where PermissionName = %s", (permission,))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '权限不存在'})
    ROUId = resultSet[0][0]
    resultSet = sql.executeQuery("select ROUId from permissionGiven where uid = %s", (uid,))
    if len(resultSet) != 0:
        sql.executeUpdate("delete from permissionGiven where uid = %s", (uid,))
    if ROUId == 4:
        sql.executeUpdate("delete from permissionGiven where uid = %s", (uid,))
        return jsonify({'status': 'success', 'message': '取消成功'})
    sql.executeUpdate(
        "insert into permissionGiven (uid, ROUId, Description, GivenDate, expireTime, OperatorId) values (%s, %s, "
        "%s, %s, %s, %s)",
        (uid, ROUId, reason, giveTime, expireTime, currentUid)
    )
    return jsonify({'status': 'success', 'message': '授权成功'})


@user.route('/api/user/submitApplication', methods=['POST'])
def submitApplication():
    data = request.get_json()


@user.route('/api/user/uploadAvatar', methods=['POST'])
def uploadAvatar():
    if 'avatar[]' not in request.files:
        return jsonify({'status': 'failed', 'message': 'No file part in the request'})
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    resultSet = sql.executeQuery(
        "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    files = request.files.getlist('avatar[]')
    print(files)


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
    data = request.get_json()
    username = data.get('newUsername')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = session_token(Cookies)
        resultSet = sql.executeQuery(
            "select distinct uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if len(resultSet) == 1:
            uid = resultSet[0][0]
            resultSet = sql.executeQuery("select username from users where uid = %s", (uid,))
            if len(resultSet) == 1:
                if username != resultSet[0][0]:
                    resultSet = sql.executeQuery("select 1 from users where username = %s", (username,))
                    if len(resultSet) == 0:
                        sql.executeUpdate(
                            "update users set username = %s where uid = %s",
                            (username, uid)
                        )
                        return jsonify({'status': 'success', 'message': '修改成功'})
                    else:
                        return jsonify({'status': 'failed', 'message': '用户名已存在'})
                else:
                    return jsonify({'status': 'failed', 'message': '用户名未改变'})
    return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/countAllThings', methods=['GET'])
def countAllThings():
    Cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(Cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select count(storyboard.storyboardId) from storyboard, storyboard_personal where "
        "storyboard_personal.storyboardId = storyboard.storyboardId and storyboard_personal.uid = %s and "
        "storyboard.isInTrashBin = 0",
        (uid,)
    )
    storyboardCountAll = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(storyboard.storyboardId) from storyboard, storyboard_team, ThePermissionsOfTheUserInTheTeam "
        "where storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = "
        "ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = %s and "
        "storyboard.isInTrashBin = 0",
        (uid,)
    )
    storyboardCountAll += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(storyboard.storyboardId) from storyboard, storyboard_personal where "
        "storyboard_personal.storyboardId = storyboard.storyboardId and storyboard_personal.uid = %s and "
        "storyboard.isFinished = 0 and storyboard.isInTrashBin = 0",
        (uid,)
    )
    storyboardCountUnfinished = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_personal where script_personal.scriptId = "
        "Script.ScriptId and script_personal.uid = %s and Script.isInTrashBin = 0",
        (uid,)
    )
    scriptCountAll = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_team, ThePermissionsOfTheUserInTheTeam where "
        "script_team.scriptId = Script.ScriptId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
        "and ThePermissionsOfTheUserInTheTeam.uid = %s and Script.isInTrashBin = 0",
        (uid,)
    )
    scriptCountAll += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_personal where script_personal.scriptId = "
        "Script.ScriptId and script_personal.uid = %s and Script.isFinished = 0 and Script.isInTrashBin = 0",
        (uid,)
    )
    scriptCountUnfinished = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_team, ThePermissionsOfTheUserInTheTeam where "
        "script_team.scriptId = Script.ScriptId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
        "and ThePermissionsOfTheUserInTheTeam.uid = %s and Script.isFinished = 0 and Script.isInTrashBin = 0",
        (uid,)
    )
    scriptCountUnfinished += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_personal where "
        "Storyline_personal.storylineId = Storyline.storylineId and Storyline_personal.uid = %s and "
        "Storyline.isInTrashBin = 0",
        (uid,)
    )
    storylineCountAll = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_team, ThePermissionsOfTheUserInTheTeam "
        "where Storyline_team.storylineId = Storyline.storylineId and Storyline_team.teamId = "
        "ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = %s and "
        "Storyline.isInTrashBin = 0",
        (uid,)
    )
    storylineCountAll += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_personal where "
        "Storyline_personal.storylineId = Storyline.storylineId and Storyline_personal.uid = %s and "
        "Storyline.isFinished = 0 and Storyline.isInTrashBin = 0",
        (uid,)
    )
    storylineCountUnfinished = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_team, ThePermissionsOfTheUserInTheTeam "
        "where Storyline_team.storylineId = Storyline.storylineId and Storyline_team.teamId = "
        "ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = %s and "
        "Storyline.isFinished = 0 and Storyline.isInTrashBin = 0",
        (uid,)
    )
    storylineCountUnfinished += resultSet[0][0]
    if storyboardCountUnfinished is None:
        storyboardCountUnfinished = 0
    if scriptCountUnfinished is None:
        scriptCountUnfinished = 0
    if storylineCountUnfinished is None:
        storylineCountUnfinished = 0
    return jsonify({'status': 'success', 'storyboardCountAll': storyboardCountAll,
                    'storyboardCountUnfinished': storyboardCountUnfinished, 'scriptCountAll': scriptCountAll,
                    'scriptCountUnfinished': scriptCountUnfinished, 'storylineCountAll': storylineCountAll,
                    'storylineCountUnfinished': storylineCountUnfinished})
