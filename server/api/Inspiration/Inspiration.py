from datetime import datetime
from flask import Blueprint, request, jsonify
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


@inspiration.route('/api/user/inspiration', methods=['GET'])
def inspirationservice():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    resultSet = sql.executeQuery(
        "select distinct inspirationText.inspirationTextId, 1, 1, inspirationText.topic, inspirationText.content, inspirationText.uid from inspirationText where inspirationText.uid = " + str(
            uid)
    )
    res1 = []
    for i in resultSet:
        res1.append({
            'textid': i[0],
            'topic': i[3],
            'content': i[4],
            'uid': i[5]
        })
    for i in res1:
        resultSet = sql.executeQuery(
            "select Inspiration_Tag.TagId, Inspiration_Tag.TagName from Inspiration_Tag, Inspiration_Tag_inspirationText_relationship where Inspiration_Tag_inspirationText_relationship.InspirationId=" + str(
                i['textid']) + " and Inspiration_Tag_inspirationText_relationship.TagId=Inspiration_Tag.TagId")
        i['tags'] = []
        for j in resultSet:
            i['tags'] += [{
                'tagid': j[0],
                'tag': j[1]
            }]
    return {'status': 'success', 'data': res1}


@inspiration.route('/api/user/inspiration/add', methods=['POST'])
def addinspiration():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    if 'title' not in data or 'content' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    topic = data.get('title')
    content = data.get('content')
    selectedTags = data.get('selectedTags')
    print(selectedTags)
    resultSet = sql.executeQuery("select max(inspirationid) from inspiration")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        textid = 1
    else:
        textid = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into inspiration (inspirationid, inspirationType, uid) values (" + str(textid) + ", 'text', " + str(
            uid) + ")"
    )
    sql.executeUpdate(
        "insert into inspirationText (inspirationTextId, topic, content, uid) values (" + str(
            textid) + ", '" + topic + "', '" + content + "', " + str(uid) + ")")
    for i in selectedTags:
        sql.executeUpdate(
            "insert into Inspiration_Tag_inspirationText_relationship (InspirationId, TagId, uid) values (" + str(
                textid) + ", " + str(i) + ", " + str(uid) + ")")
    return {'status': 'success'}


@inspiration.route('/api/user/inspiration/update', methods=['POST'])
def updateinspiration():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    textid = data.get('id')
    topic = data.get('topic')
    content = data.get('content')
    selectedTags = data.get('tags')
    if 'id' not in data or 'topic' not in data or 'content' not in data or 'tags' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    resultSet = sql.executeQuery(
        "select 1 from inspirationText where inspirationTextId = " + str(textid) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '文本不存在'}
    sql.executeUpdate(
        "update inspirationText set topic = '" + topic + "', content = '" + content + "' where inspirationTextId = " + str(
            textid) + " and uid = " + str(uid))
    sql.executeUpdate("delete from Inspiration_Tag_inspirationText_relationship where InspirationId = " + str(
        textid) + " and uid = " + str(uid))
    for i in selectedTags:
        sql.executeUpdate(
            "insert into Inspiration_Tag_inspirationText_relationship (InspirationId, TagId, uid) values (" + str(
                textid) + ", " + str(i) + ", " + str(uid) + ")")
    return {'status': 'success'}


@inspiration.route('/api/user/inspiration/delete', methods=['POST'])
def deleteinspiration():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    textid = data.get('id')
    if 'id' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    resultSet = sql.executeQuery(
        "select 1 from inspirationText where inspirationTextId = " + str(textid) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '文本不存在'}
    sql.executeUpdate("delete from inspirationText where inspirationTextId = " + str(textid) + " and uid = " + str(uid))
    sql.executeUpdate("delete from Inspiration_Tag_inspirationText_relationship where InspirationId = " + str(
        textid) + " and uid = " + str(uid))
    return {'status': 'success'}


@inspiration.route('/api/user/inspiration/search', methods=['POST'])
def searchinspiration():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.json
    data = request.get_json()
    keyword = data.get('keyword')
    resultSet = sql.executeQuery(
        "select distinct inspirationText.inspirationTextId, 1, 1, inspirationText.topic, inspirationText.content, inspirationText.uid from inspirationText where inspirationText.uid = " + str(
            uid ) + " and inspirationText.topic LIKE '%" + keyword + "%'")
    result = []
    for i in resultSet:
        result.append({
            'textid': i[0],
            'topic': i[3],
            'content': i[4],
            'uid': i[5]
        })
    for i in result:
        resultSet = sql.executeQuery(
            "select Inspiration_Tag.TagId, Inspiration_Tag.TagName from Inspiration_Tag, Inspiration_Tag_inspirationText_relationship where Inspiration_Tag_inspirationText_relationship.InspirationId=" + str(
                i['textid']) + " and Inspiration_Tag_inspirationText_relationship.TagId=Inspiration_Tag.TagId")
        i['tags'] = []
        for j in resultSet:
            i['tags'] += [{
                'tagid': j[0],
                'tag': j[1]
            }]
    return jsonify({'status': 'success', 'result': result})


@inspiration.route('/api/user/inspirationTag/list', methods=['GET'])
def getTagList():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select TagId, TagName from Inspiration_Tag where uid = " + str(uid))
    res1 = []
    for i in resultSet:
        res1.append({
            'tagid': i[0],
            'tag': i[1]
        })
    return {'status': 'success', 'data': res1}


@inspiration.route('/api/user/inspirationTag/add', methods=['POST'])
def addTag():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json()
    if 'tag' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    tag = data.get('tag')
    # get the max tag id
    resultSet = sql.executeQuery("select max(TagId) from Inspiration_Tag")
    if len(resultSet) == 0 or resultSet[0][0] is None:
        tagid = 1
    else:
        tagid = resultSet[0][0] + 1
    sql.executeUpdate(
        "insert into Inspiration_Tag (TagId, TagName, uid) values (" + str(tagid) + ", '" + tag + "', " + str(
            uid) + ")")
    return {'status': 'success'}


@inspiration.route('/api/user/inspirationTag/delete', methods=['POST'])
def deleteTag():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json()
    if 'tagid' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    tagid = data.get('tagid')
    resultSet = sql.executeQuery("select 1 from Inspiration_Tag where TagId = " + str(tagid) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '标签不存在'}
    sql.executeUpdate("delete from Inspiration_Tag where TagId = " + str(tagid) + " and uid = " + str(uid))
    return {'status': 'success'}


@inspiration.route('/api/user/inspirationTag/update', methods=['POST'])
def updateTag():
    cookies = request.headers.get('Cookies')
    islogin, uid = verifyUserLogin(cookies)
    if not islogin:
        return {'status': 'failed', 'message': '未登录'}
    data = request.get_json()
    if 'tagid' not in data or 'tag' not in data:
        return {'status': 'failed', 'message': '缺少参数'}
    tagid = data.get('tagid')
    tag = data.get('tag')
    resultSet = sql.executeQuery("select 1 from Inspiration_Tag where TagId = " + str(tagid) + " and uid = " + str(uid))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '标签不存在'}
    sql.executeUpdate(
        "update Inspiration_Tag set TagName = '" + tag + "' where TagId = " + str(tagid) + " and uid = " + str(uid))
    return {'status': 'success'}
