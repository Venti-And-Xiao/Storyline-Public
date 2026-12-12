from functools import wraps

from flask import request

from server.sessions import local_now, verifyUserLogin
from server.SQL import sql


def fail(message):
    return {'status': 'failed', 'message': message}


def current_user():
    cookies = request.headers.get('Cookies', request.headers.get('Cookie'))
    logged_in, uid = verifyUserLogin(cookies)
    return uid if logged_in else None


def reviewer_required(view):
    @wraps(view)
    def checked(*args, **kwargs):
        uid = current_user()
        if uid is None:
            return fail('未登录')
        today = local_now().date()
        roles = sql.executeQuery(
            "SELECT 1 FROM permissionGiven p JOIN TheRoleOfUsers r ON r.ROUId = p.ROUId "
            "WHERE p.uid = %s AND r.PermissionName = 'RoleChecker' "
            "AND p.GivenDate <= %s AND p.expireTime >= %s LIMIT 1",
            (uid, today, today),
        )
        if not roles:
            return fail('您的权限不足')
        return view(*args, **kwargs)
    return checked


def identifier(value):
    text = str(value)
    if text.isascii() and text.isdecimal() and len(text) <= 20 and 0 < int(text) < 2**64:
        return int(text)
    return None


def payload():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def application_list(query, fields):
    statuses = {
        'untreated': ('等待审核',),
        'treated': ('通过', '不通过'),
        'all': ('等待审核', '通过', '不通过'),
    }.get(request.args.get('type', 'untreated'))
    if not statuses:
        return fail('无效的审核类型')
    rows = sql.executeQuery(query, (statuses,))
    return {'status': 'success', 'data': [dict(zip(fields, row)) for row in rows]}


def decision(approved, team):
    data = payload()
    application_id = identifier(data.get('ApplicationId'))
    if application_id is None:
        return fail('无效的申请编号')
    reason = None if approved else data.get('RejectedReason')
    if not approved and (not isinstance(reason, str) or not reason.strip()):
        return fail('请填写驳回原因')

    # Personal applications are keyed by uid. A team application has a separate applicationId.
    if team:
        lookup = ("SELECT teamId FROM teams WHERE teamId = "
                  "(SELECT teamId FROM judgingTeamVerified WHERE applicationId = %s) FOR UPDATE")
        update = ("UPDATE judgingTeamVerified SET ApplicationStatus = %s, rejectedReason = %s, replyingTime = %s "
                  "WHERE applicationId = %s AND ApplicationStatus = '等待审核'")
        verify = "UPDATE teams SET teamVerified = %s WHERE teamId = %s"
    else:
        lookup = "SELECT uid FROM users WHERE uid = %s FOR UPDATE"
        update = ("UPDATE judgingUserVerified SET ApplicationStatus = %s, rejectedReason = %s, replyingTime = %s "
                  "WHERE uid = %s AND ApplicationStatus = '等待审核'")
        verify = "UPDATE users SET isVerified = %s WHERE uid = %s"
    with sql.transaction() as cursor:
        cursor.execute(lookup, (application_id,))
        row = cursor.fetchone()
        if not row:
            return fail('申请不存在或已处理')
        cursor.execute(update, ('通过' if approved else '不通过', reason, local_now().date(), application_id))
        if not cursor.rowcount:
            return fail('申请不存在或已处理')
        cursor.execute(verify, (int(approved), row[0]))
    return {'status': 'success', 'message': '操作成功'}
