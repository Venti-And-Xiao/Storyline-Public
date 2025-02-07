from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamMember = Blueprint('teamMember', __name__, template_folder='templates')

CORS(teamMember, supports_credentials=True)


# 查看团队成员
@teamMember.route('/api/team/members', methods=['GET'])
def team_member():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        uid = "-1"
    else:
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


# 删除团队成员
@teamMember.route('/api/team/members/delete', methods=['POST'])
def remove_team_member():
    data = request.get_json()
    teamId = data.get('teamId')
    uid = data.get('uid')
    token = request.cookies.get('token')
    if token is None:
        return {'status': 'failed', 'message': '请先登录'}
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    resultSet = sql.executeQuery("select * from users where uid = '" + uid + "'")
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '用户不存在'}
    TheUserUid = resultSet[0][0]
    IsTheUserInTeam = sql.executeQuery(
        "select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(
            TheUserUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '用户不在团队中'}
    resultSet = sql.executeQuery(
        "select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if uid == TheUserUid:
        return {'status': 'failed', 'message': '不能删除自己'}
