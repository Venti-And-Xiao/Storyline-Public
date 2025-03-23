from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamInfo = Blueprint('teamInfo', __name__, template_folder='templates')

CORS(teamInfo, supports_credentials=True)


@teamInfo.route('/api/team/teamInfo', methods=['GET'])
def team_info():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    res['isInTeam'] = False
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': 'Token无效'})
    if teamId is None:
        return jsonify({'status': 'failed', 'message': '未指定团队'})
    else:
        teamId = int(teamId)
    resultSet = sql.executeQuery(
        "select teams.teamName, teams.teamDescription, teams.teamAvatar, teams.theWechatOfTeam, teams.thePhoneOfTeam, teams.location, teams.theEmailOfTeam, teams.teamIntroduce from teams where teams.teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '团队不存在'}
    for i in resultSet:
        res['teamName'] = i[0]
        res['teamDescription'] = i[1]
        res['teamAvatar'] = i[2]
        res['theWechatOfTeam'] = i[3]
        res['thePhoneOfTeam'] = i[4]
        res['location'] = i[5]
        res['theEmailOfTeam'] = i[6]
        res['teamIntroduce'] = i[7]
        break
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName, ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.teamId = " + str(
            teamId))
    for i in resultSet:
        if i[1] == uid:
            res['permission'] = i[0]
            if res['permission'] in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人']:
                res['isAMemberOfTeam'] = True
            res['isInTeam'] = True
            break
    if not res['isInTeam']:
        return jsonify({'status': 'failed', 'message': '您不在团队中'})
    return jsonify({'status': 'success', 'teamInfo': res})


@teamInfo.route('/api/team/saveTeamInfo', methods=['POST'])
def save_team_info():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': 'Token无效'})
    if teamId is None:
        return jsonify({'status': 'failed', 'message': '未指定团队'})
    else:
        teamId = int(teamId)
    resultSet = sql.executeQuery(
        "select 1 from teams where teams.teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '团队不存在'}
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName, ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.teamId = " + str(
            teamId))
    res['isInTeamAndHasPermission'] = False
    for i in resultSet:
        if i[1] == uid and i[0] in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人']:
            res['permission'] = i[0]
            res['isInTeamAndHasPermission'] = True
            break
    if not res['isInTeamAndHasPermission']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    data = request.get_json()
    sql.executeUpdate(
        "update teams set teamAvatar = '" + str(data['teamAvatar']) + "', teamDescription = '" + str(data[
                                                                                                         'teamDescription']) + "', teamName = '" + str(
            data['teamName']) + "', theWechatOfTeam = '" + str(data['theWechatOfTeam']) + "', thePhoneOfTeam = '" + str(
            data['thePhoneOfTeam']) + "', location = '" + str(data['location']) + "', theEmailOfTeam = '" + str(
            data['theEmailOfTeam']) + "', teamIntroduce = '" + str(data['teamIntroduce']) + "' where teamId = " + str(
            teamId))
    return jsonify({'status': 'success', 'message': '保存成功'})
