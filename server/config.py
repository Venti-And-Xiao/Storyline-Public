import json
import os
from pathlib import Path

with Path(__file__).with_name('config.json').open(encoding='utf-8') as file:
    data = json.load(file)

db_type = data.get('db_type', 'other')
db = data.get('db', 'StorylineWeb')
timezone = data.get('timezone', 'Asia/Shanghai')
webmaster = data.get('webmaster')
db_config = data['db_config'].copy()
db_config['password'] = os.getenv('STORYLINE_DB_PASSWORD', db_config.get('password', ''))
