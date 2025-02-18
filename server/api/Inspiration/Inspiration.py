from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server.SQL import sql

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))

inspiration = Blueprint('inspiration', __name__, template_folder='templates')

CORS(inspiration, supports_credentials=True)


def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False, None
    token = dict([i.split('=') for i in cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False, None


@inspiration.route('/api/team/inspiration', methods=['GET'])
def inspirationservice():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    resultSet = sql.executeQuery(
        "select inspirationText.inspirationTextId, Inspiration_Tag.TagId, Inspiration_Tag.TagName, inspirationText.topic, inspirationText.content, inspirationText.uid from Inspiration_Tag, inspirationText,Inspiration_Tag_inspirationText_relationship where Inspiration_Tag_inspirationText_relationship.InspirationId=inspirationText.inspirationTextId and inspirationText.uid=Inspiration_Tag_inspirationText_relationship.uid and Inspiration_Tag_inspirationText_relationship.TagId=Inspiration_Tag.TagId and inspirationText.uid = " + str(
            uid))
    res1 = []
    for i in resultSet:
        res1.append({
            'textid': i[0],
            'tagid': i[1],
            'tag': i[2],
            'topic': i[3],
            'content': i[4],
            'uid': i[5]
        })
    return {'status': 'success', 'data': res1}


@inspiration.route('/api/team/inspiration/add', methods=['POST'])
def addinspiration():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    if 'title' not in data or 'content' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    topic = data['title']
    content = data['content']
    sql.execute(
        "insert into inspirationText (topic, content, uid) values ('" + topic + "', '" + content + "', " + str(
            uid) + ")")
    resultSet = sql.executeQuery("select max(inspirationTextId) from inspirationText")
    if len(resultSet) > 0:
        textid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': '未知错误'}
    sql.execute(
        "insert into Inspiration_Tag_inspirationText_relationship (InspirationId, TagId, uid) values (" + str(
            textid) + ", " + str(tagid) + ", " + str(uid) + ")")
    return {'status': 'success'}
