import os
import sqlite3
import unittest
from contextlib import contextmanager
from secrets import token_hex
from unittest.mock import patch

from flask import Flask

from server.api.Storyboard import Storyboard
from server.SQL import sql


class Cursor(sqlite3.Cursor):
    def execute(self, statement, params=()):
        return super().execute(statement.replace(' FOR UPDATE', '').replace('%s', '?'), params)


class BoardCollaborationTests(unittest.TestCase):
    url = '/api/storyboard/team/'
    read = url + 'getStoryboardNodes?storyboardId=1'
    shot = dict(StoryboardId=1, ShotNumber='1', CameraMotion='推', Shots='全景', LengthOfTime='5', precursor='-1')

    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        app.register_blueprint(Storyboard.storyboardView)
        self.client = app.test_client()
        self.db = sqlite3.connect(':memory:')
        self.addCleanup(self.db.close)
        self.db.executescript("""
            create table storyboard(StoryboardId integer primary key, isInTrashBin integer);
            create table storyboard_team(StoryboardId, teamId);
            create table storyboard_personal(StoryboardId, uid);
            create table ThePermissionsOfTheUserInTheTeam(teamId, uid, PermissionName);
            create table storyboardNodes(StoryboardId, StoryboardNodeId, ShotNumber, CameraMotion, Shots,
                LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor);
            insert into storyboard values(1, 0), (2, 0);
            insert into storyboard_team values(1, 18);
            insert into storyboard_personal values(2, 11);
            insert into ThePermissionsOfTheUserInTheTeam values(18, 11, '编剧'), (18, 12, '导演');
        """)

        @contextmanager
        def transaction():
            with self.db:
                yield self.db.cursor(Cursor)

        for mock in (patch.object(Storyboard, 'verifyUserLogin', return_value=(True, 11)),
                     patch.object(sql, 'transaction', transaction)):
            mock.start()
            self.addCleanup(mock.stop)

    def write(self, endpoint, body, error=None):
        response = self.client.post(self.url + endpoint, json=body)
        self.assertEqual(response.status_code, 200)
        result = response.json
        self.assertEqual(result['status'], 'failed' if error else 'success', result)
        self.assertEqual(result.get('code'), error)
        if not error or error == 'conflict':
            self.assertIsInstance(result['data'], list)
            self.assertRegex(result['revision'], r'^[a-f0-9]{64}$')
        return result

    def test_unchanged_poll_refreshes_access_and_room_ticket(self):
        with patch.dict(os.environ, STORYLINE_EDITOR_SECRET=token_hex(32)):
            response = self.client.get(self.read)
            self.assertEqual(response.headers['Cache-Control'], 'no-store')
            initial = response.json
            self.assertEqual(initial['data'], [])
            self.assertTrue(initial['canEdit'])
            self.assertEqual(initial['editorUser'], '11')
            self.assertRegex(initial['editorTicket'], r'^[0-9]{10}\.[a-f0-9]{64}$')
            poll = self.read + '&revision=' + initial['revision']
            with patch.object(Storyboard, 'editor_ticket', return_value='refreshed') as sign:
                same = self.client.get(poll).json
                sign.assert_called_once_with('board-1')
            self.assertTrue(same['unchanged'])
            self.assertNotIn('data', same)
            self.assertEqual(same['editorTicket'], 'refreshed')
            saved = self.write('insertStoryboardNode', dict(self.shot, revision=initial['revision']))
            latest = self.client.get(poll).json
            self.assertEqual(latest['data'], saved['data'])
            self.assertEqual(latest['revision'], saved['revision'])
            self.assertNotEqual(latest['revision'], initial['revision'])

    def test_disjoint_edits_merge_and_overlapping_edits_are_atomic(self):
        initial = self.write('insertStoryboardNode', self.shot)
        row = initial['data'][0]
        draft = dict(row, StoryboardId=1, base=row, revision=initial['revision'])
        update = 'updateStoryboardNodeContent'
        first = self.write(update, dict(draft, Music='钢琴', ShotNumber='3'))
        with patch.object(Storyboard, 'verifyUserLogin', return_value=(True, 12)):
            other = dict(draft, ShotNumber='1', DescriptionOfTheShots='新场景')
            merged = self.write(update, other)
            self.assertNotEqual(merged['revision'], first['revision'])
            self.assertEqual(merged['data'][0], dict(row, Music='钢琴', ShotNumber=3, DescriptionOfTheShots='新场景'))
            self.assertEqual(self.write(update, other)['revision'], merged['revision'])
            conflict = self.write(update, dict(draft, Music='鼓', HumanAudio='旁白'), 'conflict')
            self.assertEqual(conflict['fields'], ['Music'])
            self.assertEqual(conflict['data'], merged['data'])
            self.assertEqual(conflict['revision'], merged['revision'])
            self.write(update, dict(draft, base=None), 'conflict')
            self.assertEqual(self.client.get(self.read).json['data'], merged['data'])

    def test_stale_order_and_missing_targets(self):
        first = self.write('insertStoryboardNode', self.shot)
        key = dict(StoryboardId=1, StoryboardNodeId=first['data'][0]['StoryboardNodeId'], revision=first['revision'])
        insert = dict(self.shot, precursor=key['StoryboardNodeId'], revision=first['revision'])
        self.write('insertStoryboardNode', dict(insert, ShotNumber=2))
        latest = self.write('insertStoryboardNode', dict(insert, ShotNumber=3))
        self.assertEqual([shot['ShotNumber'] for shot in latest['data']], [1, 3, 2])
        move = dict(key, precursor=latest['data'][1]['StoryboardNodeId'])
        for endpoint, payload in [('moveStoryboardNode', move), ('deleteStoryboardNode', key)]:
            conflict = self.write(endpoint, payload, 'conflict')
            self.assertEqual(conflict['data'], latest['data'])
        moved = self.write('moveStoryboardNode', dict(move, revision=latest['revision']))
        self.assertEqual([shot['ShotNumber'] for shot in moved['data']], [3, 1, 2])
        gone = self.write('deleteStoryboardNode', dict(key, revision=moved['revision']))
        for endpoint, payload in [('insertStoryboardNode', insert), ('updateStoryboardNodeContent', key),
                                  ('moveStoryboardNode', move), ('deleteStoryboardNode', key)]:
            self.assertEqual(self.write(endpoint, payload, 'conflict')['data'], gone['data'])

    def test_revocation_and_trash_apply_to_writes_and_conditional_reads(self):
        saved = self.write('insertStoryboardNode', self.shot)
        poll = self.read + '&revision=' + saved['revision']
        for role, trash in [('演员', 0), ('导演', 1)]:
            self.db.execute('update ThePermissionsOfTheUserInTheTeam set PermissionName = ?', (role,))
            self.db.execute('update storyboard set isInTrashBin = ?', (trash,))
            read = self.client.get(poll).json
            self.assertTrue(read['unchanged'])
            self.assertFalse(read['canEdit'])
            for key in ('editorTicket', 'editorUser', 'data'):
                self.assertNotIn(key, read)
            for endpoint in ('insertStoryboardNode', 'moveStoryboardNode', 'deleteStoryboardNode',
                             'updateStoryboardNodeContent', 'updateStoryboardInfo'):
                self.write(endpoint, self.shot, 'forbidden')
        personal = self.client.post('/api/storyboard/user/insertStoryboardNode', json=dict(self.shot, StoryboardId=2))
        self.assertEqual(personal.json['code'], 'forbidden')
        self.db.execute('delete from ThePermissionsOfTheUserInTheTeam where uid = 11')
        self.assertEqual(self.client.get(poll).json['code'], 'forbidden')
        self.write('insertStoryboardNode', self.shot, 'forbidden')
        with patch.object(Storyboard, 'verifyUserLogin', return_value=(False, None)):
            self.assertEqual(self.client.get(self.read).json['code'], 'forbidden')
