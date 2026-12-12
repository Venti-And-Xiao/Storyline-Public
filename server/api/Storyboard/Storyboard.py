import json
from functools import wraps
from uuid import uuid4

from flask import Blueprint, request, jsonify

from server.api.collaboration import editor_ticket, revision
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


_NODE_FIELDS = ('StoryboardNodeId', 'ShotNumber', 'CameraMotion', 'Shots', 'LengthOfTime', 'Music',
                'DescriptionOfTheShots', 'HumanAudio', 'VideoUrl', 'precursor', 'successor')
_CONTENT_FIELDS = _NODE_FIELDS[1:-2]
_BOARD_EDITORS = {'剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员'}


def _board_response(status='success', **fields):
    response = jsonify(status=status, **fields)
    response.headers['Cache-Control'] = 'no-store'
    return response


def _node_error(message, **fields):
    return _board_response(status='failed', message=message, **fields)


def _with_board(view):
    """Read a consistent board snapshot, locking the board and current membership for writes."""
    @wraps(view)
    def handle(scope, **kwargs):
        logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
        if not logged_in:
            return _node_error('未登录', code='forbidden')
        writing = request.method == 'POST'
        data = request.get_json(silent=True) if writing else request.args
        key = 'StoryboardId' if writing else 'storyboardId'
        raw_id = str(data.get(key)) if isinstance(data, dict) else ''
        if not raw_id.isascii() or not raw_id.isdigit() or len(raw_id) > 20 or not 0 < int(raw_id) < 2**64:
            return _node_error('分镜表编号格式错误')
        board_id = int(raw_id)

        if scope == 'user':
            query = ("SELECT b.isInTrashBin, 1 FROM storyboard b "
                     "JOIN storyboard_personal p ON p.StoryboardId = b.StoryboardId "
                     "WHERE b.StoryboardId = %s AND p.uid = %s")
        else:
            query = ("SELECT b.isInTrashBin, m.PermissionName FROM storyboard b "
                     "JOIN storyboard_team t ON t.StoryboardId = b.StoryboardId "
                     "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId "
                     "WHERE b.StoryboardId = %s AND m.uid = %s")
        with sql.transaction() as cursor:
            cursor.execute(query + (' FOR UPDATE' if writing else ''), (board_id, uid))
            member = cursor.fetchone()
            if not member:
                return _node_error('分镜表不存在或无权查看', code='forbidden')
            trashed, role = member
            can_edit = not trashed and (scope == 'user' or role in _BOARD_EDITORS)
            if writing and not can_edit:
                return _node_error('您没有编辑权限或分镜表已删除', code='forbidden')
            return view(cursor, board_id, data, uid=uid, can_edit=can_edit, **kwargs)
    return handle


@storyboardView.post('/api/storyboard/<any(user,team):scope>/updateStoryboardInfo')
@_with_board
def update_storyboard_info(cursor, board_id, data, **_):
    name = data.get('StoryboardName')
    if not isinstance(name, str) or not name.strip():
        return _node_error('分镜表名称不能为空')
    # Only the dedicated delete and restore actions change trash status.
    cursor.execute(
        "update storyboard set StoryboardName = %s, StoryboardDescription = %s, cover = COALESCE(%s, cover), "
        "isFinished = %s, isPublic = %s where StoryboardId = %s",
        (name, data.get('StoryboardDescription', ''), data.get('Cover', data.get('coverUrl')),
         data.get('isFinished', False), data.get('isPublic', False), board_id)
    )
    return _board_response()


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


def _board_revision(nodes):
    return revision(json.dumps(nodes, sort_keys=True, ensure_ascii=False, separators=(',', ':')))


@storyboardView.get('/api/storyboard/<any(user,team):scope>/getStoryboardNodes')
@_with_board
def get_storyboard_node(cursor, board_id, data, uid, can_edit):
    nodes = _ordered_nodes(cursor, board_id)
    if nodes is None:
        return _node_error('分镜顺序异常，请检查分镜数据')
    version = _board_revision(nodes)
    fields = {'canEdit': can_edit, 'revision': version}
    if can_edit:
        fields.update(editorTicket=editor_ticket(f'board-{board_id}'), editorUser=str(uid))
    if data.get('revision') == version:
        return _board_response(unchanged=True, **fields)
    return _board_response(data=nodes, **fields)


@storyboardView.get('/api/storyboard/<any(user,team):scope>/getStoryboardNodeInfo')
@_with_board
def get_storyboard_node_info(cursor, board_id, data, **_):
    cursor.execute(
        "select StoryboardNodeId, ShotNumber, CameraMotion, Shots, LengthOfTime, Music, DescriptionOfTheShots, "
        "HumanAudio, VideoUrl, precursor, successor from storyboardNodes where StoryboardId = %s "
        "and StoryboardNodeId = %s",
        (board_id, data.get('storyboardNodeId'))
    )
    row = cursor.fetchone()
    if not row:
        return _node_error('分镜结点不存在')
    return _board_response(data=dict(zip(_NODE_FIELDS, row)))


