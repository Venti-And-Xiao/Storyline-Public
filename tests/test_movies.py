import unittest
from unittest.mock import patch

from server.api.MovieProcess import mergeMovie


class MovieTests(unittest.TestCase):
    def test_invalid_input_cannot_overwrite_source(self):
        with self.assertRaises(ValueError):
            mergeMovie.merge_movie([], 'out.mp4')
        with self.assertRaises(ValueError):
            mergeMovie.merge_movie(['scene.mp4'], './scene.mp4')

    def test_failed_merge_closes_inputs_and_output(self):
        with patch.object(mergeMovie, 'VideoFileClip') as opened, patch.object(mergeMovie, 'concatenate_videoclips') as join:
            join.return_value.__enter__.return_value.write_videofile.side_effect = OSError('write failed')
            with self.assertRaises(OSError):
                mergeMovie.merge_movie(['a.mp4', 'b.mp4'], 'out.mp4')
            self.assertEqual(opened.return_value.__exit__.call_count, 2)
            join.return_value.__exit__.assert_called_once()
