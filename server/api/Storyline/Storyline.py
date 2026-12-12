import json

from flask import Blueprint, request, jsonify

from server.api.collaboration import editor_ticket, revision
from server.sessions import verifyUserLogin
from server.SQL import sql

storylineView = Blueprint('storylineView', __name__, template_folder='templates')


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
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, users.name, 'personal', true from Storyline_personal, Storyline, users where "
            "Storyline_personal.StorylineId = Storyline.StorylineId and Storyline_personal.uid = users.uid and "
            "Storyline_personal.uid = %s and isInTrashBin = 0 union select Storyline.StorylineId, "
            "Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', "
            "ThePermissionsOfTheUserInTheTeam.PermissionName from Storyline_team, Storyline, teams, "
            "ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = Storyline.StorylineId and "
            "Storyline_team.teamId = teams.teamId and Storyline_team.teamId = "
            "ThePermissionsOfTheUserInTheTeam.teamId and Storyline_team.teamId in (select teamId from "
            "ThePermissionsOfTheUserInTheTeam where uid = %s) and isInTrashBin = 0 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid, uid)
        )
    elif type == 'personal' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, users.name, 'personal', true from Storyline_personal, Storyline, users where "
            "Storyline_personal.StorylineId = Storyline.StorylineId and Storyline_personal.uid = users.uid and "
            "Storyline_personal.uid = %s and isInTrashBin = 0",
            (uid,)
        )
    elif type == 'team' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId "
            "= Storyline.StorylineId and Storyline_team.teamId = teams.teamId and Storyline_team.teamId = "
            "ThePermissionsOfTheUserInTheTeam.teamId and Storyline_team.teamId in (select teamId from "
            "ThePermissionsOfTheUserInTheTeam where uid = %s) and isInTrashBin = 0 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid)
        )
    elif type == 'team' and teamId is not None and status is None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
            (uid, teamId)
        )
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId "
            "= Storyline.StorylineId and Storyline_team.teamId = teams.teamId and Storyline_team.teamId = "
            "ThePermissionsOfTheUserInTheTeam.teamId and Storyline_team.teamId = %s and isInTrashBin = 0 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (teamId, uid)
        )
    elif type == 'team' and teamId is not None and status is not None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
            (uid, teamId)
        )
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        if status == 'doing':
            resultSet = sql.executeQuery(
                "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
                "Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
                "Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam where "
                "Storyline_team.StorylineId = Storyline.StorylineId and Storyline_team.teamId = teams.teamId and "
                "Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and Storyline_team.teamId = %s "
                "and isInTrashBin = 0 and isFinished = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
                (teamId, uid)
            )
        elif status == 'done':
            resultSet = sql.executeQuery(
                "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
                "Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
                "Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam where "
                "Storyline_team.StorylineId = Storyline.StorylineId and Storyline_team.teamId = teams.teamId and "
                "Storyline_team.teamId = %s and isInTrashBin = 0 and isFinished = 1 and "
                "ThePermissionsOfTheUserInTheTeam.uid = %s",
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
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, users.name, 'personal', true from Storyline_personal, Storyline, users where "
            "Storyline_personal.StorylineId = Storyline.StorylineId and Storyline_personal.uid = users.uid and "
            "Storyline_personal.uid = %s and isInTrashBin = 1 union select Storyline.StorylineId, "
            "Storyline.StorylineName, Storyline.StorylineDescription, Storyline.cover, teams.teamName, 'team', "
            "ThePermissionsOfTheUserInTheTeam.PermissionName from Storyline_team, Storyline, teams, "
            "ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId = Storyline.StorylineId and "
            "Storyline_team.teamId = teams.teamId and Storyline_team.teamId = "
            "ThePermissionsOfTheUserInTheTeam.teamId and Storyline_team.teamId in (select teamId from "
            "ThePermissionsOfTheUserInTheTeam where uid = %s) and isInTrashBin = 1 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid, uid)
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, users.name, 'personal', true from Storyline_personal, Storyline, users where "
            "Storyline_personal.StorylineId = Storyline.StorylineId and Storyline_personal.uid = users.uid and "
            "Storyline_personal.uid = %s and isInTrashBin = 1",
            (uid,)
        )
    elif type == 'team' and teamId is None:
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId "
            "= Storyline.StorylineId and Storyline_team.teamId = teams.teamId and "
            "ThePermissionsOfTheUserInTheTeam.teamId = Storyline_team.teamId and Storyline_team.teamId in (select "
            "teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and isInTrashBin = 1 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid)
        )
    elif type == 'team' and teamId is not None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
            (uid, teamId)
        )
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select Storyline.StorylineId, Storyline.StorylineName, Storyline.StorylineDescription, "
            "Storyline.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from "
            "Storyline_team, Storyline, teams, ThePermissionsOfTheUserInTheTeam where Storyline_team.StorylineId "
            "= Storyline.StorylineId and Storyline_team.teamId = teams.teamId and Storyline_team.teamId = "
            "ThePermissionsOfTheUserInTheTeam.teamId and Storyline_team.teamId = %s and isInTrashBin = 1 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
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
    with sql.transaction() as cursor:
        cursor.execute(
            "insert into Storyline (StorylineName, StorylineDescription, cover) values (%s, %s, %s)",
            (StorylineName, StorylineDescription, cover)
        )
        cursor.execute(
            "insert into Storyline_personal (uid, StorylineId) values (%s, %s)",
            (uid, cursor.lastrowid)
        )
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
            "insert into Storyline (StorylineName, StorylineDescription, cover) values (%s, %s, %s)",
            (StorylineName, StorylineDescription, cover)
        )
        cursor.execute(
            "insert into Storyline_team (teamId, StorylineId) values (%s, %s)",
            (teamId, cursor.lastrowid)
        )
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
        "select 1 from Storyline_personal where StorylineId = %s and uid = %s",
        (storyboard_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate("update Storyline set isInTrashBin = 1 where StorylineId = %s", (storyboard_id,))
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
        "select 1 from Storyline_personal where StorylineId = %s and uid = %s",
        (storyline_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate("update Storyline set isInTrashBin = 0 where StorylineId = %s", (storyline_id,))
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
        "select teamId from Storyline_team where Storyline_team.StorylineId = %s",
        (storyline_id,)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '该剧本不在团队中'})
    teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select permissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    if resultSet[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                               '剧组管理员']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    sql.executeUpdate("update Storyline set isInTrashBin = 0 where StorylineId = %s", (storyline_id,))
    return jsonify({'status': 'success'})


