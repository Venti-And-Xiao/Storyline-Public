from flask import Blueprint, request, jsonify

from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingUserOpApi = Blueprint('judgingUserOpApi', __name__, template_folder='templates')


# templates文件夹是在当前位置下的templates文件夹

@judgingUserOpApi.route('/api/judgingUser/Approve', methods=['POST'])
def judgingUserApprove():
    # 使用sessionId获取用户信息
    data = request.get_json()
    token = request.cookies.get('token')
    ApplicationId = data.get('ApplicationId', None)
    # 判断申请是否存在
    if ApplicationId is None:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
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
        'select * from judgingUserVerified where ApplicationId = ' + ApplicationId + ' and uid = ' + uid + ' and ApplicationStatus = \'等待审核\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    # 修改申请状态
    sql.executeUpdate(
        'update judgingUserVerified set ApplicationStatus = \'通过\' where ApplicationId = ' + ApplicationId)
    return jsonify({'status': 'success', 'massage': '操作成功'})


@judgingUserOpApi.route('/api/judgingUser/Reject', methods=['POST'])
def judgingUserReject():
    # 使用sessionId获取用户信息
    data = request.get_json()
    token = request.cookies.get('token')
    ApplicationId = data.get('ApplicationId', None)
    # 判断申请是否存在
    if ApplicationId is None:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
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
        'select * from judgingUserVerified where ApplicationId = ' + ApplicationId + ' and uid = ' + uid + ' and ApplicationStatus = \'等待审核\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    # 修改申请状态
    sql.executeUpdate(
        'update judgingUserVerified set ApplicationStatus = \'不通过\', Reason = \'' + data.get('rejectedReason',
                                                                                                '') + '\' where ApplicationId = ' + ApplicationId)


@judgingUserOpApi.route('/api/judgingUser/add', methods=['POST'])
def judgingUserAdd():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    data = request.get_json()
    WorkExperience = data.get('WorkExperience', None)
    RepresentativeWorks = data.get('RepresentativeWorks', None)
    EducationBackground = data.get('EducationBackground', None)
