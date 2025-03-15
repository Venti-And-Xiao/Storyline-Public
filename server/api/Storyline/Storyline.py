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


storylineView = Blueprint('storylineView', __name__, template_folder='templates')

CORS(storylineView, supports_credentials=True)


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


@storylineView.route('/api/storyline/list', methods=['GET'])
def list_storyline():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    teamId = request.args.get('teamId')
    status = request.args.get('status')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录账号，无法获得故事线列表'})
    if type == 'all' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, users.name, 'personal', true "
            "from Storyline_personal, Storyline, users "
            "where Storyline_personal.StorylineId = Storyline.StorylineId "
            "and Storyline_personal.uid = users.uid "
            "and Storyline_personal.uid = " + str(uid) + " and isInTrashBin = 0 "
                                                         "union "
                                                         "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                                                         "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
                                                         "where Storyline_team.StorylineId   = Storyline.StorylineId "
                                                         "and Storyline_team.teamId = teams.teamId "
                                                         "and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
                                                         "and Storyline_team.teamId in ("
                                                         "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'personal' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, users.name, 'personal', true "
            "from Storyline_personal, Storyline, users "
            "where Storyline_personal.StorylineId = Storyline.StorylineId "
            "and Storyline_personal.uid = users.uid "
            "and Storyline_personal.uid = " + str(uid) + " and isInTrashBin = 0"
        )
    elif type == 'team' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where Storyline_team.StorylineId = Storyline.StorylineId "
            "and Storyline_team.teamId = teams.teamId "
            "and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and Storyline_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None and status is None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where Storyline_team.StorylineId = Storyline.StorylineId "
            "and Storyline_team.teamId = teams.teamId "
            "and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and Storyline_team.teamId = " + teamId + " and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid)
        )
    elif type == 'team' and teamId is not None and status is not None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        if status == 'doing':
            resultSet = sql.executeQuery(
                "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
                "where Storyline_team.StorylineId = Storyline.StorylineId "
                "and Storyline_team.teamId = teams.teamId "
                "and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
                "and Storyline_team.teamId = " + teamId + " and isInTrashBin = 0 "
                                                          "and isFinished = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                    uid)
            )
        elif status == 'done':
            resultSet = sql.executeQuery(
                "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
                "where Storyline_team.StorylineId = Storyline.StorylineId "
                "and Storyline_team.teamId = teams.teamId "
                "and Storyline_team.teamId = " + teamId + " and isInTrashBin = 0 "
                                                          "and isFinished = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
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


@storylineView.route('/api/storyline/list/trash', methods=['GET'])
def list_storyline_trash():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    teamId = request.args.get('teamId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, users.name, 'personal', true "
            "from Storyline_personal, Storyline, users "
            "where Storyline_personal.StorylineId = Storyline.StorylineId "
            "and Storyline_personal.uid = users.uid "
            "and Storyline_personal.uid = " + str(uid) + " and isInTrashBin = 1 "
                                                         "union "
                                                         "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                                                         "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
                                                         "where Storyline_team.StorylineId   = Storyline.StorylineId "
                                                         "and Storyline_team.teamId = teams.teamId "
                                                         "and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
                                                         "and Storyline_team.teamId in ("
                                                         "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, users.name, 'personal', true "
            "from Storyline_personal, Storyline, users "
            "where Storyline_personal.StorylineId = Storyline.StorylineId "
            "and Storyline_personal.uid = users.uid "
            "and Storyline_personal.uid = " + str(uid) + " and isInTrashBin = 1"
        )
    elif type == 'team' and teamId is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where Storyline_team.StorylineId = Storyline.StorylineId "
            "and Storyline_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = Storyline_team.teamId "
            "and Storyline_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam "
            "where Storyline_team.StorylineId = Storyline.StorylineId "
            "and Storyline_team.teamId = teams.teamId "
            "and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and Storyline_team.teamId = " + teamId + " and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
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


@storylineView.route('/api/storylines/user/create', methods=['POST'])
def create_personal_storyline():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    StorylineName = data.get('StorylineName')
    StorylineDescription = data.get('StorylineDescription')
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


@storylineView.route('/api/storylines/team/create', methods=['POST'])
def create_team_storyline():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    StorylineName = data.get('StorylineName')
    StorylineDescription = data.get('StorylineDescription')
    teamId = data.get('teamId')
    cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    if StorylineName is None or StorylineDescription is None or teamId is None:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    resultSet = sql.executeQuery("select max(StorylineId) from Storyline")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        newStorylineId = 1
    else:
        newStorylineId = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into Storyline (StorylineId, StorylineName, StorylineDescription, cover) values (" + str(
            newStorylineId) + ", '" + StorylineName + "', '" + StorylineDescription + "', '" + cover + "')")
    sql.executeUpdate(
        "insert into Storyline_team (teamId, StorylineId) values (" + str(teamId) + ", " + str(newStorylineId) + ")")
    return jsonify({'status': 'success', 'message': '创建成功'})