FLOW_ADMINS = {'副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员'}
FLOW_EDITORS = FLOW_ADMINS | {'剧务', '编剧'}


def _flow_response(**fields):
    response = jsonify(fields)
    response.headers['Cache-Control'] = 'no-store'
    return response


def _reject_constant(value):
    # Python accepts NaN and Infinity by default, but browsers cannot load them.
    raise ValueError(value)


def _valid_graph(raw):
    if not isinstance(raw, str):
        return False
    try:
        graph = json.loads(raw, parse_constant=_reject_constant)
    except (ValueError, RecursionError):
        return False
    cells = graph.get('cells') if isinstance(graph, dict) else graph
    if not isinstance(cells, list):
        return False
    # X6 can read either a cell array or a document containing one. IDs must
    # remain unique across nodes and edges for concurrent edits to be merged.
    ids = set()
    for cell in cells:
        if not isinstance(cell, dict):
            return False
        cell_id, shape = cell.get('id'), cell.get('shape')
        if not isinstance(cell_id, str) or not cell_id.strip() or cell_id in ids:
            return False
        if not isinstance(shape, str) or not shape.strip():
            return False
        ids.add(cell_id)
    return True


@storylineView.get('/api/storyline/load')
@storylineView.post('/api/storyline/save')
@storylineView.post('/api/storyline/save/info', defaults={'metadata': True})
def storyline_document(metadata=False):
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return _flow_response(status='failed', code='forbidden', message='未登录')
    saving = request.method == 'POST'
    params = request.get_json(silent=True) if saving else request.args
    raw_id = str(params.get('StorylineId')) if isinstance(params, dict) else ''
    if not raw_id.isascii() or not raw_id.isdigit() or len(raw_id) > 20 or not 0 < int(raw_id) < 2**64:
        return _flow_response(status='failed', message='未指定故事线')
    storyline_id = int(raw_id)
    scope = params.get('StorylineType')
    if scope == 'personal':
        query = ("SELECT s.data, s.StorylineName, s.isInTrashBin, '' FROM Storyline s "
                 "JOIN Storyline_personal p ON p.StorylineId = s.StorylineId "
                 "WHERE s.StorylineId = %s AND p.uid = %s")
    elif scope == 'team':
        query = ("SELECT s.data, s.StorylineName, s.isInTrashBin, m.PermissionName FROM Storyline s "
                 "JOIN Storyline_team t ON t.StorylineId = s.StorylineId "
                 "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId "
                 "WHERE s.StorylineId = %s AND m.uid = %s")
    else:
        return _flow_response(status='failed', message='故事线类型错误')

    # Lock the membership and document in the same transaction as the version
    # check. A stale client must merge the current graph before it can save.
    with sql.transaction() as cursor:
        cursor.execute(query + (' FOR UPDATE' if saving else ''), (storyline_id, uid))
        row = cursor.fetchone()
        if not row:
            return _flow_response(status='failed', code='forbidden', message='故事线不存在或无权查看')
        stored, name, trashed, role = row
        owner = scope == 'personal'
        can_edit = not trashed and (owner or role in FLOW_EDITORS)
        if saving and not can_edit:
            return _flow_response(status='failed', code='forbidden', message='您没有编辑权限或故事线已删除')
        if metadata:
            return _save_flow_info(cursor, storyline_id, params)

        current = revision(stored)
        if not saving:
            result = dict(status='success', StorylineName=name, isInTrash=trashed, isOwner=owner,
                          isAdminInTeam=role in FLOW_ADMINS, PermissionName=role, canEdit=can_edit, revision=current)
            if params.get('revision') == current:
                result['unchanged'] = True
            else:
                result['data'] = stored
            if can_edit:
                result.update(editorUser=str(uid), editorTicket=editor_ticket(f'flow-{storyline_id}'))
            return _flow_response(**result)

        if params.get('revision') != current:
            return _flow_response(status='failed', code='conflict', message='故事线已更新，请先合并最新版本',
                                  revision=current, data=stored)
        incoming = params.get('data')
        if not _valid_graph(incoming):
            return _flow_response(status='failed', code='invalid_graph', message='故事线数据格式错误或节点编号重复')
        if incoming != stored:
            cursor.execute('UPDATE Storyline SET data = %s WHERE StorylineId = %s', (incoming, storyline_id))
    return _flow_response(status='success', revision=revision(incoming))


