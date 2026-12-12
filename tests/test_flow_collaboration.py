import hashlib
import hmac
import os
import unittest
from secrets import token_hex
from unittest.mock import patch

from server.api.Storyline import Storyline
from server.api.collaboration import editor_ticket
from tests import test_editing


class FlowCollaborationTests(unittest.TestCase):
    # Share the Flask client and SQLite schema without inheriting the other tests.
    setUp = test_editing.EditingTests.setUp
    setup_database = test_editing.EditingTests.setup_database
    api = test_editing.EditingTests.api

    def create(self, scope='team'):
        route = 'user' if scope == 'personal' else 'team'
        self.api(f'storylines/{route}/create', dict(StorylineName='起点', StorylineDescription='', teamId=18))
        self.read = f'storyline/load?StorylineId=1&StorylineType={scope}'
        self.key = dict(StorylineId='1', StorylineType=scope)

    def test_conditional_load_refreshes_room_ticket_and_permissions(self):
        self.create()
        secret = token_hex(32)
        with patch.dict(os.environ, STORYLINE_EDITOR_SECRET=secret), patch('server.api.collaboration.time.time') as now:
            now.return_value = 1800000000
            response = self.client.get('/api/' + self.read)
            self.assertEqual(response.headers['Cache-Control'], 'no-store')
            initial = response.json
            self.assertIsNone(initial['data'])
            self.assertTrue(initial['canEdit'])
            self.assertTrue(initial['isAdminInTeam'])
            self.assertFalse(initial['isOwner'])
            self.assertEqual(initial['editorUser'], '11')
            self.assertEqual(initial['PermissionName'], '导演')
            signature = hmac.digest(secret.encode(), b'flow-1:1800000300', 'sha256').hex()
            self.assertEqual(initial['editorTicket'], f'1800000300.{signature}')
            for room in ('board-1', 'script-1', 'flow-2'):
                self.assertNotEqual(initial['editorTicket'], editor_ticket(room))
            now.return_value += 240
            self.db.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName = '编剧'")
            current = self.api(self.read + '&revision=' + initial['revision'])
            self.assertTrue(current['unchanged'])
            self.assertNotIn('data', current)
            self.assertTrue(current['canEdit'])
            self.assertFalse(current['isAdminInTeam'])
            self.assertEqual(current['PermissionName'], '编剧')
            self.assertNotEqual(current['editorTicket'], initial['editorTicket'])

    def test_competing_edits_return_exact_latest_snapshot_and_require_revision(self):
        self.create('personal')
        original = '[{"shape":"rect","id":"A"}]'
        self.db.execute('UPDATE Storyline SET data = ?', (original,))
        with patch.dict(os.environ, STORYLINE_EDITOR_SECRET=''):
            first = self.api(self.read)
        self.assertTrue(first['isOwner'])
        self.assertTrue(first['canEdit'])
        self.assertIsNone(first['editorTicket'])
        self.assertEqual(first['data'], original)
        self.assertEqual(first['revision'], hashlib.sha256(original.encode()).hexdigest())
        blind = dict(self.key, data='[]')
        conflict = self.api('storyline/save', blind, success=False)
        self.assertEqual(conflict['code'], 'conflict')
        self.assertEqual(conflict['data'], original)
        graph = '{"cells": [{"shape":"rect","id":"A","label":"落幕 🌙"}]}'
        saved = self.api('storyline/save', dict(self.key, data=graph, revision=first['revision']))
        self.assertEqual(saved['revision'], hashlib.sha256(graph.encode()).hexdigest())
        stale = self.api('storyline/save', dict(blind, revision=first['revision']), success=False)
        self.assertEqual(stale['code'], 'conflict')
        self.assertEqual(stale['revision'], saved['revision'])
        self.assertEqual(stale['data'], graph)
        self.assertEqual(self.api(self.read + '&revision=' + first['revision'])['data'], graph)
        self.api('storyline/save', dict(self.key, data=original, revision=stale['revision']))
        self.assertEqual(self.api(self.read)['data'], original)

    def test_invalid_graphs_do_not_overwrite_an_existing_document(self):
        self.create()
        valid = '{"cells":[{"shape":"rect","id":"A"},{"shape":"edge","id":"B"}]}'
        self.db.execute('UPDATE Storyline SET data = ?', (valid,))
        current = self.api(self.read)['revision']
        for data in (None, {}, '{', 'null', '{"cells":{}}', '[null]', '[{"shape":"rect"}]',
                     '[{"id":"A","shape":"rect","x":NaN}]',
                     '[{"id":"A","shape":"rect"},{"id":"A","shape":"edge"}]'):
            with self.subTest(data=data):
                result = self.api('storyline/save', dict(self.key, revision=current, data=data), success=False)
                self.assertEqual(result['code'], 'invalid_graph')
        self.assertEqual(self.api(self.read)['data'], valid)

    def test_revoked_role_trash_and_lost_membership_block_saves(self):
        self.create()
        rev = self.api(self.read)['revision']
        save = dict(self.key, data='{"cells":[]}', revision=rev)
        metadata = dict(self.key, StorylineName='更新', StorylineDescription='', isStorylinePublic=0,
                        isStorylineFinished=1, isStorylineInTrashBin=0)
        self.api('storyline/save/info', dict(metadata, isStorylineInTrashBin=1))
        self.assertFalse(self.api(self.read)['isInTrash'])
        for role, trash in [('演员', 0), ('导演', 1)]:
            self.db.execute('UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName = ?', (role,))
            self.db.execute('UPDATE Storyline SET isInTrashBin = ?', (trash,))
            view = self.api(self.read + '&revision=' + rev)
            self.assertFalse(view['canEdit'])
            self.assertTrue(view['unchanged'])
            self.assertNotIn('editorTicket', view)
            self.assertNotIn('editorUser', view)
            self.assertEqual(self.api('storyline/save', save, success=False)['code'], 'forbidden')
            rejected = self.api('storyline/save/info', dict(metadata, StorylineName='覆盖'), success=False)
            self.assertEqual(rejected['code'], 'forbidden')
            self.assertEqual(self.api(self.read)['StorylineName'], '更新')
            self.assertEqual(self.api(self.read)['isInTrash'], trash)
        self.db.execute('DELETE FROM ThePermissionsOfTheUserInTheTeam')
        self.assertEqual(self.api(self.read, success=False)['code'], 'forbidden')
        self.assertEqual(self.api('storyline/save', save, success=False)['code'], 'forbidden')
        with patch.object(Storyline, 'verifyUserLogin', return_value=(False, None)):
            self.assertEqual(self.api(self.read, success=False)['code'], 'forbidden')
