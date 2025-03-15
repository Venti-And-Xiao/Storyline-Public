import base64
import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone(timezone))


def Base64(original_string):
    encoded_bytes = base64.b64encode(original_string.encode("utf-8"))
    encoded_string = encoded_bytes.decode("utf-8")
    return encoded_string


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False, None
    token = dict([i.split('=') for i in cookies.split('; ')]).get('token', None)
    if token is None:
        return False, None
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False, None


storyboardView = Blueprint('storyboardView', __name__, template_folder='templates')

CORS(storyboardView, supports_credentials=True)


@storyboardView.route('/api/storyboard/list', methods=['GET'])
def list_storyboard():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    teamId = request.args.get('teamId')
    status = request.args.get('status')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录账号，无法查看分镜表列表'})
    if type == 'all' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name, 'personal', true "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrashBin = 0 "
                                                          "union "
                                                          "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                                                          "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
                                                          "where storyboard_team.StoryboardId = storyboard.StoryboardId "
                                                          "and storyboard_team.teamId = teams.teamId "
                                                          "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
                                                          "and storyboard_team.teamId in ("
                                                          "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'personal' and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name, 'personal', true "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrashBin = 0"
        )
    elif type == 'team' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
            "where storyboard_team.storyboardId = storyboard.storyboardId "
            "and storyboard_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
            "and storyboard_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
            "where storyboard_team.storyboardId = storyboard.storyboardId "
            "and storyboard_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
            "and storyboard_team.teamId = " + str(
                teamId) + " and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None and status is not None:
        if status == 'doing':
            resultSet = sql.executeQuery(
                "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
                "where storyboard_team.storyboardId = storyboard.storyboardId "
                "and storyboard_team.teamId = teams.teamId "
                "and storyboard_team.teamId = teams.teamId "
                "and storyboard_team.teamId = " + str(
                    teamId) + " and isInTrashBin = 0 and isFinished = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                    uid)
            )
        elif status == 'done':
            resultSet = sql.executeQuery(
                "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
                "where storyboard_team.storyboardId = storyboard.storyboardId "
                "and storyboard_team.teamId = teams.teamId "
                "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
                "and storyboard_team.teamId = " + str(
                    teamId) + " and isInTrashBin = 0 and isFinished = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                    uid)
            )
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    res = []
    for i in resultSet:
        if i[5] == 'personal':
            res.append({
                'id': i[0],
                'name': i[1],
                'description': i[2],
                'image': i[3],
                'owner': i[4],
                'type': i[5],
                'isOwner': False if i[6] == 0 else True,
                'isInTrash': False
            })
        else:
            if i[6] in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人']:
                res.append({
                    'id': i[0],
                    'name': i[1],
                    'description': i[2],
                    'image': i[3],
                    'owner': i[4],
                    'type': i[5],
                    'PermissionName': i[6],
                    'isAdminInTeam': True,
                    'isInTrash': False
                })
            else:
                res.append({
                    'id': i[0],
                    'name': i[1],
                    'description': i[2],
                    'image': i[3],
                    'owner': i[4],
                    'type': i[5],
                    'PermissionName': i[6],
                    'isAdminInTeam': False,
                    'isInTrash': False
                })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/list/trash', methods=['GET'])
def list_storyboard_trash():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    teamId = request.args.get('teamId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name, 'personal', true "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrashBin = 1 "
                                                          "union "
                                                          "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                                                          "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
                                                          "where storyboard_team.StoryboardId = storyboard.StoryboardId "
                                                          "and storyboard_team.teamId = teams.teamId "
                                                          "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
                                                          "and storyboard_team.teamId in ("
                                                          "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, users.name, 'personal', true "
            "from storyboard_personal, storyboard, users "
            "where storyboard_personal.StoryboardId = storyboard.StoryboardId "
            "and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = " + str(uid) + " and isInTrashBin = 1"
        )
    elif type == 'team' and teamId is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
            "where storyboard_team.storyboardId = storyboard.storyboardId "
            "and storyboard_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
            "and storyboard_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam "
            "where storyboard_team.storyboardId = storyboard.storyboardId "
            "and storyboard_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId "
            "and storyboard_team.teamId = " + str(
                teamId) + " and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    res = []
    for i in resultSet:
        if i[5] == 'personal':
            res.append({
                'id': i[0],
                'name': i[1],
                'description': i[2],
                'image': i[3],
                'owner': i[4],
                'type': i[5],
                'isOwner': False if i[6] == 0 else True,
                'isInTrash': True
            })
        else:
            if i[6] in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人']:
                res.append({
                    'id': i[0],
                    'name': i[1],
                    'description': i[2],
                    'image': i[3],
                    'owner': i[4],
                    'type': i[5],
                    'PermissionName': i[6],
                    'isAdminInTeam': True,
                    'isInTrash': True
                })
            else:
                res.append({
                    'id': i[0],
                    'name': i[1],
                    'description': i[2],
                    'image': i[3],
                    'owner': i[4],
                    'type': i[5],
                    'PermissionName': i[6],
                    'isAdminInTeam': False,
                    'isInTrash': True
                })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/user/create', methods=['POST'])