def _save_flow_info(cursor, storyline_id, params):
    # Only the explicit delete/restore routes may change the trash flag.
    if not isinstance(params.get('StorylineName'), str) or not params['StorylineName'].strip():
        return _flow_response(status='failed', message='未指定故事线名称')
    cursor.execute(
        "UPDATE Storyline SET StorylineName = %s, StorylineDescription = %s, "
        "isPublic = COALESCE(%s, isPublic), isFinished = COALESCE(%s, isFinished), "
        "cover = COALESCE(%s, cover) WHERE StorylineId = %s",
        (params['StorylineName'], params.get('StorylineDescription'), params.get('isStorylinePublic'),
         params.get('isStorylineFinished'), params.get('Cover', params.get('coverUrl')), storyline_id)
    )
    return _flow_response(status='success')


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
            "select 1 from Storyline_personal where StorylineId = %s and uid = %s",
            (storyline_id, uid)
        )
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        resultSet = sql.executeQuery(
            "select StorylineName, StorylineDescription, isPublic, isFinished, isInTrashBin, cover from Storyline "
            "where StorylineId = %s",
            (storyline_id,)
        )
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
            "select Storyline_team.teamId from Storyline_team, ThePermissionsOfTheUserInTheTeam where "
            "Storyline_team.StorylineId = %s and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (storyline_id, uid)
        )
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select StorylineName, StorylineDescription, isPublic, isFinished, isInTrashBin, cover from Storyline "
            "where StorylineId = %s",
            (storyline_id,)
        )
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
            "select 1 from Storyline_personal where StorylineId = %s and uid = %s",
            (storyline_id, uid)
        )
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
        sql.executeUpdate("update Storyline set isInTrashBin = 1 where StorylineId = %s", (storyline_id,))
        return jsonify({'status': 'success'})
    elif storyline_type == 'team':
        resultSet = sql.executeQuery(
            "select Storyline_team.teamId from Storyline_team, ThePermissionsOfTheUserInTheTeam where "
            "Storyline_team.StorylineId = %s and Storyline_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (storyline_id, uid)
        )
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        teamId = resultSet[0][0]
        resultSet1 = sql.executeQuery(
            "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
            (uid, teamId)
        )
        if resultSet1[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                                    '剧组管理员']:
            return jsonify({'status': 'failed', 'message': '您没有权限'})
        sql.executeUpdate("update Storyline set isInTrashBin = 1 where StorylineId = %s", (storyline_id,))
        return jsonify({'status': 'success'})
    else:
        return jsonify({'status': 'failed', 'message': '参数错误'})

@storylineView.route('/api/storyline/search', methods=['POST'])
def search_storyline():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct Storyline.StorylineName, Storyline.cover, Storyline.StorylineDescription, "
        "Storyline.StorylineId from Storyline, Storyline_team, ThePermissionsOfTheUserInTheTeam where "
        "Storyline.isInTrashBin = 0 and Storyline.StorylineName LIKE %s and (Storyline.StorylineId=Storyline_team.StorylineId and "
        "ThePermissionsOfTheUserInTheTeam.teamId=Storyline_team.teamId and "
        "ThePermissionsOfTheUserInTheTeam.uid=%s)",
        (f"%{keyword}%", uid)
    )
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
        "select distinct Storyline.StorylineName, Storyline.cover, Storyline.StorylineDescription, "
        "Storyline.StorylineId from Storyline, Storyline_personal where Storyline.isInTrashBin = 0 and Storyline.StorylineName LIKE %s and "
        "(Storyline.StorylineId=Storyline_personal.StorylineId and Storyline_personal.uid=%s)",
        (f"%{keyword}%", uid)
    )
    for i in resultSet:
        result.append({
            'StorylineName': i[0],
            'cover': i[1],
            'StorylineDescription': i[2],
            'StorylineId': i[3],
            'type': 'personal'
        })
    return jsonify({'status': 'success', 'result': result})
