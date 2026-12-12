import base64
import hashlib
import hmac
import json
import os
import time
from uuid import uuid4

from flask import Blueprint, request, jsonify

from server.sessions import verifyUserLogin
from server.SQL import sql

scriptView = Blueprint('scriptView', __name__, template_folder='templates')


@scriptView.route('/api/scripts/list', methods=['GET'])
def list_script():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    teamId = request.args.get('teamId')
    status = request.args.get('status')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录账号，无法获取剧本列表'})
    if type == 'all' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, "
            "'personal', true from script_personal, Script, users where script_personal.ScriptId = "
            "Script.ScriptId and script_personal.uid = users.uid and script_personal.uid = %s and isInTrashBin = "
            "0 union select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, "
            "teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, "
            "teams, ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and "
            "script_team.teamId = teams.teamId and teams.teamId = ThePermissionsOfTheUserInTheTeam.teamId and "
            "script_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and "
            "isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid, uid)
        )
    elif type == 'personal' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, "
            "'personal', true from script_personal, Script, users where script_personal.ScriptId = "
            "Script.ScriptId and script_personal.uid = users.uid and script_personal.uid = %s and isInTrashBin = "
            "0",
            (uid,)
        )
    elif type == 'team' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, "
            "'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, teams, "
            "ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and script_team.teamId "
            "= teams.teamId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and "
            "script_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and "
            "isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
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
            "select distinct Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, "
            "teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, "
            "teams, ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and "
            "script_team.teamId = teams.teamId and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId "
            "and script_team.teamId = %s and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (teamId, uid)
        )
    elif type == 'team' and teamId is not None and status == 'doing':
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
            (uid, teamId)
        )
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, "
            "'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, teams, "
            "ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and script_team.teamId "
            "= teams.teamId and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId and "
            "script_team.teamId = %s and Script.isInTrashBin = 0 and Script.isFinished = 0 and "
            "ThePermissionsOfTheUserInTheTeam.uid = %s",
            (teamId, uid)
        )
    elif type == 'team' and teamId is not None and status == 'done':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, "
            "'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, teams, "
            "ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and script_team.teamId "
            "= teams.teamId and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId and "
            "script_team.teamId = %s and Script.isInTrashBin = 0 and Script.isFinished = 1 and "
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
                'isOwner': False if i[6] == 0 else True
            })
        else:
            if i[6] in ['副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员']:
                res.append({
                    'id': i[0],
                    'name': i[1],
                    'description': i[2],
                    'image': i[3],
                    'owner': i[4],
                    'type': i[5],
                    'PermissionName': i[6],
                    'isAdminInTeam': True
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
                    'isAdminInTeam': False
                })
    return jsonify({'status': 'success', 'data': res})


@scriptView.route('/api/scripts/list/trash', methods=['GET'])
def list_script_trash():
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    teamId = request.args.get('teamId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    if type == 'all':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, "
            "'personal', true from script_personal, Script, users where script_personal.ScriptId = "
            "Script.ScriptId and script_personal.uid = users.uid and script_personal.uid = %s and isInTrashBin = "
            "1 union select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, "
            "teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, "
            "teams, ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and "
            "script_team.teamId = teams.teamId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and script_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and "
            "isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = %s",
            (uid, uid, uid)
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, "
            "'personal', true from script_personal, Script, users where script_personal.ScriptId = "
            "Script.ScriptId and script_personal.uid = users.uid and script_personal.uid = %s and isInTrashBin = "
            "1",
            (uid,)
        )
    elif type == 'team' and teamId is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, "
            "'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, teams, "
            "ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and script_team.teamId "
            "= teams.teamId and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId and "
            "script_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = %s) and "
            "isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = %s",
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
            "select distinct Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, "
            "teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, Script, "
            "teams, ThePermissionsOfTheUserInTheTeam where script_team.ScriptId = Script.ScriptId and "
            "script_team.teamId = teams.teamId and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId "
            "and script_team.teamId = %s and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = %s",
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
            if i[6] in ['副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员']:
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


