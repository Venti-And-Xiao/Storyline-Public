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


@inspiration.route('/api/team/inspiration', methods=['GET'])
def inspirationservice():
    res = {}
    Cookies = request.headers.get('Cookies')
    uid = request.args.get('uid')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select inspirationText.inspirationTextId, Inspiration_Tag.TagId, Inspiration_Tag.TagName, inspirationText.topic, inspirationText.content, inspirationText.uid from Inspiration_Tag, inspirationText,Inspiration_Tag_inspirationText_relationship where Inspiration_Tag_inspirationText_relationship.InspirationId=inspirationText.inspirationTextId and inspirationText.uid=Inspiration_Tag_inspirationText_relationship.uid and Inspiration_Tag_inspirationText_relationship.TagId=Inspiration_Tag.TagId")
    res1 = []
    for i in resultSet:
        res1.append({
        'textid' : i[0],
        'tagid' : i[1],
        'tag' : i[2],
        'topic': i[3],
        'content' : i[4],
        'uid' : i[5]
    })
    return {'status': 'success', 'data': res1}