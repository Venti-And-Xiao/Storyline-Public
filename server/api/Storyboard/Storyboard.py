from uuid import uuid4

from flask import Blueprint, request, jsonify

from server.sessions import verifyUserLogin
from server.SQL import sql

storyboardView = Blueprint('storyboardView', __name__, template_folder='templates')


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
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, users.name, 'personal', true from storyboard_personal, storyboard, users where "
            "storyboard_personal.StoryboardId = storyboard.StoryboardId and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = %s and isInTrashBin = 0 union select storyboard.StoryboardId, "
            "storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, "
            "'team', ThePermissionsOfTheUserInTheTeam.PermissionName from storyboard_team, storyboard, teams, "
            "ThePermissionsOfTheUserInTheTeam where storyboard_team.StoryboardId = storyboard.StoryboardId and "
            "storyboard_team.teamId = teams.teamId and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and "
            "storyboard_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and "
            "isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid, uid)
        )
    elif type == 'personal' and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, users.name, 'personal', true from storyboard_personal, storyboard, users where "
            "storyboard_personal.StoryboardId = storyboard.StoryboardId and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = %s and isInTrashBin = 0",
            (uid,)
        )
    elif type == 'team' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam where "
            "storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = teams.teamId and "
            "ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and storyboard_team.teamId in (select teamId "
            "from ThePermissionsOfTheUserInTheTeam where uid = %s) and isInTrashBin = 0 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid)
        )
    elif type == 'team' and teamId is not None and status is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam where "
            "storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = teams.teamId and "
            "ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and storyboard_team.teamId = %s and "
            "isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (teamId, uid)
        )
    elif type == 'team' and teamId is not None and status is not None:
        if status == 'doing':
            resultSet = sql.executeQuery(
                "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
                "storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
                "storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam where "
                "storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = teams.teamId "
                "and storyboard_team.teamId = teams.teamId and storyboard_team.teamId = %s and isInTrashBin = 0 "
                "and isFinished = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
                (teamId, uid)
            )
        elif status == 'done':
            resultSet = sql.executeQuery(
                "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
                "storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
                "storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam where "
                "storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = teams.teamId "
                "and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and storyboard_team.teamId = %s and "
                "isInTrashBin = 0 and isFinished = 1 and ThePermissionsOfTheUserInTheTeam.uid = %s",
                (teamId, uid)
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
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, users.name, 'personal', true from storyboard_personal, storyboard, users where "
            "storyboard_personal.StoryboardId = storyboard.StoryboardId and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = %s and isInTrashBin = 1 union select storyboard.StoryboardId, "
            "storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, teams.teamName, "
            "'team', ThePermissionsOfTheUserInTheTeam.PermissionName from storyboard_team, storyboard, teams, "
            "ThePermissionsOfTheUserInTheTeam where storyboard_team.StoryboardId = storyboard.StoryboardId and "
            "storyboard_team.teamId = teams.teamId and ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and "
            "storyboard_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and "
            "isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid, uid)
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, users.name, 'personal', true from storyboard_personal, storyboard, users where "
            "storyboard_personal.StoryboardId = storyboard.StoryboardId and storyboard_personal.uid = users.uid "
            "and storyboard_personal.uid = %s and isInTrashBin = 1",
            (uid,)
        )
    elif type == 'team' and teamId is None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam where "
            "storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = teams.teamId and "
            "ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and storyboard_team.teamId in (select teamId "
            "from ThePermissionsOfTheUserInTheTeam where uid = %s) and isInTrashBin = 1 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid)
        )
    elif type == 'team' and teamId is not None:
        resultSet = sql.executeQuery(
            "select storyboard.StoryboardId, storyboard.StoryboardName, storyboard.StoryboardDescription, "
            "storyboard.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "storyboard_team, storyboard, teams, ThePermissionsOfTheUserInTheTeam where "
            "storyboard_team.storyboardId = storyboard.storyboardId and storyboard_team.teamId = teams.teamId and "
            "ThePermissionsOfTheUserInTheTeam.teamId = teams.teamId and storyboard_team.teamId = %s and "
            "isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (teamId, uid)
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
    with sql.transaction() as cursor:
        cursor.execute(
            "insert into storyboard (StoryboardName, StoryboardDescription, cover) values (%s, %s, %s)",
            (StoryboardName, StoryboardDescription, Cover)
        )
        cursor.execute(
            "insert into storyboard_personal (uid, StoryboardId) values (%s, %s)",
            (uid, cursor.lastrowid)
        )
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
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    with sql.transaction() as cursor:
        cursor.execute(
            "insert into storyboard (StoryboardName, StoryboardDescription, cover) values (%s, %s, %s)",
            (StoryboardName, StoryboardDescription, Cover)
        )
        cursor.execute(
            "insert into storyboard_team (teamId, StoryboardId) values (%s, %s)",
            (teamId, cursor.lastrowid)
        )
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
        "select 1 from storyboard_personal where storyboardId = %s and uid = %s",
        (storyboard_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate("update storyboard set isInTrashBin = 1 where StoryboardId = %s", (storyboard_id,))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/delete', methods=['POST'])
def storyboard_team_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select teamId from storyboard_team where storyboardId = %s", (storyboard_id,))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不存在当前剧组中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate("update storyboard set isInTrashBin = 1 where StoryboardId = %s", (storyboard_id,))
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
        "select 1 from storyboard_personal where storyboardId = %s and uid = %s",
        (storyboard_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate("update storyboard set isInTrashBin = 0 where StoryboardId = %s", (storyboard_id,))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/restore', methods=['POST'])
def storyboard_team_recover():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select teamId from storyboard_team where storyboardId = %s", (storyboard_id,))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不存在当前剧组中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate("update storyboard set isInTrashBin = 0 where StoryboardId = %s", (storyboard_id,))
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/user/storyboardInfo', methods=['GET'])
def storyboard_info():
    cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId', type=int)
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    else:
        resultSet = sql.executeQuery(
        "select storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, "
        "storyboard.isInTrashBin, storyboard.isFinished, storyboard.isPublic from storyboard, storyboard_personal "
        "where storyboard.StoryboardId = storyboard_personal.StoryboardId and storyboard_personal.uid = %s and "
        "storyboard.StoryboardId = %s",
        (uid, storyboard_id)
    )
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
        "select 1 from storyboard_personal where storyboardId = %s and uid = %s",
        (storyboard_id, uid)
    )
    if len(resultSet) > 0:
        res['isOwner'] = True
    else:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    return jsonify({'status': 'success', 'data': res})


@storyboardView.route('/api/storyboard/team/storyboardInfo', methods=['GET'])
def storyboard_team_info():
    Cookies = request.headers.get('Cookies')
    storyboard_id = request.args.get('storyboardId', type=int)
    isLogin, uid = verifyUserLogin(Cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if storyboard_id is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    resultSet = sql.executeQuery(
        "select storyboard_team.teamId from ThePermissionsOfTheUserInTheTeam, storyboard_team where "
        "ThePermissionsOfTheUserInTheTeam.uid = %s and ThePermissionsOfTheUserInTheTeam.teamId = "
        "storyboard_team.teamId and storyboard_team.storyboardId = %s",
        (uid, storyboard_id)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是剧组的成员'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select storyboard.StoryboardName, storyboard.StoryboardDescription, storyboard.cover, "
        "storyboard.isInTrashBin, storyboard.isFinished, storyboard.isPublic from storyboard, storyboard_team "
        "where storyboard.StoryboardId = storyboard_team.StoryboardId and storyboard_team.teamId = %s and "
        "storyboard.StoryboardId = %s",
        (teamId, storyboard_id)
    )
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
    Cover = data.get('Cover', data.get('coverUrl'))
    isInTrashBin = data.get('isInTrashBin', False)
    isFinished = data.get('isFinished', False)
    isPublic = data.get('isPublic', False)
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from storyboard_personal where storyboardId = %s and uid = %s",
        (storyboard_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update storyboard set StoryboardName = %s, StoryboardDescription = %s, cover = COALESCE(%s, cover), isInTrashBin = %s, "
        "isFinished = %s, isPublic = %s where StoryboardId = %s",
        (StoryboardName, StoryboardDescription, Cover, isInTrashBin, isFinished, isPublic, storyboard_id)
    )
    return jsonify({'status': 'success'})


@storyboardView.route('/api/storyboard/team/updateStoryboardInfo', methods=['POST'])
def update_storyboard_info_team():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    storyboard_id = data.get('StoryboardId')
    StoryboardName = data.get('StoryboardName')
    StoryboardDescription = data.get('StoryboardDescription', '')
    Cover = data.get('Cover', data.get('coverUrl'))
    isInTrashBin = data.get('isInTrashBin', False)
    isFinished = data.get('isFinished', False)
    isPublic = data.get('isPublic', False)
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select teamId from storyboard_team where storyboardId = %s", (storyboard_id,))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不存在当前剧组中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate(
        "update storyboard set StoryboardName = %s, StoryboardDescription = %s, cover = COALESCE(%s, cover), isInTrashBin = %s, "
        "isFinished = %s, isPublic = %s where StoryboardId = %s",
        (StoryboardName, StoryboardDescription, Cover, isInTrashBin, isFinished, isPublic, storyboard_id)
    )
    return jsonify({'status': 'success'})


_NODE_FIELDS = ('StoryboardNodeId', 'ShotNumber', 'CameraMotion', 'Shots', 'LengthOfTime', 'Music',
                'DescriptionOfTheShots', 'HumanAudio', 'VideoUrl', 'precursor', 'successor')


def _node_error(message):
    return jsonify({'status': 'failed', 'message': message})


def _check_node_access(storyboard_id, scope, write=False):
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return _node_error('未登录')
    if not storyboard_id:
        return _node_error('未指定分镜表')
    if scope == 'user':
        if not sql.executeQuery("select 1 from storyboard_personal where StoryboardId = %s and uid = %s",
                                (storyboard_id, uid)):
            return _node_error('您不是此分镜表的所有者')
    else:
        permissions = sql.executeQuery(
            "select p.PermissionName from storyboard_team s join ThePermissionsOfTheUserInTheTeam p "
            "on p.teamId = s.teamId where s.StoryboardId = %s and p.uid = %s",
            (storyboard_id, uid)
        )
        if not permissions:
            return _node_error('您不是剧组的成员')
        if write and permissions[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任',
                                               '电影制片人', '剧组管理员']:
            return _node_error('您没有权限')


def _ordered_nodes(cursor, storyboard_id):
    cursor.execute(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, "
        "HumanAudio, VideoUrl, precursor, successor from storyboardNodes where StoryboardId = %s",
        (storyboard_id,)
    )
    # A duplicate ID or a broken chain must not cause an infinite traversal or a partial edit.
    rows = cursor.fetchall()
    nodes = {row[0]: dict(zip(_NODE_FIELDS, row)) for row in rows}
    heads = [row[0] for row in rows if row[-2] == '-1']
    if not rows:
        return []
    if len(heads) != 1 or len(nodes) != len(rows):
        return None
    current = heads[0]
    previous = '-1'
    ordered = []
    while current != '-1':
        node = nodes.pop(current, None)
        if not node or node['precursor'] != previous:
            return None
        ordered.append(node)
        previous, current = current, node['successor']
    return ordered if not nodes else None


@storyboardView.get('/api/storyboard/<any(user,team):scope>/getStoryboardNodes')
def get_storyboard_node(scope):
    storyboard_id = request.args.get('storyboardId', type=int)
    error = _check_node_access(storyboard_id, scope)
    if error:
        return error
    with sql.transaction() as cursor:
        nodes = _ordered_nodes(cursor, storyboard_id)
    if nodes is None:
        return _node_error('分镜顺序异常，请检查分镜数据')
    return jsonify({'status': 'success', 'data': nodes})


@storyboardView.get('/api/storyboard/<any(user,team):scope>/getStoryboardNodeInfo')
def get_storyboard_node_info(scope):
    storyboard_id = request.args.get('storyboardId', type=int)
    error = _check_node_access(storyboard_id, scope)
    if error:
        return error
    rows = sql.executeQuery(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, "
        "HumanAudio, VideoUrl, precursor, successor from storyboardNodes where StoryboardId = %s "
        "and StoryboardNodeId = %s",
        (storyboard_id, request.args.get('storyboardNodeId'))
    )
    if not rows:
        return _node_error('分镜结点不存在')
    return jsonify({'status': 'success', 'data': dict(zip(_NODE_FIELDS, rows[0]))})


@storyboardView.post('/api/storyboard/<any(user,team):scope>/insertStoryboardNode', defaults={'action': 'insert'})
@storyboardView.post('/api/storyboard/<any(user,team):scope>/deleteStoryboardNode', defaults={'action': 'delete'})
@storyboardView.post('/api/storyboard/<any(user,team):scope>/moveStoryboardNode', defaults={'action': 'move'})
@storyboardView.post('/api/storyboard/<any(user,team):scope>/updateStoryboardNodeContent', defaults={'action': 'edit'})
def change_storyboard_node(scope, action):
    data = request.get_json()
    try:
        storyboard_id = int(str(data.get('StoryboardId')))
    except (ValueError, TypeError):
        return _node_error('分镜表编号格式错误')
    error = _check_node_access(storyboard_id, scope, write=True)
    if error:
        return error

    node_id = data.get('StoryboardNodeId')
    precursor = str(data.get('precursor', ''))
    if action in ('insert', 'edit'):
        try:
            number = int(str(data.get('ShotNumber')))
            if not -(2 ** 63) <= number < 2 ** 63:
                raise ValueError
        except ValueError:
            return _node_error('镜头号格式错误')
        if any(data.get(key) in (None, '') for key in ('CameraMotion', 'Shots', 'LengthOfTime')):
            return _node_error('镜头运动、景别和时长不可为空')
        content = (number,) + tuple(data.get(key, '') for key in _NODE_FIELDS[2:-2])

    with sql.transaction() as cursor:
        # Serialize edits even when the board has no nodes yet.
        cursor.execute("select StoryboardId from storyboard where StoryboardId = %s FOR UPDATE", (storyboard_id,))
        if not cursor.fetchone():
            return _node_error('该分镜表不存在')
        nodes = _ordered_nodes(cursor, storyboard_id)
        if nodes is None:
            return _node_error('分镜顺序异常，请检查分镜数据')
        ids = [node['StoryboardNodeId'] for node in nodes]
        if action != 'insert' and node_id not in ids:
            return _node_error('分镜结点不存在')
        if action == 'edit':
            cursor.execute(
                "update storyboardNodes set ShotNumber = %s, CameraMotion = %s, Shots = %s, LengthOfTime = %s, "
                "Music = %s, DescriptionOfTheShots = %s, HumanAudio = %s, VideoUrl = %s "
                "where StoryboardId = %s and StoryboardNodeId = %s",
                content + (storyboard_id, node_id)
            )
            return jsonify({'status': 'success'})

        if action in ('move', 'delete'):
            ids.remove(node_id)
        if action in ('insert', 'move'):
            if precursor != '-1' and precursor not in ids:
                return _node_error('前驱结点不存在')
            if action == 'insert':
                node_id = uuid4().hex
            ids.insert(0 if precursor == '-1' else ids.index(precursor) + 1, node_id)
        else:
            cursor.execute("delete from storyboardNodes where StoryboardId = %s and StoryboardNodeId = %s",
                           (storyboard_id, node_id))

        # Only write changed links. Moving never deletes or recreates the original shot.
        old_links = {node['StoryboardNodeId']: (node['precursor'], node['successor']) for node in nodes}
        for index, current in enumerate(ids):
            before = ids[index - 1] if index else '-1'
            after = ids[index + 1] if index + 1 < len(ids) else '-1'
            if current not in old_links:
                cursor.execute(
                    "insert into storyboardNodes (StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots, "
                    "LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor) "
                    "values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                    (storyboard_id, current) + content + (before, after)
                )
            elif old_links[current] != (before, after):
                cursor.execute(
                    "update storyboardNodes set precursor = %s, successor = %s "
                    "where StoryboardId = %s and StoryboardNodeId = %s",
                    (before, after, storyboard_id, current)
                )
        updated = _ordered_nodes(cursor, storyboard_id)
        if updated is None:
            raise RuntimeError('分镜顺序更新失败')
    return jsonify({'status': 'success', 'data': updated})


@storyboardView.route('/api/storyboard/search', methods=['POST'])
def search_script():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct storyboard.StoryboardName, storyboard.cover, storyboard.StoryboardDescription, "
        "storyboard.StoryboardId from storyboard, storyboard_team, ThePermissionsOfTheUserInTheTeam where "
        "storyboard.isInTrashBin = 0 and storyboard.StoryboardName LIKE %s and (storyboard.StoryboardId=storyboard_team.StoryboardId and "
        "ThePermissionsOfTheUserInTheTeam.teamId=storyboard_team.teamId and "
        "ThePermissionsOfTheUserInTheTeam.uid=%s)",
        (f"%{keyword}%", uid)
    )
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
        "select distinct storyboard.StoryboardName, storyboard.cover, storyboard.StoryboardDescription, "
        "storyboard.StoryboardId from storyboard, storyboard_personal where storyboard.isInTrashBin = 0 and storyboard.StoryboardName LIKE %s and "
        "(storyboard.StoryboardId=storyboard_personal.StoryboardId and storyboard_personal.uid=%s)",
        (f"%{keyword}%", uid)
    )
    for i in resultSet:
        result.append({
            'StoryboardName': i[0],
            'cover': i[1],
            'Description': i[2],
            'StoryboardId': i[3],
            'type': 'personal'
        })
    return jsonify({'status': 'success', 'result': result})
