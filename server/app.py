import multiprocessing
import os
import sys
import time
import argparse
from datetime import datetime

import pytz
from flask import Flask
from flask_caching import Cache
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

parser = argparse.ArgumentParser(description='Process some arguments.')
parser.add_argument('--host', type=str, default='127.0.0.1', help='The host address')
parser.add_argument('--ssl', type=bool, default=False, help='Using ssl or not')

from server import SQL
from server.api.Inspiration.Inspiration import inspiration
from server.api.Script.Script import scriptView
from server.api.Storyboard.Storyboard import storyboardView
from server.api.Storyline.Storyline import storylineView
from server.api.User.User import user
from server.api.judging.user.opApi import judgingUserOpApi
from server.api.judging.user.viewApi import judgingUserViewApi
from server.api.judging.team.opApi import judgingTeamOpApi
from server.api.judging.team.viewApi import judgingTeamViewApi
from server.api.team.overviewTeam import overviewTeam
from server.api.team.teamInfo import teamInfo
from server.api.team.teamList import teamList
from server.api.team.teamTalentsDemand.talentsdemandTeam import talentsdemand
from server.api.team.teamTalentsDemand.talentsdemand import talentsdemand2
from server.api.team.teamMember import teamMember
from server.api.userRole.OpApi import userRoleOpApi
from server.config import db_config, db, timezone
from server.api.team.teamRequirementsforitems.requirementsforitems import requirementsforitems
from server.api.messageSystem.messageSystem import messageSystem
from server.api.team.teamInvitation import teamInvitation
from server.api.team.teamApplication import teamApplication

sql = SQL.DatabasePool(db, **db_config)
app = Flask(__name__, static_folder='static', template_folder='templates')
app.register_blueprint(user)
app.register_blueprint(judgingUserOpApi)
app.register_blueprint(judgingTeamOpApi)
app.register_blueprint(judgingTeamViewApi)
app.register_blueprint(judgingUserViewApi)
app.register_blueprint(userRoleOpApi)
app.register_blueprint(teamList)
app.register_blueprint(storyboardView)
app.register_blueprint(inspiration)
app.register_blueprint(teamApplication)
app.register_blueprint(requirementsforitems)
app.register_blueprint(messageSystem)
app.register_blueprint(teamInvitation)
app.register_blueprint(overviewTeam)
app.register_blueprint(teamMember)
app.register_blueprint(talentsdemand)
app.register_blueprint(talentsdemand2)
app.register_blueprint(teamInfo)
app.register_blueprint(storylineView)
app.register_blueprint(scriptView)

allowed_origins = os.getenv(
    'STORYLINE_ALLOWED_ORIGINS', 'http://localhost:4200,http://127.0.0.1:4200'
)
CORS(
    app,
    origins=[origin.strip() for origin in allowed_origins.split(',') if origin.strip()],
    supports_credentials=True,
)

config = {
    "CACHE_TYPE": "SimpleCache",
    "CACHE_DEFAULT_TIMEOUT": 300
}

app.config.from_mapping(config)

cache = Cache(app)


def run():
    args = parser.parse_args()
    host = args.host
    ssl = args.ssl
    if ssl:
        app.run(threaded=True, host=host, port=5000, ssl_context=('/ssl/cert.pem', '/ssl/cert.key'))
    else:
        app.run(threaded=True, host=host, port=5000)


def removeExpiringToken():
    while True:
        # 将现在的时间转化为UTC格式
        utc_now = datetime.now(pytz.utc)
        curentTime = utc_now.astimezone(pytz.timezone(timezone))
        print(curentTime.strftime('%Y-%m-%d %H:%M:%S'))
        sql.executeUpdate(
            "delete from OnlineUser where expireTime < %s",
            (curentTime.strftime('%Y-%m-%d %H:%M:%S'),)
        )
        sql.executeUpdate(
            "delete from permissionGiven where expireTime < %s",
            (curentTime.strftime('%Y-%m-%d'),)
        )
        sql.executeUpdate(
            "delete from recoverCode where expireDate < %s",
            (curentTime.strftime('%Y-%m-%d %H:%M:%S'),)
        )
        sql.executeUpdate(
            "delete from verifyCode where expireDate < %s",
            (curentTime.strftime('%Y-%m-%d %H:%M:%S'),)
        )
        print('delete from OnlineUser where expireTime < ' + curentTime.strftime('%Y-%m-%d %H:%M:%S'))
        print('delete from permissionGiven where expireTime < ' + curentTime.strftime('%Y-%m-%d'))
        print('delete from recoverCode where expireDate < ' + curentTime.strftime('%Y-%m-%d %H:%M:%S'))
        print('delete from verifyCode where expireDate < ' + curentTime.strftime('%Y-%m-%d %H:%M:%S'))
        time.sleep(600)


if __name__ == '__main__':
    p2 = multiprocessing.Process(target=removeExpiringToken)
    p1 = multiprocessing.Process(target=run)
    p2.start()
    p1.start()
