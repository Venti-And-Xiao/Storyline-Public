import hashlib
import random
import os
import smtplib
from datetime import datetime, timedelta
from email.mime.text import MIMEText
from email.utils import formataddr

import pymysql
import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone, webmaster

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))


def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False, None
    try:
        token = dict([i.split('=') for i in cookies.split('; ')])['token']
        resultSet = sql.executeQuery(
            "select uid from OnlineUser where token = '" + token + "'")
    except KeyError:
        return False, None
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False, None


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


user = Blueprint('user', __name__, template_folder='templates')

CORS(user, supports_credentials=True)


@user.route('/api/user/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    rememberMe = data.get('rememberMe', False)
    resultSet = sql.executeQuery("select uid, password, pwdSalt from users where username = '" + username + "'")
    if len(resultSet) == 1:
        newpassword = calculate_md5(password + resultSet[0][2])
        if resultSet[0][1] == newpassword:
            currentTime = utc_now.astimezone(pytz.timezone(timezone))
            token = calculate_md5(username + currentTime.strftime('%Y-%m-%d %H:%M:%S'))
            if rememberMe:
                expireTime = currentTime + timedelta(days=7)
            else:
                expireTime = currentTime + timedelta(days=1)
            resultSet1 = sql.executeQuery("select 1 from OnlineUser where token = '" + token + "'")
            if len(resultSet1) != 0:
                sql.executeUpdate("delete from OnlineUser where token = '" + token + "'")
            sql.executeUpdate("insert into OnlineUser (uid, token, expireTime) values ('" + str(
                resultSet[0][0]) + "', '" + token + "', '" + expireTime.strftime(
                '%Y-%m-%d %H:%M:%S') + "')")
            return jsonify({'status': 'success', 'message': '登录成功', 'token': token})
        else:
            return jsonify({'status': 'failed', 'message': '密码错误'})
    else:
        return jsonify({'status': 'failed', 'message': '用户不存在'})


@user.route('/api/user/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    # username must be characters or numbers
    if not username.isalnum():
        return jsonify({'status': 'failed', 'message': '用户名只能包含字母和数字'})
    password = data.get('password')
    passwordConfirm = data.get('passwordConfirm')
    email = data.get('email')
    salt = data.get('token')
    if password != passwordConfirm:
        return jsonify({'status': 'failed', 'message': '两次密码不一致'})
    resultSet = sql.executeQuery("select username from users where username = '" + username + "'")
    if len(resultSet) == 0:
        maxUid = sql.executeQuery("select max(uid) from users")[0][0]
        if maxUid is None:
            maxUid = 0
        sql.executeUpdate("insert into users (uid, username, password, pwdSalt, email) values (" + str(
            maxUid + 1) + ", '" + username + "', '" + password + "', '" + salt + "', '" + email + "')")
        return jsonify({'status': 'success', 'message': '注册成功'})
    else:
        return jsonify({'status': 'failed', 'message': '用户已存在'})


@user.route('/api/user/avatar', methods=['GET'])
def avatar():
    cookies = request.headers.get('Cookies')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    try:
        token = dict([i.split('=') for i in cookies.split('; ')])['token']
        resultSet = sql.executeQuery(
            "select uid from OnlineUser where token = '" + token + "'")
    except KeyError:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select avatar from users where uid = '" + str(resultSet[0][0]) + "'")
    return jsonify({'status': 'success', 'avatar': resultSet[0][0]})


@user.route('/api/user/verifyLogin', methods=['GET'])
def verifyLogin():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookies.split('; ')]).get('token')
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select 1 from OnlineUser where token = '" + token + "' LIMIT 1")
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
        token = dict([i.split('=') for i in Cookies.split('; ')]).get('token', None)
        if token is None:
            return jsonify({'status': 'failed', 'message': '未登录'})
        resultSet = sql.executeQuery(
            "select distinct uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) == 1:
            uid = resultSet[0][0]
            onlyUseCookie = True
        else:
            return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select ROUId from permissionGiven where uid = " + str(uid))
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
        "select uid, username, name, avatar, email, phone, sex, age, introduce, QQ, Wechat, location, displayEmail, displayPhone, displayQQ, displayWechat, isVerified from users where uid = " + str(
            uid))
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
                "select 1 from StorylineWeb.ThePermissionsOfTheUserInTheTeam where uid = " + str(
                    uid) + " and teamId = " + str(teamId))
            if len(resultSet1) == 0:
                return jsonify({'status': 'failed', 'message': '没有权限'})
            else:
                resultSet2 = sql.executeQuery(
                    "select PermissionName from StorylineWeb.ThePermissionsOfTheUserInTheTeam where uid = " + str(
                        uid) + " and teamId = " + str(teamId))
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
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set QQ = '" + QQ + "' where uid = '" + resultSet[0][0] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateWechat', methods=['POST'])
def updateWechat():
    token = request.headers.get('token')
    data = request.get_json()
    wechat = data.get('wechat')
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set wechat = '" + wechat + "' where uid = '" + resultSet[0][0] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updatePhone', methods=['POST'])
def updatePhone():
    token = request.headers.get('Cookies')
    data = request.get_json()
    phone = data.get('phone')
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set phone = '" + phone + "' where uid = '" + resultSet[0][0] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateEmail', methods=['POST'])
def updateEmail():
    Cookie = request.headers.get('Cookies')
    if Cookie is None or len(Cookie) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookie.split('; ')])['token']
    data = request.get_json()
    email = data.get('email')
    code = data.get('code')
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        res1 = sql.executeQuery(
            "select code, expireDate from verifyCode where email = '" + email + "' and uid = " + str(
                resultSet[0][0]) + " order by expireDate desc limit 1")
        if len(res1) == 0:
            return jsonify({'status': 'failed', 'message': '验证码错误'})
        if res1[0][0] != code:
            return jsonify({'status': 'failed', 'message': '验证码错误'})
        currentTime = utc_now.astimezone(pytz.timezone(timezone))
        if currentTime.strftime('%Y-%m-%d %H:%M:%S') > res1[0][1].strftime('%Y-%m-%d %H:%M:%S'):
            return jsonify({'status': 'failed', 'message': '验证码过期'})
        sql.executeUpdate("update users set email = '" + email + "' where uid = " + str(resultSet[0][0]))
        sql.executeUpdate("delete from verifyCode where email = '" + email + "' and uid = " + str(resultSet[0][0]))
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/sendVerifyCode', methods=['POST'])  # 用于更改邮箱发送验证码的部分
def sendVerifyCode():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    sender = os.getenv('STORYLINE_SMTP_USER')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    uid = resultSet[0][0]
    if len(resultSet) == 1:
        resultSet = sql.executeQuery("select name from users where uid = " + str(uid))
        Tosomeone = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    email = data.get('email')
    resultSet = sql.executeQuery("select distinct uid from users where email = '" + email + "'")
    if len(resultSet) != 0:
        return jsonify({'status': 'failed', 'message': '邮箱已被注册'})
    else:
        verifyCode = str(random.randint(100000, 999999))
        try:
            mail_host = os.getenv('STORYLINE_SMTP_HOST')  # 设置服务器
            mail_user = os.getenv('STORYLINE_SMTP_USER')  # 用户名
            mail_pass = os.getenv('STORYLINE_SMTP_PASSWORD')  # 口令
            if not (mail_host and mail_user and mail_pass):
                return jsonify({'status': 'failed', 'message': '邮件服务未配置'})
            smtpObj = smtplib.SMTP(mail_host, 25)  # 25 为 SMTP 端口号
            smtpObj.login(mail_user, mail_pass)
            msg = MIMEText('当前，您正在修改 Storyline 网站的邮箱，您的验证码是：' + verifyCode, 'plain', 'utf-8')
            msg['From'] = formataddr(('Storyline网站', sender))  # 发件人昵称和邮箱
            msg['To'] = formataddr((Tosomeone, email))  # 收件人昵称和邮箱
            msg['Subject'] = 'Storyline网站邮箱修改'  # 邮件标题
            smtpObj.sendmail(sender, email, msg.as_string())
        except smtplib.SMTPException as e:
            print(e)
            return jsonify({'status': 'failed', 'message': '发送失败' + e.__str__()})
        currentTime = utc_now.astimezone(pytz.timezone(timezone))
        expireDate = currentTime + timedelta(minutes=10)
        sql.executeUpdate(
            "insert into verifyCode (uid, email, code, expireDate) values ('" + str(
                uid) + "', '" + email + "', '" + verifyCode + "', '" + expireDate.strftime("%Y-%m-%d %H:%M:%S") + "')")
        smtpObj.quit()
        return jsonify({'status': 'success', 'message': '发送成功'})