def _shot_value(field, value):
    # Text inputs may return a number as a string. Normalize before comparing snapshots.
    if field == 'ShotNumber':
        try:
            number = int(str(value))
            if -(2 ** 63) <= number < 2 ** 63:
                return number
        except ValueError:
            pass
        raise ValueError('镜头号格式错误')
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        value = str(value)
    if value is not None and not isinstance(value, str):
        raise ValueError('分镜内容格式错误')
    return value


def _merge_content(data, stored):
    """Keep others' edits when this draft left a field unchanged."""
    base = data.get('base') if stored else None
    values, conflicts = [], []
    for field in _CONTENT_FIELDS:
        current = stored.get(field, '')
        proposed = _shot_value(field, data.get(field, current))
        if base is not None and field in data:
            if field not in base:
                conflicts.append(field)
            else:
                original = _shot_value(field, base[field])
                if proposed == original:
                    proposed = current
                elif current != original and current != proposed:
                    conflicts.append(field)
        if field in ('CameraMotion', 'Shots', 'LengthOfTime') and not proposed:
            raise ValueError('镜头运动、景别和时长不可为空')
        values.append(proposed)
    return tuple(values), conflicts


@storyboardView.post('/api/storyboard/<any(user,team):scope>/insertStoryboardNode', defaults={'action': 'insert'})
@storyboardView.post('/api/storyboard/<any(user,team):scope>/deleteStoryboardNode', defaults={'action': 'delete'})
@storyboardView.post('/api/storyboard/<any(user,team):scope>/moveStoryboardNode', defaults={'action': 'move'})
@storyboardView.post('/api/storyboard/<any(user,team):scope>/updateStoryboardNodeContent', defaults={'action': 'edit'})
@_with_board
def change_storyboard_node(cursor, board_id, data, action, **_):
    nodes = _ordered_nodes(cursor, board_id)
    if nodes is None:
        return _node_error('分镜顺序异常，请检查分镜数据')
    version = _board_revision(nodes)

    def conflict(message, **fields):
        return _node_error(message, code='conflict', data=nodes, revision=version, **fields)

    ids = [node['StoryboardNodeId'] for node in nodes]
    node_id = data.get('StoryboardNodeId')
    precursor = str(data.get('precursor', ''))
    # Traditional clients omit revision. Versioned reorder/delete actions must apply to
    # exactly the order the user saw, while inserts only depend on a surviving anchor.
    stale = 'revision' in data and data['revision'] != version
    if action != 'insert' and node_id not in ids:
        return conflict('此镜头已被删除')
    if action in ('move', 'delete') and stale:
        return conflict('分镜表已更新，请确认最新顺序后重试')
    invalid_anchor = precursor != '-1' and precursor not in ids
    if action in ('move', 'insert') and (invalid_anchor or (action == 'move' and precursor == node_id)):
        return conflict('插入位置已失效，请重新选择前一个镜头')

    content = None
    if action in ('edit', 'insert'):
        if action == 'edit':
            base = data.get('base')
            if (stale or 'base' in data) and (not isinstance(base, dict) or base.get('StoryboardNodeId') != node_id):
                return conflict('请根据最新镜头重新编辑')
            stored = nodes[ids.index(node_id)]
        else:
            stored = {}
        try:
            content, fields = _merge_content(data, stored)
        except ValueError as exc:
            return _node_error(str(exc), data=nodes, revision=version)
        if fields:
            return conflict('同一镜头的部分内容已被其他人修改，请确认后再保存', fields=fields)

    if action == 'edit':
        cursor.execute(
            "update storyboardNodes set ShotNumber = %s, CameraMotion = %s, Shots = %s, LengthOfTime = %s, "
            "Music = %s, DescriptionOfTheShots = %s, HumanAudio = %s, VideoUrl = %s "
            "where StoryboardId = %s and StoryboardNodeId = %s",
            content + (board_id, node_id)
        )
    else:
        _change_order(cursor, board_id, nodes, ids, action, node_id, precursor, content)
    updated = _ordered_nodes(cursor, board_id)
    if updated is None:
        raise RuntimeError('分镜顺序更新失败')
    return _board_response(data=updated, revision=_board_revision(updated))


def _change_order(cursor, board_id, nodes, ids, action, node_id, precursor, content):
    if action in ('move', 'delete'):
        ids.remove(node_id)
    if action in ('insert', 'move'):
        if action == 'insert':
            node_id = uuid4().hex
        ids.insert(0 if precursor == '-1' else ids.index(precursor) + 1, node_id)
    else:
        cursor.execute("delete from storyboardNodes where StoryboardId = %s and StoryboardNodeId = %s",
                       (board_id, node_id))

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
                (board_id, current) + content + (before, after)
            )
        elif old_links[current] != (before, after):
            cursor.execute(
                "update storyboardNodes set precursor = %s, successor = %s "
                "where StoryboardId = %s and StoryboardNodeId = %s",
                (before, after, board_id, current)
            )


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
