from flask import Blueprint, request, jsonify

from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingUserViewApi = Blueprint('judgingUserViewApi', __name__, template_folder='templates')


# 列出所有申请
@judgingUserViewApi.route('/api/judgingUser/list', methods=['GET'])
def judgingUserList():
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlienUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    uid = res[0][1]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        'select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = ' + uid + ' and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看所有申请
    res = sql.executeQuery(
        'select * from judgingUserVerified where ApplicationStatus = \'等待审核\' or ApplicationStatus = \'通过\' or ApplicationStatus = \'不通过\' order by ApplicationId asc')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '当前没有申请'})
    return jsonify({'status': 'success', 'data': res})


# 查看申请的详细信息
@judgingUserViewApi.route('/api/judgingUser/Detail', methods=['GET'])
def judgingUserDetail():
    ApplicationId = request.args.get('ApplicationId')
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlienUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    uid = res[0][1]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        'select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = ' + uid + ' and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看申请的详细信息
    res = sql.executeQuery(
        'select * from judgingUserVerified where ApplicationId = ' + ApplicationId)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    return jsonify({
        'status': 'success',
        'ApplicationId': res[0][0],
        'uid': res[0][1],
        'ApplicationStatus': res[0][2],
        'applyingTime': res[0][3],
        'replyingTime': res[0][4],
        'realname': res[0][6],
        'age': res[0][7],
        'WorkExperience': res[0][8],
        'RepresentativeWork': res[0][9],
        'EducationBackground': res[0][10],
    })


# 查看自己的申请
@judgingUserViewApi.route('/api/judgingUser/MyApplication', methods=['GET'])
def judgingUserMyApplication():
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlienUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    uid = res[0][1]
    # 查看自己的申请（最后一次申请）
    res = sql.executeQuery(
        'select * from judgingUserVerified where uid = ' + uid + ' order by ApplicationId desc limit 1')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您没有申请'})
    return jsonify({
        'status': 'success',
        'ApplicationId': res[0][0],
        'uid': res[0][1],
        'ApplicationStatus': res[0][2],
        'applyingTime': res[0][3],
        'replyingTime': res[0][4],
        'realname': res[0][6],
        'age': res[0][7],
        'WorkExperience': res[0][8],
        'RepresentativeWork': res[0][9],
        'EducationBackground': res[0][10],
    })


# 查看自己的申请（所有申请）
@judgingUserViewApi.route('/api/judgingUser/MyApplicationList', methods=['GET'])
def judgingUserMyApplicationList():
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlienUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    uid = res[0][1]
    # 查看自己的申请
    res = sql.executeQuery(
        'select * from judgingUserVerified where uid = ' + uid + ' order by ApplicationId desc')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您没有申请'})
    return jsonify({'status': 'success', 'data': res})


# 查看某人的申请（所有申请）
@judgingUserViewApi.route('/api/judgingUser/someoneApplicationList', methods=['GET'])
def judgingUserSomeoneApplicationList():
    uid = request.args.get('uid')
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlineUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    myuid = res[0][1]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        'select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = ' + myuid + ' and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看自己的申请
    res = sql.executeQuery(
        'select * from judgingUserVerified where uid = ' + str(uid))
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '该用户没有申请'})
    return jsonify({'status': 'success', 'data': res})


# 查看某人的申请（最后一次申请）
@judgingUserViewApi.route('/api/judgingUser/someoneApplication', methods=['GET'])
def judgingUserSomeoneApplication():
    uid = request.args.get('uid')
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlineUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    myuid = res[0][1]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        'select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = ' + myuid + ' and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看自己的申请
    res = sql.executeQuery(
        'select * from judgingUserVerified where uid = ' + uid + ' order by ApplicationId desc limit 1')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '该用户没有申请'})
    return jsonify({
        'status': 'success',
        'ApplicationId': res[0][0],
        'uid': res[0][1],
        'ApplicationStatus': res[0][2],
        'applyingTime': res[0][3],
        'replyingTime': res[0][4],
        'realname': res[0][6],
        'age': res[0][7],
        'WorkExperience': res[0][8],
        'RepresentativeWork': res[0][9],
        'EducationBackground': res[0][10],
    })


@judgingUserViewApi.route('/api/judgingUser/get', methods=['GET'])
def judgingUserGet():
    Cookies = request.headers.get('Cookies')
    token = dict([i.split('=') for i in Cookies.split('; ')]).get('token', None)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    res = sql.executeQuery('select uid from OnlineUser where token = \'' + token + '\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    uid = res[0][0]
    res = sql.executeQuery(
        'select realname, name, age, email, phone, sex, QQ, Wechat, WorkExperience, RepresentativeWork, EducationBackground, applyingTime, ApplicationStatus from judgingUserVerified where uid = ' + str(
            uid))
    if res is None or len(res) == 0:
        res = {
            'status': ''
        }
        return jsonify({'status': 'success', 'data': res})
    res = {
        'realName': res[0][0],
        'name': res[0][1],
        'age': res[0][2],
        'email': res[0][3],
        'phone': res[0][4],
        'sex': res[0][5],
        'QQ': res[0][6],
        'WeChat': res[0][7],
        'workExperience': res[0][8],
        'representativeWork': res[0][9],
        'educationBackground': res[0][10],
        'applyingTime': res[0][11],
        'ApplicationStatus': res[0][12]
    }
    return jsonify({'status': 'success', 'data': res})
