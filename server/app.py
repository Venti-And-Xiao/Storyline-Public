import argparse
import os
import sys
from threading import Event, Thread

from pymysql import MySQLError
from flask import Flask
from flask_caching import Cache
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

from server.SQL import sql
from server.sessions import local_now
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
from server.api.team.teamRequirementsforitems.requirementsforitems import requirementsforitems
from server.api.messageSystem.messageSystem import messageSystem
from server.api.team.teamInvitation import teamInvitation
from server.api.team.teamApplication import teamApplication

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


def clean_expired_records():
    now = local_now()
    with sql.transaction() as cursor:
        cursor.execute("DELETE FROM OnlineUser WHERE expireTime <= %s", (now,))
        # A DATE grant remains valid for its entire last day.
        cursor.execute("DELETE FROM permissionGiven WHERE expireTime < %s", (now.date(),))
        cursor.execute("DELETE FROM recoverCode WHERE expireDate <= %s", (now,))
        cursor.execute("DELETE FROM verifyCode WHERE expireDate <= %s", (now,))


def cleanup_worker(stop):
    while not stop.is_set():
        try:
            clean_expired_records()
        except MySQLError:
            app.logger.exception("清理过期记录失败，将在下一轮重试")
        stop.wait(600)


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Run the Storyline development API")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--ssl", nargs="?", const="true", default="false", type=str.lower,
                        choices=("true", "false", "1", "0"), help="Use HTTPS")
    return parser.parse_args(argv)


def run():
    args = parse_args()
    use_ssl = args.ssl in ("true", "1")
    context = ("/ssl/cert.pem", "/ssl/cert.key") if use_ssl else None
    stop = Event()
    worker = Thread(target=cleanup_worker, args=(stop,), daemon=True)
    worker.start()
    try:
        app.run(threaded=True, host=args.host, port=5000, ssl_context=context, use_reloader=False)
    finally:
        stop.set()
        worker.join(timeout=2)


if __name__ == "__main__":
    run()
