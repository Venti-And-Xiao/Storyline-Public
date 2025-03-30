import hashlib
from datetime import datetime, timedelta

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server import SQL
from server.config import db_config, db
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamInvitation = Blueprint('teamInvitation', __name__, template_folder='templates')

sql = SQL.DatabasePool(db, **db_config)

CORS(teamInvitation, supports_credentials=True)


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False, None
    try:
        token = dict([i.split('=') for i in cookies.split('; ')])['token']
        resultSet = sql.executeQuery(
            "select uid from OnlineUser where token = '" + token + "'")
    except KeyError:
        return False, None
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False, None


# using Invitations database
"""
CREATE TABLE `Invitations` (
  `InvitationHashId` mediumtext NOT NULL COMMENT '邀请的hash值',
  `teamId` bigint unsigned NOT NULL COMMENT '剧组Id',
  `receiverId` bigint unsigned NOT NULL COMMENT '接受者的id',
  `status` text COMMENT '状态',
  `expireTime` datetime NOT NULL COMMENT '过期时间',
  `sendTime` datetime DEFAULT NULL,
  CONSTRAINT `检查_name_status_Invitations` CHECK ((`status` in (_utf8mb4'padding',_utf8mb4'reject',_utf8mb4'accept')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='邀请函'
"""


@teamInvitation.route('/api/team/invitation/add', methods=['POST'])
def add_invitation():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    teamId = data.get('teamId')
    receiverName = data.get('receiverId')
    permissionName = data.get('permissionName')
    resultSet = sql.executeQuery(
        f"select uid from users where username = '{receiverName}'"
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '接受者不存在'})
    receiverId = resultSet[0][0]
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    expireTime = currentTime + timedelta(days=7)
    InvitationHashId = calculate_md5(f'{teamId}{receiverId}{currentTime}{expireTime}')
    sql.executeUpdate(
        f"insert into Invitations (InvitationHashId, teamId, receiverId, status, expireTime, sendTime, permissionName) values ('{InvitationHashId}', {teamId}, {receiverId}, 'pending', '{expireTime}', '{currentTime}', '{permissionName}')"
    )
    return jsonify({'status': 'success', 'InvitationHashId': InvitationHashId})


@teamInvitation.route('/api/team/invitation/acception', methods=['POST'])
def accept_invitation():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    InvitationHashId = request.args.get('InvitationHashId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    sql.executeUpdate(
        f"update Invitations set status = 'accept' where InvitationHashId = '{InvitationHashId}' and receiverId = {uid} and status = 'pending' and expireTime > '{currentTime}'"
    )
    resultSet = sql.executeQuery(
        "select teamId, permissionName from Invitations where InvitationHashId = '" + InvitationHashId + "'"
    )
    teamId = resultSet[0][0]
    permissionName = resultSet[0][1]
    sql.executeUpdate(
        f"insert into ThePermissionsOfTheUserInTheTeam (teamId, uid, PermissionName) values ({teamId}, {uid}, '{permissionName}')"
    )
    return jsonify({'status': 'success'})


@teamInvitation.route('/api/team/invitation/rejection', methods=['POST'])
def reject_invitation():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    InvitationHashId = request.args.get('InvitationHashId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    sql.executeUpdate(
        f"update Invitations set status = 'reject' where InvitationHashId = '{InvitationHashId}' and receiverId = {uid} and status = 'pending' and expireTime > '{currentTime}'"
    )
    return jsonify({'status': 'success'})


@teamInvitation.route('/api/team/invitation/list', methods=['GET'])
def list_invitations():
    cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    resultSet = sql.executeQuery(
        f"select InvitationHashId, teamId, status, expireTime, sendTime, name, permissionName from Invitations, StorylineWeb.users where receiverId = uid and expireTime > '{currentTime}' and status = 'pending' and teamId = {teamId}"
    )
    invitations = []
    statusDict = {
        'pending': '等待对方同意',
        'accept': '已接受',
        'reject': '已拒绝'
    }
    for i in resultSet:
        invitations.append({
            'InvitationHashId': i[0],
            'teamId': i[1],
            'status': statusDict[i[2]],
            'expireTime': i[3].strftime('%Y-%m-%d %H:%M:%S'),
            'sendTime': i[4].strftime('%Y-%m-%d %H:%M:%S'),
            'receiverName': i[5],
            'permissionName': i[6]
        })
    return jsonify({'status': 'success', 'invitations': invitations})


# cancel invitation
@teamInvitation.route('/api/team/invitation/cancel', methods=['POST'])
def cancel_invitation():
    cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        f"select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = {teamId} and uid = {uid}"
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '您不在团队中'})
    if resultSet[0][0] not in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人']:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    InvitationHashId = request.args.get('InvitationHashId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    sql.executeUpdate(
        f"delete from Invitations where InvitationHashId = '{InvitationHashId}' and teamId = {teamId} and status = 'pending' and expireTime > '{currentTime}'"
    )
    return jsonify({'status': 'success'})