@storylineView.route('/api/storylines/user/delete', methods=['POST'])
def storyline_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StorylineId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from Storyline_personal where StorylineId = " + str(storyboard_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Storyline set isInTrashBin = 1 where StorylineId = " + str(storyboard_id))
    return jsonify({'status': 'success'})


@storylineView.route('/api/storyline/user/restore', methods=['POST'])
def storyline_user_restore():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyline_id = data.get('StorylineId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from Storyline_personal where StorylineId = " + str(storyline_id) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Storyline set isInTrashBin = 0 where StorylineId = " + str(storyline_id))
    return jsonify({'status': 'success'})


@storylineView.route('/api/storyline/team/restore', methods=['POST'])
def storyline_team_restore():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyline_id = data.get('StorylineId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select teamId from Storyline_team where Storyline_team.StorylineId = " + str(storyline_id))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不在团队中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select permissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate(
        "update Storyline set isInTrashBin = 0 where StorylineId = " + str(storyline_id))
    return jsonify({'status': 'success'})


@storylineView.route('/api/storyline/save', methods=['POST'])
def save_storyline():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyline_id = data.get('StorylineId')
    storyline_type = data.get('StorylineType')
    data = data.get('data')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyline_type == 'personal':
        resultSet = sql.executeQuery(
            "select 1 from Storyline_personal where StorylineId = " + str(storyline_id) + " and uid = " + str(uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        sql.executeUpdate(
            "update Storyline set data = '" + data + "' where StorylineId = " + str(storyline_id))
    elif storyline_type == 'team':
        resultSet = sql.executeQuery(
            "select PermissionName from Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = " + str(
                storyline_id) + " and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                   '剧组管理员']:
            return jsonify({'status': 'failed', 'message': '您没有权限'})
        sql.executeUpdate(
            "update Storyline set data = '" + data + "' where StorylineId = " + str(storyline_id))
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    return jsonify({'status': 'success'})


@storylineView.route('/api/storyline/load', methods=['GET'])
def load_storyline():
    cookies = request.headers.get('Cookies')
    storyline_id = request.args.get('StorylineId')
    storyline_type = request.args.get('StorylineType')
    isLogin, uid = verifyUserLogin(cookies)
    isAdminInTeam = False
    isOwner = False
    PermissionName = ''
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyline_type == 'personal':
        resultSet = sql.executeQuery(
            "select 1 from Storyline_personal where StorylineId = " + str(storyline_id) + " and uid = " + str(uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        resultSet1 = sql.executeQuery(
            "select data, StorylineName, isInTrashBin from Storyline where StorylineId = " + str(storyline_id))
        isOwner = True
    elif storyline_type == 'team':
        resultSet = sql.executeQuery(
            "select PermissionName from Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = " + str(
                storyline_id) + " and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        isAdminInTeam = False
        if resultSet[0][0] in ['副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员']:
            isAdminInTeam = True
        PermissionName = resultSet[0][0]
        resultSet1 = sql.executeQuery(
            "select data, StorylineName, isInTrashBin from Storyline where StorylineId = " + str(storyline_id))
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    return jsonify({'status': 'success', 'data': resultSet1[0][0], 'StorylineName': resultSet1[0][1],
                    'isInTrash': resultSet1[0][2], 'isAdminInTeam': isAdminInTeam, 'PermissionName': PermissionName,
                    'isOwner': isOwner})


@storylineView.route('/api/storyline/save/info', methods=['POST'])
def storyline_save_info():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyline_id = data.get('StorylineId')
    storyline_type = data.get('StorylineType')
    storyline_name = data.get('StorylineName')
    storyline_description = data.get('StorylineDescription')
    is_storyline_public = data.get('isStorylinePublic')
    is_storyline_finished = data.get('isStorylineFinished')
    is_storyline_in_trash_bin = data.get('isStorylineInTrashBin')
    storyline_cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyline_type == 'personal':
        resultSet = sql.executeQuery(
            "select 1 from Storyline_personal where StorylineId = " + str(storyline_id) + " and uid = " + str(uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        sql.executeUpdate(
            "update Storyline set StorylineName = '" + storyline_name + "', StorylineDescription = '" + storyline_description + "', isPublic = " + str(
                is_storyline_public) + ", isFinished = " + str(is_storyline_finished) + ", isInTrashBin = " + str(
                is_storyline_in_trash_bin) + ", cover = '" + storyline_cover + "' where StorylineId = " + str(
                storyline_id))
        return jsonify({'status': 'success'})
    elif storyline_type == 'team':
        resultSet = sql.executeQuery(
            "select Storyline_team.teamId from Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = " + str(
                storyline_id) + " and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        teamId = resultSet[0][0]
        resultSet1 = sql.executeQuery(
            "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + " and teamId = " + str(teamId))
        if resultSet1[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                    '剧组管理员']:
            return jsonify({'status': 'failed', 'message': '您没有权限'})
        sql.executeUpdate(
            "update Storyline set StorylineName = '" + storyline_name + "', StorylineDescription = '" + storyline_description + "', isPublic = " + str(
                is_storyline_public) + ", isFinished = " + str(is_storyline_finished) + ", isInTrashBin = " + str(
                is_storyline_in_trash_bin) + ", cover = '" + storyline_cover + "' where StorylineId = " + str(
                storyline_id))
        return jsonify({'status': 'success'})


@storylineView.route('/api/storyline/get/info', methods=['GET'])
def get_storyline_info():
    cookies = request.headers.get('Cookies')
    storyline_id = request.args.get('StorylineId')
    storyline_type = request.args.get('StorylineType')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyline_type == 'personal':
        resultSet1 = sql.executeQuery(
            "select 1 from Storyline_personal where StorylineId = " + str(storyline_id) + " and uid = " + str(uid))
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        resultSet = sql.executeQuery(
            "select StorylineName, StorylineDescription, isPublic, isFinished, isInTrashBin, cover from Storyline where StorylineId = " + str(
                storyline_id))
        res = {
            'StorylineName': resultSet[0][0],
            'StorylineDescription': resultSet[0][1],
            'isStorylinePublic': resultSet[0][2],
            'isStorylineFinished': resultSet[0][3],
            'isStorylineInTrashBin': resultSet[0][4],
            'coverUrl': resultSet[0][5],
            'StorylineType': 'personal',
            'StorylineId': storyline_id
        }
    elif storyline_type == 'team':
        resultSet1 = sql.executeQuery(
            "select Storyline_team.teamId from Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = " + str(
                storyline_id) + " and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid))
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select StorylineName, StorylineDescription, isPublic, isFinished, isInTrashBin, cover from Storyline where StorylineId = " + str(
                storyline_id))
        res = {
            'StorylineName': resultSet[0][0],
            'StorylineDescription': resultSet[0][1],
            'isStorylinePublic': resultSet[0][2],
            'isStorylineFinished': resultSet[0][3],
            'isStorylineInTrashBin': resultSet[0][4],
            'coverUrl': resultSet[0][5],
            'StorylineType': 'team',
            'StorylineId': storyline_id
        }
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})
    return jsonify({'status': 'success', 'data': res})


@storylineView.route('/api/storyline/delete', methods=['POST'])
def delete_storyline():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyline_id = data.get('StorylineId')
    storyline_type = data.get('StorylineType')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyline_type == 'personal':
        resultSet = sql.executeQuery(
            "select 1 from Storyline_personal where StorylineId = " + str(storyline_id) + " and uid = " + str(uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        sql.executeUpdate(
            "update Storyline set isInTrashBin = 1 where StorylineId = " + str(storyline_id))
        return jsonify({'status': 'success'})
    elif storyline_type == 'team':
        resultSet = sql.executeQuery(
            "select Storyline_team.teamId from Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = " + str(
                storyline_id) + " and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        teamId = resultSet[0][0]
        resultSet1 = sql.executeQuery(
            "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + " and teamId = " + str(teamId))
        if resultSet1[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                    '剧组管理员']:
            return jsonify({'status': 'failed', 'message': '您没有权限'})
        sql.executeUpdate(
            "update Storyline set isInTrashBin = 1 where StorylineId = " + str(storyline_id))
        return jsonify({'status': 'success'})
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})

@storylineView.route('/api/storyline/search', methods=['POST'])
def search_storyline():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct Storyline.StorylineName, Storyline.cover, Storyline.StorylineDescription, Storyline.StorylineId from Storyline, Storyline_team, ThePermissionsOfTheUserInTheTeam where Storyline.StorylineName LIKE '%" + keyword + "%' " + 
        "and (Storyline.StorylineId=Storyline_team.StorylineId and ThePermissionsOfTheUserInTheTeam.teamId=Storyline_team.teamId and ThePermissionsOfTheUserInTheTeam.uid=" + str(uid) + ")")
    result = []
    for i in resultSet:
        result.append({
            'StorylineName': i[0],
            'cover': i[1],
            'StorylineDescription': i[2],
            'StorylineId': i[3],
            'type': 'team'
        })
    resultSet = sql.executeQuery(
        "select distinct Storyline.StorylineName, Storyline.cover, Storyline.StorylineDescription, Storyline.StorylineId from Storyline, Storyline_personal where Storyline.StorylineName LIKE '%" + keyword + "%' " + 
        "and (Storyline.StorylineId=Storyline_personal.StorylineId and Storyline_personal.uid=" + str(uid) + ")" )
    for i in resultSet:
        result.append({
            'StorylineName': i[0],
            'cover': i[1],
            'StorylineDescription': i[2],
            'StorylineId': i[3],
            'type': 'person'
        })
    return jsonify({'status': 'success', 'result': result})