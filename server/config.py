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

# 时区配置
"""
UTC - Coordinated Universal Time
Asia/Shanghai - China
Asia/Tokyo - Japan
Asia/Kolkata - India
Asia/Dubai - United Arab Emirates
Europe/London - United Kingdom
Europe/Paris - France
Europe/Berlin - Germany
Europe/Moscow - Russia
America/New_York - Eastern Time (US & Canada)
America/Chicago - Central Time (US & Canada)
America/Denver - Mountain Time (US & Canada)
America/Los_Angeles - Pacific Time (US & Canada)
America/Sao_Paulo - Brazil
Australia/Sydney - Australia (New South Wales)
Australia/Perth - Australia (Western Australia)
Africa/Johannesburg - South Africa
Africa/Cairo - Egypt
详细时区列表：https://nodatime.org/TimeZones
"""
timezone = 'Asia/Shanghai'

# 站长（就只有设置一些内部人员身份的权限）
webmaster = None
