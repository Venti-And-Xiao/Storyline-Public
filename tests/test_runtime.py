import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from unittest.mock import MagicMock, patch

import pymysql

from server.app import app, clean_expired_records, cleanup_worker, parse_args
from server.SQL import DatabasePool, sql


class RuntimeTests(unittest.TestCase):
    def test_database_error_survives_and_pool_can_retry(self):
        database = DatabasePool("test")
        pool = MagicMock()
        with patch("server.SQL.PooledDB", side_effect=[pymysql.OperationalError(2003, "offline"), pool]) as factory:
            with self.assertRaisesRegex(pymysql.OperationalError, "offline"):
                database.getConnection()
            with ThreadPoolExecutor(max_workers=8) as workers:
                results = list(workers.map(lambda _: database.getConnection(), range(20)))
            self.assertEqual(results, [pool.connection.return_value] * 20)
            self.assertEqual(factory.call_count, 2)
            database.close()
            pool.close.assert_called_once()

    def test_expiry_respects_date_and_datetime_boundaries(self):
        now = datetime(2026, 5, 21, 23, 59, 59)
        with patch("server.app.local_now", return_value=now), patch.object(sql, "transaction") as transaction:
            clean_expired_records()
        session, grant, recovery, verification = transaction.return_value.__enter__.return_value.execute.call_args_list
        self.assertEqual(grant.args, ("DELETE FROM permissionGiven WHERE expireTime < %s", (now.date(),)))
        for deletion in (session, recovery, verification):
            self.assertIn("<= %s", deletion.args[0])
            self.assertEqual(deletion.args[1], (now,))

    def test_cleanup_retries_after_temporary_database_failure(self):
        stop = MagicMock()
        stop.is_set.side_effect = [False, False, True]
        with patch("server.app.clean_expired_records", side_effect=[pymysql.OperationalError(), None]) as clean:
            with self.assertLogs(app.logger, level="ERROR"):
                cleanup_worker(stop)
        self.assertEqual(clean.call_count, 2)
        self.assertEqual(stop.wait.call_count, 2)

    def test_ssl_false_is_not_truthy(self):
        self.assertEqual(parse_args(["--ssl", "False"]).ssl, "false")
        self.assertEqual(parse_args(["--ssl"]).ssl, "true")
        self.assertEqual(parse_args([]).ssl, "false")


class PermissionTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.connection = MagicMock()
        self.cursor = self.connection.cursor.return_value.__enter__.return_value
        for target in (
            patch("server.api.User.User.webmaster", 9),
            patch("server.api.User.User.verifyUserLogin", return_value=(True, 9)),
            patch.object(sql, "getConnection", return_value=self.connection),
            patch.dict(app.config, TESTING=True),
        ):
            target.start()
            self.addCleanup(target.stop)
        self.cursor.fetchone.return_value = (7,)
        self.cursor.fetchall.return_value = ((1,),)
        self.payload = {"uid": 7, "permission": "RoleChecker", "reason": "审核", "expireTime": "2099-01-01"}

    def post(self, **changes):
        return self.client.post("/api/user/givePermission", json={**self.payload, **changes}).json

    def test_invalid_grant_or_self_assignment_leaves_old_role_alone(self):
        self.assertEqual(self.post(uid="9")["status"], "failed")
        self.assertEqual(self.post(expireTime="2000-01-01")["status"], "failed")
        self.assertTrue(all(call.args[0].startswith("SELECT") for call in self.cursor.execute.call_args_list))

    def test_failed_insert_rolls_back_old_permission(self):
        self.cursor.execute.side_effect = [1, 1, 1, pymysql.OperationalError()]
        with self.assertRaises(pymysql.OperationalError):
            self.post()
        self.connection.commit.assert_not_called()
        self.connection.rollback.assert_called_once()

    def test_revocation_does_not_require_an_expiry_date(self):
        self.cursor.fetchall.return_value = ((4,),)
        self.assertEqual(self.post(permission="取消授权", expireTime=None, reason="")["status"], "success")
        self.assertEqual(self.cursor.execute.call_args.args, ("DELETE FROM permissionGiven WHERE uid = %s", (7,)))
        self.connection.commit.assert_called_once()
