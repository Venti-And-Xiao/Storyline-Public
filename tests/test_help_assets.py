import re
import unittest
from pathlib import Path


class HelpAssetsTests(unittest.TestCase):
    def test_help_screenshots_are_local_and_available(self):
        src = Path(__file__).resolve().parents[1] / 'FrontEnd' / 'src'
        referenced = set()
        for page in (src / 'app/pages/help').glob('*.ts'):
            template = page.read_text(encoding='utf-8')
            for url in re.findall(r'<img\b[^>]*?\bsrc=["\']([^"\']+)["\']', template):
                with self.subTest(page=page.name, url=url):
                    self.assertTrue(url.startswith('/assets/help/'))
                    image = src / url.lstrip('/')
                    self.assertTrue(image.is_file())
                    referenced.add(image)
        self.assertTrue(referenced)
        self.assertEqual(referenced, set((src / 'assets/help').glob('*.jpeg')))
