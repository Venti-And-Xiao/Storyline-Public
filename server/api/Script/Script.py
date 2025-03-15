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
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, 'personal', true "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 0 "
                                                      "union "
                                                      "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                                                      "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
                                                      "where script_team.ScriptId = Script.ScriptId "
                                                      "and script_team.teamId = teams.teamId "
                                                      "and teams.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
                                                      "and script_team.teamId in ("
                                                      "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'personal' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, 'personal', true "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 0"
        )
    elif type == 'team' and teamId is None and status is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.ScriptId   = Script.ScriptId "
            "and script_team.teamId = teams.teamId "
            "and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and script_team.teamId in (select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None and status is None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select distinct Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.ScriptId = Script.ScriptId "
            "and script_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId "
            "and script_team.teamId = " + str(
                teamId) + " and isInTrashBin = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None and status == 'doing':
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.ScriptId = Script.ScriptId "
            "and script_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId "
            "and script_team.teamId = " + str(
                teamId) + " and Script.isInTrashBin = 0 and Script.isFinished = 0 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
                uid)
        )
    elif type == 'team' and teamId is not None and status == 'done':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.ScriptId = Script.ScriptId "
            "and script_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId "
            "and script_team.teamId = " + str(
                teamId) + " and Script.isInTrashBin = 0 and Script.isFinished = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(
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
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, 'personal', true "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 1 "
                                                      "union "
                                                      "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
                                                      "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
                                                      "where script_team.ScriptId   = Script.ScriptId "
                                                      "and script_team.teamId = teams.teamId "
                                                      "and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
                                                      "and script_team.teamId in ("
                                                      "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'personal':
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, users.name, 'personal', true "
            "from script_personal, Script, users "
            "where script_personal.ScriptId = Script.ScriptId "
            "and script_personal.uid = users.uid "
            "and script_personal.uid = " + str(uid) + " and isInTrashBin = 1"
        )
    elif type == 'team' and teamId is None:
        resultSet = sql.executeQuery(
            "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.ScriptId   = Script.ScriptId "
            "and script_team.teamId = teams.teamId "
            "and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId "
            "and script_team.teamId in ("
            "select teamId from ThePermissionsOfTheUserInTheTeam where uid = " + str(
                uid) + ") and isInTrashBin = 1 and ThePermissionsOfTheUserInTheTeam.uid = " + str(uid)
        )
    elif type == 'team' and teamId is not None:
        resultSet = sql.executeQuery(
            "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '您不在此团队中'})
        resultSet = sql.executeQuery(
            "select distinct Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team', ThePermissionsOfTheUserInTheTeam.PermissionName "
            "from script_team, Script, teams, ThePermissionsOfTheUserInTheTeam "
            "where script_team.ScriptId = Script.ScriptId "
            "and script_team.teamId = teams.teamId "
            "and ThePermissionsOfTheUserInTheTeam.teamId = script_team.teamId "
            "and script_team.teamId = " + str(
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
        "select 1 from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + teamId)
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在此团队中'})
    resultSet = sql.executeQuery(
        "select Script.ScriptId, Script.ScriptName, Script.ScriptDescription, Script.cover, teams.teamName, 'team' "
        "from script_team, Script, teams "
        "where script_team.ScriptId   = Script.ScriptId "
        "and script_team.teamId = teams.teamId "
        "and script_team.teamId = " + str(teamId) + " and isInTrashBin = 1"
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
def script_personal_delete():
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
def script_personal_restore():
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


@scriptView.route('/api/scripts/team/restore', methods=['POST'])
def script_team_restore():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    script_id = data.get('ScriptId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select script_team.teamId from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            script_id) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    else:
        teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = " + str(
            teamId) + " and uid = " + str(uid))
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate(
            "update Script set isInTrashBin = 0 where ScriptId = " + str(script_id))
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
        "select ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            script_id) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate(
            "update Script set isInTrashBin = 1 where ScriptId = " + str(script_id))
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
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = " + str(
            teamId) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        resultSet = sql.executeQuery("select max(ScriptId) from Script")
        if len(resultSet) == 0 or resultSet[0][0] is None:
            newScriptId = 1
        else:
            newScriptId = resultSet[0][0] + 1
        sql.executeUpdate(
            "insert into Script (ScriptId, ScriptName, ScriptDescription, cover) values (" + str(
                newScriptId) + ", '" + ScriptName + "', '" + ScriptDescription + "', '" + cover + "')")
        sql.executeUpdate(
            "insert into script_team (teamId, ScriptId) values (" + str(teamId) + ", " + str(newScriptId) + ")")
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
    ScriptNodeId = str(scriptId) + str(ScriptNodeType) + str(Character if Character is not None else '') + str(
        Content if Content is not None else '') + str(LensLanguage if LensLanguage is not None else '')
    ScriptNodeId = calculate_md5(ScriptNodeId)
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select teamId from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            scriptId) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    else:
        teamId = resultSet[0][0]
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = " + str(
            teamId) + " and uid = " + str(uid))
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人']:
        resultSet = sql.executeQuery(
            "select 1 from ScriptNodes where ScriptNodeId = " + str(ScriptNodeId) + " and ScriptId = " + str(
                scriptId))
        if len(resultSet) != 0:
            return jsonify({'status': 'failed', 'message': '节点ID已存在'})
        resultSet = sql.executeQuery(
            "select 1 from ScriptNodes where precursor = " + str(precursor) + " and ScriptId = " + str(scriptId))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '前驱节点不存在'})
        successorRes = sql.executeQuery(
            "select ScriptNodeId from ScriptNodes where precursor = " + str(ScriptNodeId) + " and ScriptId = " + str(
                precursor))
        oldSuccessor = successorRes[0][0]
        NewPredecessorForoldSuccessor = ScriptNodeId
        sql.executeUpdate(
            "update ScriptNodes set precursor = " + str(NewPredecessorForoldSuccessor) + " where ScriptNodeId = " + str(
                oldSuccessor))
        sql.executeUpdate(
            "insert into ScriptNodes (ScriptId, ScriptNodeId, ScriptNodeType, `Character`, Content, LensLanguage, precursor, successor) values (" + str(
                scriptId) + ", '" + ScriptNodeId + "', '" + ScriptNodeType + "', '" + Character + "', '" + Content + "', '" + LensLanguage + "', '" + precursor + "', '" + oldSuccessor + "')")
        return jsonify({'status': 'success', 'message': '添加成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


# @scriptView.route('/api/scripts/updateScriptContent', methods=['POST'])
# def update_Script_Content():
#     cookies = request.headers.get('Cookies')
#     data = request.get_json()
#     scriptId = data.get('scriptId')
#     ScriptNodeId = data.get('ScriptNodeId')
#     type = data.get('type')
#     Content = data.get('Content')
#     if scriptId is None:
#         return jsonify({'status': 'failed', 'message': '未指定剧本'})
#     if ScriptNodeId is None:
#         return jsonify({'status': 'failed', 'message': '未指定节点'})
#     if Content is None:
#         return jsonify({'status': 'failed', 'message': '未指定内容'})
#     isLogin, uid = verifyUserLogin(cookies)
#     if not isLogin:
#         return jsonify({'status': 'failed', 'message': '未登录'})
#     if type == 'team':
#         resultSet = sql.executeQuery(
#             "select teamId from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
#                 scriptId) + " and uid = " + str(
#                 uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
#         if len(resultSet) == 0:
#             return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
#         else:
#             teamId = resultSet[0][0]
#         resultSet = sql.executeQuery(
#             "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = " + str(
#                 teamId) + " and uid = " + str(uid))
#         if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人']:
#             sql.executeUpdate(
#                 "update Script set ScriptContent = '" + Content + "' where ScriptId = " + str(scriptId))
#             return jsonify({'status': 'success', 'message': '修改成功'})
#         else:
#             return jsonify({'status': 'failed', 'message': '您没有权限'})
#     elif type == 'personal':
#         resultSet = sql.executeQuery(
#             "select 1 from script_personal where ScriptId = " + str(scriptId) + " and uid = " + str(uid))
#         if len(resultSet) == 0:
#             return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
#         sql.executeUpdate(
#             "update Script set ScriptContent = '" + Content + "' where ScriptId = " + str(
#                 ScriptNodeId) + " and ScriptId = " + str(scriptId))
#         return jsonify({'status': 'success', 'message': '修改成功'})
#     else:
#         return jsonify({'status': 'failed', 'message': '参数错误'})


# @scriptView.route('/api/scripts/getScriptContent', methods=['GET'])
# def get_Script_Content():
#     cookies = request.headers.get('Cookies')
#     scriptId = request.args.get('scriptId')
#     type = request.args.get('type')
#     if scriptId is None:
#         return jsonify({'status': 'failed', 'message': '未指定剧本'})
#     isLogin, uid = verifyUserLogin(cookies)
#     if not isLogin:
#         return jsonify({'status': 'failed', 'message': '未登录'})
#     if type == 'team':
#         resultSet = sql.executeQuery(
#             "select teamId from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
#                 scriptId) + " and uid = " + str(
#                 uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
#         if len(resultSet) == 0:
#             return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
#         else:
#             teamId = resultSet[0][0]
#         resultSet = sql.executeQuery(
#             "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = " + str(
#                 teamId) + " and uid = " + str(uid))
#         if len(resultSet) != 0:
#             resultSet = sql.executeQuery(
#                 "select ScriptContent from Script where ScriptId = " + str(scriptId))
#             return jsonify({'status': 'success', 'data': resultSet[0][0]})
#         else:
#             return jsonify({'status': 'failed', 'message': '您没有权限'})
#     elif type == 'personal':
#         resultSet = sql.executeQuery(
#             "select 1 from script_personal where ScriptId = " + str(scriptId) + " and uid = " + str(uid))
#         if len(resultSet) == 0:
#             return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
#         resultSet = sql.executeQuery(
#             "select ScriptContent from Script where ScriptId = " + str(scriptId))
#         return jsonify({'status': 'success', 'data': resultSet[0][0]})
#     else:
#         return jsonify({'status': 'failed', 'message': '参数错误'})


@scriptView.route('/api/script/personal/updateScriptContent', methods=['POST'])
def update_Script_Content():
    cookies = request.headers.get('Cookies')
    data = request.get_json()
    scriptId = data.get('scriptId')
    Content = data.get('Content')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if Content is None:
        return jsonify({'status': 'failed', 'message': '未指定内容'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from script_personal where ScriptId = " + str(scriptId) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Script set ScriptContent = '" + Content + "' where ScriptId = " + str(scriptId))
    return jsonify({'status': 'success', 'message': '修改成功'})


@scriptView.route('/api/script/team/updateScriptContent', methods=['POST'])
def update_team_Script_Content():
    cookies = request.headers.get('Cookies')
    data = request.get_json()
    scriptId = data.get('scriptId')
    Content = data.get('Content')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    if Content is None:
        return jsonify({'status': 'failed', 'message': '未指定内容'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            scriptId) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate(
            "update Script set ScriptContent = '" + Content + "' where ScriptId = " + str(scriptId))
        return jsonify({'status': 'success', 'message': '修改成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


@scriptView.route('/api/script/personal/getScriptContent', methods=['GET'])
def get_Script_Content():
    cookies = request.headers.get('Cookies')
    scriptId = request.args.get('scriptId')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from script_personal where ScriptId = " + str(scriptId) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    resultSet = sql.executeQuery(
        "select ScriptContent from Script where ScriptId = " + str(scriptId))
    return jsonify({'status': 'success', 'data': resultSet[0][0]})


@scriptView.route('/api/script/team/getScriptContent', methods=['GET'])
def get_team_Script_Content():
    cookies = request.headers.get('Cookies')
    scriptId = request.args.get('scriptId')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            scriptId) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    resultSet = sql.executeQuery(
        "select ScriptContent from Script where ScriptId = " + str(scriptId))
    return jsonify({'status': 'success', 'data': resultSet[0][0]})


@scriptView.route('/api/script/personal/getScriptInfo', methods=['GET'])
def get_Script_Info():
    cookies = request.headers.get('Cookies')
    scriptId = request.args.get('scriptId')
    if scriptId is None:
        return jsonify({'status': 'failed', 'message': '未指定剧本'})
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select 1 from script_personal where ScriptId = " + str(scriptId) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    resultSet = sql.executeQuery(
        "select ScriptName, ScriptDescription, cover, isFinished, isPublic, isInTrashBin from Script where ScriptId = " + str(
            scriptId))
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
        "select PermissionName from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            scriptId) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    PermissionName = resultSet[0][0]
    isAdminInTeam = False
    if PermissionName in ['副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人',
                          '剧组管理员']:
        isAdminInTeam = True
    resultSet = sql.executeQuery(
        "select ScriptName, ScriptDescription, cover, isFinished, isPublic, isInTrashBin from Script where ScriptId = " + str(
            scriptId))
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
    resultSet = sql.executeQuery(
        "select 1 from script_personal where ScriptId = " + str(scriptId) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是此剧本的所有者'})
    sql.executeUpdate(
        "update Script set ScriptName = '" + ScriptName + "', ScriptDescription = '" + ScriptDescription + "', cover = '" + cover + "', isFinished = " + str(
            isFinished) + ", isPublic = " + str(isPublic) + " where ScriptId = " + str(scriptId))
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
        "select ThePermissionsOfTheUserInTheTeam.PermissionName from script_team, ThePermissionsOfTheUserInTheTeam where ScriptId = " + str(
            scriptId) + " and uid = " + str(uid) + " and script_team.teamId = ThePermissionsOfTheUserInTheTeam.teamId")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不是该剧组的成员'})
    if resultSet[0][0] in ['剧务', '副导演', '导演', '编剧', '出品人', '制片人', '制片主任', '电影制片人',
                           '剧组管理员']:
        sql.executeUpdate(
            "update Script set ScriptName = '" + ScriptName + "', ScriptDescription = '" + ScriptDescription + "', cover = '" + cover + "', isFinished = " + str(
                isFinished) + ", isPublic = " + str(isPublic) + " where ScriptId = " + str(scriptId))
        return jsonify({'status': 'success', 'message': '修改成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})

@scriptView.route('/api/script/search', methods=['POST'])
def search_script():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct Script.ScriptName, Script.cover, Script.ScriptDescription, Script.ScriptId from Script, script_team, ThePermissionsOfTheUserInTheTeam where Script.ScriptName LIKE '%" + keyword + "%' " + 
        "and (Script.ScriptId=script_team.ScriptId and ThePermissionsOfTheUserInTheTeam.teamId=script_team.teamId and ThePermissionsOfTheUserInTheTeam.uid=" + str(uid) + ")")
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
        "select distinct Script.ScriptName, Script.cover, Script.ScriptDescription, Script.ScriptId from Script, script_personal where  Script.ScriptName LIKE '%" + keyword + "%' " + 
        "and (Script.ScriptId=script_personal.ScriptId and script_personal.uid=" + str(uid) + ")" )
    for i in resultSet:
        result.append({
            'ScriptName': i[0],
            'cover': i[1],
            'Description': i[2],
            'ScriptId': i[3],
            'type': 'person'
        })
    return jsonify({'status': 'success', 'result': result})