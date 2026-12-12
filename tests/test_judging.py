import unittest
from unittest.mock import MagicMock, patch

from flask import Flask

from server.api.judging.team.opApi import judgingTeamOpApi
from server.api.judging.user.opApi import judgingUserOpApi
from server.SQL import sql


class JudgingTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        app.register_blueprint(judgingUserOpApi)
        app.register_blueprint(judgingTeamOpApi)
        self.client = app.test_client()
        self.client.set_cookie('token', 'test-session')
        self.connection = MagicMock()
        self.cursor = self.connection.cursor.return_value.__enter__.return_value
        connection = patch.object(sql, 'getConnection', return_value=self.connection)
        connection.start()
        self.addCleanup(connection.stop)

    def test_default_filter_shows_only_pending_applications(self):
        self.cursor.fetchall.side_effect = [[(4,)], [(1,)], [('avatar', 'Applicant', 'User', 19)]]
        response = self.client.get('/api/judgingUser/list')
        self.assertEqual(response.json['data'][0]['uid'], 19)
        self.assertEqual(self.cursor.execute.call_args.args[1], (('等待审核',),))

    def test_missing_active_role_stops_review(self):
        self.cursor.fetchall.side_effect = [[(4,)], []]
        response = self.client.post('/api/judgingUser/Approve', json={'ApplicationId': 19})
        self.assertEqual(response.json['status'], 'failed')
        query, parameters = self.cursor.execute.call_args.args
        self.assertIn('GivenDate', query)
        self.assertIn('expireTime', query)
        self.assertEqual(parameters[1], parameters[2])
        self.connection.begin.assert_not_called()

    def test_team_decision_uses_application_and_team_ids_separately(self):
        self.cursor.fetchall.side_effect = [[(4,)], [(1,)]]
        self.cursor.fetchone.return_value = (51,)
        self.cursor.rowcount = 1
        response = self.client.post('/api/judgingTeam/Approve', json={'ApplicationId': 7})
        self.assertEqual(response.json['status'], 'success')
        application, team = self.cursor.execute.call_args_list[-2:]
        self.assertEqual(application.args[1][-1], 7)
        self.assertEqual(team.args[1], (1, 51))
        self.connection.commit.assert_called_once()

    def test_repeated_review_does_not_change_verification(self):
        self.cursor.fetchall.side_effect = [[(4,)], [(1,)]]
        self.cursor.fetchone.return_value = (19,)
        self.cursor.rowcount = 0
        response = self.client.post('/api/judgingUser/Reject', json={'ApplicationId': 19, 'RejectedReason': '说明'})
        self.assertEqual(response.json['status'], 'failed')
        self.assertIn('等待审核', self.cursor.execute.call_args.args[0])

    def test_partial_draft_cannot_be_submitted(self):
        self.cursor.fetchall.return_value = [(19,)]
        self.cursor.fetchone.side_effect = [(19,), None]
        response = self.client.post('/api/judgingUser/save', json={'realName': 'Name'})
        self.assertEqual(response.json['status'], 'success')
        self.assertEqual(self.cursor.execute.call_args.args[1][-2:], ('未提交', 19))
        response = self.client.post('/api/judgingUser/add', json={'realName': 'Name'})
        self.assertEqual(response.json['status'], 'failed')
        self.connection.commit.assert_called_once()
