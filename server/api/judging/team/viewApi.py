from flask import Blueprint, request, jsonify

from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingTeamViewApi = Blueprint('judgingTeamViewApi', __name__, template_folder='templates')

# 查看申请的详细信息
@judgingTeamViewApi.route('/api/judgingTeam/ApplicationDetail', methods=['POST'])
def judgingTeamDetail():
    data = request.get_json()
    ApplicationId = data.get('ApplicationId')
    print(ApplicationId)
    # 使用sessionId获取用户信息
    Cookies = request.headers.get('Cookies')
    token = dict([i.split('=') for i in Cookies.split('; ')]).get('token', None)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    res = sql.executeQuery('select uid from OnlineUser where token = \'' + token + '\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    myid = res[0][0]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        'select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = ' + str(myid) + ' and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看申请的详细信息
    res = sql.executeQuery(
        'select judgingTeamVerified.applicationId, judgingTeamVerified.teamId, teams.teamName, teams.teamAvatar, judgingTeamVerified.ApplicationStatus, judgingTeamVerified.rejectedReason, judgingTeamVerified.theCreatorsOfTeam, judgingTeamVerified.teamDescription, judgingTeamVerified.RepresentativeWorksOfTeam, judgingTeamVerified.theHistoryOfTheTeam, judgingTeamVerified.SocialMediaOfTheTeam, ' +
        'teams.theEmailOfTeam, teams.theWechatOfTeam, teams.location, teams.thePhoneOfTeam ' +
        'from judgingTeamVerified, teams where ApplicationId = ' + ApplicationId +' and judgingTeamVerified.teamId = teams.teamId')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    print(res)
    return jsonify({'status': 'success',
                    'data': {
                        'applicationId': res[0][0],
                        'teamId': res[0][1],
                        'teamName': res[0][2],
                        'teamAvatar': res[0][3],
                        'ApplicationStatus': res[0][4],
                        'rejectedReason': res[0][5],
                        'theCreatorsOfTeam': res[0][6],
                        'teamDescription': res[0][7],
                        'RepresentativeWorksOfTeam': res[0][8],
                        'theHistoryOfTheTeam': res[0][9],
                        'SocialMediaOfTheTeam': res[0][10],
                        'theEmailOfTeam': res[0][11],
                        'theWechatOfTeam':res[0][12],
                        'location':res[0][13],
                        'thePhoneOfTeam':res[0][14]
                    }
                })


# 查看本团队的申请
@judgingTeamViewApi.route('/api/judgingTeam/MyApplicationList', methods=['GET'])
def judgingTeamMyApplication():
    # 使用sessionId获取用户信息
    teamId = request.args.get('teamId')
    # 判断用户是否登录
    token = request.cookies.get('token')
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlineUser where token = ' + token)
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
