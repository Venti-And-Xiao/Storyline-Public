import unittest
from unittest.mock import MagicMock, patch

from flask import Flask

from server.api.Inspiration.Inspiration import inspiration
from server.SQL import sql


class InspirationTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.testing = True
        app.register_blueprint(inspiration)
        self.client = app.test_client()
        self.connection = MagicMock()
        self.cursor = self.connection.cursor.return_value.__enter__.return_value
        connection = patch.object(sql, 'getConnection', return_value=self.connection)
        connection.start()
        self.addCleanup(connection.stop)
        login = patch('server.api.Inspiration.Inspiration.verifyUserLogin', return_value=(True, 7))
        self.login = login.start()
        self.addCleanup(login.stop)

    def test_listing_requires_login(self):
        self.login.return_value = (False, None)
        response = self.client.get('/api/user/inspiration')
        self.assertEqual(response.json['status'], 'failed')
        self.cursor.execute.assert_not_called()

    def test_list_and_search_include_all_tags_without_extra_queries(self):
        self.cursor.fetchall.return_value = [
            (8, 'First', 'text', 1, 'fall'),
            (8, 'First', 'text', 1, 'fall'),
            (8, 'First', 'text', 2, 'summer'),
            (3, 'Second', 'some text', None, None),
        ]
        notes = self.client.get('/api/user/inspiration').json['data']
        self.assertEqual(len(notes), 2)
        self.assertEqual([tag['tag'] for tag in notes[0]['tags']], ['fall', 'summer'])
        self.assertEqual(notes[1]['tags'], [])
        self.cursor.execute.assert_called_once()
        self.cursor.fetchall.return_value = self.cursor.fetchall.return_value[:3]
        result = self.client.post('/api/user/inspiration/search', json={'keyword': 'fall'}).json
        self.assertEqual(result['result'], notes[:1])
        self.assertEqual(self.cursor.execute.call_count, 2)
        self.assertEqual(self.cursor.execute.call_args.args[1], (7, '%fall%', '%fall%'))

    def test_generated_id_and_distinct_tags_are_saved_in_one_transaction(self):
        self.cursor.lastrowid = 17
        self.cursor.fetchall.return_value = [(3,), (4,)]
        note = {'title': ' 新场景 ', 'content': '🎥' * 300, 'selectedTags': [3, 4, 3]}
        response = self.client.post('/api/user/inspiration/add', json=note)
        self.assertEqual(response.json['textid'], 17)
        self.assertEqual(self.cursor.execute.call_args.args[1], (17, '新场景', note['content'], 7))
        self.assertEqual(self.cursor.executemany.call_args.args[1], [(17, 3, 7), (17, 4, 7)])
        self.connection.commit.assert_called_once()

    def test_invalid_or_unavailable_tags_cannot_replace_previous_note(self):
        self.cursor.fetchone.return_value = (1,)
        self.cursor.fetchall.return_value = [(3,)]
        for tags in (None, [True], [3, 9]):
            note = {'id': 17, 'topic': 'test', 'content': 'text', 'tags': tags}
            response = self.client.post('/api/user/inspiration/update', json=note)
            self.assertEqual(response.json['status'], 'failed')
        for call in self.cursor.execute.call_args_list:
            self.assertTrue(call.args[0].startswith('SELECT'))
        self.assertEqual(self.cursor.execute.call_args.args[1], (7, 3, 9))
        self.cursor.executemany.assert_not_called()

    def test_replacing_tags_rolls_back_if_link_write_fails(self):
        self.cursor.fetchone.return_value = (1,)
        self.cursor.fetchall.return_value = [(3,)]
        self.cursor.executemany.side_effect = RuntimeError('write failure')
        with self.assertRaises(RuntimeError):
            self.client.post('/api/user/inspiration/update', json={
                'id': 17, 'topic': 'test', 'content': 'text', 'tags': [3],
            })
        self.connection.rollback.assert_called_once()
        self.connection.commit.assert_not_called()

    def test_deleting_a_tag_removes_both_kinds_of_links_before_the_tag(self):
        self.cursor.fetchone.return_value = (1,)
        response = self.client.post('/api/user/inspirationTag/delete', json={'tagid': 3})
        self.assertEqual(response.json['status'], 'success')
        deletes = self.cursor.execute.call_args_list[1:]
        self.assertEqual([call.args[0].split()[2] for call in deletes], [
            'Inspiration_Tag_inspirationText_relationship',
            'Inspiration_Tag_inspirationScript_relationship',
            'Inspiration_Tag',
        ])
        self.assertTrue(all(call.args[1] == (3, 7) for call in deletes))
        self.connection.commit.assert_called_once()
