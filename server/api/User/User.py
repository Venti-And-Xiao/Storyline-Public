import os
from flask import Blueprint

from server import SQL

user = Blueprint('user', __name__, template_folder='templates')
db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'storyline',
    'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
    'database': 'StorylineWeb',
    'charset': 'utf8'
}
sql = SQL.DatabasePool('StorylineWeb', **db_config)


# templates文件夹是在当前位置下的templates文件夹

@user.route('/api/user/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    resultSet = sql.executeUpdate("select * from users where username = '" + username + "'")
    try:
        if len(resultSet) == 1:
            if resultSet[0][3] == password:
                return jsonify({'status': 'success', 'message': '登录成功'})
            else:
                return jsonify({'status': 'failed', 'message': '密码错误'})
        else:
            return jsonify({'status': 'failed', 'message': '用户不存在'})
    except Exception as e:
        return jsonify({'status': 'failed', 'message': '未知错误'})


@user.route('/api/user/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    resultSet = sql.executeUpdate("select * from users where username = '" + username + "'")
    if len(resultSet) == 0:
        maxUid = sql.executeUpdate("select max(uid) from users")[0][0]
        sql.executeUpdate("insert into users (uid, username, password) values ('" + str(
            maxUid + 1) + "', '" + username + "', '" + password + "')")
        return jsonify({'status': 'success', 'message': '注册成功'})
    else:
        return jsonify({'status': 'failed', 'message': '用户已存在'})


@user.route('/api/user/getUserInfo', methods=['GET'])
def getUserInfo():
    token = request.headers.get('token')
    resultSet = sql.executeUpdate(
        "select * from OnlineUser, users where OnlineUser.token = '" + token + "' and OnlineUser.uid = users.uid")
    if len(resultSet) == 1:
        return jsonify({
            'status': 'success',
            'uid': resultSet[0][0],
            'username': resultSet[0][1],
            'name': resultSet[0][2],
            'avatar': resultSet[0][4],
            'phone': resultSet[0][5],
            'email': resultSet[0][6],
            'sex': resultSet[0][7],
            'birthday': resultSet[0][8],
            'signature': resultSet[0][9],
            'QQ': resultSet[0][10],
            'wechat': resultSet[0][11]
        })
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateQQ', methods=['POST'])
def updateQQ():
    token = request.headers.get('token')
    data = request.get_json()
    QQ = data.get('QQ')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set QQ = '" + QQ + "' where uid = '" + resultSet[0][1] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateWechat', methods=['POST'])
def updateWechat():
    token = request.headers.get('token')
    data = request.get_json()
    wechat = data.get('wechat')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set wechat = '" + wechat + "' where uid = '" + resultSet[0][1] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updatePhone', methods=['POST'])
def updatePhone():
    token = request.headers.get('token')
    data = request.get_json()
    phone = data.get('phone')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set phone = '" + phone + "' where uid = '" + resultSet[0][1] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateEmail', methods=['POST'])
def updateEmail():
    token = request.headers.get('token')
    data = request.get_json()
    email = data.get('email')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set email = '" + email + "' where uid = '" + resultSet[0][1] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateSignature', methods=['POST'])
def updateSignature():
    token = request.headers.get('token')
    data = request.get_json()
    signature = data.get('signature')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set signature = '" + signature + "' where uid = '" + resultSet[0][1] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updateAvatar', methods=['POST'])
def updateAvatar():
    token = request.headers.get('token')
    data = request.get_json()
    avatar = data.get('avatar')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("update users set avatar = '" + avatar + "' where uid = '" + resultSet[0][1] + "'")
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/updatePassword', methods=['POST'])
def updatePassword():
    token = request.headers.get('token')
    data = request.get_json()
    oldPassword = data.get('oldPassword')
    newPassword = data.get('newPassword')
    resultSet = sql.executeUpdate(
        "select * from OnlineUser, users where OnlineUser.token = '" + token + "' and OnlineUser.uid = users.uid")
    if len(resultSet) == 1:
        if resultSet[0][3] == oldPassword:
            sql.executeUpdate("update users set password = '" + newPassword + "' where uid = '" + resultSet[0][0] + "'")
            return jsonify({'status': 'success', 'message': '更新成功'})
        else:
            return jsonify({'status': 'failed', 'message': '密码错误'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})


@user.route('/api/user/logout', methods=['GET'])
def logout():
    token = request.headers.get('token')
    resultSet = sql.executeUpdate("select * from OnlineUser where token = '" + token + "'")
    if len(resultSet) == 1:
        sql.executeUpdate("delete from OnlineUser where token = '" + token + "'")
        return jsonify({'status': 'success', 'message': '登出成功'})
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
