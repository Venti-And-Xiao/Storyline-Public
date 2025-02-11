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


storylineView = Blueprint('storylineView', __name__, template_folder='templates')

CORS(storylineView, supports_credentials=True)


def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False
    token = dict([i.split('=') for i in cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False


@storylineView.route('/api/storyline/list', methods=['GET'])
def list_storyline():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, users.name "
            "from Storyline_personal, Storyline, users "
            "where Storyline_personal.StorylineId = Storyline.StorylineId "
            "and Storyline_personal.uid = users.uid "
            "and Storyline_personal.uid = " + str(uid) + " and isInTrashBin = 0 "
                                                         "union "
                                                         "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName "
                                                         "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
                                                         "where Storyline_team.StorylineId   = Storyline.StorylineId "
                                                         "and Storyline_team.teamId = teams.teamId "
                                                         "and Storyline_team.teamId in ("
                                                         "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0"
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, users.name "
            "from Storyline_personal, Storyline, users "
            "where Storyline_personal.StorylineId = Storyline.StorylineId "
            "and Storyline_personal.uid = users.uid "
            "and Storyline_personal.uid = " + str(uid) + " and isInTrashBin = 0"
        )
    elif type == 'team':
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName "
            "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where Storyline_team.StorylineId = Storyline.StorylineId "
            "and Storyline_team.teamId = teams.teamId "
            "and Storyline_team.teamId in ("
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


@storylineView.route('/api/storylines/user/create', methods=['POST'])
def create_personal_storyline():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    StorylineName = data.get('StorylinesName')
    StorylineDescription = data.get('StorylinesDescription')
    cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    if StorylineName is None or StorylineDescription is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    resultSet = sql.executeQuery("select max(StorylineId) from Storyline")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        newStorylineId = 1
    else:
        newStorylineId = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into Storyline (StorylineId, StorylineName, StorylineDescription, cover) values (" + str(
            newStorylineId) + ", '" + StorylineName + "', '" + StorylineDescription + "', '" + cover + "')")
    sql.executeUpdate(
        "insert into Storyline_personal (uid, StorylineId) values (" + str(uid) + ", " + str(newStorylineId) + ")")
    return jsonify({'status': 'success', 'message': '创建成功'})