def storyboard_user_create():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    StoryboardName = data.get('StoryboardName')
    if StoryboardName is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    StoryboardDescription = data.get('StoryboardDescription', '')
    Cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select max(StoryboardId) from storyboard")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        new_id = 1
    else:
        new_id = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into storyboard (StoryboardId, StoryboardName, StoryboardDescription, cover) values (" + str(
            new_id) + ", '" + StoryboardName + "', '" + StoryboardDescription + "', '" + Cover + "')")
    sql.executeUpdate(
        "insert into storyboard_personal (StoryboardId, uid) values (" + str(new_id) + ", " + str(uid) + ")")
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/create', methods=['POST'])
def storyboard_team_create():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    StoryboardName = data.get('StoryboardName')
    StoryboardDescription = data.get('StoryboardDescription')
    teamId = data.get('teamId')
    Cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    if StoryboardName is None or StoryboardDescription is None or teamId is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    resultSet = sql.executeQuery("select max(StoryboardId) from storyboard")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        new_id = 1
    else:
        new_id = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into storyboard (StoryboardId, StoryboardName, StoryboardDescription, cover) values (" + str(
            new_id) + ", '" + StoryboardName + "', '" + StoryboardDescription + "', '" + Cover + "')")
    sql.executeUpdate(
        "insert into storyboard_team (StoryboardId, teamId) values (" + str(new_id) + ", " + str(teamId) + ")")
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/user/delete', methods=['POST'])
def storyboard_user_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update storyboard set isInTrashBin = 1 where StoryboardId = " + str(storyboard_id))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/delete', methods=['POST'])
def storyboard_team_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select teamId from storyboard_team where storyboardId = " + str(storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不存在当前剧组中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate(
        "update storyboard set isInTrashBin = 1 where StoryboardId = " + str(storyboard_id))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/user/restore', methods=['POST'])
def storyboard_user_recover():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update storyboard set isInTrashBin = 0 where StoryboardId = " + str(storyboard_id))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/restore', methods=['POST'])
def storyboard_team_recover():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select teamId from storyboard_team where storyboardId = " + str(storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不存在当前剧组中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate(
        "update storyboard set isInTrashBin = 0 where StoryboardId = " + str(storyboard_id))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/user/storyboardInfo', methods=['GET'])
