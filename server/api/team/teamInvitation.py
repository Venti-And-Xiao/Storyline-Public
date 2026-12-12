from datetime import timedelta
from secrets import token_hex

from flask import Blueprint, request

from server.api.team.teamPermissions import is_team_admin
from server.sessions import local_now, verifyUserLogin
from server.SQL import sql

teamInvitation = Blueprint('teamInvitation', __name__, template_folder='templates')

INVALID_INVITATION = '邀请不存在、已处理或已过期'


@teamInvitation.route('/api/team/invitation/add', methods=['POST'])
def add_invitation():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'status': 'failed', 'message': '参数错误'}
    team_id = data.get('teamId')
    username = data.get('receiverId')
    role = data.get('permissionName')
    if not str(team_id).isdecimal() or not isinstance(username, str) or not isinstance(role, str):
        return {'status': 'failed', 'message': '请填写团队、用户名和职位'}

    with sql.transaction() as cursor:
        # Serialize invitations for the same team, including concurrent sends by different admins.
        cursor.execute("SELECT teamId FROM teams WHERE teamId = %s FOR UPDATE", (team_id,))
        team = cursor.fetchone()
        if not team:
            return {'status': 'failed', 'message': '团队不存在'}
        team_id = team[0]
        if not is_team_admin(cursor, team_id, uid):
            return {'status': 'failed', 'message': '您没有权限'}
        cursor.execute("SELECT uid FROM users WHERE username = %s", (username.strip(),))
        receiver = cursor.fetchone()
        if not receiver:
            return {'status': 'failed', 'message': '接收者不存在'}
        receiver_id = receiver[0]
        cursor.execute("SELECT 1 FROM ThePermissionsInTheTeam WHERE PermissionName = %s", (role,))
        if not cursor.fetchone():
            return {'status': 'failed', 'message': '职位不存在'}
        cursor.execute("SELECT 1 FROM ThePermissionsOfTheUserInTheTeam WHERE teamId = %s AND uid = %s",
                       (team_id, receiver_id))
        if cursor.fetchone():
            return {'status': 'failed', 'message': '用户已在团队中'}

        now = local_now()
        cursor.execute("SELECT 1 FROM Invitations WHERE teamId = %s AND receiverId = %s "
                       "AND status = 'pending' AND expireTime > %s", (team_id, receiver_id, now))
        if cursor.fetchone():
            return {'status': 'failed', 'message': '已有待处理的邀请，请先取消原邀请'}
        invitation_id = token_hex(16)
        cursor.execute(
            "INSERT INTO Invitations (InvitationHashId, teamId, receiverId, status, expireTime, sendTime, "
            "permissionName) VALUES (%s, %s, %s, 'pending', %s, %s, %s)",
            (invitation_id, team_id, receiver_id, now + timedelta(days=7), now, role),
        )
        # A shared id links the message and invitation without adding columns to existing installations.
        content = (f'<p>邀请您加入剧组。<a href="/teams/acceptInvitation?teamId={team_id}'
                   f'&amp;InvitationHashId={invitation_id}">查看邀请</a></p>')
        cursor.execute(
            "INSERT INTO MessageForUser (messageHash, senderId, receiverId, senderType, messageContent, "
            "messageType, status, sendDataTime) VALUES (%s, %s, %s, 'team', %s, 'invitation', 'unread', %s)",
            (invitation_id, team_id, receiver_id, content, now),
        )
    return {'status': 'success', 'InvitationHashId': invitation_id}


@teamInvitation.route('/api/team/invitation/detail', methods=['GET'])
def invitation_detail():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '请先登录后再查看邀请'}
    rows = sql.executeQuery(
        "SELECT t.teamName, i.permissionName, i.expireTime FROM Invitations i JOIN teams t ON t.teamId = i.teamId "
        "WHERE i.InvitationHashId = %s AND i.receiverId = %s AND i.status = 'pending' AND i.expireTime > %s",
        (request.args.get('InvitationHashId'), uid, local_now()),
    )
    if not rows:
        return {'status': 'failed', 'message': INVALID_INVITATION}
    name, role, expires = rows[0]
    return {'status': 'success', 'teamName': name, 'permissionName': role,
            'expireTime': expires.strftime('%Y-%m-%d %H:%M:%S')}


