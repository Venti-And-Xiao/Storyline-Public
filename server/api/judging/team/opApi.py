from flask import Blueprint, app, request, jsonify
from flask_cors import CORS

from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingTeamOpApi = Blueprint('judgingTeamOpApi', __name__, template_folder='templates')
CORS(judgingTeamOpApi, supports_credentials=True)

def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False, None
    token = dict([i.split('=') for i in cookies.split('; ')]).get('token', None)
    if token is None:
        return False, None
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False, None

@judgingTeamOpApi.route('/api/judgingTeam/list', methods=['GET'])
def judgingTeamList():
    # 使用sessionId获取用户信息
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录账号'})
    res = sql.executeQuery(
        'select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = "' + str(uid) + '" and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '您的权限不足'})
    # 查看申请的详细信息
    if type == 'untreated':
        res = sql.executeQuery(
            'select teams.teamAvatar, teams.teamName, judgingTeamVerified.theCreatorsOfTeam, judgingTeamVerified.teamDescription, judgingTeamVerified.teamId from teams, judgingTeamVerified where ApplicationStatus = \'等待审核\' and judgingTeamVerified.teamId=teams.teamId')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'teamname': i[1],
                'theCreatorsOfTeam': i[2],
                'teamDescription': i[3],
                'teamId': i[4]
            })
    elif type == 'treated':
        res = sql.executeQuery(
            'select teams.teamAvatar, teams.teamName, judgingTeamVerified.theCreatorsOfTeam, judgingTeamVerified.teamDescription, judgingTeamVerified.teamDescription, judgingTeamVerified.teamId from teams, judgingTeamVerified where (ApplicationStatus = \'通过\' or ApplicationStatus = \'不通过\') and judgingTeamVerified.teamId=teams.teamId')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'teamname': i[1],
                'theCreatorsOfTeam': i[2],
                'teamDescription': i[3],
                'teamId': i[4]
            })
    elif type == 'all':
        res = sql.executeQuery(
            'select teams.teamAvatar, teams.teamName, judgingTeamVerified.theCreatorsOfTeam, judgingTeamVerified.teamDescription from teams, judgingTeamVerified, judgingTeamVerified.teamDescription, judgingTeamVerified.teamId where judgingTeamVerified.teamId=teams.teamId')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'teamname': i[1],
                'theCreatorsOfTeam': i[2],
                'teamDescription': i[3],
                'teamId':i[4]
            })
    return jsonify({'status': 'success', 'data': result})