# 弃用 signature
# @user.route('/api/user/updateSignature', methods=['POST'])
# def updateSignature():
#     token = request.headers.get('token')
#     data = request.get_json()
#     signature = data.get('signature')
#     resultSet = sql.executeQuery("select * from OnlineUser where token = '" + token + "'")
#     if len(resultSet) == 1:
#         sql.executeUpdate("update users set signature = '" + signature + "' where uid = '" + resultSet[0][1] + "'")
#         return jsonify({'status': 'success', 'message': '更新成功'})
#     else:
#         return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateAvatar', methods=['POST'])
def updateAvatar():
    token = request.headers.get('Cookies')
    data = request.get_json()
    avatar = data.get('avatar')
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set avatar = '" + avatar + "' where uid = '" + resultSet[0][0] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updatePassword', methods=['POST'])
def updatePassword():
    token = request.headers.get('Cookies')
    data = request.get_json()
    oldPassword = data.get('oldPassword')
    newPassword = data.get('newPassword')
    resultSet = sql.executeQuery(
        "select distinct uid, password from OnlineUser, users where OnlineUser.token = '" + token + "' and OnlineUser.uid = users.uid")
    if len(resultSet) == 1:
        if resultSet[0][1] == oldPassword:
            sql.executeUpdate("update users set password = '" + newPassword + "' where uid = '" + resultSet[0][0] + "'")
            return jsonify({'status': 'success', 'message': '更新成功'})
        else:
            return jsonify({'status': 'failed', 'message': '密码错误'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/logout', methods=['GET'])
def logout():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("delete from OnlineUser where token = '" + token + "'")
        return jsonify({'status': 'success', 'message': '登出成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/saveUserInfo', methods=['POST'])
def saveUserInfo():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select username from users where uid = " + str(currentUid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '用户不存在'})
    originalUsername = resultSet[0][0]
    data = request.get_json()
    name = data.get('name')
    phone = data.get('phone')
    email = data.get('email')
    sex = data.get('sex')
    age = data.get('age')
    avatar = data.get('avatar')
    QQ = data.get('QQ')
    WeChat = data.get('WeChat')
    location = data.get('location')
    if phone is None:
        phone = ''
    if email is None:
        return jsonify({'status': 'failed', 'message': '邮箱不能为空'})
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
        "update users set name = '" + name + "', phone = '" + phone + "', email = '" + email + "', sex = '" + sex + "', age = " + str(
            age) + ", avatar = '" + avatar + "', QQ = '" + QQ + "', WeChat = '" + WeChat + "', location = '" + location + "', displayEmail = '" + str(
            displayEmail) + "', displayPhone = '" + str(displayPhone) + "', displayQQ = '" + str(
            displayQQ) + "', displayWeChat = '" + str(displayWeChat) + "' where uid = " + str(
            currentUid))
    return jsonify({'status': 'success', 'message': '更新成功'})


@user.route('/api/user/SearchUser', methods=['POST'])
def SearchUser():
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct uid, username, name, avatar from users where username LIKE '%" + keyword + "%' or name LIKE '%" + keyword + "%'")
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
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    uid = request.args.get('uid')
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
        try:
            sql.executeUpdate(
                "insert into followingAndFollower (followingUid, FollowerUid) values (" + str(currentUid) + ", " + str(
                    uid) + ")")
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
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    uid = request.args.get('uid')
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
        sql.executeUpdate(
            "delete from followingAndFollower where followingUid = " + str(currentUid) + " and FollowerUid = " + str(
                uid))
        return jsonify({'status': 'success', 'message': '取消关注成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/getFollowing', methods=['GET'])
def getFollowing():
    FollowerUid = request.args.get('uid')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = dict([i.split('=') for i in Cookies.split('; ')])['token']
        resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) == 1:
            FollowingUid = resultSet[0][0]
            resultSet = sql.executeQuery(
                "select distinct followingUid, FollowerUid from followingAndFollower where followingUid = " + str(
                    FollowingUid) + " and FollowerUid = " + str(FollowerUid))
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
        token = dict([i.split('=') for i in Cookies.split('; ')])['token']
        resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) == 1:
            currentUid = resultSet[0][0]
            sql.executeUpdate("update users set introduce = '" + introduce + "' where uid = " + str(currentUid))
            return jsonify({'status': 'success', 'message': '更新成功'})
    return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/remove', methods=['POST'])
def user_remove():
    data = request.get_json()
    password = data.get('password')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = dict([i.split('=') for i in Cookies.split('; ')])['token']
        resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) == 1:
            currentUid = resultSet[0][0]
            resultSet = sql.executeQuery("select password, pwdSalt from users where uid = " + str(currentUid))
            password = calculate_md5(password + resultSet[0][1])
            if resultSet[0][0] == password:
                sql.executeUpdate("delete from users where uid = " + str(currentUid))
                sql.executeUpdate("delete from OnlineUser where uid = " + str(currentUid))
                sql.executeUpdate("delete from followingAndFollower where followingUid = " + str(
                    currentUid) + " or FollowerUid = " + str(currentUid))
                sql.executeUpdate("delete from permissionGiven where uid = " + str(currentUid))
                sql.executeUpdate("delete from ThePermissionsOfTheUserInTheTeam where uid = " + str(currentUid))
                sql.executeUpdate("delete from inspiration where uid = " + str(currentUid))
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
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
        if currentUid == uid:
            return jsonify({'status': 'failed', 'message': '不能给自己授权'})
        elif currentUid != webmaster:
            return jsonify({'status': 'failed', 'message': '没有权限'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select ROUId from TheRoleOfUsers where PermissionName = '" + permission + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '权限不存在'})
    ROUId = resultSet[0][0]
    resultSet = sql.executeQuery("select ROUId from permissionGiven where uid = " + str(uid))
    if len(resultSet) != 0:
        sql.executeUpdate(
            "delete from permissionGiven where uid = " + str(uid))
    if ROUId == 4:
        sql.executeUpdate(
            "delete from permissionGiven where uid = " + str(uid))
        return jsonify({'status': 'success', 'message': '取消成功'})
    sql.executeUpdate(
        "insert into permissionGiven (uid, ROUId, Description, GivenDate, expireTime, OperatorId) values (" + str(
            uid) + ", " + str(ROUId) + ", '" + reason + "', '" + giveTime + "', '" + expireTime + "', " + str(
            currentUid) + ")")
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
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        currentUid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    files = request.files.getlist('avatar[]')
    print(files)


@user.route('/api/user/forgetPassword/getRecoverycode', methods=['POST'])
def forgetPassword():
    data = request.get_json()
    sender = os.getenv('STORYLINE_SMTP_USER')
    email = data.get('email')
    recoverCode = str(random.randint(100000, 999999))
    if email is None:
        return jsonify({'status': 'failed', 'message': '邮箱不能为空'})
    elif email.find('@') == -1:
        return jsonify({'status': 'failed', 'message': '邮箱格式错误'})
    resultSet = sql.executeQuery("select name from users where email = '" + email + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '没有与之关联的账号'})
    ToSomeOne = resultSet[0][0]
    try:
        mail_host = os.getenv('STORYLINE_SMTP_HOST')  # 设置服务器
        mail_user = os.getenv('STORYLINE_SMTP_USER')  # 用户名
        mail_pass = os.getenv('STORYLINE_SMTP_PASSWORD')  # 口令
        if not (mail_host and mail_user and mail_pass):
            return jsonify({'status': 'failed', 'message': '邮件服务未配置'})
        smtpObj = smtplib.SMTP(mail_host, 25)  # 25 为 SMTP 端口号
        smtpObj.login(mail_user, mail_pass)
        msg = MIMEText('您的验证码是：' + recoverCode, 'plain', 'utf-8')
        msg['From'] = formataddr(('Storyline网站', sender))  # 发件人昵称和邮箱
        msg['To'] = formataddr((ToSomeOne, email))  # 收件人昵称和邮箱
        msg['Subject'] = 'Storyline网站密码找回'  # 邮件标题
        smtpObj.sendmail(sender, email, msg.as_string())
    except smtplib.SMTPException as e:
        print(e)
        return jsonify({'status': 'failed', 'message': '发送失败' + e.__str__()})
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    expireDate = currentTime + timedelta(minutes=10)
    sql.executeUpdate(
        "insert into recoverCode (email, code, expireDate) values ('" + email + "', '" + recoverCode + "' , '" + expireDate.strftime(
            '%Y-%m-%d %H:%M:%S') + "')")
    smtpObj.quit()
    return jsonify({'status': 'success', 'message': '发送成功'})


@user.route('/api/user/forgetPassword/verifyRecoverycode', methods=['POST'])
def verifyRecoverycode():
    data = request.get_json()
    email = data.get('email')
    code = data.get('code')
    resultSet = sql.executeQuery("select code, expireDate from recoverCode where email = '" + email + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '没有这个邮箱的验证码'})
    res = []
    for i in resultSet:
        res.append(i[0])
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    if code not in res:
        return jsonify({'status': 'failed', 'message': '验证码错误'})
    elif currentTime.strftime('%Y-%m-%d %H:%M:%S') > resultSet[0][1].strftime('%Y-%m-%d %H:%M:%S'):
        sql.executeUpdate("delete from recoverCode where email = '" + email + "'")
        return jsonify({'status': 'failed', 'message': '验证码已过期'})
    else:
        return jsonify({'status': 'success', 'message': '验证成功'})


