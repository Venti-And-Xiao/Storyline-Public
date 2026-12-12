import hashlib
import sqlite3
import unittest
from contextlib import contextmanager
from unittest.mock import patch

from flask import Flask

from server.api.Script import Script
from server.api.Storyboard import Storyboard
from server.api.Storyline import Storyline
from server.SQL import sql


class Cursor(sqlite3.Cursor):
    def execute(self, statement, params=()):
        return super().execute(statement.replace(' FOR UPDATE', '').replace('%s', '?'), params)


class EditingTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        for module, blueprint in ((Script, Script.scriptView), (Storyboard, Storyboard.storyboardView),
                                  (Storyline, Storyline.storylineView)):
            app.register_blueprint(blueprint)
            login = patch.object(module, 'verifyUserLogin', return_value=(True, 11))
            login.start()
            self.addCleanup(login.stop)
        self.client = app.test_client()
        self.setup_database()

    def setup_database(self):
        db = sqlite3.connect(':memory:')
        self.addCleanup(db.close)
        db.executescript("""
            create table users(uid integer, name text);
            create table teams(teamId integer, teamName text);
            create table ThePermissionsOfTheUserInTheTeam(teamId integer, uid integer, PermissionName text);
            insert into users values(11, 'user');
            insert into teams values(18, 'team');
            insert into ThePermissionsOfTheUserInTheTeam values(18, 11, '导演');
            create table storyboardNodes(StoryboardId integer, StoryboardNodeId, ShotNumber, CameraMotion, Shots,
                LengthOfTime, Music, DescriptionOfTheShots, HumanAudio, VideoUrl, precursor, successor);
            create table ScriptNodes(ScriptId integer, ScriptNodeId, ScriptNodeType, Character, Content,
                LensLanguage, precursor, successor);
        """)
        for name in ('Storyline', 'Script', 'Storyboard'):
            db.executescript(f"""
                create table {name}({name}Id integer primary key, {name}Name, {name}Description, cover,
                    isFinished default 0, isPublic default 0, isInTrashBin default 0, data, ScriptContent);
                create table {name}_personal(uid integer, {name}Id integer);
                create table {name}_team(teamId integer, {name}Id integer);
            """)

        @contextmanager
        def transaction():
            with db:
                yield db.cursor(Cursor)

        def query(statement, params):
            return db.cursor(Cursor).execute(statement, params).fetchall()

        for method, replacement in [('transaction', transaction), ('executeQuery', query)]:
            mock = patch.object(sql, method, replacement)
            mock.start()
            self.addCleanup(mock.stop)
        self.db = db

    def api(self, path, payload=None, success=True):
        response = (self.client.get('/api/' + path) if payload is None else
                    self.client.post('/api/' + path, json=payload))
        self.assertEqual(response.status_code, 200, path)
        self.assertEqual(response.json['status'], 'success' if success else 'failed', (path, response.json))
        return response.json

    def test_create_trash_restore(self):
        for name, route in [('Storyline', 'storyline'), ('Script', 'scripts'), ('Storyboard', 'storyboard')]:
            for index, scope in enumerate(('user', 'team'), 1):
                item = {name + 'Name': "O'Brien", name + 'Description': "测试", 'teamId': 18}
                create = 'storylines' if name == 'Storyline' else route
                self.api(f'{create}/{scope}/create', item)
                self.assertEqual(len(self.api(route + '/list?type=all')['data']), index)
                search = name.lower() + '/search'
                results = self.api(search, dict(keyword="O'Brien"))['result']
                self.assertIn('personal', {row['type'] for row in results})
                self.assertEqual(len(results), index)
                key = {name + 'Id': index}
                if name == 'Storyline':
                    self.api('storyline/delete', dict(key, StorylineType='personal' if index == 1 else 'team'))
                else:
                    self.api(f'{route}/{scope}/delete', key)
                self.assertEqual(len(self.api(route + '/list/trash?type=all')['data']), 1)
                self.assertEqual(len(self.api(search, dict(keyword="O'Brien"))['result']), index - 1)
                self.api(f'{route}/{scope}/restore', key)
                self.assertEqual(self.api(route + '/list/trash?type=all')['data'], [])

    def test_same_shot_twice_move_and_delete(self):
        for board_id, scope in enumerate(('user', 'team'), 1):
            base = 'storyboard/' + scope + '/'
            self.api(base + 'create', dict(StoryboardName='A', StoryboardDescription='', teamId=18))
            shot = dict(StoryboardId=board_id, ShotNumber=1, CameraMotion='推', Shots='远景',
                        LengthOfTime='5', precursor='-1', DescriptionOfTheShots="O'Brien")
            self.api(base + 'insertStoryboardNode', shot)
            nodes = self.api(base + 'insertStoryboardNode', shot)['data']
            a, b = [node['StoryboardNodeId'] for node in nodes]
            self.assertNotEqual(a, b)
            key = dict(StoryboardId=board_id, StoryboardNodeId=a)
            self.api(base + 'moveStoryboardNode', dict(key, precursor='missing'), success=False)
            self.assertEqual(self.api(base + f'getStoryboardNodes?storyboardId={board_id}')['data'], nodes)
            moved = self.api(base + 'moveStoryboardNode', dict(key, precursor=b))['data']
            self.assertEqual([row['StoryboardNodeId'] for row in moved], [b, a])
            self.assertEqual(moved[1]['DescriptionOfTheShots'], "O'Brien")
            self.api(base + 'updateStoryboardNodeContent', dict(shot, StoryboardNodeId=a, ShotNumber=2))
            info = base + f'getStoryboardNodeInfo?storyboardId={board_id}&storyboardNodeId={a}'
            self.assertEqual(self.api(info)['data']['ShotNumber'], 2)
            self.api(base + 'deleteStoryboardNode', key)
            self.api(info, success=False)
            self.api(base + 'deleteStoryboardNode', key, success=False)
            self.assertEqual(self.api(base + 'deleteStoryboardNode', dict(key, StoryboardNodeId=b))['data'], [])

    def test_script_head_and_tail(self):
        self.api('scripts/team/create', dict(ScriptName='A', ScriptDescription='', teamId=18))
        node = dict(scriptId=1, ScriptNodeType='旁白', Content='重复')
        first = self.api('scripts/addScriptNode', node)['ScriptNodeId']
        second = self.api('scripts/addScriptNode', dict(node, precursor=first))['ScriptNodeId']
        self.assertNotEqual(first, second)
        self.assertEqual(sql.executeQuery("select successor from ScriptNodes where ScriptNodeId = %s",
                                          (first,))[0][0], second)

    def test_failed_owner_link_rolls_back(self):
        self.db.execute("create trigger fail before insert on Storyline_personal begin select raise(abort,'error'); end")
        with self.assertRaises(sqlite3.IntegrityError):
            self.api('storylines/user/create', dict(StorylineName='A', StorylineDescription=''))
        self.assertEqual(self.db.execute('select count(*) from Storyline').fetchone()[0], 0)

    def test_team_script_ticket_and_save_follow_edit_permissions(self):
        import os
        from secrets import token_hex

        self.api('scripts/team/create', dict(ScriptName='协作', ScriptDescription='', teamId=18))
        uri = 'script/team/getScriptContent?scriptId=1'
        with patch.dict(os.environ, STORYLINE_EDITOR_SECRET=token_hex(32)):
            with patch.object(Script, 'verifyUserLogin', return_value=(True, 11)):
                info = self.api(uri)
                self.assertTrue(info['canEdit'])
                self.assertRegex(info['editorTicket'], r'^[0-9]{10}\.[a-f0-9]{64}$')
                saved = self.api('script/team/updateScriptContent', {'scriptId': '1', 'Content': '序幕'})
                self.assertIn('editorTicket', saved)
            with sql.transaction() as cursor:
                cursor.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName = '人事管理员'")
            info = self.api(uri)
            self.assertEqual(info['data'], '序幕')
            self.assertFalse(info['canEdit'])
            self.assertNotIn('editorTicket', info)
            self.api('script/team/updateScriptContent', {'scriptId': 1, 'Content': '后记'}, success=False)
        self.assertEqual(self.api(uri)['data'], '序幕')

    def test_script_upgrade_competing_writes_and_retries(self):
        self.api('scripts/user/create', dict(ScriptName='独幕剧', ScriptDescription=''))
        read = 'script/personal/getScriptContent?scriptId=1'
        write = 'script/personal/updateScriptContent'
        original = """<p title="剧本">O'Brien</p>"""
        self.db.execute('UPDATE Script SET ScriptContent = ?', (original,))
        response = self.client.get('/api/' + read)
        self.assertEqual(response.headers['Cache-Control'], 'no-store')
        initial = response.json
        self.assertEqual(initial['editorUser'], '11')
        self.assertEqual(initial['data'], original)
        self.assertIsNone(initial['editorState'])
        self.assertEqual(initial['revision'], hashlib.sha256(original.encode()).hexdigest())

        # Two editors load the same legacy HTML, then save distinct Yjs updates.
        first = dict(scriptId=1, Content='<p>序幕</p>', editorState='AQEBAAQBBXF1aWxsBuW6j+W5lQA=',
                     revision=initial['revision'])
        second = dict(first, Content='<p>序幕落幕</p>', editorState='AQEBAAQBBXF1aWxsDOW6j+W5leiQveW5lQA=')
        saved = self.api(write, first)
        self.assertIn('editorTicket', saved)
        stored = self.db.execute('SELECT ScriptContent FROM Script').fetchone()[0]
        self.assertEqual(saved['revision'], hashlib.sha256(stored.encode()).hexdigest())
        self.assertNotEqual(saved['revision'], initial['revision'])
        self.assertEqual(self.api(write, first)['revision'], saved['revision'])

        conflict = self.api(write, second, success=False)
        self.assertEqual(conflict['code'], 'conflict')
        self.assertEqual(conflict['revision'], saved['revision'])
        self.assertEqual(conflict['data'], first['Content'])
        self.assertEqual(conflict['editorState'], first['editorState'])
        latest = self.api(write, dict(second, revision=conflict['revision']))
        legacy = dict(scriptId=1, Content='过期草稿')
        for attempt in (legacy, dict(legacy, revision=latest['revision'], editorState=None)):
            self.assertEqual(self.api(write, attempt, success=False)['code'], 'conflict')
        loaded = self.api(read)
        self.assertEqual(loaded['data'], second['Content'])
        self.assertEqual(loaded['editorState'], second['editorState'])
        self.assertEqual(loaded['revision'], latest['revision'])

    def test_script_read_only_trash_and_lost_membership(self):
        self.api('scripts/team/create', dict(ScriptName='协作', ScriptDescription='', teamId=18))
        read = 'script/team/getScriptContent?scriptId=1'
        write = 'script/team/updateScriptContent'
        update = dict(scriptId=1, Content='<p><br></p>', editorState='AAA=', revision=self.api(read)['revision'])
        self.api(write, update)
        for role, trash in [('演员', 0), ('编剧', 1)]:
            self.db.execute('UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName = ?', (role,))
            self.db.execute('UPDATE Script SET isInTrashBin = ?', (trash,))
            view = self.api(read)
            self.assertFalse(view['canEdit'])
            self.assertEqual(view['data'], update['Content'])
            for field in ('editorTicket', 'editorState', 'editorUser'):
                self.assertNotIn(field, view)
            denied = self.api(write, update, success=False)
            self.assertEqual(denied['code'], 'forbidden')
            self.assertNotIn('editorState', denied)
        self.db.execute('UPDATE Script SET isInTrashBin = 0')
        self.assertTrue(self.api(read)['canEdit'])
        self.db.execute('DELETE FROM ThePermissionsOfTheUserInTheTeam')
        self.assertEqual(self.api(read, success=False)['code'], 'forbidden')
        self.assertEqual(self.api(write, update, success=False)['code'], 'forbidden')
        with patch.object(Script, 'verifyUserLogin', return_value=(False, None)):
            self.assertEqual(self.api(read, success=False)['code'], 'forbidden')

    def test_script_invalid_state_and_damaged_documents_are_not_overwritten(self):
        self.api('scripts/user/create', dict(ScriptName='草稿', ScriptDescription=''))
        read = 'script/personal/getScriptContent?scriptId=1'
        write = 'script/personal/updateScriptContent'
        initial = self.api(read)
        self.assertIsNone(initial['data'])
        draft = dict(scriptId=1, Content='', revision=initial['revision'])
        for partial in (draft, dict(scriptId=1, Content='', editorState='AAA=')):
            self.assertEqual(self.api(write, partial, success=False)['code'], 'conflict')
        for invalid in ('', 'not-valid', '中文', 'AAZ=', {}):
            result = self.api(write, dict(draft, editorState=invalid), success=False)
            self.assertEqual(result['code'], 'invalid_state')
        self.assertEqual(self.api(read)['revision'], initial['revision'])
        for damaged in ('{"$storyline":1,"html":', '{"$storyline":2,"html":"","editorState":null}',
                        '{"$storyline":1,"html":"","editorState":"invalid"}'):
            self.db.execute('UPDATE Script SET ScriptContent = ?', (damaged,))
            self.assertEqual(self.api(read, success=False)['code'], 'invalid_document')
            denied = self.api(write, dict(draft, editorState='AAA='), success=False)
            self.assertEqual(denied['code'], 'invalid_document')
            self.assertEqual(self.db.execute('SELECT ScriptContent FROM Script').fetchone()[0], damaged)
