import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTimezoneTime = utc_now.astimezone(pytz.timezone(timezone))


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


scriptView = Blueprint('scriptView', __name__, template_folder='templates')

CORS(scriptView, supports_credentials=True)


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


@scriptView.route('/api/scripts/list', methods=['GET'])
def list_script():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 0 "
                                                      "union "
                                                      "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName "
                                                      "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
                                                      "where script_team.ScriptId = Script.ScriptId "
                                                      "and script_team.teamId = teams.teamId "
                                                      "and script_team.teamId in ("
                                                      "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0"
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 0"
        )
    elif type == 'team':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName "
            "from script_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.StorylineId   = Script.StorylineId "
            "and script_team.teamId = teams.teamId "
            "and script_team.teamId in ("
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


@scriptView.route('/api/scripts/list/trash', methods=['GET'])
def list_script_trash():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 1 "
                                                      "union "
                                                      "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName "
                                                      "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
                                                      "where script_team.ScriptId = Script.ScriptId "
                                                      "and script_team.teamId = teams.teamId "
                                                      "and script_team.teamId in ("
                                                      "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1"
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 1"
        )
    elif type == 'team':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName "
            "from script_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.StorylineId   = Script.StorylineId "
            "and script_team.teamId = teams.teamId "
            "and script_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + ") and isInTrashBin = 1"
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


@scriptView.route('/api/scripts/user/create', methods=['POST'])
def create_personal_script():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    ScriptName = data.get('ScriptName')
    ScriptDescription = data.get('ScriptDescription')
    cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    if ScriptName is None or ScriptDescription is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    resultSet = sql.executeQuery("select max(ScriptId) from Script")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        newScriptId = 1
    else:
        newScriptId = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into Script (ScriptId, ScriptName, ScriptDescription, cover) values (" + str(
            newScriptId) + ", '" + ScriptName + "', '" + ScriptDescription + "', '" + cover + "')")
    sql.executeUpdate(
        "insert into script_personal (uid, ScriptId) values (" + str(uid) + ", " + str(newScriptId) + ")")
    return jsonify({'status': 'success', 'message': '创建成功'})


@scriptView.route('/api/scripts/user/delete', methods=['POST'])
def script_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from script_personal where ScriptId = " + str(script_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Script set isInTrashBin = 1 where ScriptId = " + str(script_id))
    return jsonify({'status': 'success'})


@scriptView.route('/api/scripts/user/restore', methods=['POST'])
def script_user_restore():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from script_personal where ScriptId = " + str(script_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Script set isInTrashBin = 0 where ScriptId = " + str(script_id))
    return jsonify({'status': 'success'})