@user.route('/api/user/forgetPassword/resetPassword', methods=['POST'])
def resetPassword():
    data = request.get_json()
    email = data.get('email')
    code = data.get('code')
    password = data.get('password')
    passwordConfirm = data.get('passwordConfirm')
    salt = data.get('token')
    if password != passwordConfirm:
        return jsonify({'status': 'failed', 'message': '两次密码不一致'})
    resultSet = sql.executeQuery("select uid from users where email = '" + email + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '没有这个邮箱的账号'})
    else:
        resultSet = sql.executeQuery("select code, expireDate from recoverCode where email = '" + email + "'")
        res = []
        for i in resultSet:
            res.append(i[0])
        currentTime = utc_now.astimezone(pytz.timezone(timezone))
        if code not in res:
            return jsonify({'status': 'failed', 'message': '诶！曲线救国的办法是不行的！'})
        elif str(currentTime.strftime('%Y-%m-%d %H:%M:%S')) > str(resultSet[0][1].strftime('%Y-%m-%d %H:%M:%S')):
            sql.executeUpdate("delete from recoverCode where email = '" + email + "'")
            return jsonify({'status': 'failed', 'message': '快点呐！验证码都等到过期了！'})
        else:

            sql.executeUpdate(
                "update users set password = '" + password + "', pwdSalt = '" + salt + "' where email = '" + email + "'")
            sql.executeUpdate("delete from recoverCode where email = '" + email + "'")
            return jsonify({'status': 'success', 'message': '重置成功'})


