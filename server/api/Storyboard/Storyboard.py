import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server import SQL
from server.config import db_config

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


storyboardView = Blueprint('storyboardView', __name__, template_folder='templates')

sql = SQL.DatabasePool('StorylineWeb', **db_config)

CORS(storyboardView, supports_credentials=True)


@storyboardView.route('/api/storyboard/list', methods=['GET'])
def list_storyboard():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrushBin = 0 "
                                                          "union "
                                                          "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName "
                                                          "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
                                                          "where storyboard_team.StoryboardId = storyboard.StoryboardId "
                                                          "and storyboard_team.teamId = teams.teamId "
                                                          "and storyboard_team.teamId in ("
                                                          "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrushBin = 0"
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrushBin = 0"
        )
    elif type == 'team':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName "
            "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam"
            "where storyboard_team.storyboardId = storyboard.storyboardId "
            "and storyboard_team.teamId = teams.teamId "
            "and storyboard_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + ") and isInTrushBin = 0"
        )
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    res = []
    for i in resultSet:
        res.append({
            'id': i[0],
            'name': i[1],
            'description': i[2],
            'image': i[3],
            'owner': i[4]
        })
    return jsonify({'status': 'success', 'data': res})
