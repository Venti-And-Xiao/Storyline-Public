import hashlib
import unittest
from unittest.mock import MagicMock, patch

from flask import Flask

from server.api.User.User import user
from server.api.User.credentials import code_matches, password_matches
from server.sessions import session_token
from server.SQL import sql


class AccountTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        app.register_blueprint(user)
        self.client = app.test_client()
        self.connection = MagicMock()
        self.cursor = self.connection.cursor.return_value.__enter__.return_value
        connection = patch.object(sql, 'getConnection', return_value=self.connection)
        connection.start()
        self.addCleanup(connection.stop)

    def test_legacy_password_upgraded_with_session_in_one_transaction(self):
        password = 'sample-client-digest'
        salt = 'legacy-salt'
        legacy = hashlib.md5((password + salt).encode(), usedforsecurity=False).hexdigest()
        self.cursor.fetchone.return_value = (12, legacy, salt)
        result = self.client.post('/api/user/login', json={'username': 'User12', 'password': password})
        self.assertEqual(result.json['status'], 'success')
        lookup, upgrade, session = self.cursor.execute.call_args_list
        self.assertEqual(lookup.args[1], ('User12',))
        stored, uid = upgrade.args[1]
        self.assertTrue(stored.startswith('scrypt:'))
        self.assertTrue(password_matches(password, stored, None))
        self.assertEqual(session.args[1][:2], (uid, result.json['token']))
        self.connection.commit.assert_called_once()

    def test_bad_password_does_not_migrate_or_create_session(self):
        self.cursor.fetchone.return_value = (12, '0' * 32, 'legacy-salt')
        response = self.client.post('/api/user/login', json={'username': 'User12', 'password': 'incorrect'})
        self.assertEqual(response.json['status'], 'failed')
        self.cursor.execute.assert_called_once()

    def test_session_write_failure_rolls_back(self):
        self.cursor.execute.side_effect = RuntimeError('database unavailable')
        with self.assertRaises(RuntimeError):
            sql.executeUpdate("DELETE FROM OnlineUser WHERE uid = %s", (12,))
        self.connection.rollback.assert_called_once()
        self.connection.commit.assert_not_called()
        self.connection.close.assert_called_once()

    def test_cookie_parsing(self):
        self.assertEqual(session_token('other=a=b; token=demo'), 'demo')
        self.assertIsNone(session_token('token=first; token=second'))
        self.assertIsNone(session_token('other=a=b'))

    def test_last_failed_attempt_disables_code(self):
        self.cursor.fetchone.return_value = ('123456',)
        self.assertFalse(code_matches(self.cursor, 'user@example.com', '654321'))
        saved = self.cursor.execute.call_args.args[1][0]
        self.assertTrue(saved.startswith('4:scrypt:'))
        digest = saved.split(':', 1)[1]
        self.cursor.fetchone.return_value = ('1:' + digest,)
        self.assertFalse(code_matches(self.cursor, 'user@example.com', '654321'))
        locked = self.cursor.execute.call_args.args[1][0]
        self.cursor.fetchone.return_value = (locked,)
        self.assertFalse(code_matches(self.cursor, 'user@example.com', '123456'))

    def test_search_keeps_names_in_bound_values(self):
        self.cursor.fetchall.return_value = []
        result = self.client.post('/api/user/SearchUser', json={'keyword': "O'Connor"})
        self.assertEqual(result.json['status'], 'success')
        query, values = self.cursor.execute.call_args.args
        self.assertNotIn("O'Connor", query)
        self.assertEqual(values, ("%O'Connor%", "%O'Connor%"))
