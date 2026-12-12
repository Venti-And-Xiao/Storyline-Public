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


class EditingTestCase(unittest.TestCase):
    """Flask client with isolated document, ownership and membership tables."""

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
