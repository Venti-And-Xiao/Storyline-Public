from flask import Blueprint, g, request

from server.sessions import verifyUserLogin
from server.SQL import sql

inspiration = Blueprint('inspiration', __name__)


def _failed(message):
    return {'status': 'failed', 'message': message}


@inspiration.before_request
def _authenticate():
    if request.method == 'OPTIONS':
        return
    logged_in, g.uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return _failed('未登录')
    if request.method == 'POST' and not isinstance(request.get_json(silent=True), dict):
        return _failed('缺少参数')


def _is_id(value):
    return type(value) is int and 0 < value < 2**64


def _list_notes(keyword=''):
    query = """
        SELECT n.inspirationTextId, n.topic, n.content, t.TagId, t.TagName
        FROM inspirationText n
        LEFT JOIN Inspiration_Tag_inspirationText_relationship r
          ON r.InspirationId = n.inspirationTextId AND r.uid = n.uid
        LEFT JOIN Inspiration_Tag t ON t.TagId = r.TagId AND t.uid = n.uid
        WHERE n.uid = %s
    """
    params = [g.uid]
    if keyword:
        # Match a tag without filtering out the other tags on that note.
        query += """
            AND (n.topic LIKE %s ESCAPE '!' OR EXISTS (
                SELECT 1 FROM Inspiration_Tag_inspirationText_relationship rel
                JOIN Inspiration_Tag tag ON tag.TagId = rel.TagId AND tag.uid = rel.uid
                WHERE rel.InspirationId = n.inspirationTextId AND rel.uid = n.uid
                AND tag.TagName LIKE %s ESCAPE '!'
            ))
        """
        escaped = keyword.replace('!', '!!').replace('%', '!%').replace('_', '!_')
        params.extend([f'%{escaped}%'] * 2)
    rows = sql.executeQuery(query + ' ORDER BY n.inspirationTextId DESC, t.TagId', tuple(params))
    notes = {}
    for text_id, topic, content, tag_id, name in rows:
        if text_id not in notes:
            notes[text_id] = {
                'textid': text_id, 'topic': topic, 'content': content,
                'uid': g.uid, 'tags': [],
            }
        tags = notes[text_id]['tags']
        if tag_id is not None and (not tags or tags[-1]['tagid'] != tag_id):
            tags.append({'tagid': tag_id, 'tag': name})
    return list(notes.values())


@inspiration.get('/api/user/inspiration')
def inspirationservice():
    return {'status': 'success', 'data': _list_notes()}


@inspiration.post('/api/user/inspiration/search')
def searchinspiration():
    keyword = request.json.get('keyword')
    if not isinstance(keyword, str):
        return _failed('缺少关键词')
    return {'status': 'success', 'result': _list_notes(keyword.strip())}


def _lock_note(cursor, text_id):
    cursor.execute(
        "SELECT 1 FROM inspirationText WHERE inspirationTextId = %s AND uid = %s FOR UPDATE",
        (text_id, g.uid),
    )
    return cursor.fetchone() is not None


def _save_note(topic, content, tags, text_id=None):
    if not isinstance(topic, str) or not 1 <= len(topic.strip()) <= 255:
        return _failed('标题应为 1 至 255 个字符')
    if not isinstance(content, str) or not content.strip():
        return _failed('内容不能为空')
    if len(content.encode('utf-8')) > 2**24 - 1:
        return _failed('内容太长')
    if not isinstance(tags, list) or not all(_is_id(tag) for tag in tags):
        return _failed('标签参数无效')
    tag_ids = sorted(set(tags))

    with sql.transaction() as cursor:
        if text_id is not None and not _lock_note(cursor, text_id):
            return _failed('文本不存在')
        if tag_ids:
            placeholders = ', '.join(['%s'] * len(tag_ids))
            cursor.execute(
                f"SELECT TagId FROM Inspiration_Tag WHERE uid = %s AND TagId IN ({placeholders}) FOR UPDATE",
                (g.uid, *tag_ids),
            )
            if len(cursor.fetchall()) != len(tag_ids):
                return _failed('标签不存在，请重新选择')

        if text_id is None:
            cursor.execute("INSERT INTO inspiration (inspirationType, uid) VALUES ('Text', %s)", (g.uid,))
            text_id = cursor.lastrowid
            cursor.execute(
                "INSERT INTO inspirationText (inspirationTextId, topic, content, uid) VALUES (%s, %s, %s, %s)",
                (text_id, topic.strip(), content, g.uid),
            )
        else:
            cursor.execute(
                "UPDATE inspirationText SET topic = %s, content = %s WHERE inspirationTextId = %s AND uid = %s",
                (topic.strip(), content, text_id, g.uid),
            )
            cursor.execute(
                "DELETE FROM Inspiration_Tag_inspirationText_relationship WHERE InspirationId = %s AND uid = %s",
                (text_id, g.uid),
            )
        if tag_ids:
            cursor.executemany(
                "INSERT INTO Inspiration_Tag_inspirationText_relationship (InspirationId, TagId, uid) "
                "VALUES (%s, %s, %s)",
                [(text_id, tag_id, g.uid) for tag_id in tag_ids],
            )
    return {'status': 'success', 'textid': text_id}


