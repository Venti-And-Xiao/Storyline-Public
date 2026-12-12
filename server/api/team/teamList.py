from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify

from server import SQL
from server.sessions import local_now, session_token
from server.config import db_config, db
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamList = Blueprint('teamList', __name__, template_folder='templates')

sql = SQL.DatabasePool(db, **db_config)


@teamList.route('/api/teams/list', methods=['GET'])
def list_team():
    Cookies = request.headers.get('Cookies')
    uid = request.args.get('uid')
    queryType = request.args.get('qt')
    if uid is None:
        if Cookies is None or len(Cookies) == 0:
            return jsonify({'status': 'failed', 'message': '未登录'})
        token = session_token(Cookies)
        resultSet = sql.executeQuery(
            "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if len(resultSet) > 0:
            uid = resultSet[0][0]
        else:
            return jsonify({'status': 'failed', 'message': '未登录'})
    else:
        uid = int(uid)
    if queryType == 'all':
        resultSet = sql.executeQuery(
            "select teams.teamId, teams.teamName, creators.name, teamAvatar from teams, "
            "ThePermissionsOfTheUserInTheTeam, users as creators where ThePermissionsOfTheUserInTheTeam.uid = %s "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and creators.uid = teams.teamCreatorId",
            (uid,)
        )
    elif queryType == 'joined':
        resultSet = sql.executeQuery(
            "select teams.teamId, teams.teamName, creators.name, teamAvatar from teams, "
            "ThePermissionsOfTheUserInTheTeam, users as creators where ThePermissionsOfTheUserInTheTeam.uid = %s "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and creators.uid = teams.teamCreatorId "
            "and teamCreatorId != %s",
            (uid, uid)
        )
    elif queryType == 'created':
        resultSet = sql.executeQuery(
            "select teams.teamId, teams.teamName, creators.name, teamAvatar from teams, "
            "ThePermissionsOfTheUserInTheTeam, users as creators where ThePermissionsOfTheUserInTheTeam.uid = %s "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and creators.uid = teams.teamCreatorId "
            "and teamCreatorId = %s",
            (uid, uid)
        )
    teamList = []
    for i in resultSet:
        teamList.append({'teamId': i[0], 'teamName': i[1], 'teamCreator': i[2], 'teamAvatar': i[3]})
    return jsonify({'status': 'success', 'teamList': teamList})


@teamList.route('/api/teams/create', methods=['POST'])
def create_team():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    teamName = data.get('teamName')
    teamDescription = data.get('teamDescription')
    if teamName is None or teamDescription is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    resultSet = sql.executeQuery(
        "select max(teamId) from teams")
    if resultSet[0][0] is None:
        teamId = 0
    else:
        teamId = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into teams (teamId, teamName, teamDescription, teamCreatorId) values (%s, %s, %s, %s)",
        (teamId, teamName, teamDescription, uid)
    )
    sql.executeUpdate(
        "insert into ThePermissionsOfTheUserInTheTeam (teamId, uid, PermissionName) values (%s, %s, '剧组管理员')",
        (teamId, uid)
    )
    return jsonify({'status': 'success', 'message': '创建成功'})


@teamList.route('/api/teams/delete', methods=['POST'])
def delete_team():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    teamId = data.get('teamId')
    if teamId is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    resultSet = sql.executeQuery("select teamCreatorId from teams where teamId = %s", (teamId,))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '团队不存在'})
    if resultSet[0][0] != uid:
        return jsonify({'status': 'failed', 'message': '目前只有团队创建者可以删除团队'})
    sql.executeUpdate("delete from ThePermissionsOfTheUserInTheTeam where teamId = %s", (teamId,))
    sql.executeUpdate("delete from teams where teamId = %s", (teamId,))
    return jsonify({'status': 'success', 'message': '删除成功'})

@teamList.route('/api/teams/search', methods=['POST'])
def search_team():
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct teamId, teamName, teamAvatar from teams where teamName LIKE %s",
        (f"%{keyword}%",)
    )
    result = []
    for i in resultSet:
        result.append({
            'teamId': i[0],
            'teamName': i[1],
            'teamAvatar': i[2],
        })
    return jsonify({'status': 'success', 'result': result})