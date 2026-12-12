from html import escape

from flask import Blueprint, request, jsonify

from server.api.team.teamPermissions import is_team_admin
from server.sessions import local_now, verifyUserLogin
from server.SQL import sql

messageSystem = Blueprint('messageSystem', __name__, template_folder='templates')


@messageSystem.route('/api/message/list', methods=['GET'])
def list_message():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    rows = sql.executeQuery(
        "SELECT m.messageHash, m.senderId, COALESCE(u.username, t.teamName, '已注销'), "
        "m.senderType, m.messageContent, m.receiverId, m.messageType, m.sendDataTime, m.status "
        "FROM MessageForUser m LEFT JOIN users u ON m.senderType IN ('personal', 'user') AND m.senderId = u.uid "
        "LEFT JOIN teams t ON m.senderType = 'team' AND m.senderId = t.teamId "
        "WHERE m.receiverId = %s ORDER BY (m.status = 'unread') DESC, m.sendDataTime DESC, m.messageHash",
        (uid,),
    )
    types = {'invitation': '邀请', 'message': '消息', 'system': '系统消息'}
    messages = [{
        'messageHash': row[0],
        'senderId': row[1],
        'senderName': row[2],
        'senderType': row[3],
        'messageContent': escape(row[2]) + '：' + row[4],
        'receiverId': row[5],
        'messageType': types.get(row[6], '消息'),
        'sendDataTime': row[7].strftime('%Y-%m-%d %H:%M:%S'),
        'status': '未读' if row[8] == 'unread' else '已读',
    } for row in rows]
    return {'status': 'success', 'messageList': messages}


@messageSystem.route('/api/message/invitation/send', methods=['POST'])
def send_message():
    # Older clients follow invitation creation with this request. Creation already delivered the message.
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get('receiverName'), str):
        return {'status': 'failed', 'message': '参数错误'}
    team_id = data.get('teamId')
    with sql.transaction() as cursor:
        if not str(team_id).isdecimal() or not is_team_admin(cursor, team_id, uid):
            return {'status': 'failed', 'message': '您没有权限'}
        cursor.execute(
            "SELECT m.messageHash FROM MessageForUser m JOIN users u ON m.receiverId = u.uid "
            "JOIN Invitations i ON m.messageHash = i.InvitationHashId AND i.receiverId = u.uid "
            "AND m.senderId = i.teamId WHERE m.senderType = 'team' AND m.messageType = 'invitation' "
            "AND i.status = 'pending' AND i.expireTime > %s AND m.senderId = %s AND u.username = %s",
            (local_now(), team_id, data['receiverName'].strip()),
        )
        message = cursor.fetchone()
    if not message:
        return {'status': 'failed', 'message': '未找到已发送的邀请'}
    return {'status': 'success', 'messageHash': message[0]}


@messageSystem.route('/api/message/setRead', methods=['POST'])
def set_message_read():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get('messageHash'), str) or not data['messageHash']:
        return {'status': 'failed', 'message': '未指定消息'}
    sql.executeUpdate("UPDATE MessageForUser SET status = 'read' WHERE messageHash = %s AND receiverId = %s",
                      (data['messageHash'], uid))
    return {'status': 'success'}


@messageSystem.route('/api/message/clear', methods=['POST'])
def clear_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    sql.executeUpdate("delete from MessageForUser where receiverId = %s", (uid,))
    return jsonify({'status': 'success', 'message': '现在收件箱里面已经是空的了哦~'})

@messageSystem.route('/api/message/readAll', methods=['POST'])
def read_all_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    sql.executeUpdate(
        "update MessageForUser set status = 'read' where receiverId = %s and status = 'unread'",
        (uid,)
    )
    return jsonify({'status': 'success', 'message': '已全部标记为已读'})

@messageSystem.route('/api/message/count', methods=['GET'])
def count_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select count(messageHash) from MessageForUser where receiverId = %s and status = 'unread'",
        (uid,)
    )
    count = resultSet[0][0]
    return jsonify({'status': 'success', 'count': count})
