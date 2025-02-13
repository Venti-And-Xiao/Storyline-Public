import multiprocessing
import time
from datetime import datetime

import pytz
from flask import Flask
from flask_caching import Cache
from flask_cors import CORS

from server import SQL
from server.api.Inspiration.Inspiration import inspiration
from server.api.Storyboard.Storyboard import storyboardView
from server.api.User.User import user
from server.api.judging.user.opApi import judgingUserOpApi
from server.api.judging.user.viewApi import judgingUserViewApi
from server.api.team.overviewTeam import overviewTeam
from server.api.team.teamList import teamList
from server.api.team.teamMember.OpApi import teamMemberOpApi
from server.api.team.teamMember.teamMember import teamMember
from server.api.team.teamTalentsDemand.talentsdemandTeam import talentsdemand
from server.api.team.teamTalentsDemand.talentsdemand import talentsdemand2
from server.api.userRole.OpApi import userRoleOpApi
from server.config import db_config, db

sql = SQL.DatabasePool(db, **db_config)
app = Flask(__name__, static_folder='static', template_folder='templates')
app.register_blueprint(user)
app.register_blueprint(judgingUserOpApi)
app.register_blueprint(judgingUserViewApi)
app.register_blueprint(teamMemberOpApi)
app.register_blueprint(userRoleOpApi)
app.register_blueprint(teamList)
app.register_blueprint(storyboardView)

app.register_blueprint(inspiration)
app.register_blueprint(overviewTeam)
app.register_blueprint(teamMember)
app.register_blueprint(talentsdemand)
app.register_blueprint(talentsdemand2)

CORS(app, supports_credentials=True)

cache = Cache(app)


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
