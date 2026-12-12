from datetime import date

from flask import Blueprint, request

from server.sessions import local_now, verifyUserLogin
from server.SQL import sql

userRoleOpApi = Blueprint('userRoleOpApi', __name__)

# Preserve the legacy API's requirement that the operator hold all three staff roles.
STAFF_ROLES = {'Salespeople', 'Technical personnel', 'Personnel of the Org personnel department'}


@userRoleOpApi.get('/api/userRole/userRoleList')
def userRoleList():
    rows = sql.executeQuery('SELECT ROUId, PermissionName, Description FROM TheRoleOfUsers ORDER BY ROUId')
    return {'status': 'success', 'data': rows}


def failed(message):
    return {'status': 'failed', 'message': message}


def update_role(action):
    logged_in, operator = verifyUserLogin(request.headers.get('Cookies', request.headers.get('Cookie')))
    if not logged_in:
        return failed('请先登录')
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return failed('请求格式错误')
    username, role = data.get('username'), data.get('role')
    if not isinstance(username, str) or not username or not isinstance(role, str) or not role:
        return failed('请填写用户名和角色')
    today = local_now().date()
    with sql.transaction() as cursor:
        cursor.execute(
            "SELECT r.PermissionName FROM permissionGiven g JOIN TheRoleOfUsers r ON r.ROUId = g.ROUId "
            "WHERE g.uid = %s AND g.GivenDate <= %s AND g.expireTime >= %s",
            (operator, today, today),
        )
        if not STAFF_ROLES.issubset(row[0] for row in cursor.fetchall()):
            return failed('您没有权限')
        cursor.execute("SELECT uid FROM users WHERE username = %s FOR UPDATE", (username,))
        target = cursor.fetchone()
        if not target:
            return failed('用户不存在')
        uid = target[0]
        cursor.execute("SELECT ROUId FROM TheRoleOfUsers WHERE PermissionName = %s", (role,))
        roles = cursor.fetchall()
        if len(roles) != 1:
            return failed('角色不存在或名称重复')
        role_id = roles[0][0]
        cursor.execute(
            "SELECT r.ROUId, r.PermissionName FROM permissionGiven g JOIN TheRoleOfUsers r ON r.ROUId = g.ROUId "
            "WHERE g.uid = %s FOR UPDATE", (uid,),
        )
        previous = dict(cursor.fetchall())
        if uid == operator or STAFF_ROLES.intersection(previous.values()):
            return failed('不能修改工作人员的角色')
        if action == 'delete':
            if role_id not in previous:
                return failed('该用户没有此角色')
            cursor.execute("DELETE FROM permissionGiven WHERE uid = %s AND ROUId = %s", (uid, role_id))
            return {'status': 'success', 'message': '删除成功'}

        if role_id == 4:
            return failed('请使用删除角色接口取消授权')
        try:
            start = date.fromisoformat(data.get('GivenDate'))
            expiry = date.fromisoformat(data.get('expireTime'))
        except (TypeError, ValueError):
            return failed('请填写有效的授权日期和过期日期')
        if expiry < max(today, start) or expiry == date.max:
            return failed('过期日期无效')
        reason = data.get('Description', data.get('reason', ''))
        if not isinstance(reason, str):
            return failed('授权说明格式错误')
        if action == 'insert':
            if role_id in previous:
                return failed('用户已拥有此角色')
            cursor.execute(
                "INSERT INTO permissionGiven (uid, ROUId, Description, GivenDate, expireTime, OperatorId) "
                "VALUES (%s, %s, %s, %s, %s, %s)", (uid, role_id, reason, start, expiry, operator),
            )
        else:
            if len(previous) != 1:
                return failed('仅能替换唯一的已有角色，请使用添加或删除接口指定角色')
            cursor.execute(
                "UPDATE permissionGiven SET ROUId = %s, GivenDate = %s, expireTime = %s, OperatorId = %s "
                "WHERE uid = %s AND ROUId = %s", (role_id, start, expiry, operator, uid, next(iter(previous))),
            )
    return {'status': 'success', 'message': '授权成功'}


@userRoleOpApi.post('/api/userRole/changeUserRole')
def changeUserRole():
    return update_role('change')


@userRoleOpApi.post('/api/userRole/deleteUserRole')
def deleteUserRole():
    return update_role('delete')


@userRoleOpApi.post('/api/userRole/insertUserRole')
def insertUserRole():
    return update_role('insert')
