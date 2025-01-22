from flask import Blueprint, request, jsonify

from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingTeamViewApi = Blueprint('judgingTeamViewApi', __name__, template_folder='templates')


# 列出所有申请
@judgingTeamViewApi.route('/api/judgingTeam/ApplicationList', methods=['GET'])
def judgingTeamList():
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
        'select * from judgingTeamVerified where ApplicationStatus = \'等待审核\' or ApplicationStatus = \'通过\' or ApplicationStatus = \'不通过\' order by ApplicationId asc')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '当前没有申请'})
    return jsonify({'status': 'success', 'data': res})


# 查看申请的详细信息
@judgingTeamViewApi.route('/api/judgingTeam/ApplicationDetail', methods=['GET'])
def judgingTeamDetail():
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
        'select * from judgingTeamVerified where ApplicationId = ' + ApplicationId)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    return jsonify({'status': 'success',
                    'applicationId': res[0][0],
                    'teamId': res[0][1],
                    'applyingTime': res[0][2],
                    'replyingTime': res[0][3],
                    'ApplicationStatus': res[0][4],
                    'rejectedReason': res[0][5],
                    'theCreatorsOfTeam': res[0][6],
                    'teamDescription': res[0][7],
                    'RepresentativeWorksOfTeam': res[0][8],
                    'theHistoryOfTheTeam': res[0][9],
                    'SocialMediaOfTheTeam': res[0][10]
                    })


# 查看本团队的申请
@judgingTeamViewApi.route('/api/judgingTeam/MyApplicationList', methods=['GET'])
def judgingTeamMyApplication():
    # 使用sessionId获取用户信息
    teamId = request.args.get('teamId')
    # 判断用户是否登录
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlienUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    uid = res[0][1]
    # 查看本团队的申请
    res = sql.executeQuery(
        'select * from judgingTeamVerified where teamId = ' + uid)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '当前没有申请'})
    return jsonify({'status': 'success', 'data': res})
