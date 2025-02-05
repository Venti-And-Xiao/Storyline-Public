import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server import SQL
from server.config import db_config, db

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


teamList = Blueprint('teamList', __name__, template_folder='templates')

sql = SQL.DatabasePool(db, **db_config)

CORS(teamList, supports_credentials=True)


@teamList.route('/api/teams/list', methods=['GET'])
def list_team():
    Cookies = request.headers.get('Cookies')
    uid = request.args.get('uid')
    queryType = request.args.get('qt')
    if uid is None:
        if Cookies is None or len(Cookies) == 0:
            return jsonify({'status': 'failed', 'message': '未登录'})
        token = dict([i.split('=') for i in Cookies.split('; ')])['token']
        resultSet = sql.executeQuery(
            "select uid from OnlineUser where token = '" + token + "'")
        if len(resultSet) > 0:
            uid = resultSet[0][0]
        else:
            return jsonify({'status': 'failed', 'message': '未登录'})
    else:
        uid = int(uid)
    if queryType == 'all':
        resultSet = sql.executeQuery(
            "select teams.teamId, teams.teamName, creators.name, teamAvatar from teams, ThePermissionsOfTheUserInTheTeam, users as creators where ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and creators.uid = teams.teamCreatorId")
    elif queryType == 'joined':
        resultSet = sql.executeQuery(
            "select teams.teamId, teams.teamName, creators.name, teamAvatar from teams, ThePermissionsOfTheUserInTheTeam, users as creators where ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and creators.uid = teams.teamCreatorId and teamCreatorId != " + str(
                uid))
    elif queryType == 'created':
        resultSet = sql.executeQuery(
            "select teams.teamId, teams.teamName, creators.name, teamAvatar from teams, ThePermissionsOfTheUserInTheTeam, users as creators where ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and creators.uid = teams.teamCreatorId and teamCreatorId = " + str(
                uid))
    teamList = []
    for i in resultSet:
        teamList.append({'teamId': i[0], 'teamName': i[1], 'teamCreator': i[2], 'teamAvatar': i[3]})
    return jsonify({'status': 'success', 'teamList': teamList})
