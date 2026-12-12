from datetime import datetime, timedelta
import unittest
from unittest.mock import MagicMock, patch

from flask import Flask

from server.api.messageSystem.messageSystem import messageSystem
from server.api.team.teamApplication import teamApplication
from server.api.team.teamInvitation import teamInvitation
from server.api.team.teamList import teamList
from server.api.team.teamMember import teamMember
from server.SQL import sql


class TeamFlowTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        for blueprint in (teamList, teamMember, teamInvitation, messageSystem, teamApplication):
            app.register_blueprint(blueprint)
        self.client = app.test_client()
        self.client.environ_base['HTTP_COOKIES'] = 'token=example'
        self.conn = MagicMock()
        self.cursor = self.conn.cursor.return_value.__enter__.return_value
        self.cursor.fetchall.return_value = [(7,)]  # session user
        self.enterContext(patch.object(sql, 'getConnection', return_value=self.conn))

    def test_create_team_uses_generated_id_in_same_transaction(self):
        self.cursor.lastrowid = 42
        response = self.client.post('/api/teams/create', json={'teamName': 'Film', 'teamDescription': 'New'})
        self.assertEqual(response.json['teamId'], 42)
        self.assertEqual(self.cursor.execute.call_args.args[1], (42, 7))
        self.conn.commit.assert_called_once()

    def test_message_and_invitation_share_id_and_request_time(self):
        self.cursor.fetchone.side_effect = [(42,), ('导演',), (9,), (1,), None, None]
        now = datetime(2026, 5, 12, 8, 37)
        with patch('server.api.team.teamInvitation.local_now', return_value=now):
            response = self.client.post('/api/team/invitation/add', json={
                'teamId': '42', 'receiverId': 'Member', 'permissionName': '编剧',
            })
        invitation_id = response.json['InvitationHashId']
        invite, message = self.cursor.execute.call_args_list[-2:]
        self.assertEqual(invite.args[1], (invitation_id, 42, 9, now + timedelta(days=7), now, '编剧'))
        message_id, team, uid, content, sent = message.args[1]
        self.assertEqual((message_id, team, uid, sent), (invitation_id, 42, 9, now))
        self.assertIn('InvitationHashId=' + invitation_id, content)
        self.conn.commit.assert_called_once()

    def test_delivery_error_rolls_back_invitation(self):
        self.cursor.fetchone.side_effect = [(42,), ('导演',), (9,), (1,), None, None]

        def fail_message(statement, params):
            if 'INSERT INTO MessageForUser' in statement:
                raise RuntimeError('delivery failed')
            return 1

        self.cursor.execute.side_effect = fail_message
        with self.assertRaisesRegex(RuntimeError, 'delivery failed'):
            self.client.post('/api/team/invitation/add', json={
                'teamId': 42, 'receiverId': 'Member', 'permissionName': '编剧',
            })
        self.conn.rollback.assert_called_once()
        self.conn.commit.assert_not_called()

    def test_inactive_invitation_never_adds_member(self):
        self.cursor.fetchone.return_value = None
        response = self.client.post('/api/team/invitation/acception?InvitationHashId=expired')
        self.assertEqual(response.json['status'], 'failed')
        query, params = self.cursor.execute.call_args.args
        self.assertIn("i.status = 'pending'", query)
        self.assertIn('i.expireTime > %s', query)
        self.assertEqual(params[:2], ('expired', 7))
        self.assertEqual(self.cursor.execute.call_count, 2)  # session and invitation only

    def test_accept_honors_invitation_role_and_marks_notification_read(self):
        self.cursor.fetchone.side_effect = [(42, '编剧'), (1,), None]
        response = self.client.post('/api/team/invitation/acception?InvitationHashId=valid')
        self.assertEqual(response.json['status'], 'success')
        add, accepted, read = self.cursor.execute.call_args_list[-3:]
        self.assertEqual(add.args[1], (42, 7, '编剧'))
        self.assertEqual(accepted.args[1], ('accept', 'valid', 7, 42))
        self.assertEqual(read.args[1], ('valid', 7))
        self.conn.commit.assert_called_once()

    def test_reject_does_not_add_member(self):
        self.cursor.fetchone.return_value = (42, '编剧')
        response = self.client.post('/api/team/invitation/rejection?InvitationHashId=valid')
        self.assertEqual(response.json['status'], 'success')
        calls = self.cursor.execute.call_args_list
        self.assertFalse(any('INSERT' in call.args[0] for call in calls))
        self.assertEqual(calls[-2].args[1], ('reject', 'valid', 7, 42))

    def test_last_manager_cannot_be_removed(self):
        self.cursor.fetchall.side_effect = [[(7,)], [(7, '副导演'), (9, '导演')]]
        response = self.client.post('/api/team/members/delete', json={'teamId': '42', 'uid': 9})
        self.assertEqual(response.json['status'], 'failed')
        self.assertIn('FOR UPDATE', self.cursor.execute.call_args.args[0])

    def test_mark_read_scoped_to_receiver(self):
        response = self.client.post('/api/message/setRead', json={'messageHash': 'example'})
        self.assertEqual(response.json['status'], 'success')
        self.assertEqual(self.cursor.execute.call_args.args[1], ('example', 7))

    def test_draft_is_not_submitted_for_review(self):
        self.cursor.fetchone.side_effect = [('Creator', 'Film'), ('导演',), None]
        response = self.client.post('/api/team/application/save?teamId=42', json={})
        self.assertEqual(response.json['ApplicationStatus'], '未提交')
        self.assertEqual(self.cursor.execute.call_args.args[1], ('未提交', None, 'Creator', 'Film', '', '', '', 42))

    def test_approved_application_cannot_be_overwritten(self):
        self.cursor.fetchone.side_effect = [('Creator', 'Film'), ('导演',), (11, '通过')]
        response = self.client.post('/api/team/application/save?teamId=42', json={})
        self.assertEqual(response.json['status'], 'failed')
        self.assertTrue(self.cursor.execute.call_args.args[0].startswith('SELECT'))
