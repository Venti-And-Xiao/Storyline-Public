import os
from flask import Blueprint, render_template, request, redirect, url_for, session, jsonify
from server.SQL import DatabasePool

db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'storyline',
    'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
    'database': 'StorylineWeb',
    'charset': 'utf8'
}
sql = DatabasePool('StorylineWeb', **db_config)

judgingUser = Blueprint('judgingUser', __name__, template_folder='templates')


# templates文件夹是在当前位置下的templates文件夹

@judgingUser.route('/api/judgingUser/Approve', methods=['POST'])
def judgingUserApprove():
    # 使用sessionId获取用户信息
    token = request.cookies.get('token')
    data = request.get_json()
    ApplicationId = data.get('ApplicationId', None)
    
    if ApplicationId is None:
        return jsonify({'status': 'fail', 'massage': '缺少参数'})
    if token is None:
        return jsonify({'status': 'fail', 'massage': '请先登录'})
    res = sql.executeQuery('select * from OnlienUser where token = ' + token)
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': 'token已过期'})
    # 获得uid
    uid = res[0][1]
    # 判断用户是否为管理员
    res = sql.executeQuery('select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and permissionGiven.uid = ' + uid + ' and TheRoleOfUsers.PermissionName = \'RoleChecker\'')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    