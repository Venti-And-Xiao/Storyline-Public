import sqlite3
import unittest
from datetime import date
from unittest.mock import patch

from flask import Flask

from server.api.User.User import user
from server.SQL import sql


class ProfileTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        app.register_blueprint(user)
        self.client = app.test_client()
        self.db = sqlite3.connect(':memory:')
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE users(uid INTEGER PRIMARY KEY, username TEXT, name TEXT, avatar TEXT, email TEXT,
                phone TEXT, sex TEXT, age INTEGER, introduce TEXT, QQ TEXT, Wechat TEXT, location TEXT,
                displayEmail INTEGER, displayPhone INTEGER, displayQQ INTEGER, displayWechat INTEGER,
                isVerified INTEGER);
            INSERT INTO users(uid, username, name, email, phone, displayEmail, displayPhone)
                VALUES(12, 'Sample', 'Sample', 'old@example.com', '123', 0, 1);
            CREATE TABLE OnlineUser(uid INTEGER, token TEXT, expireTime TEXT);
            INSERT INTO OnlineUser VALUES(12, 'owner', '2999'), (9, 'peer', '2999'), (7, 'other', '2999');
            CREATE TABLE permissionGiven(uid INTEGER, ROUId INTEGER, GivenDate DATE, expireTime DATE);
            CREATE TABLE ThePermissionsOfTheUserInTheTeam(teamId INTEGER, uid INTEGER, PermissionName TEXT);
            INSERT INTO ThePermissionsOfTheUserInTheTeam VALUES (5, 12, '编剧'), (5, 9, '导演'), (6, 7, '导演');
        """)

        def execute(query, params):
            values = tuple(value.isoformat() if isinstance(value, date) else value for value in params)
            return self.db.execute(query.replace('%s', '?'), values).fetchall()

        for method in ('executeQuery', 'executeUpdate'):
            override = patch.object(sql, method, side_effect=execute)
            override.start()
            self.addCleanup(override.stop)

    def get(self, path='getUserInfo', token='owner'):
        return self.client.get('/api/user/' + path, headers={'Cookies': 'other=a; token=' + token}).json

    def post(self, path, data):
        return self.client.post('/api/user/' + path, headers={'Cookies': 'other=a; token=owner'}, json=data).json

    def test_partial_edits_preserve_contacts_and_verified_email(self):
        self.post('saveUserInfo', {'name': "O'Connor", 'age': '22', 'email': 'ignored@example.com'})
        self.post('saveUserInfo', {'WeChat': 'wx', 'displayWeChat': '是'})
        self.post('saveUserInfo', {'avatar': 'https://example.com/avatar'})
        own = self.get()
        self.assertEqual((own['name'], own['age'], own['email']), ("O'Connor", 22, 'old@example.com'))
        self.assertEqual((own['wechat'], own['displayWechat'], own['phone']), ('wx', '是', '123'))
        self.assertEqual(own['avatar'], 'https://example.com/avatar')
        public = self.get('getUserInfo?uid=12', '')
        self.assertIsNone(public['email'])
        self.assertEqual(public['phone'], '123')
        self.assertEqual(public['wechat'], 'wx')
        self.post('saveUserInfo', {'displayWechat': '否', 'age': None})
        self.assertIsNone(self.get('getUserInfo?uid=12', '')['wechat'])
        self.assertIsNone(self.get()['age'])

    def test_team_contact_view_requires_shared_membership(self):
        path = 'getUserInfo?uid=12&teamId=5'
        for token in ('', 'other'):
            self.assertEqual(self.get(path, token)['status'], 'failed')
        member = self.get(path, 'peer')
        self.assertEqual((member['role'], member['email']), ('编剧', 'old@example.com'))

    def test_invalid_updates_leave_profile_unchanged(self):
        for value in ('', ' ', 'invalid name', 'unknown', 'u' * 101, None):
            self.assertEqual(self.post('changeUsername', {'newUsername': value})['status'], 'failed')
        for fields in ({'name': '  '}, {'age': -1}, {'age': 'abc'}, {'age': 1.5}, {'displayQQ': 'unknown'}):
            self.assertEqual(self.post('saveUserInfo', fields)['status'], 'failed')
        self.assertEqual(self.get()['name'], 'Sample')

    def test_single_field_updates_use_session_cookie(self):
        for path, key in [('updatePhone', 'phone'), ('updateAvatar', 'avatar'),
                          ('updateQQ', 'QQ'), ('updateWechat', 'wechat')]:
            self.assertEqual(self.post(path, {key: 'new'})['status'], 'success')
            self.assertEqual(self.get()[key], 'new')

    def test_team_and_personal_counts_do_not_include_trash_or_double_count(self):
        for table in ('storyboard', 'Script', 'Storyline'):
            self.db.executescript(f"""
                CREATE TABLE {table}({table}Id INTEGER, isInTrashBin INTEGER, isFinished INTEGER);
                CREATE TABLE {table}_personal(uid INTEGER, {table}Id INTEGER);
                CREATE TABLE {table}_team(teamId INTEGER, {table}Id INTEGER);
                INSERT INTO {table} VALUES (1,0,0), (2,0,1), (3,0,0), (4,1,0), (5,0,0);
                INSERT INTO {table}_personal VALUES (12,2), (12,3), (12,4);
                INSERT INTO {table}_team VALUES (5,1), (5,3), (5,4), (6,5);
            """)
        counts = self.get('countAllThings')
        for kind in ('storyboard', 'script', 'storyline'):
            self.assertEqual(counts[kind + 'CountAll'], 3)
            self.assertEqual(counts[kind + 'CountUnfinished'], 2)
