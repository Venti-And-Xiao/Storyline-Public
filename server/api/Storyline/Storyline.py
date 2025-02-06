import hashlib
from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify
from flask_caching import Cache
from flask_cors import CORS

from server.SQL import sql

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))


def calculate_md5(input_string):
    # Create a md5 hash object
    md5_hash = hashlib.md5()

    # Update the hash object with the bytes of the input string
    md5_hash.update(input_string.encode('utf-8'))

    # Get the hexadecimal representation of the digest
    return md5_hash.hexdigest()


storylineView = Blueprint('storylineView', __name__, template_folder='templates')

CORS(user, supports_credentials=True)

cache = Cache(user)


@user.route('/api/storyline/list', methods=['GET'])
@cache.cached(timeout=60)
def list_script():
    cookies = request.headers.get('Cookies')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = dict([i.split('=') for i in cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': '未登录'})
