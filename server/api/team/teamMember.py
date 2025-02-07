from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server.SQL import sql

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))

teamMember = Blueprint('teamMember', __name__, template_folder='templates')

CORS(teamMember, supports_credentials=True)


@teamMember.route('/api/team/members', methods=['GET'])
def overview_team():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    else:
        teamId = int(teamId)
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName, ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.teamId = " + str(
            teamId))
    res['isInTeam'] = False
    for i in resultSet:
        if i[1] == uid:
            res['permission'] = i[0]
            res['isInTeam'] = True
            break
    if not res['isInTeam']:
        resultSet = sql.executeQuery(
            "select users.uid, users.username, users.name, users.phone, users.Wechat, ThePermissionsOfTheUserInTheTeam.PermissionName, users.isVerified from ThePermissionsOfTheUserInTheTeam, users where ThePermissionsOfTheUserInTheTeam.uid = users.uid and ThePermissionsOfTheUserInTheTeam.teamId = " + str(
                teamId) + " and showYouInThisTeam = 1")
        res1 = []
        for i in resultSet:
            res1.append({
                'uid': i[0],
                'username': i[1],
                'name': i[2],
                'phone': "保密",
                'Wechat': "保密",
                'permission': i[5],
                'isVerified': i[6]
            })
    else:
        resultSet = sql.executeQuery(
            "select users.uid, users.username, users.name, users.phone, users.Wechat, ThePermissionsOfTheUserInTheTeam.PermissionName, users.isVerified from ThePermissionsOfTheUserInTheTeam, users where ThePermissionsOfTheUserInTheTeam.uid = users.uid and ThePermissionsOfTheUserInTheTeam.teamId = " + str(
                teamId))
        res1 = []
        for i in resultSet:
            res1.append({
                'uid': i[0],
                'username': i[1],
                'name': i[2],
                'phone': i[3],
                'Wechat': i[4],
                'permission': i[5],
                'isVerified': i[6]
            })
    return {'status': 'success', 'data': res1}
