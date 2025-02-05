import os
"""

    配置文件

"""

# 服务器配置
"""
host:  MySQL服务器的地址
port: MySQL服务器的端口
user: 服务器用户名
password: 服务器密码
database: 数据库名称
charset: 字符集
"""
db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'storyline',
    'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
    'database': 'StorylineWeb',
    'charset': 'utf8'
}

# 数据库名称
db = "StorylineWeb"
