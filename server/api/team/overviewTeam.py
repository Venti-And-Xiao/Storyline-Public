from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server import SQL
from server.config import db_config, db

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))

overviewTeam = Blueprint('overviewTeam', __name__, template_folder='templates')

sql = SQL.DatabasePool(db, **db_config)

CORS(overviewTeam, supports_credentials=True)


@overviewTeam.route('/api/team/overview', methods=['GET'])
def overview_team():
    res = {}
    Cookies = request.headers.get('Cookies')
    uid = request.args.get('uid')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        senderId = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    else:
        teamId = int(teamId)
    resultSet = sql.executeQuery(
        "select teams.teamName, teams.teamDescription, teams.teamAvatar from teams where teams.teamId = " + str(teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '团队不存在'}
    for (i) in resultSet:
        res['teamName'] = i[0]
        res['teamDescription'] = i[1]
        res['teamAvatar'] = i[2]
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.permission from ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = " + str(teamId))
    if len(resultSet) == 0:
        res['isInTeam'] = False
    else:
        res['isInTeam'] = True
        res['permission'] = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select count(*) from ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.teamId = " + str(
            teamId))
    res['memberCount'] = resultSet[0][0]
    if res['isInTeam']:
        resultSet = sql.executeQuery(
            "select count(storyboardId) from storyboards, storyboard_team where storyboard_team.storyboardId = storyboards.storyboardId and storyboard_team.teamId = " + str(
                teamId))
        res['storyboardCountAll'] = resultSet[0][0]
        # 统计进行中的storyboard
        resultSet = sql.executeQuery(
            "select count(storyboardId) from storyboards, storyboard_team where storyboard_team.storyboardId = storyboards.storyboardId and storyboard_team.teamId = " + str(
                teamId) + " and isFinished = 0")
        res['storyboardCountDoing'] = resultSet[0][0]
        # 统计已完成的storyboard
        resultSet = sql.executeQuery(
            "select count(storyboardId) from storyboards, storyboard_team where storyboard_team.storyboardId = storyboards.storyboardId and storyboard_team.teamId = " + str(
                teamId) + " and isFinished = 1")
        res['storyboardCountDone'] = resultSet[0][0]
    else:
        # 统计公开的storyboard
        resultSet = sql.executeQuery(
            "select count(storyboardId) from storyboards, storyboard_team where storyboard_team.storyboardId = storyboards.storyboardId and storyboard_team.teamId = " + str(
                teamId) + " and isPublic = 1")
        res['storyboardCountAll'] = resultSet[0][0]
        # 统计进行中的storyboard
        resultSet = sql.executeQuery(
            "select count(storyboardId) from storyboards, storyboard_team where storyboard_team.storyboardId = storyboards.storyboardId and storyboard_team.teamId = " + str(
                teamId) + " and isPublic = 1 and isFinished = 0")
        res['storyboardCountDoing'] = resultSet[0][0]
        # 统计已完成的storyboard
        resultSet = sql.executeQuery(
            "select count(storyboardId) from storyboards, storyboard_team where storyboard_team.storyboardId = storyboards.storyboardId and storyboard_team.teamId = " + str(
                teamId) + " and isPublic = 1 and isFinished = 1")
        res['storyboardCountDone'] = resultSet[0][0]
    return {'status': 'success', 'team': res}
