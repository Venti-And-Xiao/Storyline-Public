import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

messageSystem = Blueprint('messageSystem', __name__, template_folder='templates')

CORS(messageSystem, supports_credentials=True)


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


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


@messageSystem.route('/api/message/list', methods=['GET'])
def list_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        f"select messageHash, senderId, username, senderType, messageContent, receiverId, messageType, sendDataTime, status from MessageForUser, users where receiverId = {uid} and senderId = uid and senderType = 'user' and status = 'unread' " +
        f"union " +
        f"select messageHash, senderId, teamName, senderType, messageContent, receiverId, messageType, sendDataTime, status from MessageForUser, teams where receiverId = {uid} and senderId = teamId and senderType = 'team' and status = 'unread' " +
        f"union " +
        f"select messageHash, senderId, username, senderType, messageContent, receiverId, messageType, sendDataTime, status from MessageForUser, users where receiverId = {uid} and senderId = uid and senderType = 'user' and status = 'read' " +
        f"union " +
        f"select messageHash, senderId, teamName, senderType, messageContent, receiverId, messageType, sendDataTime, status from MessageForUser, teams where receiverId = {uid} and senderId = teamId and senderType = 'team' and status = 'read'"
    )
    messageList = []
    dictChinese = {
        'invitation': '邀请',
        'message': '消息'
    }
    statusDict = {
        'unread': '未读',
        'read': '已读'
    }
    for i in resultSet:
        messageList.append({
            'messageHash': i[0],
            'senderId': i[1],
            'senderName': i[2],
            'senderType': i[3],
            'messageContent': i[2] + "：" + i[4],
            'receiverId': i[5],
            'messageType': dictChinese[i[6]],
            'sendDataTime': i[7],
            'status': statusDict[i[8]]
        })
    return jsonify({'status': 'success', 'messageList': messageList})


@messageSystem.route('/api/message/invitation/send', methods=['POST'])
def send_message():
    data = request.get_json()
    cookies = request.headers.get('Cookies')
    isLogin, senderId = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    receiverName = data.get('receiverName')
    resultSet = sql.executeQuery(
        f"select uid from users where username = '{receiverName}'"
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '用户不存在'})
    receiverId = resultSet[0][0]
    messageContent = data.get('messageContent')
    teamId = data.get('teamId')
    currentTime = utc_now.astimezone(pytz.timezone(timezone))
    messageHash = calculate_md5(f'{teamId}{messageContent}{receiverId}{currentTime}')
    senderId = teamId
    sql.executeUpdate(
        f"insert into MessageForUser (messageHash, senderId, receiverId, senderType, messageContent, messageType, status, sendDataTime) values ('{messageHash}', {senderId}, {receiverId}, 'team', '{messageContent}', 'invitation', 'unread', '{currentTime}')"
    )
    return jsonify({'status': 'success', 'messageHash': messageHash})


@messageSystem.route('/api/message/setRead', methods=['POST'])
def set_message_read():
    data = request.get_json()
    messageHash = data.get('messageHash')
    sql.executeUpdate(
        f"update MessageForUser set status = 'read' where messageHash = '{messageHash}'"
    )
    return jsonify({'status': 'success'})

@messageSystem.route('/api/message/clear', methods=['POST'])
def clear_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    sql.executeUpdate(
        f"delete from MessageForUser where receiverId = {uid}"
    )
    return jsonify({'status': 'success', 'message': '现在收件箱里面已经是空的了哦~'})

@messageSystem.route('/api/message/readAll', methods=['POST'])
def read_all_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    sql.executeUpdate(
        f"update MessageForUser set status = 'read' where receiverId = {uid} and status = 'unread'"
    )
    return jsonify({'status': 'success', 'message': '已全部标记为已读'})

@messageSystem.route('/api/message/count', methods=['GET'])
def count_message():
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        f"select count(messageHash) from MessageForUser where receiverId = {uid} and status = 'unread'"
    )
    count = resultSet[0][0]
    return jsonify({'status': 'success', 'count': count})
