from datetime import datetime

import pytz
from flask import Blueprint
from flask_cors import CORS

from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamMemberInvitations = Blueprint('teamMemberInvitations', __name__, template_folder='templates')

CORS(teamMember, supports_credentials=True)

"""
InvitationHashId mediumtext      not null comment '邀请的hash值'
teamId           bigint unsigned not null comment '剧组Id'
receiverId       bigint unsigned not null comment '接受者的id'
status           text            null comment '状态'
expireTime       datetime        not null comment '过期时间'
constraint 检查_name_status_Invitations
        check (`status` in (_utf8mb4\'padding\',_utf8mb4\'reject\',_utf8mb4\'accept\'))
"""


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


@teamMember.route('/api/team/invitations/add', methods=['POST'])
def add_team_member_invitation():
    data = request.get_json()
    teamId = data.get('teamId')
    receiverId = data.get('receiverId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    InvitationHashId = calculate_md5(f'{teamId}{receiverId}{currentTime}')
    expireTime = currentTime + timedelta(days=7)
    sql.executeUpdate(
        f"insert into TeamMemberInvitations (InvitationHashId, teamId, receiverId, status, expireTime) values ('{InvitationHashId}', {teamId}, {receiverId}, 'pending', '{expireTime}')"
    )
    return jsonify({'status': 'success', 'InvitationHashId': InvitationHashId})


@teamMember.route('/api/team/invitations/remove', methods=['POST'])
def remove_team_member_invitation():
    data = request.get_json()
    InvitationHashId = data.get('InvitationHashId')
    sql.executeUpdate(
        f"delete from TeamMemberInvitations where InvitationHashId = '{InvitationHashId}'"
    )
    return jsonify({'status': 'success'})


@teamMember.route('/api/team/invitations/list', methods=['GET'])
def list_team_member_invitations():
    teamId = request.args.get('teamId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    resultSet = sql.executeQuery(
        f"select InvitationHashId, receiverId, status, expireTime from TeamMemberInvitations where teamId = {teamId} and expireTime > '{currentTime}'"
    )
    invitations = []
    for i in resultSet:
        invitations.append({
            'InvitationHashId': i[0],
            'receiverId': i[1],
            'status': i[2],
            'expireTime': i[3]
        })
    return jsonify({'status': 'success', 'invitations': invitations})


@teamMember.route('/api/user/invitations/list', methods=['GET'])
def list_user_invitations():
    receiverId = request.args.get('receiverId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    resultSet = sql.executeQuery(
        f"select InvitationHashId, teamId, status, expireTime from TeamMemberInvitations where receiverId = {receiverId} and status = 'pending' and expireTime > '{currentTime}'"
    )
    invitations = []
    for i in resultSet:
        invitations.append({
            'InvitationHashId': i[0],
            'teamId': i[1],
            'status': i[2],
            'expireTime': i[3]
        })
    return jsonify({'status': 'success', 'invitations': invitations})


@teamMember.route('/api/team/invitations/accept', methods=['POST'])
def accept_team_member_invitation():
    data = request.get_json()
    InvitationHashId = data.get('InvitationHashId')
    sql.executeUpdate(
        f"update TeamMemberInvitations set status = 'accept' where InvitationHashId = '{InvitationHashId}'"
    )
    return jsonify({'status': 'success'})


@teamMember.route('/api/team/invitations/reject', methods=['POST'])
def reject_team_member_invitation():
    data = request.get_json()
    InvitationHashId = data.get('InvitationHashId')
    sql.executeUpdate(
        f"update TeamMemberInvitations set status = 'reject' where InvitationHashId = '{InvitationHashId}'"
    )
    return jsonify({'status': 'success'})


@teamMember.route('/api/team/invitations/cancel', methods=['POST'])
def cancel_team_member_invitation():
    data = request.get_json()
    InvitationHashId = data.get('InvitationHashId')
    sql.executeUpdate(
        f"delete from TeamMemberInvitations where InvitationHashId = '{InvitationHashId}'"
    )
    return jsonify({'status': 'success'})