@user.route('/api/user/changePassword', methods=['POST'])
def user_change_password():
    data = request.get_json()
    oldPassword = data.get('oldPassword')
    newPassword = data.get('newPassword')
    newPasswordConfirm = data.get('newPasswordAgain')
    if newPassword != newPasswordConfirm:
        return jsonify({'status': 'failed', 'message': '两次密码不一致'})
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = dict([i.split('=') for i in Cookies.split('; ')])['token']
        resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) == 1:
            uid = resultSet[0][0]
            resultSet = sql.executeQuery("select password, pwdSalt from users where uid = " + str(uid))
            if len(resultSet) == 1:
                if calculate_md5(oldPassword + resultSet[0][1]) == resultSet[0][0]:
                    if newPassword == newPasswordConfirm:
                        sql.executeUpdate("update users set password = '" + calculate_md5(
                            newPassword + resultSet[0][1]) + "' where uid = " + str(uid))
                        return jsonify({'status': 'success', 'message': '修改成功'})
                    else:
                        return jsonify({'status': 'failed', 'message': '两次密码不一致'})
                else:
                    return jsonify({'status': 'failed', 'message': '原密码错误'})
    return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/changeUsername', methods=['POST'])
def user_change_username():
    data = request.get_json()
    username = data.get('newUsername')
    Cookies = request.headers.get('Cookies')
    if Cookies is not None and len(Cookies) > 0:
        token = dict([i.split('=') for i in Cookies.split('; ')])['token']
        resultSet = sql.executeQuery("select distinct uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) == 1:
            uid = resultSet[0][0]
            resultSet = sql.executeQuery("select username from users where uid = " + str(uid))
            if len(resultSet) == 1:
                if username != resultSet[0][0]:
                    resultSet = sql.executeQuery("select 1 from users where username = '" + username + "'")
                    if len(resultSet) == 0:
                        sql.executeUpdate("update users set username = '" + username + "' where uid = " + str(uid))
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
        "select count(storyboard.storyboardId) from storyboard, storyboard_personal where storyboard_personal.storyboardId = storyboard.storyboardId and storyboard_personal.uid = " + str(
            uid) + " and storyboard.isInTrashBin = 0")
    storyboardCountAll = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(storyboard.storyboardId) from storyboard, storyboard_team, ThePermissionsOfTheUserInTheTeam where storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and storyboard.isInTrashBin = 0")
    storyboardCountAll += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(storyboard.storyboardId) from storyboard, storyboard_personal where storyboard_personal.storyboardId = storyboard.storyboardId and storyboard_personal.uid = " + str(
            uid) + " and storyboard.isFinished = 0 and storyboard.isInTrashBin = 0")
    storyboardCountUnfinished = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_personal where script_personal.scriptId = Script.ScriptId and script_personal.uid = " + str(
            uid) + " and Script.isInTrashBin = 0")
    scriptCountAll = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_team, ThePermissionsOfTheUserInTheTeam where script_team.scriptId = Script.ScriptId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and Script.isInTrashBin = 0")
    scriptCountAll += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_personal where script_personal.scriptId = Script.ScriptId and script_personal.uid = " + str(
            uid) + " and Script.isFinished = 0 and Script.isInTrashBin = 0")
    scriptCountUnfinished = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Script.ScriptId) from Script, script_team, ThePermissionsOfTheUserInTheTeam where script_team.scriptId = Script.ScriptId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and Script.isFinished = 0 and Script.isInTrashBin = 0")
    scriptCountUnfinished += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_personal where Storyline_personal.storylineId = Storyline.storylineId and Storyline_personal.uid = " + str(
            uid) + " and Storyline.isInTrashBin = 0")
    storylineCountAll = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.storylineId = Storyline.storylineId and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and Storyline.isInTrashBin = 0")
    storylineCountAll += resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_personal where Storyline_personal.storylineId = Storyline.storylineId and Storyline_personal.uid = " + str(
            uid) + " and Storyline.isFinished = 0 and Storyline.isInTrashBin = 0")
    storylineCountUnfinished = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(Storyline.storylineId) from Storyline, Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.storylineId = Storyline.storylineId and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and Storyline.isFinished = 0 and Storyline.isInTrashBin = 0")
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
