from datetime import datetime

import pytz
from werkzeug.http import parse_cookie

from server.config import timezone
from server.SQL import sql


def local_now():
    # MySQL DATETIME columns store wall time in the configured time zone.
    return datetime.now(pytz.timezone(timezone)).replace(tzinfo=None)


def session_token(cookies):
    if not cookies:
        return None
    tokens = parse_cookie(cookies).getlist('token')
    return tokens[0] if len(tokens) == 1 and tokens[0] else None


def verifyUserLogin(cookies):
    token = session_token(cookies)
    if not token:
        return False, None
    rows = sql.executeQuery(
        "SELECT uid FROM OnlineUser WHERE token = %s AND expireTime > %s",
        (token, local_now()),
    )
    if not rows:
        return False, None
    return True, rows[0][0]
