import os
db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'storyline',
    'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
    'database': 'StorylineWeb',
    'charset': 'utf8'
}
