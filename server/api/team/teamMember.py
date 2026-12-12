from flask import Blueprint, request

from server.api.team.teamPermissions import TEAM_ADMINS
from server.config import webmaster
from server.sessions import local_now, verifyUserLogin
from server.SQL import sql

teamMember = Blueprint('teamMember', __name__, template_folder='templates')

# These roles can assign positions. At least one must remain when a member leaves.
MEMBER_MANAGERS = {'制片人', '导演', '出品人', '电影制片人', '人事管理员', '剧组管理员'}
REMOVAL_ROLES = TEAM_ADMINS | {'人事管理员'}


@teamMember.route('/api/team/members', methods=['GET'])
def team_member():
    _, viewer = verifyUserLogin(request.headers.get('Cookies'))
    team_id = request.args.get('teamId', type=int)
    if team_id is None:
        return {'status': 'failed', 'message': '未指定团队'}
    rows = sql.executeQuery(
        "SELECT u.uid, u.username, COALESCE(u.name, u.username), u.phone, u.Wechat, m.PermissionName, "
        "u.isVerified OR EXISTS (SELECT 1 FROM permissionGiven p WHERE p.uid = u.uid AND p.expireTime >= %s), "
        "u.displayPhone, u.displayWechat, m.showYouInThisTeam, viewer.uid "
        "FROM ThePermissionsOfTheUserInTheTeam m JOIN users u ON u.uid = m.uid "
        "LEFT JOIN ThePermissionsOfTheUserInTheTeam viewer ON viewer.teamId = m.teamId AND viewer.uid = %s "
        "WHERE m.teamId = %s AND (viewer.uid IS NOT NULL OR m.showYouInThisTeam = 1)",
        (local_now().date(), viewer, team_id),
    )
    members = []
    for uid, username, name, phone, wechat, role, verified, show_phone, show_wechat, visible, insider in rows:
        member = {
            'uid': uid, 'username': username, 'name': name, 'permission': role,
            'phone': phone if insider is not None or show_phone else '保密',
            'Wechat': wechat if insider is not None or show_wechat else '保密',
            'isVerified': int(verified or uid == webmaster),
        }
        if insider is not None:
            member['showYouInThisTeam'] = visible
        members.append(member)
    return {'status': 'success', 'data': members}


@teamMember.route('/api/team/getPermission', methods=['GET'])
def team_get_permission():
    rows = sql.executeQuery("SELECT PermissionName, PermissionDescription FROM ThePermissionsInTheTeam")
    return {'status': 'success', 'data': [
        {'label': name, 'value': name, 'description': description} for name, description in rows
    ]}


@teamMember.route('/api/team/members/add', methods=['POST'])
def team_members_add():
    logged_in, operator = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '请先登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not str(data.get('teamId')).isdecimal():
        return {'status': 'failed', 'message': '未指定团队'}
    team_id = data['teamId']
    username = data.get('username')
    role = data.get('permission')
    if not isinstance(username, str) or not isinstance(role, str):
        return {'status': 'failed', 'message': '请填写用户名和职位'}
    with sql.transaction() as cursor:
        cursor.execute("SELECT PermissionName FROM ThePermissionsOfTheUserInTheTeam "
                       "WHERE teamId = %s AND uid = %s FOR UPDATE", (team_id, operator))
        member = cursor.fetchone()
        if not member or member[0] not in MEMBER_MANAGERS:
            return {'status': 'failed', 'message': '您没有权限'}
        cursor.execute("SELECT uid FROM users WHERE username = %s", (username.strip(),))
        user = cursor.fetchone()
        if not user:
            return {'status': 'failed', 'message': '用户不存在'}
        uid = user[0]
        if uid == operator:
            return {'status': 'failed', 'message': '不能添加自己'}
        if str(uid) == str(webmaster):
            return {'status': 'failed', 'message': '不能添加网站管理员'}
        cursor.execute(
            "SELECT 1 FROM permissionGiven p JOIN TheRoleOfUsers r ON p.ROUId = r.ROUId WHERE p.uid = %s "
            "AND p.expireTime >= %s AND r.PermissionName IN ('Personnel of the Org personnel department', "
            "'RoleChecker', 'Salespeople', 'Technical personnel')", (uid, local_now().date()),
        )
        if cursor.fetchone():
            return {'status': 'failed', 'message': '不能添加公司员工'}
        cursor.execute("SELECT 1 FROM ThePermissionsInTheTeam WHERE PermissionName = %s", (role,))
        if not cursor.fetchone():
            return {'status': 'failed', 'message': '权限不存在'}
        cursor.execute("SELECT 1 FROM ThePermissionsOfTheUserInTheTeam WHERE teamId = %s AND uid = %s FOR UPDATE",
                       (team_id, uid))
        if cursor.fetchone():
            return {'status': 'failed', 'message': '用户已在团队中'}
        cursor.execute("INSERT INTO ThePermissionsOfTheUserInTheTeam (teamId, uid, PermissionName) "
                       "VALUES (%s, %s, %s)", (team_id, uid, role))
    return {'status': 'success', 'message': '添加成功'}


