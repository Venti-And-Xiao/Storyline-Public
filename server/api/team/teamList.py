from flask import Blueprint, request, jsonify
from pymysql.err import IntegrityError

from server.sessions import verifyUserLogin
from server.SQL import sql

teamList = Blueprint('teamList', __name__, template_folder='templates')


@teamList.route('/api/teams/list', methods=['GET'])
def list_team():
    if 'uid' in request.args:
        uid = request.args.get('uid', type=int)
        if uid is None:
            return {'status': 'failed', 'message': '用户编号无效'}
    else:
        logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
        if not logged_in:
            return {'status': 'failed', 'message': '未登录'}
    query_type = request.args.get('qt', 'all')
    filters = {'all': '', 'joined': ' AND t.teamCreatorId <> m.uid', 'created': ' AND t.teamCreatorId = m.uid'}
    if query_type not in filters:
        return {'status': 'failed', 'message': '查询类型无效'}
    rows = sql.executeQuery(
        "SELECT t.teamId, t.teamName, COALESCE(u.name, u.username), t.teamAvatar FROM teams t "
        "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId "
        "JOIN users u ON u.uid = t.teamCreatorId WHERE m.uid = %s" + filters[query_type],
        (uid,),
    )
    return {'status': 'success', 'teamList': [
        {'teamId': row[0], 'teamName': row[1], 'teamCreator': row[2], 'teamAvatar': row[3]} for row in rows
    ]}


@teamList.route('/api/teams/create', methods=['POST'])
def create_team():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not all(isinstance(data.get(k), str) and data[k].strip()
                                             for k in ('teamName', 'teamDescription')):
        return {'status': 'failed', 'message': '请填写剧组名称和简介'}
    name = data['teamName'].strip()
    if len(name) > 24:
        return {'status': 'failed', 'message': '剧组名称不能超过 24 个字'}
    try:
        with sql.transaction() as cursor:
            cursor.execute(
                "INSERT INTO teams (teamName, teamDescription, teamCreatorId) VALUES (%s, %s, %s)",
                (name, data['teamDescription'].strip(), uid),
            )
            team_id = cursor.lastrowid
            cursor.execute(
                "INSERT INTO ThePermissionsOfTheUserInTheTeam (teamId, uid, PermissionName) "
                "VALUES (%s, %s, '剧组管理员')", (team_id, uid),
            )
    except IntegrityError as exc:
        if exc.args[0] == 1062:
            return {'status': 'failed', 'message': '剧组名称已存在'}
        raise
    return {'status': 'success', 'message': '创建成功', 'teamId': team_id}


@teamList.route('/api/teams/delete', methods=['POST'])
def delete_team():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not str(data.get('teamId')).isdecimal():
        return {'status': 'failed', 'message': '参数错误'}
    team_id = data['teamId']
    with sql.transaction() as cursor:
        cursor.execute("SELECT teamCreatorId FROM teams WHERE teamId = %s FOR UPDATE", (team_id,))
        team = cursor.fetchone()
        if not team:
            return {'status': 'failed', 'message': '团队不存在'}
        if team[0] != uid:
            return {'status': 'failed', 'message': '目前只有团队创建者可以删除团队'}
        cursor.execute("DELETE FROM Invitations WHERE teamId = %s", (team_id,))
        cursor.execute("DELETE FROM MessageForUser WHERE senderType = 'team' AND senderId = %s "
                       "AND messageType = 'invitation'", (team_id,))
        # The team membership foreign key has ON DELETE CASCADE.
        cursor.execute("DELETE FROM teams WHERE teamId = %s", (team_id,))
    return {'status': 'success', 'message': '删除成功'}


@teamList.route('/api/teams/search', methods=['POST'])
def search_team():
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct teamId, teamName, teamAvatar from teams where teamName LIKE %s",
        (f"%{keyword}%",)
    )
    result = []
    for i in resultSet:
        result.append({
            'teamId': i[0],
            'teamName': i[1],
            'teamAvatar': i[2],
        })
    return jsonify({'status': 'success', 'result': result})
