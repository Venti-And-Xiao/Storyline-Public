from unittest.mock import patch

from server.api.Script import Script
from server.api.Storyboard import Storyboard
from server.api.Storyline import Storyline
from tests.editing_fixture import EditingTestCase


DOCUMENTS = (('scripts', 'Script', Script), ('storyline', 'Storyline', Storyline),
             ('storyboard', 'Storyboard', Storyboard))


class DocumentListTests(EditingTestCase):
    def setUp(self):
        super().setUp()
        # User 11 directs team 18, writes for team 19, and has no role in team 20.
        self.db.executescript("""
            INSERT INTO users VALUES (12, 'other');
            INSERT INTO teams VALUES (19, 'writers'), (20, 'private');
            INSERT INTO ThePermissionsOfTheUserInTheTeam VALUES
                (19, 11, '编剧'), (20, 12, '导演'), (18, 12, '演员');
        """)
        for _, name, _ in DOCUMENTS:
            self.db.executescript(f"""
                INSERT INTO {name} ({name}Id, {name}Name, {name}Description, cover, isFinished, isInTrashBin)
                VALUES (1, '个人', '描述', 'a', 0, 0), (2, '他人', '', '', 0, 0),
                       (3, '拍摄中', '描述', 'b', 0, 0), (4, '已完成', '', '', 1, 0),
                       (5, '编剧组', '', '', 0, 0), (6, '非成员', '', '', 0, 0),
                       (7, '个人回收站', '', '', 0, 1), (8, '剧组回收站', '', '', 1, 1),
                       (9, '非成员回收站', '', '', 0, 1), (10, '他人回收站', '', '', 0, 1);
                INSERT INTO {name}_personal (uid, {name}Id) VALUES (11, 1), (12, 2), (11, 7), (12, 10);
                INSERT INTO {name}_team (teamId, {name}Id)
                VALUES (18, 3), (18, 4), (19, 5), (20, 6), (18, 8), (20, 9);
            """)

    def test_personal_and_team_contracts(self):
        for route, _, _ in DOCUMENTS:
            with self.subTest(route=route):
                path = route + '/list?type='
                personal = dict(id=1, name='个人', description='描述', image='a',
                                owner='user', type='personal', isOwner=True)
                team = dict(id=3, name='拍摄中', description='描述', image='b', owner='team',
                            type='team', PermissionName='导演', isAdminInTeam=True)
                if route != 'scripts':
                    personal['isInTrash'] = team['isInTrash'] = False
                self.assertEqual(self.api(path + 'personal')['data'], [personal])
                self.assertEqual(self.api(path + 'team&teamId=18&status=doing')['data'], [team])
                finished = self.api(path + 'team&teamId=18&status=done')['data']
                self.assertEqual(finished, [dict(team, id=4, name='已完成', description='', image='')])
                writer = self.api(path + 'team&teamId=19')['data']
                self.assertEqual(writer, [dict(team, id=5, name='编剧组', description='', image='', owner='writers',
                                               PermissionName='编剧', isAdminInTeam=False)])
                self.assertCountEqual(self.api(path + 'team')['data'], [team, *finished, *writer])
                self.assertCountEqual(self.api(path + 'all')['data'], [personal, team, *finished, *writer])

    def test_trash_and_legacy_team_scripts(self):
        personal = dict(id=7, name='个人回收站', description='', image='', owner='user',
                        type='personal', isOwner=True, isInTrash=True)
        team = dict(id=8, name='剧组回收站', description='', image='', owner='team', type='team', isInTrash=True)
        with_role = dict(team, PermissionName='导演', isAdminInTeam=True)
        for route, _, _ in DOCUMENTS:
            with self.subTest(route=route):
                path = route + '/list/trash?type='
                self.assertCountEqual(self.api(path + 'all')['data'], [personal, with_role])
                self.assertEqual(self.api(path + 'personal')['data'], [personal])
                self.assertEqual(self.api(path + 'team')['data'], [with_role])
                self.assertEqual(self.api(path + 'team&teamId=18')['data'], [with_role])
                self.assertEqual(self.api(path + 'team&teamId=19')['data'], [])
        self.assertEqual(self.api('scripts/list/team/trash?teamId=18')['data'], [team])
        self.api('scripts/list/team/trash?teamId=20', success=False)
        self.api('scripts/list/team/trash', success=False)

    def test_team_filter_never_uses_membership_of_another_team(self):
        for route, _, _ in DOCUMENTS:
            for path, status in (('list', ''), ('list', 'doing'), ('list', 'done'), ('list/trash', '')):
                with self.subTest(route=route, path=path, status=status):
                    url = f'{route}/{path}?type=team&teamId=20'
                    if status:
                        url += '&status=' + status
                    # Some legacy endpoints represent an inaccessible team by an empty list.
                    empty = route == 'storyboard' or (route == 'scripts' and status == 'done')
                    result = self.api(url, success=empty)
                    self.assertEqual(result.get('data', []), [])

    def test_invalid_filters_and_logged_out_requests_fail_cleanly(self):
        for route, _, module in DOCUMENTS:
            with self.subTest(route=route):
                for query in ('', 'type=other', 'type=all&teamId=18', 'type=team&status=done',
                              'type=team&teamId=18&status=unknown', 'type=personal&status=doing'):
                    self.api(route + '/list?' + query, success=False)
                with patch.object(module, 'verifyUserLogin', return_value=(False, None)):
                    self.api(route + '/list?type=all', success=False)
                    self.api(route + '/list/trash?type=team', success=False)

    def test_editors_can_create_but_script_nodes_keep_their_stricter_roles(self):
        self.db.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName='剧组管理员' WHERE teamId=18")
        self.api('scripts/addScriptNode', dict(scriptId=3, ScriptNodeType='旁白', Content='夜幕'), success=False)
        for route, name, _ in DOCUMENTS:
            with self.subTest(route=route):
                create = 'storylines' if route == 'storyline' else route
                payload = {name + 'Name': '新作', name + 'Description': '', 'teamId': 19}
                self.api(create + '/team/create', payload)
                self.db.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName='演员' WHERE teamId=19")
                self.api(create + '/team/create', payload, success=False)
                self.db.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName='编剧' WHERE teamId=19")
