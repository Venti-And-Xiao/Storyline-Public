import os
import multiprocessing
import time
from datetime import datetime

import pytz
from flask import Flask
from flask_cors import CORS

from server import SQL
from server.api.User.User import user
from server.api.judging.user.opApi import judgingUserOpApi
from server.api.judging.user.viewApi import judgingUserViewApi

db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'storyline',
    'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
    'database': 'StorylineWeb',
    'charset': 'utf8'
}
sql = SQL.DatabasePool('StorylineWeb', **db_config)
app = Flask(__name__, static_folder='static', template_folder='templates')
app.register_blueprint(user)
app.register_blueprint(judgingUserOpApi)
app.register_blueprint(judgingUserViewApi)
CORS(app, supports_credentials=True)


def run():
    app.run(threaded=True)


def removeExpiringToken():
    while True:
        # 将现在的时间转化为UTC格式
        # Get the current time in UTC
        utc_now = datetime.now(pytz.utc)
        # Convert the current time to the East 8th time zone (UTC+8)
        east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))
        print(east_8_time.strftime('%Y-%m-%d %H:%M:%S'))
        sql.executeUpdate(
            "delete from OnlineUser where expireTime < '" + east_8_time.strftime('%Y-%m-%d %H:%M:%S') + "'")
        print('delete from OnlineUser where expireTime < ' + east_8_time.strftime('%Y-%m-%d %H:%M:%S'))
        time.sleep(60)


if __name__ == '__main__':
    p1 = multiprocessing.Process(target=run)
    p2 = multiprocessing.Process(target=removeExpiringToken)
    p1.start()
    p2.start()
