import hashlib
import hmac
import os
import re
import secrets
import smtplib
import ssl
from datetime import timedelta
from email.message import EmailMessage

from werkzeug.security import check_password_hash, generate_password_hash

from server.sessions import local_now

CODE_LIFETIME = timedelta(minutes=10)
RESEND_DELAY = timedelta(minutes=1)
MAX_ATTEMPTS = 5


def valid_email(email):
    return isinstance(email, str) and len(email) <= 254 and re.fullmatch(
        r'[^\s@,;<>\x00-\x1f]+@[^\s@,;<>\x00-\x1f]+', email
    ) is not None


def password_record(data):
    password = data.get('password')
    salt = data.get('token') or ''
    if not isinstance(password, str) or not password or len(password) > 1024:
        return None
    if password != data.get('passwordConfirm') or not isinstance(salt, str) or len(salt) > 128:
        return None
    # Older clients submit a salted digest on registration and reset only.
    return generate_password_hash(password, method='scrypt'), salt


def password_matches(password, stored, salt):
    if not isinstance(password, str) or not password or len(password) > 1024 or not stored:
        return False
    candidate = password
    if salt:
        candidate = hashlib.md5((password + salt).encode(), usedforsecurity=False).hexdigest()
    if stored.startswith('scrypt:'):
        return check_password_hash(stored, candidate)
    return bool(salt) and hmac.compare_digest(stored.encode(), candidate.encode())


def send_code(email, code, subject):
    host = os.getenv('STORYLINE_SMTP_HOST')
    sender = os.getenv('STORYLINE_SMTP_USER')
    password = os.getenv('STORYLINE_SMTP_PASSWORD')
    if not (host and sender and password):
        return '邮件服务未配置'
    message = EmailMessage()
    message['Subject'] = subject
    message['From'] = sender
    message['To'] = email
    message.set_content(f'验证码为 {code}，10 分钟内有效。')
    try:
        context = ssl.create_default_context()
        port = int(os.getenv('STORYLINE_SMTP_PORT', '587'))
        if port == 465:
            connection = smtplib.SMTP_SSL(host, port, timeout=10, context=context)
        else:
            connection = smtplib.SMTP(host, port, timeout=10)
        with connection as smtp:
            if port != 465:
                smtp.starttls(context=context)
            smtp.login(sender, password)
            smtp.send_message(message)
    except (OSError, smtplib.SMTPException, ValueError):
        return '验证码发送失败，请稍后重试'
    return None


def issue_code(cursor, email, uid=None):
    # The caller locks the account row until the new challenge has been stored.
    if uid is None:
        cursor.execute("SELECT MAX(expireDate) FROM recoverCode WHERE email = %s", (email,))
    else:
        cursor.execute("SELECT MAX(expireDate) FROM verifyCode WHERE uid = %s", (uid,))
    expiry = cursor.fetchone()[0]
    if expiry and expiry > local_now() + CODE_LIFETIME - RESEND_DELAY:
        return '请稍后再发送验证码'
    code = str(secrets.randbelow(900000) + 100000)
    error = send_code(email, code, 'Storyline 密码找回' if uid is None else 'Storyline 邮箱修改')
    if error:
        return error
    expires = local_now() + CODE_LIFETIME
    record = f"{MAX_ATTEMPTS}:{generate_password_hash(code, method='scrypt')}"
    if uid is None:
        cursor.execute("DELETE FROM recoverCode WHERE email = %s", (email,))
        cursor.execute(
            "INSERT INTO recoverCode (email, code, expireDate) VALUES (%s, %s, %s)",
            (email, record, expires),
        )
    else:
        cursor.execute("DELETE FROM verifyCode WHERE uid = %s", (uid,))
        cursor.execute(
            "INSERT INTO verifyCode (uid, email, code, expireDate) VALUES (%s, %s, %s, %s)",
            (uid, email, record, expires),
        )
    return None


def code_matches(cursor, email, code, uid=None):
    if not isinstance(code, str) or not re.fullmatch(r'[0-9]{6}', code):
        return False
    if uid is None:
        cursor.execute(
            "SELECT code FROM recoverCode WHERE email = %s AND expireDate > %s "
            "ORDER BY expireDate DESC LIMIT 1 FOR UPDATE", (email, local_now())
        )
    else:
        cursor.execute(
            "SELECT code FROM verifyCode WHERE uid = %s AND email = %s AND expireDate > %s "
            "ORDER BY expireDate DESC LIMIT 1 FOR UPDATE", (uid, email, local_now())
        )
    row = cursor.fetchone()
    if not row:
        return False
    # Account for unexpired six-digit codes issued before the migration.
    attempts, separator, digest = row[0].partition(':')
    if not separator:
        attempts = str(MAX_ATTEMPTS)
        digest = generate_password_hash(row[0], method='scrypt')
    if not attempts.isdecimal() or len(attempts) > 2:
        return False
    remaining = int(attempts)
    if remaining < 1:
        return False
    if check_password_hash(digest, code):
        return True
    record = f'{remaining - 1}:{digest}'
    if uid is None:
        cursor.execute("UPDATE recoverCode SET code = %s WHERE email = %s", (record, email))
    else:
        cursor.execute("UPDATE verifyCode SET code = %s WHERE uid = %s AND email = %s", (record, uid, email))
    return False
