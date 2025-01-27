## 文件架构

```shell
|-- README.md      # 说明文档
|-- client         # 客户端
|-- sakai-ng      # 前端
|--|-- src          # 前端代码
|--|--|-- app         # 前端代码
|--|--|--|-- components  # 组件
|--|--|--|--|-- app.menu.ts    # 控制面板的菜单栏
|--|--|--|-- pages       # 页面
|--|--|--|--|-- auth      # 登录注册
|--|--|--|--|--|-- login.ts     # 登录
|--|--|--|--|--|-- register.ts  # 注册
|--|--|--|--|--|-- auth.routing.ts    # auth部分的路由（如果在auth文件夹下添加新的页面，需要在这里添加路由）
|--|--|--|--|-- uikit    # UI组件（实例代码）
|-- server         # 服务端
|--|-- API            # 接口
|--|--|-- Storyboard         # 故事板接口
|--|--|-- User              # 用户接口
|--|--|-- Chat              # 聊天接口
|--|--|-- team             # 剧组接口
|--|--|--|-- teamMember       # 剧组成员接口
|--|--|--|-- teamRole         # 剧组角色接口
|--|--|--|-- teamScript       # 剧组剧本接口
|--|--|--|-- teamStoryline    # 剧组故事线接口
|--|--|--|-- teamSchedule     # 剧组日程接口
|--|--|--|-- teamPropRental   # 剧组道具租赁接口
|--|--|--|-- teamPropResale   # 剧组道具转让接口
|--|--|--|-- teamPropRentalRecord # 剧组道具租赁记录接口
|--|--|--|-- teamPropResaleRecord # 剧组道具转让记录接口
|--|--|-- Inspiration       # 灵感接口
|--|--|-- PropResaleInformation # 道具转让信息接口
|--|--|-- userRole          # 用户角色接口
|--|--|-- PropRentalInformation   # 道具租赁信息接口
|--|--|-- Script            # 剧本接口
|--|--|-- Storyline         # 故事线接口
```

## flask蓝图文件格式

```python
from flask import Blueprint, render_template
from server.SQL import DatabasePool

相关模块的名字 = Blueprint('相关模块的名字', __name__, template_folder='templates')


# templates文件夹是在当前位置下的templates文件夹

@相关模块的名字.route('/api/team/teamMember')
def teamMemberMain():
    # ……
    return something
```

## 数据池的使用

```python
from server.SQL import DatabasePool

import os

# 获取数据库连接
db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'storyline',
    'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
    'database': 'StorylineWeb',
    'charset': 'utf8'
}
sql = DatabasePool('StorylineWeb', **db_config)

# 查询
res = sql.executeQuery("select * from users")

# 更新操作
sql.executeUpdate("update users set name = 'example_user' where id = 1")
```

## 前端

前端基于primefaces/sakai-ng

```shell
cd sakai-ng
npm install
ng serve
```