def storyboard_info():
    cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    else:
        storyboard_id = int(storyboard_id)
    resultSet = sql.executeQuery(
        "select storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, storyboard.isInTrashBin, storyboard.isFinished, storyboard.isPublic "
        "from storyboard, storyboard_personal "
        "where storyboard.StoryboardId = storyboard_personal.StoryboardId and storyboard_personal.uid = " + str(
            uid) + " and storyboard.StoryboardId = " + str(storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该分镜表不存在'})
    res = {}
    for i in resultSet:
        res['StoryboardId'] = storyboard_id
        res['StoryboardName'] = i[0]
        res['StoryboardDescription'] = i[1]
        res['coverUrl'] = i[2]
        res['isInTrashBin'] = (i[3] == 1)
        res['isFinished'] = (i[4] == 1)
        res['isPublic'] = (i[5] == 1)
        break
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) > 0:
        res['isOwner'] = True
    else:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/team/storyboardInfo', methods=['GET'])
def storyboard_team_info():
    Cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId')
    isLogin, uid = verifyUserLogin(Cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    storyboard_id = int(storyboard_id)
    resultSet = sql.executeQuery(
        "select storyboard_team.teamId from ThePermissionsOfTheUserInTheTeam, storyboard_team where ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = storyboard_team.teamId and storyboard_team.storyboardId = " + str(
            storyboard_id))
    teamId = resultSet[0][0]
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是剧组的成员'})
    resultSet = sql.executeQuery(
        "select storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, storyboard.isInTrashBin, storyboard.isFinished, storyboard.isPublic "
        "from storyboard, storyboard_team "
        "where storyboard.StoryboardId = storyboard_team.StoryboardId and storyboard_team.teamId = " + str(
            teamId) + " and storyboard.StoryboardId = " + str(storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该分镜表不存在'})
    res = {}
    for i in resultSet:
        res['StoryboardId'] = storyboard_id
        res['StoryboardName'] = i[0]
        res['StoryboardDescription'] = i[1]
        res['coverUrl'] = i[2]
        res['isInTrashBin'] = (i[3] == 1)
        res['isFinished'] = (i[4] == 1)
        res['isPublic'] = (i[5] == 1)
        break
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/user/updateStoryboardInfo', methods=['POST'])
def update_storyboard_info():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    StoryboardName = data.get('StoryboardName')
    StoryboardDescription = data.get('StoryboardDescription', '')
    Cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    isInTrashBin = data.get('isInTrashBin', False)
    isFinished = data.get('isFinished', False)
    isPublic = data.get('isPublic', False)
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update storyboard set StoryboardName = '" + StoryboardName + "', StoryboardDescription = '" + StoryboardDescription + "', cover = '" + Cover + "', isInTrashBin = " + str(
            isInTrashBin) + ", isFinished = " + str(isFinished) + ", isPublic = " + str(
            isPublic) + " where StoryboardId = " + str(
            storyboard_id))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/updateStoryboardInfo', methods=['POST'])
def update_storyboard_info_team():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    StoryboardName = data.get('StoryboardName')
    StoryboardDescription = data.get('StoryboardDescription', '')
    Cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    isInTrashBin = data.get('isInTrashBin', False)
    isFinished = data.get('isFinished', False)
    isPublic = data.get('isPublic', False)
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select teamId from storyboard_team where storyboardId = " + str(storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不存在当前剧组中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate(
        "update storyboard set StoryboardName = '" + StoryboardName + "', StoryboardDescription = '" + StoryboardDescription + "', cover = '" + Cover + "', isInTrashBin = " + str(
            isInTrashBin) + ", isFinished = " + str(isFinished) + ", isPublic = " + str(
            isPublic) + " where StoryboardId = " + str(
            storyboard_id))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/user/insertStoryboardNode', methods=['POST'])
def insert_storyboard_node():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = int(data.get('StoryboardId'))  # 剧本ID（非空）
    try:
        ShotNumber = data.get('ShotNumber')  # 镜头号（非空）
    except Exception as e:
        return jsonify({'status': 'failed', 'message': '镜头号格式错误'})
    CameraMotion = data.get('CameraMotion')  # 镜头运动（非空）
    Shots = data.get('Shots')  # 镜头景别（非空）
    LengthOfTime = data.get('LengthOfTime')  # 镜头时长（非空）
    Music = data.get('Music', '')
    DescriptionOfTheShots = data.get('DescriptionOfTheShots', '')
    HumanAudio = data.get('HumanAudio', '')
    VideoUrl = data.get('VideoUrl', '')
    precursor = data.get('precursor')

    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})

    if ShotNumber is None:
        return jsonify({'status': 'failed', 'message': '镜头号不可为空'})
    if CameraMotion is None:
        return jsonify({'status': 'failed', 'message': '镜头运动不可为空'})
    if Shots is None:
        return jsonify({'status': 'failed', 'message': '镜头景别不可为空'})
    if LengthOfTime is None:
        return jsonify({'status': 'failed', 'message': '镜头时长不可为空'})
    if precursor is None:
        return jsonify({'status': 'failed', 'message': '未指定后继节点'})

    StoryboardNodeId = calculate_md5(
        Base64(str(storyboard_id)) + Base64(str(ShotNumber)) + Base64(str(CameraMotion)) + Base64(str(Shots)) + Base64(
            str(LengthOfTime)) + Base64(str(Music)) + Base64(str(DescriptionOfTheShots)) + Base64(
            str(HumanAudio)) + Base64(str(VideoUrl)) + Base64(str(precursor)))

    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})

    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})

    if precursor == '-1':
        # 标明这个结点因当插在最前面，但是这分为两种情况：
        # 1. 这个剧本还没有任何结点
        # 2. 这个剧本已经有了结点
        resultSet = sql.executeQuery(
            "select StoryboardNodeId from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and precursor = '-1'")
        if len(resultSet) == 0:
            # 这个剧本还没有任何结点
            sql.executeUpdate(
                "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) VALUES (" + str(
                    storyboard_id) + ", '" + StoryboardNodeId + "', '" + str(
                    ShotNumber) + "', '" + CameraMotion + "', '" + Shots + "', '" + LengthOfTime + "', '" + Music + "', '" + DescriptionOfTheShots + "', '" + HumanAudio + "', '" + VideoUrl + "', '-1', '-1')")
        else:
            # 这个剧本已经有了结点
            old_first_node_id = resultSet[0][0]
            sql.executeUpdate(
                "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) VALUES (" + str(
                    storyboard_id) + ", '" + StoryboardNodeId + "', '" + str(
                    ShotNumber) + "', '" + CameraMotion + "', '" + Shots + "', '" + LengthOfTime + "', '" + Music + "', '" + DescriptionOfTheShots + "', '" + HumanAudio + "', '" + VideoUrl + "', '-1', '" + old_first_node_id + "')")
            sql.executeUpdate(
                "update storyboardNodes set precursor = '" + StoryboardNodeId + "' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + old_first_node_id + "'")
    else:
        # 标明这个结点不是第一个结点
        resultSet = sql.executeQuery(
            "select 1 from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + precursor + "'")
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '前驱结点不存在'})
        # 找到前驱结点的后继结点
        resultSet = sql.executeQuery(
            "select successor from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + precursor + "'")
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '前驱结点不存在'})
        old_successor_node_id = resultSet[0][0]
        sql.executeUpdate(
            "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) VALUES (" + str(
                storyboard_id) + ", '" + StoryboardNodeId + "', '" + str(
                ShotNumber) + "', '" + CameraMotion + "', '" + Shots + "', '" + LengthOfTime + "', '" + Music + "', '" + DescriptionOfTheShots + "', '" + HumanAudio + "', '" + VideoUrl + "', '" + precursor + "', '" + old_successor_node_id + "')")
        sql.executeUpdate(
            "update storyboardNodes set successor = '" + StoryboardNodeId + "' where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + precursor + "'")
        sql.executeUpdate(
            "update storyboardNodes set precursor = '" + StoryboardNodeId + "' where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + old_successor_node_id + "'")
    resultSet = sql.executeQuery(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id))
    res = []
    for i in resultSet:
        res.append({
            'StoryboardNodeId': i[0],
            'ShotNumber': i[1],
            'CameraMotion': i[2],
            'Shots': i[3],
            'LengthOfTime': i[4],
            'Music': i[5],
            'DescriptionOfTheShots': i[6],
            'HumanAudio': i[7],
            'VideoUrl': i[8],
            'precursor': i[9],
            'successor': i[10]
        })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/team/insertStoryboardNode', methods=['POST'])
def insert_storyboard_node_team():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = int(data.get('StoryboardId'))  # 剧本ID（非空）
    ShotNumber = data.get('ShotNumber')  # 镜头号（非空）
    CameraMotion = data.get('CameraMotion')  # 镜头运动（非空）
    Shots = data.get('Shots')  # 镜头景别（非空）
    LengthOfTime = data.get('LengthOfTime')  # 镜头时长（非空）
    Music = data.get('Music', '')
    DescriptionOfTheShots = data.get('DescriptionOfTheShots', '')
    HumanAudio = data.get('HumanAudio', '')
    VideoUrl = data.get('VideoUrl', '')
    precursor = data.get('precursor')

    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam, storyboard_team where ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = storyboard_team.teamId and storyboard_team.storyboardId = " + str(
            storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是剧组的成员'})

    elif resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                 '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    if ShotNumber is None:
        return jsonify({'status': 'failed', 'message': '镜头号不可为空'})
    if CameraMotion is None:
        return jsonify({'status': 'failed', 'message': '镜头运动不可为空'})
    if Shots is None:
        return jsonify({'status': 'failed', 'message': '镜头景别不可为空'})
    if LengthOfTime is None:
        return jsonify({'status': 'failed', 'message': '镜头时长不可为空'})
    if precursor is None:
        return jsonify({'status': 'failed', 'message': '分镜结点不可指定前驱结点'})
    StoryboardNodeId = calculate_md5(
        Base64(str(storyboard_id)) + Base64(str(ShotNumber)) + Base64(str(CameraMotion)) + Base64(str(Shots)) + Base64(
            str(LengthOfTime)) + Base64(str(Music)) + Base64(str(DescriptionOfTheShots)) + Base64(
            str(HumanAudio)) + Base64(str(VideoUrl)) + Base64(str(precursor)))
    if precursor is None:
        return jsonify({'status': 'failed', 'message': '未指定后继节点'})

    if precursor == '-1':
        # 标明这个结点因当插在最前面，但是这分为两种情况：
        # 1. 这个剧本还没有任何结点
        # 2. 这个剧本已经有了结点
        resultSet = sql.executeQuery(
            "select StoryboardNodeId from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and precursor = '-1'")
        if len(resultSet) == 0:
            # 这个剧本还没有任何结点
            sql.executeUpdate(
                "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) VALUES (" + str(
                    storyboard_id) + ", '" + StoryboardNodeId + "', '" + str(
                    ShotNumber) + "', '" + CameraMotion + "', '" + Shots + "', '" + LengthOfTime + "', '" + Music + "', '" + DescriptionOfTheShots + "', '" + HumanAudio + "', '" + VideoUrl + "', '-1', '-1')")
        else:
            # 这个剧本已经有了结点
            old_first_node_id = resultSet[0][0]
            sql.executeUpdate(
                "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) VALUES (" + str(
                    storyboard_id) + ", '" + StoryboardNodeId + "', '" + str(
                    ShotNumber) + "', '" + CameraMotion + "', '" + Shots + "', '" + LengthOfTime + "', '" + Music + "', '" + DescriptionOfTheShots + "', '" + HumanAudio + "', '" + VideoUrl + "', '-1', '" + old_first_node_id + "')")
            sql.executeUpdate(
                "update storyboardNodes set precursor = '" + StoryboardNodeId + "' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + old_first_node_id + "'")
    else:
        # 标明这个结点不是第一个结点
        resultSet = sql.executeQuery(
            "select 1 from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + precursor + "'")
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '前驱结点不存在'})
        # 找到前驱结点的后继结点
        resultSet = sql.executeQuery(
            "select successor from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + precursor + "'")
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '前驱结点不存在'})
        old_successor_node_id = resultSet[0][0]
        sql.executeUpdate(
            "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) VALUES (" + str(
                storyboard_id) + ", '" + StoryboardNodeId + "', '" + str(
                ShotNumber) + "', '" + CameraMotion + "', '" + Shots + "', '" + LengthOfTime + "', '" + Music + "', '" + DescriptionOfTheShots + "', '" + HumanAudio + "', '" + VideoUrl + "', '" + precursor + "', '" + old_successor_node_id + "')")
        sql.executeUpdate(
            "update storyboardNodes set successor = '" + StoryboardNodeId + "' where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + precursor + "'")
        sql.executeUpdate(
            "update storyboardNodes set precursor = '" + StoryboardNodeId + "' where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + old_successor_node_id + "'")
    resultSet = sql.executeQuery(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id))
    res = []
    for i in resultSet:
        res.append({
            'StoryboardNodeId': i[0],
            'ShotNumber': i[1],
            'CameraMotion': i[2],
            'Shots': i[3],
            'LengthOfTime': i[4],
            'Music': i[5],
            'DescriptionOfTheShots': i[6],
            'HumanAudio': i[7],
            'VideoUrl': i[8],
            'precursor': i[9],
            'successor': i[10]
        })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/user/getStoryboardNodes', methods=['GET'])
def get_storyboard_node():
    cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    resultSet = sql.executeQuery(
        "select storyboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id))
    res = []
    for i in resultSet:
        res.append({
            'StoryboardNodeId': i[0],
            'ShotNumber': i[1],
            'CameraMotion': i[2],
            'Shots': i[3],
            'LengthOfTime': i[4],
            'Music': i[5],
            'DescriptionOfTheShots': i[6],
            'HumanAudio': i[7],
            'VideoUrl': i[8],
            'precursor': i[9],
            'successor': i[10]
        })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/team/getStoryboardNodes', methods=['GET'])
def get_storyboard_node_team():
    cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select storyboard_team.teamId from ThePermissionsOfTheUserInTheTeam, storyboard_team where ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = storyboard_team.teamId and storyboard_team.storyboardId = " + str(
            storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是剧组的成员'})
    resultSet = sql.executeQuery(
        "select storyboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id))
    res = []
    for i in resultSet:
        res.append({
            'StoryboardNodeId': i[0],
            'ShotNumber': i[1],
            'CameraMotion': i[2],
            'Shots': i[3],
            'LengthOfTime': i[4],
            'Music': i[5],
            'DescriptionOfTheShots': i[6],
            'HumanAudio': i[7],
            'VideoUrl': i[8],
            'precursor': i[9],
            'successor': i[10]
        })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/user/deleteStoryboardNode', methods=['POST'])
def delete_storyboard_node():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = int(data.get('StoryboardId'))  # 分镜ID（非空）
    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定分镜表'})
    storyboard_node_id = data.get('StoryboardNodeId')  # 分镜结点ID（非空）
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    # 先看看这个节点是不是第一个节点
    resultSet = sql.executeQuery(
        "select precursor from storyboardNodes where StoryboardId = " + str(
            storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    if resultSet[0][0] == '-1':
        # 这个节点是第一个节点
        # 找到这个节点的后继节点
        resultSet1 = sql.executeQuery(
            "select successor from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        if resultSet1[0][0] == '-1':
            # 这个节点是分镜结点中唯一的一个节点
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        else:
            # 这个节点不是唯一的一个节点
            successor_node_id = resultSet1[0][0]
            sql.executeUpdate(
                "update storyboardNodes set precursor = '-1' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + successor_node_id + "'")
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    else:
        # 这个节点是不是最后一个节点
        resultSet1 = sql.executeQuery(
            "select successor from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        if resultSet1[0][0] == '-1':
            # 这个节点是最后一个节点
            precursor_node_id = resultSet[0][0]
            sql.executeUpdate(
                "update storyboardNodes set successor = '-1' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + precursor_node_id + "'")
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        else:
            # 这个节点是中间节点
            precursor_node_id = resultSet[0][0]
            successor_node_id = resultSet1[0][0]
            sql.executeUpdate(
                "update storyboardNodes set successor = '" + successor_node_id + "' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + precursor_node_id + "'")
            sql.executeUpdate(
                "update storyboardNodes set precursor = '" + precursor_node_id + "' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + successor_node_id + "'")
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    resultSet = sql.executeQuery(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id))
    res = []
    for i in resultSet:
        res.append({
            'StoryboardNodeId': i[0],
            'ShotNumber': i[1],
            'CameraMotion': i[2],
            'Shots': i[3],
            'LengthOfTime': i[4],
            'Music': i[5],
            'DescriptionOfTheShots': i[6],
            'HumanAudio': i[7],
            'VideoUrl': i[8],
            'precursor': i[9],
            'successor': i[10]
        })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/team/deleteStoryboardNode', methods=['POST'])
def delete_storyboard_node_team():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = int(data.get('StoryboardId'))

    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定分镜表'})

    storyboard_node_id = data.get('StoryboardNodeId')  # 分镜结点ID（非空）

    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})

    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam, storyboard_team where ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = storyboard_team.teamId and storyboard_team.storyboardId = " + str(
            storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是剧组的成员'})
    elif resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                 '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})

    # 先看看这个节点是不是第一个节点
    resultSet = sql.executeQuery(
        "select precursor from storyboardNodes where StoryboardId = " + str(
            storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    if resultSet[0][0] == '-1':
        # 这个节点是第一个节点
        # 找到这个节点的后继节点
        resultSet1 = sql.executeQuery(
            "select successor from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        if resultSet1[0][0] == '-1':
            # 这个节点是分镜结点中唯一的一个节点
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        else:
            # 这个节点不是唯一的一个节点
            successor_node_id = resultSet1[0][0]
            sql.executeUpdate(
                "update storyboardNodes set precursor = '-1' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + successor_node_id + "'")
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    else:
        # 这个节点是不是最后一个节点
        resultSet1 = sql.executeQuery(
            "select successor from storyboardNodes where StoryboardId = " + str(
                storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        if resultSet1[0][0] == '-1':
            # 这个节点是最后一个节点
            precursor_node_id = resultSet[0][0]
            sql.executeUpdate(
                "update storyboardNodes set successor = '-1' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + precursor_node_id + "'")
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
        else:
            # 这个节点是中间节点
            precursor_node_id = resultSet[0][0]
            successor_node_id = resultSet1[0][0]
            sql.executeUpdate(
                "update storyboardNodes set successor = '" + successor_node_id + "' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + precursor_node_id + "'")
            sql.executeUpdate(
                "update storyboardNodes set precursor = '" + precursor_node_id + "' where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + successor_node_id + "'")
            sql.executeUpdate(
                "delete from storyboardNodes where StoryboardId = " + str(
                    storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    resultSet = sql.executeQuery(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id))
    res = []
    for i in resultSet:
        res.append({
            'StoryboardNodeId': i[0],
            'ShotNumber': i[1],
            'CameraMotion': i[2],
            'Shots': i[3],
            'LengthOfTime': i[4],
            'Music': i[5],
            'DescriptionOfTheShots': i[6],
            'HumanAudio': i[7],
            'VideoUrl': i[8],
            'precursor': i[9],
            'successor': i[10]
        })
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/user/getStoryboardNodeInfo', methods=['GET'])
def get_storyboard_node_info():
    cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId')
    storyboard_node_id = request.args.get('storyboardNodeId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    resultSet = sql.executeQuery(
        "select storyboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    resultSet = resultSet[0]
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '分镜结点不存在'})
    res = {
        'StoryboardNodeId': resultSet[0],
        'ShotNumber': resultSet[1],
        'CameraMotion': resultSet[2],
        'Shots': resultSet[3],
        'LengthOfTime': resultSet[4],
        'Music': resultSet[5],
        'DescriptionOfTheShots': resultSet[6],
        'HumanAudio': resultSet[7],
        'VideoUrl': resultSet[8],
        'precursor': resultSet[9],
        'successor': resultSet[10]
    }
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/team/getStoryboardNodeInfo', methods=['GET'])
def get_storyboard_node_info_team():
    cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId')
    storyboard_node_id = request.args.get('storyboardNodeId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_team, ThePermissionsOfTheUserInTheTeam where storyboard_team.storyboardId = " + str(
            storyboard_id) + " and storyboard_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的成员'})
    resultSet = sql.executeQuery(
        "select storyboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor "
        "from storyboardNodes "
        "where StoryboardId = " + str(storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    resultSet = resultSet[0]
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '分镜结点不存在'})
    res = {
        'StoryboardNodeId': resultSet[0],
        'ShotNumber': resultSet[1],
        'CameraMotion': resultSet[2],
        'Shots': resultSet[3],
        'LengthOfTime': resultSet[4],
        'Music': resultSet[5],
        'DescriptionOfTheShots': resultSet[6],
        'HumanAudio': resultSet[7],
        'VideoUrl': resultSet[8],
        'precursor': resultSet[9],
        'successor': resultSet[10]
    }
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/user/updateStoryboardNodeContent', methods=['POST'])
def update_storyboard_node_content():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = int(data.get('StoryboardId'))  # 剧本ID（非空）
    storyboard_node_id = data.get('StoryboardNodeId')
    ShotNumber = data.get('ShotNumber')
    CameraMotion = data.get('CameraMotion')
    Shots = data.get('Shots')
    LengthOfTime = data.get('LengthOfTime')
    Music = data.get('Music', '')
    DescriptionOfTheShots = data.get('DescriptionOfTheShots', '')
    HumanAudio = data.get('HumanAudio', '')
    VideoUrl = data.get('VideoUrl', '')

    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if ShotNumber is None:
        return jsonify({'status': 'failed', 'message': '镜头号不可为空'})
    if CameraMotion is None:
        return jsonify({'status': 'failed', 'message': '镜头运动不可为空'})
    if Shots is None:
        return jsonify({'status': 'failed', 'message': '镜头景别不可为空'})
    if LengthOfTime is None:
        return jsonify({'status': 'failed', 'message': '镜头时长不可为空'})

    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    resultSet = sql.executeQuery(
        "select 1 from storyboardNodes where StoryboardId = " + str(
            storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '分镜结点不存在'})
    sql.executeUpdate(
        "update storyboardNodes set ShotNumber = '" + str(
            ShotNumber) + "', CameraMotion = '" + CameraMotion + "', Shots = '" + Shots + "', LengthOfTime = '" + LengthOfTime + "', Music = '" + Music + "', DescriptionOfTheShots = '" + DescriptionOfTheShots + "', HumanAudio = '" + HumanAudio + "', VideoUrl = '" + VideoUrl + "' where StoryboardId = " + str(
            storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/updateStoryboardNodeContent', methods=['POST'])
def update_storyboard_node_content_team():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = int(data.get('StoryboardId'))
    storyboard_node_id = data.get('StoryboardNodeId')
    ShotNumber = data.get('ShotNumber')
    CameraMotion = data.get('CameraMotion')
    Shots = data.get('Shots')
    LengthOfTime = data.get('LengthOfTime')
    Music = data.get('Music', '')
    DescriptionOfTheShots = data.get('DescriptionOfTheShots', '')
    HumanAudio = data.get('HumanAudio', '')
    VideoUrl = data.get('VideoUrl', '')

    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if ShotNumber is None:
        return jsonify({'status': 'failed', 'message': '镜头号不可为空'})
    if CameraMotion is None:
        return jsonify({'status': 'failed', 'message': '镜头运动不可为空'})
    if Shots is None:
        return jsonify({'status': 'failed', 'message': '镜头景别不可为空'})
    if LengthOfTime is None:
        return jsonify({'status': 'failed', 'message': '镜头时长不可为空'})

    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam, storyboard_team where ThePermissionsOfTheUserInTheTeam.uid = " + str(
            uid) + " and ThePermissionsOfTheUserInTheTeam.teamId = storyboard_team.teamId and storyboard_team.storyboardId = " + str(
            storyboard_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是剧组的成员'})
    elif resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                 '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    resultSet = sql.executeQuery(
        "select 1 from storyboardNodes where StoryboardId = " + str(
            storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '分镜结点不存在'})
    sql.executeUpdate(
        "update storyboardNodes set ShotNumber = '" + str(
            ShotNumber) + "', CameraMotion = '" + CameraMotion + "', Shots = '" + Shots + "', LengthOfTime = '" + LengthOfTime + "', Music = '" + Music + "', DescriptionOfTheShots = '" + DescriptionOfTheShots + "', HumanAudio = '" + HumanAudio + "', VideoUrl = '" + VideoUrl + "' where StoryboardId = " + str(
            storyboard_id) + " and StoryboardNodeId = '" + storyboard_node_id + "'")
    return jsonify({'status': 'success'})

@storyboardView.route('/api/storyboard/search', methods=['POST'])
def search_script():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct storyboard.StoryboardName, storyboard.cover, storyboard.StoryboardDescription, storyboard.StoryboardId from storyboard, storyboard_team, ThePermissionsOfTheUserInTheTeam where storyboard.StoryboardName LIKE '%" + keyword + "%' " + 
        "and (storyboard.StoryboardId=storyboard_team.StoryboardId and ThePermissionsOfTheUserInTheTeam.teamId=storyboard_team.teamId and ThePermissionsOfTheUserInTheTeam.uid=" + str(uid) + ")")
    result = []
    for i in resultSet:
        result.append({
            'StoryboardName': i[0],
            'cover': i[1],
            'Description': i[2],
            'StoryboardId': i[3],
            'type': 'team'
        })
    resultSet = sql.executeQuery(
        "select distinct distinct storyboard.StoryboardName, storyboard.cover, storyboard.StoryboardDescription, storyboard.StoryboardId from storyboard, storyboard_personal where storyboard.StoryboardName LIKE '%" + keyword + "%' " + 
        "and (storyboard.StoryboardId=storyboard_personal.StoryboardId and storyboard_personal.uid=" + str(uid) + ")" )
    for i in resultSet:
        result.append({
            'StoryboardName': i[0],
            'cover': i[1],
            'Description': i[2],
            'StoryboardId': i[3],
            'type': 'person'
        })
    return jsonify({'status': 'success', 'result': result})