@teamInvitation.route('/api/team/invitation/acception', methods=['POST'])
def accept_invitation():
    return _reply('accept')


@teamInvitation.route('/api/team/invitation/rejection', methods=['POST'])
def reject_invitation():
    return _reply('reject')


def _reply(status):
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    invitation_id = request.args.get('InvitationHashId')
    if not invitation_id:
        return {'status': 'failed', 'message': INVALID_INVITATION}
    with sql.transaction() as cursor:
        cursor.execute(
            "SELECT i.teamId, i.permissionName FROM Invitations i JOIN teams t ON t.teamId = i.teamId "
            "WHERE i.InvitationHashId = %s AND i.receiverId = %s AND i.status = 'pending' "
            "AND i.expireTime > %s FOR UPDATE",
            (invitation_id, uid, local_now()),
        )
        invitation = cursor.fetchone()
        if not invitation:
            return {'status': 'failed', 'message': INVALID_INVITATION}
        team_id, role = invitation
        if status == 'accept':
            cursor.execute("SELECT 1 FROM ThePermissionsInTheTeam WHERE PermissionName = %s", (role,))
            if not cursor.fetchone():
                return {'status': 'failed', 'message': '该职位已失效，请联系剧组重新邀请'}
            cursor.execute("SELECT 1 FROM ThePermissionsOfTheUserInTheTeam WHERE teamId = %s AND uid = %s FOR UPDATE",
                           (team_id, uid))
            if cursor.fetchone():
                return {'status': 'failed', 'message': '您已在团队中'}
            cursor.execute(
                "INSERT INTO ThePermissionsOfTheUserInTheTeam (teamId, uid, PermissionName) VALUES (%s, %s, %s)",
                (team_id, uid, role),
            )
        cursor.execute("UPDATE Invitations SET status = %s WHERE InvitationHashId = %s AND receiverId = %s "
                       "AND teamId = %s AND status = 'pending'", (status, invitation_id, uid, team_id))
        cursor.execute("UPDATE MessageForUser SET status = 'read' WHERE messageHash = %s AND receiverId = %s",
                       (invitation_id, uid))
    return {'status': 'success'}


@teamInvitation.route('/api/team/invitation/list', methods=['GET'])
def list_invitations():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    team_id = request.args.get('teamId', type=int)
    with sql.transaction() as cursor:
        if not is_team_admin(cursor, team_id, uid):
            return {'status': 'failed', 'message': '您没有权限'}
        cursor.execute(
            "SELECT i.InvitationHashId, i.teamId, i.expireTime, i.sendTime, u.username, i.permissionName "
            "FROM Invitations i JOIN users u ON i.receiverId = u.uid WHERE i.expireTime > %s "
            "AND i.status = 'pending' AND i.teamId = %s ORDER BY i.sendTime DESC",
            (local_now(), team_id),
        )
        invitations = [{
            'InvitationHashId': row[0],
            'teamId': row[1],
            'status': '等待对方同意',
            'expireTime': row[2].strftime('%Y-%m-%d %H:%M:%S'),
            'sendTime': row[3].strftime('%Y-%m-%d %H:%M:%S') if row[3] else '',
            'receiverName': row[4],
            'permissionName': row[5],
        } for row in cursor.fetchall()]
    return {'status': 'success', 'invitations': invitations}


@teamInvitation.route('/api/team/invitation/cancel', methods=['POST'])
def cancel_invitation():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    team_id = request.args.get('teamId', type=int)
    invitation_id = request.args.get('InvitationHashId')
    with sql.transaction() as cursor:
        if not is_team_admin(cursor, team_id, uid):
            return {'status': 'failed', 'message': '您没有权限'}
        deleted = cursor.execute(
            "DELETE FROM Invitations WHERE InvitationHashId = %s AND teamId = %s AND status = 'pending' "
            "AND expireTime > %s", (invitation_id, team_id, local_now()),
        )
        if not deleted:
            return {'status': 'failed', 'message': INVALID_INVITATION}
        cursor.execute(
            "DELETE FROM MessageForUser WHERE messageHash = %s AND senderId = %s AND senderType = 'team' "
            "AND messageType = 'invitation'", (invitation_id, team_id),
        )
    return {'status': 'success'}