@teamMember.route('/api/team/members/delete', methods=['POST'])
def remove_team_member():
    return _remove_member(leaving=False)


@teamMember.route('/api/team/members/exit', methods=['POST'])
def team_members_exit():
    return _remove_member(leaving=True)


def _remove_member(leaving):
    logged_in, operator = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '请先登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not str(data.get('teamId')).isdecimal():
        return {'status': 'failed', 'message': '未指定团队'}
    team_id = data['teamId']
    target = operator if leaving else data.get('uid')
    if not str(target).isdecimal():
        return {'status': 'failed', 'message': '未指定用户'}
    target = int(target)
    if not leaving and target == operator:
        return {'status': 'failed', 'message': '不能删除自己'}
    with sql.transaction() as cursor:
        # Serialize concurrent exits and removals before checking the last manager.
        cursor.execute("SELECT uid, PermissionName FROM ThePermissionsOfTheUserInTheTeam "
                       "WHERE teamId = %s FOR UPDATE", (team_id,))
        roles = dict(cursor.fetchall())
        if operator not in roles:
            return {'status': 'failed', 'message': '您不在该团队中'}
        if not leaving and roles[operator] not in REMOVAL_ROLES:
            return {'status': 'failed', 'message': '您没有权限'}
        if target not in roles:
            return {'status': 'failed', 'message': '用户不在团队中'}
        if roles.pop(target) in MEMBER_MANAGERS and MEMBER_MANAGERS.isdisjoint(roles.values()):
            return {'status': 'failed', 'message': '团队中至少需要一名可以管理成员的管理员'}
        cursor.execute("DELETE FROM ThePermissionsOfTheUserInTheTeam WHERE teamId = %s AND uid = %s",
                       (team_id, target))
    return {'status': 'success', 'message': '退出成功' if leaving else '删除成功'}


@teamMember.route('/api/team/members/modify', methods=['POST'])
def team_members_modify():
    logged_in, operator = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '请先登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not str(data.get('teamId')).isdecimal() or not str(data.get('uid')).isdecimal():
        return {'status': 'failed', 'message': '请指定团队和用户'}
    team_id = data['teamId']
    target = int(data['uid'])
    role = data.get('role')
    if operator == target:
        return {'status': 'failed', 'message': '不能修改自己'}
    if not isinstance(role, str):
        return {'status': 'failed', 'message': '请指定职位'}
    with sql.transaction() as cursor:
        cursor.execute("SELECT uid, PermissionName FROM ThePermissionsOfTheUserInTheTeam "
                       "WHERE teamId = %s AND uid IN (%s, %s) FOR UPDATE", (team_id, operator, target))
        roles = dict(cursor.fetchall())
        if roles.get(operator) not in MEMBER_MANAGERS:
            return {'status': 'failed', 'message': '您没有权限'}
        if target not in roles:
            return {'status': 'failed', 'message': '用户不在团队中'}
        cursor.execute("SELECT 1 FROM ThePermissionsInTheTeam WHERE PermissionName = %s", (role,))
        if not cursor.fetchone():
            return {'status': 'failed', 'message': '权限不存在'}
        cursor.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName = %s "
                       "WHERE teamId = %s AND uid = %s", (role, team_id, target))
    return {'status': 'success', 'message': '修改成功'}


@teamMember.route('/api/team/teamMember/setshowYouInThisTeam', methods=['POST'])
def setshowYouInThisTeam():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '请先登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not str(data.get('teamId')).isdecimal() or data.get('show') not in (0, 1):
        return {'status': 'failed', 'message': '参数错误'}
    with sql.transaction() as cursor:
        cursor.execute("SELECT 1 FROM ThePermissionsOfTheUserInTheTeam WHERE teamId = %s AND uid = %s FOR UPDATE",
                       (data['teamId'], uid))
        if not cursor.fetchone():
            return {'status': 'failed', 'message': '您不在该团队中'}
        cursor.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET showYouInThisTeam = %s "
                       "WHERE teamId = %s AND uid = %s", (data['show'], data['teamId'], uid))
    return {'status': 'success', 'message': '设置成功'}


@teamMember.route('/api/team/teamMember/getShowYouInThisTeam', methods=['GET'])
def getShowYouInThisTeam():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '请先登录'}
    rows = sql.executeQuery("SELECT showYouInThisTeam FROM ThePermissionsOfTheUserInTheTeam "
                            "WHERE teamId = %s AND uid = %s", (request.args.get('teamId', type=int), uid))
    if not rows:
        return {'status': 'failed', 'message': '您不在该团队中'}
    return {'status': 'success', 'data': rows[0][0]}