@inspiration.post('/api/user/inspiration/add')
def addinspiration():
    data = request.json
    return _save_note(data.get('title'), data.get('content'), data.get('selectedTags', []))


@inspiration.post('/api/user/inspiration/update')
def updateinspiration():
    data = request.json
    if not _is_id(data.get('id')):
        return _failed('缺少灵感编号')
    return _save_note(data.get('topic'), data.get('content'), data.get('tags'), data['id'])


@inspiration.post('/api/user/inspiration/delete')
def deleteinspiration():
    text_id = request.json.get('id')
    if not _is_id(text_id):
        return _failed('缺少灵感编号')
    with sql.transaction() as cursor:
        if not _lock_note(cursor, text_id):
            return _failed('文本不存在')
        cursor.execute(
            "DELETE FROM Inspiration_Tag_inspirationText_relationship WHERE InspirationId = %s AND uid = %s",
            (text_id, g.uid),
        )
        cursor.execute("DELETE FROM inspirationText WHERE inspirationTextId = %s AND uid = %s", (text_id, g.uid))
        cursor.execute(
            "DELETE FROM inspiration WHERE inspirationid = %s AND uid = %s AND inspirationType IN ('Text', 'text')",
            (text_id, g.uid),
        )
    return {'status': 'success'}


@inspiration.get('/api/user/inspirationTag/list')
def getTagList():
    rows = sql.executeQuery("SELECT TagId, TagName FROM Inspiration_Tag WHERE uid = %s ORDER BY TagId", (g.uid,))
    return {'status': 'success', 'data': [{'tagid': tag_id, 'tag': name} for tag_id, name in rows]}


def _lock_tag(cursor, tag_id):
    cursor.execute("SELECT 1 FROM Inspiration_Tag WHERE TagId = %s AND uid = %s FOR UPDATE", (tag_id, g.uid))
    return cursor.fetchone() is not None


def _save_tag(tag_id=None):
    name = request.json.get('tag')
    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 20:
        return _failed('标签名应为 1 至 20 个字符')
    with sql.transaction() as cursor:
        if tag_id is None:
            cursor.execute("INSERT INTO Inspiration_Tag (TagName, uid) VALUES (%s, %s)", (name.strip(), g.uid))
            tag_id = cursor.lastrowid
        else:
            if not _lock_tag(cursor, tag_id):
                return _failed('标签不存在')
            cursor.execute(
                "UPDATE Inspiration_Tag SET TagName = %s WHERE TagId = %s AND uid = %s",
                (name.strip(), tag_id, g.uid),
            )
    return {'status': 'success', 'tagid': tag_id}


@inspiration.post('/api/user/inspirationTag/add')
def addTag():
    return _save_tag()


@inspiration.post('/api/user/inspirationTag/update')
def updateTag():
    tag_id = request.json.get('tagid')
    if not _is_id(tag_id):
        return _failed('缺少标签编号')
    return _save_tag(tag_id)


@inspiration.post('/api/user/inspirationTag/delete')
def deleteTag():
    tag_id = request.json.get('tagid')
    if not _is_id(tag_id):
        return _failed('缺少标签编号')
    with sql.transaction() as cursor:
        if not _lock_tag(cursor, tag_id):
            return _failed('标签不存在')
        cursor.execute(
            "DELETE FROM Inspiration_Tag_inspirationText_relationship WHERE TagId = %s AND uid = %s",
            (tag_id, g.uid),
        )
        cursor.execute(
            "DELETE FROM Inspiration_Tag_inspirationScript_relationship WHERE TagId = %s AND uid = %s",
            (tag_id, g.uid),
        )
        cursor.execute("DELETE FROM Inspiration_Tag WHERE TagId = %s AND uid = %s", (tag_id, g.uid))
    return {'status': 'success'}
