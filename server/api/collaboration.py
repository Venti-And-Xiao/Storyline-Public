"""Shared credentials and content versions for collaborative editors."""

import hashlib
import hmac
import os
import time


def editor_ticket(room):
    """Sign the full room name so different editors can safely share an ID."""
    secret = os.getenv('STORYLINE_EDITOR_SECRET', '').encode()
    if len(secret) < 32:
        return None
    expires = int(time.time()) + 300
    payload = f'{room}:{expires}'.encode()
    return f"{expires}.{hmac.digest(secret, payload, 'sha256').hex()}"


def revision(value):
    return hashlib.sha256((value or '').encode('utf-8')).hexdigest()
