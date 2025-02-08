import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server.SQL import sql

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
            "and storyboard_personal.uid = " + str(uid) + " and isInTrashBin = 0 "
                                                          "union "
                                                          "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName "
                                                          "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
                                                          "where storyboard_team.StoryboardId = storyboard.StoryboardId "
                                                          "and storyboard_team.teamId = teams.teamId "
                                                          "and storyboard_team.teamId in ("
                                                          "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0"
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrashBin = 0"
        )
    elif type == 'team':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName "
            "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
            "where storyboard_team.storyboardId = storyboard.storyboardId "
            "and storyboard_team.teamId = teams.teamId "
            "and storyboard_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + ") and isInTrashBin = 0"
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


@storyboardView.route('/api/storyboard/user/create', methods=['POST'])
def storyboard_user_create():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    StoryboardName = data.get('StoryboardName')
    StoryboardDescription = data.get('StoryboardDescription', '')
    Cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': 'token失效'})
    resultSet = sql.executeQuery("select max(StoryboardId) from storyboard")
    if resultSet[0][0] is None:
        new_id = 1
    else:
        new_id = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into storyboard (StoryboardId, StoryboardName, StoryboardDescription, cover) values (" + str(
            new_id) + ", '" + StoryboardName + "', '" + StoryboardDescription + "', '" + Cover + "')")
    sql.executeUpdate(
        "insert into storyboard_personal (StoryboardId, uid) values (" + str(new_id) + ", " + str(uid) + ")")
    return jsonify({'status': 'success'})
