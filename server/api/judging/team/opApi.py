from flask import Blueprint, app, request, jsonify

from server.sessions import local_now, session_token, verifyUserLogin
from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingTeamOpApi = Blueprint('judgingTeamOpApi', __name__, template_folder='templates')
@judgingTeamOpApi.route('/api/judgingTeam/list', methods=['GET'])
def judgingTeamList():
    # 使用sessionId获取用户信息
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录账号'})
    res = sql.executeQuery(
        "select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and "
        "permissionGiven.uid = %s and TheRoleOfUsers.PermissionName = 'RoleChecker'",
        (uid,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '您的权限不足'})
    # 查看申请的详细信息
    if type == 'untreated':
        res = sql.executeQuery(
            'select teams.teamAvatar, teams.teamName, judgingTeamVerified.teamId, judgingTeamVerified.ApplicationId from teams, judgingTeamVerified where ApplicationStatus = \'等待审核\' and judgingTeamVerified.teamId=teams.teamId')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'teamname': i[1],
                'teamId': i[2],
                'ApplicationId': i[3]
            })
    elif type == 'treated':
        res = sql.executeQuery(
            'select teams.teamAvatar, teams.teamName, judgingTeamVerified.teamId, judgingTeamVerified.ApplicationId from teams, judgingTeamVerified where (ApplicationStatus = \'通过\' or ApplicationStatus = \'不通过\') and judgingTeamVerified.teamId=teams.teamId')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'teamname': i[1],
                'teamId': i[2],
                'ApplicationId': i[3],
            })
    elif type == 'all':
        res = sql.executeQuery(
            'select teams.teamAvatar, teams.teamName, judgingTeamVerified.teamId, judgingTeamVerified.ApplicationId from teams, judgingTeamVerified where judgingTeamVerified.teamId=teams.teamId')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'teamname': i[1],
                'teamId': i[2],
                'ApplicationId': i[3],
            })
    return jsonify({'status': 'success', 'data': result})

@judgingTeamOpApi.route('/api/judgingTeam/Approve', methods=['POST'])
def judgingTeamApprove():
    # 使用sessionId获取用户信息
    data = request.get_json()
    ApplicationId = data.get('ApplicationId', None)
    Cookies = request.headers.get('Cookies')
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    res = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    # 获得uid
    uid = res[0][0]
    # 判断申请是否存在
    if ApplicationId is None:
        return jsonify({'status': 'fail', 'message': '申请不存在'})
    res = sql.executeQuery(
        "select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and "
        "permissionGiven.uid = %s and TheRoleOfUsers.PermissionName = 'RoleChecker'",
        (uid,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '您的权限不足'})
    # 查看申请的详细信息
    res = sql.executeQuery(
        "select * from judgingTeamVerified where applicationId = %s and (ApplicationStatus = '等待审核' or "
        "ApplicationStatus = '通过' or ApplicationStatus = '不通过')",
        (ApplicationId,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '申请不存在'})
    # 修改申请状态
    sql.executeUpdate(
        "update judgingTeamVerified set ApplicationStatus = '通过' where applicationId = %s",
        (ApplicationId,)
    )
    return jsonify({'status': 'success', 'message': '操作成功'})


@judgingTeamOpApi.route('/api/judgingTeam/Reject', methods=['POST'])
def judgingTeamReject():
    # 使用sessionId获取用户信息
    data = request.get_json()
    ApplicationId = data.get('ApplicationId', None)
    RejectedReason = data.get('RejectedReason', None)
    Cookies = request.headers.get('Cookies')
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    res = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    # 获得uid
    uid = res[0][0]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        "select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and "
        "permissionGiven.uid = %s and TheRoleOfUsers.PermissionName = 'RoleChecker'",
        (uid,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看申请的详细信息
    res = sql.executeQuery(
        "select * from judgingTeamVerified where applicationId = %s and (ApplicationStatus = '等待审核' or "
        "ApplicationStatus = '通过' or ApplicationStatus = '不通过')",
        (ApplicationId,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    # 修改申请状态
    sql.executeUpdate(
        "update judgingTeamVerified set ApplicationStatus = '不通过', rejectedReason = %s where applicationId = %s",
        (RejectedReason, ApplicationId)
    )
    return jsonify({'status': 'success', 'message': '操作成功'})