@scriptView.route('/api/scripts/list/team/trash', methods=['GET'])
def list_team_script_trash():
    cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    resultSet = sql.executeQuery(
        "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, "
        "'team' from script_team, Script, teams where script_team.ScriptId = Script.ScriptId and "
        "script_team.teamId = teams.teamId and script_team.teamId = %s and isInTrashBin = 1",
        (teamId,)
    )
    res = []
    for i in resultSet:
        res.append({
            'id': i[0],
            'name': i[1],
            'description': i[2],
            'image': i[3],
            'owner': i[4],
            'type': i[5],
            'isInTrash': True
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
    with sql.transaction() as cursor:
        cursor.execute(
            "insert into Script (ScriptName, ScriptDescription, cover) values (%s, %s, %s)",
            (ScriptName, ScriptDescription, cover)
        )
        cursor.execute(
            "insert into script_personal (uid, ScriptId) values (%s, %s)",
            (uid, cursor.lastrowid)
        )
    return jsonify({'status': 'success', 'message': '创建成功'})


@scriptView.route('/api/scripts/user/delete', methods=['POST'])
def script_personal_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select 1 from script_personal where ScriptId = %s and uid = %s", (script_id, uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate("update Script set isInTrashBin = 1 where ScriptId = %s", (script_id,))
    return jsonify({'status': 'success'})


@scriptView.route('/api/scripts/user/restore', methods=['POST'])
def script_personal_restore():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select 1 from script_personal where ScriptId = %s and uid = %s", (script_id, uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate("update Script set isInTrashBin = 0 where ScriptId = %s", (script_id,))
    return jsonify({'status': 'success'})


@scriptView.route('/api/scripts/team/restore', methods=['POST'])
def script_team_restore():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select script_team.teamId from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = %s and uid "
        "= %s and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId",
        (script_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    else:
        teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = %s and uid = %s",
        (teamId, uid)
    )
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate("update Script set isInTrashBin = 0 where ScriptId = %s", (script_id,))
        return jsonify({'status': 'success'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


@scriptView.route('/api/scripts/team/delete', methods=['POST'])
def script_team_delete():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, "
        "ThePermissionsOfTheUserInTheTeam where ScriptId = %s and uid = %s and script_team.teamId = "
        "ThePermissionsOfTheUserInTheTeam.teamId",
        (script_id, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate("update Script set isInTrashBin = 1 where ScriptId = %s", (script_id,))
        return jsonify({'status': 'success'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


@scriptView.route('/api/scripts/team/create', methods=['POST'])
def create_team_script():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    ScriptName = data.get('ScriptName')
    ScriptDescription = data.get('ScriptDescription')
    cover = data.get('Cover', 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg')
    teamId = data.get('teamId')
    if ScriptName is None or ScriptName == '':
        return jsonify({'status': 'failed', 'message': '剧本名不能为空'})
    if ScriptDescription is None:
        ScriptDescription = ''
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = %s and uid = %s",
        (teamId, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        with sql.transaction() as cursor:
            cursor.execute(
                "insert into Script (ScriptName, ScriptDescription, cover) values (%s, %s, %s)",
                (ScriptName, ScriptDescription, cover)
            )
            cursor.execute(
                "insert into script_team (teamId, ScriptId) values (%s, %s)",
                (teamId, cursor.lastrowid)
            )
        return jsonify({'status': 'success', 'message': '创建成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


@scriptView.route('/api/scripts/addScriptNode', methods=['POST'])
def add_script_node():
    cookies = request.headers.get('Cookies')
    data = request.get_json()
    scriptId = data.get('scriptId')
    ScriptNodeType = data.get('ScriptNodeType')
    Character = data.get('Character', '')
    Content = data.get('Content')
    LensLanguage = data.get('LensLanguage', '')
    precursor = data.get('precursor')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if ScriptNodeType is None:
        return jsonify({'status': 'failed', 'message': '未指定节点类型'})
    if Content is None:
        return jsonify({'status': 'failed', 'message': '未指定内容'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    permissions = sql.executeQuery(
        "select p.PermissionName from script_team s join ThePermissionsOfTheUserInTheTeam p "
        "on p.teamId = s.teamId where s.ScriptId = %s and p.uid = %s",
        (scriptId, uid)
    )
    if not permissions:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if permissions[0][0] not in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})

    node_id = uuid4().hex
    precursor = '-1' if precursor is None else str(precursor)
    with sql.transaction() as cursor:
        cursor.execute("select ScriptId from Script where ScriptId = %s FOR UPDATE", (scriptId,))
        if not cursor.fetchone():
            return jsonify({'status': 'failed', 'message': '剧本不存在'})
        if precursor == '-1':
            cursor.execute(
                "select ScriptNodeId from ScriptNodes where ScriptId = %s and (precursor = '-1' or precursor is null)",
                (scriptId,)
            )
            head = cursor.fetchone()
            successor = head[0] if head else '-1'
        else:
            cursor.execute(
                "select successor from ScriptNodes where ScriptId = %s and ScriptNodeId = %s",
                (scriptId, precursor)
            )
            previous = cursor.fetchone()
            if not previous:
                return jsonify({'status': 'failed', 'message': '前驱节点不存在'})
            successor = previous[0] or '-1'
            cursor.execute(
                "update ScriptNodes set successor = %s where ScriptId = %s and ScriptNodeId = %s",
                (node_id, scriptId, precursor)
            )
        if successor != '-1':
            cursor.execute(
                "update ScriptNodes set precursor = %s where ScriptId = %s and ScriptNodeId = %s",
                (node_id, scriptId, successor)
            )
        cursor.execute(
            "insert into ScriptNodes (ScriptId, ScriptNodeId, ScriptNodeType, `Character`, Content, LensLanguage, "
            "precursor, successor) values (%s, %s, %s, %s, %s, %s, %s, %s)",
            (scriptId, node_id, ScriptNodeType, Character, Content, LensLanguage, precursor, successor)
        )
    return jsonify({'status': 'success', 'message': '添加成功', 'ScriptNodeId': node_id})


SCRIPT_EDITORS = {'剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员'}


def _script_response(**fields):
    response = jsonify(fields)
    response.headers['Cache-Control'] = 'no-store'
    return response


def _revision(stored):
    return hashlib.sha256((stored or '').encode('utf-8')).hexdigest()


def _valid_editor_state(state):
    # Flask stores the update opaquely. The editor is responsible for decoding Yjs.
    if not isinstance(state, str) or not state:
        return False
    try:
        raw = base64.b64decode(state, validate=True)
    except ValueError:
        return False
    return base64.b64encode(raw).decode('ascii') == state


def _read_script(stored):
    # Existing ScriptContent values are plain HTML. Only interpret our own tagged
    # envelope, and never treat a damaged or unsupported version as a blank draft.
    if stored is not None and not isinstance(stored, str):
        raise ValueError('Invalid script content')
    if stored is None or not stored.startswith('{"$storyline":'):
        return stored, None, False
    document = json.loads(stored)
    html, state = document['html'], document['editorState']
    if type(document['$storyline']) is not int or document['$storyline'] != 1:
        raise ValueError('Unsupported script version')
    if not isinstance(html, str) or (state is not None and not _valid_editor_state(state)):
        raise ValueError('Invalid script document')
    return html, state, True


def editor_ticket(script_id):
    secret = os.getenv("STORYLINE_EDITOR_SECRET", "").encode()
    if len(secret) < 32:
        return None
    expires = int(time.time()) + 300
    payload = f"script-{script_id}:{expires}".encode()
    return f"{expires}.{hmac.digest(secret, payload, 'sha256').hex()}"


@scriptView.get('/api/script/<scope>/getScriptContent')
@scriptView.post('/api/script/<scope>/updateScriptContent')
def script_content(scope):
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return _script_response(status='failed', code='forbidden', message='未登录')
    saving = request.method == 'POST'
    data = request.get_json(silent=True) if saving else request.args
    raw_id = str(data.get('scriptId')) if isinstance(data, dict) else ''
    if not raw_id.isascii() or not raw_id.isdigit() or len(raw_id) > 20 or not 0 < int(raw_id) < 2**64:
        return _script_response(status='failed', message='未指定剧本')
    script_id = int(raw_id)
    if saving and not isinstance(data.get('Content'), str):
        return _script_response(status='failed', message='未指定内容')

    # Use the same edit rights for HTTP saves and collaboration. Lock membership
    # and the script together for a save so a removed member can't update it.
    if scope == 'personal':
        query = ("SELECT s.ScriptContent, s.isInTrashBin, 1 FROM Script s "
                 "JOIN script_personal p ON p.ScriptId = s.ScriptId "
                 "WHERE s.ScriptId = %s AND p.uid = %s")
    elif scope == 'team':
        query = ("SELECT s.ScriptContent, s.isInTrashBin, m.PermissionName FROM Script s "
                 "JOIN script_team t ON t.ScriptId = s.ScriptId "
                 "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId "
                 "WHERE s.ScriptId = %s AND m.uid = %s")
    else:
        return _script_response(status='failed', message='剧本类型错误')
    with sql.transaction() as cursor:
        cursor.execute(query + (" FOR UPDATE" if saving else ""), (script_id, uid))
        member = cursor.fetchone()
        if not member:
            return _script_response(status='failed', code='forbidden', message='剧本不存在或无权查看')
        stored, trashed, role = member
        can_edit = not trashed and (scope == 'personal' or role in SCRIPT_EDITORS)
        if saving and not can_edit:
            return _script_response(status='failed', code='forbidden', message='您没有编辑权限或剧本已删除')
        try:
            html, state, versioned = _read_script(stored)
        except (ValueError, KeyError, TypeError, RecursionError):
            return _script_response(status='failed', code='invalid_document', message='剧本文档损坏或版本不受支持')

        if not can_edit:
            return _script_response(status='success', data=html, canEdit=False)
        revision = _revision(stored)
        if not saving:
            return _script_response(status='success', data=html, canEdit=True, revision=revision,
                                    editorState=state, editorTicket=editor_ticket(script_id), editorUser=str(uid))

        incoming = data.get('editorState')
        if incoming is not None and not _valid_editor_state(incoming):
            return _script_response(status='failed', code='invalid_state', message='协作数据格式错误')

        # A client may retry after the response to a committed save was lost.
        # Once upgraded, a script cannot be overwritten by an older HTML-only client.
        legacy = not versioned and 'revision' not in data and 'editorState' not in data
        complete = 'revision' in data and 'editorState' in data
        downgrade = state is not None and incoming is None
        identical = versioned and data['Content'] == html and incoming == state
        if not legacy and (not complete or downgrade or (not identical and data['revision'] != revision)):
            return _script_response(status='failed', code='conflict', message='剧本已更新，请先合并最新版本',
                                    revision=revision, data=html, editorState=state)
        if not identical:
            snapshot = json.dumps({'$storyline': 1, 'html': data['Content'], 'editorState': incoming},
                                  ensure_ascii=False, separators=(',', ':'))
            cursor.execute("UPDATE Script SET ScriptContent = %s WHERE ScriptId = %s", (snapshot, script_id))
            revision = _revision(snapshot)
    return _script_response(status='success', message='修改成功', revision=revision, editorTicket=editor_ticket(script_id))


@scriptView.route('/api/script/personal/getScriptInfo', methods=['GET'])
def get_Script_Info():
    cookies = request.headers.get('Cookies')
    scriptId = request.args.get('scriptId')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select 1 from script_personal where ScriptId = %s and uid = %s", (scriptId, uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    resultSet = sql.executeQuery(
        "select ScriptName, ScriptDescription, cover, isFinished, isPublic, isInTrashBin from Script where "
        "ScriptId = %s",
        (scriptId,)
    )
    return jsonify({'status': 'success', 'data': {'ScriptName': resultSet[0][0], 'ScriptDescription': resultSet[0][1],
                                                  'coverUrl': resultSet[0][2], 'isFinished': resultSet[0][3],
                                                  'isPublic': resultSet[0][4], 'isInTrashBin': resultSet[0][5],
                                                  'isOwner': True}})


@scriptView.route('/api/script/team/getScriptInfo', methods=['GET'])
def get_team_Script_Info():
    cookies = request.headers.get('Cookies')
    scriptId = request.args.get('scriptId')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select PermissionName from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = %s and uid = "
        "%s and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId",
        (scriptId, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    PermissionName = resultSet[0][0]
    isAdminInTeam = False
    if PermissionName in ['副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人',
                          '剧组管理员']:
        isAdminInTeam = True
    resultSet = sql.executeQuery(
        "select ScriptName, ScriptDescription, cover, isFinished, isPublic, isInTrashBin from Script where "
        "ScriptId = %s",
        (scriptId,)
    )
    return jsonify({'status': 'success', 'data': {'ScriptName': resultSet[0][0], 'ScriptDescription': resultSet[0][1],
                                                  'coverUrl': resultSet[0][2], 'isFinished': resultSet[0][3],
                                                  'isPublic': resultSet[0][4], 'isInTrashBin': resultSet[0][5],
                                                  'PermissionName': PermissionName, 'isAdminInTeam': isAdminInTeam}})


@scriptView.route('/api/script/personal/updateScriptInfo', methods=['POST'])
def update_Script_Info():
    cookies = request.headers.get('Cookies')
    data = request.get_json()
    scriptId = data.get('scriptId')
    ScriptName = data.get('ScriptName')
    ScriptDescription = data.get('ScriptDescription')
    cover = data.get('cover')
    isFinished = data.get('isFinished')
    isPublic = data.get('isPublic')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if ScriptName is None or ScriptName == '':
        return jsonify({'status': 'failed', 'message': '剧本名不能为空'})
    if ScriptDescription is None:
        ScriptDescription = ''
    if cover is None:
        cover = 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery("select 1 from script_personal where ScriptId = %s and uid = %s", (scriptId, uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Script set ScriptName = %s, ScriptDescription = %s, cover = %s, isFinished = %s, isPublic = %s "
        "where ScriptId = %s",
        (ScriptName, ScriptDescription, cover, isFinished, isPublic, scriptId)
    )
    return jsonify({'status': 'success', 'message': '修改成功'})


@scriptView.route('/api/script/team/updateScriptInfo', methods=['POST'])
def update_team_Script_Info():
    cookies = request.headers.get('Cookies')
    data = request.get_json()
    scriptId = data.get('scriptId')
    ScriptName = data.get('ScriptName')
    ScriptDescription = data.get('ScriptDescription')
    cover = data.get('cover')
    isFinished = data.get('isFinished')
    isPublic = data.get('isPublic')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if ScriptName is None or ScriptName == '':
        return jsonify({'status': 'failed', 'message': '剧本名不能为空'})
    if ScriptDescription is None:
        ScriptDescription = ''
    if cover is None:
        cover = 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, "
        "ThePermissionsOfTheUserInTheTeam where ScriptId = %s and uid = %s and script_team.teamId = "
        "ThePermissionsOfTheUserInTheTeam.teamId",
        (scriptId, uid)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate(
            "update Script set ScriptName = %s, ScriptDescription = %s, cover = %s, isFinished = %s, isPublic = "
            "%s where ScriptId = %s",
            (ScriptName, ScriptDescription, cover, isFinished, isPublic, scriptId)
        )
        return jsonify({'status': 'success', 'message': '修改成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})

@scriptView.route('/api/script/search', methods=['POST'])
def search_script():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct Script.ScriptName, Script.cover, Script.ScriptDescription, Script.ScriptId from Script, "
        "script_team, ThePermissionsOfTheUserInTheTeam where Script.isInTrashBin = 0 and Script.ScriptName LIKE %s and "
        "(Script.ScriptId=script_team.ScriptId and ThePermissionsOfTheUserInTheTeam.teamId=script_team.teamId and "
        "ThePermissionsOfTheUserInTheTeam.uid=%s)",
        (f"%{keyword}%", uid)
    )
    result = []
    for i in resultSet:
        result.append({
            'ScriptName': i[0],
            'cover': i[1],
            'Description': i[2],
            'ScriptId': i[3],
            'type': 'team'
        })
    resultSet = sql.executeQuery(
        "select distinct Script.ScriptName, Script.cover, Script.ScriptDescription, Script.ScriptId from Script, "
        "script_personal where Script.isInTrashBin = 0 and Script.ScriptName LIKE %s and (Script.ScriptId=script_personal.ScriptId and "
        "script_personal.uid=%s)",
        (f"%{keyword}%", uid)
    )
    for i in resultSet:
        result.append({
            'ScriptName': i[0],
            'cover': i[1],
            'Description': i[2],
            'ScriptId': i[3],
            'type': 'personal'
        })
    return jsonify({'status': 'success', 'result': result})
