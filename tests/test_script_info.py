from unittest.mock import patch

from server.api.Script import Script
from tests.editing_fixture import EditingTestCase


class ScriptInfoTests(EditingTestCase):
    def setUp(self):
        super().setUp()
        for scope in ('user', 'team'):
            self.api(f'scripts/{scope}/create', dict(ScriptName='原名', ScriptDescription='简介', Cover='a', teamId=18))

    def test_personal_and_team_metadata_keep_their_fields_and_content_revision(self):
        for script_id, scope in enumerate(('personal', 'team'), 1):
            with self.subTest(scope=scope):
                base = f'script/{scope}/'
                read = base + f'getScriptInfo?scriptId={script_id}'
                content = base + f'getScriptContent?scriptId={script_id}'
                revision = self.api(content)['revision']
                snapshot = self.api(base + 'updateScriptContent', dict(
                    scriptId=script_id, revision=revision, Content='<p><br></p>', editorState='AAA='))
                self.api(base + 'updateScriptInfo', dict(scriptId=str(script_id), ScriptName="O'Brien",
                         ScriptDescription='更新', cover='b', isFinished=1, isPublic=0, isInTrashBin=1))
                fields = dict(ScriptName="O'Brien", ScriptDescription='更新', coverUrl='b',
                              isFinished=1, isPublic=0, isInTrashBin=0)
                if scope == 'personal':
                    fields.update(isOwner=True)
                else:
                    fields.update(PermissionName='导演', isAdminInTeam=True)
                self.assertEqual(self.api(read)['data'], fields)
                self.api(base + 'updateScriptInfo', dict(scriptId=script_id, ScriptName='改名'))
                self.assertEqual(self.api(read)['data'], dict(fields, ScriptName='改名'))
                self.assertEqual(self.api(content)['revision'], snapshot['revision'])

    def test_lost_edit_role_and_membership(self):
        read = 'script/team/getScriptInfo?scriptId=2'
        write = 'script/team/updateScriptInfo'
        self.db.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName='编剧'")
        self.assertFalse(self.api(read)['data']['isAdminInTeam'])
        self.api(write, dict(scriptId=2, ScriptName='序幕'))
        stale = dict(scriptId=2, ScriptName='过期草稿')
        self.db.execute("UPDATE ThePermissionsOfTheUserInTheTeam SET PermissionName='演员'")
        self.assertEqual(self.api(write, stale, success=False)['code'], 'forbidden')
        self.assertEqual(self.api(read)['data']['ScriptName'], '序幕')
        self.db.execute('DELETE FROM ThePermissionsOfTheUserInTheTeam')
        self.assertEqual(self.api(read, success=False)['code'], 'forbidden')
        self.assertEqual(self.api(write, stale, success=False)['code'], 'forbidden')

    def test_trashed_scripts_and_non_owners_cannot_update_metadata(self):
        self.db.execute('UPDATE Script SET isInTrashBin = 1')
        for script_id, scope in enumerate(('personal', 'team'), 1):
            with self.subTest(scope=scope):
                read = f'script/{scope}/getScriptInfo?scriptId={script_id}'
                update = dict(scriptId=script_id, ScriptName='过期草稿', isInTrashBin=0)
                denied = self.api(f'script/{scope}/updateScriptInfo', update, success=False)
                self.assertEqual(denied['code'], 'forbidden')
                info = self.api(read)['data']
                self.assertEqual(info['ScriptName'], '原名')
                self.assertEqual(info['isInTrashBin'], 1)
        self.db.execute('UPDATE Script SET isInTrashBin = 0')
        with patch.object(Script, 'verifyUserLogin', return_value=(True, 12)):
            self.api('script/personal/getScriptInfo?scriptId=1', success=False)
            self.api('script/personal/updateScriptInfo', dict(scriptId=1, ScriptName='覆盖'), success=False)

    def test_invalid_metadata_is_rejected_without_changes(self):
        for fields in (dict(ScriptName='  '), dict(cover={}), dict(isPublic=2), dict(ScriptDescription=[])):
            self.api('script/personal/updateScriptInfo', dict({'scriptId': 1, 'ScriptName': '覆盖'}, **fields),
                     success=False)
        self.assertEqual(self.api('script/personal/getScriptInfo?scriptId=1')['data']['ScriptName'], '原名')
