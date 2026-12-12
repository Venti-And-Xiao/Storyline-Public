import re
import unittest
from pathlib import Path

DATABASE = Path(__file__).resolve().parents[1] / 'database'


class SchemaTests(unittest.TestCase):
    def test_bootstrap_matches_table_files_and_declares_parents_first(self):
        named_tables = {file.stem: file.read_text(encoding='utf-8').strip()
                        for file in (DATABASE / '各个sql模式文件').glob('*.sql')}
        combined = (DATABASE / 'combined.sql').read_text(encoding='utf-8')
        created = set()
        for statement in re.split(r'(?=^create table )', combined, flags=re.I | re.M):
            if not statement.strip():
                continue
            table = statement.split()[2]
            with self.subTest(table=table):
                self.assertNotIn(table, created)
                self.assertEqual(statement.strip(), named_tables[table])
                for parent in re.findall(r'\breferences\s+(\w+)', statement, flags=re.I):
                    self.assertIn(parent, created)
            created.add(table)
        self.assertEqual(created, set(named_tables))
