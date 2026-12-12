from flask import Blueprint, jsonify, request

from server import SQL
from server.sessions import local_now
from server.config import db_config, db

sql = SQL.DatabasePool(db, **db_config)
userRoleOpApi = Blueprint('userRoleOpApi', __name__, template_folder='templates')


@userRoleOpApi.route('/api/userRole/userRoleList', methods=['GET'])
def userRoleList():
    res = sql.executeQuery('select * from TheRoleOfUsers')
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '当前没有角色'})
    return jsonify({'status': 'success', 'data': res})


@userRoleOpApi.route('/api/userRole/changeUserRole', methods=['POST'])
def changeUserRole():
    # 获取前端传来的数据
    data = request.get_json()
    username = data.get('username')
    role = data.get('role', None)
    token = request.cookies.get('token')
    GivenDate = data.get('GivenDate')
    expireTime = data.get('expireTime', '9999-12-31')
    # 值的合法性检查
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    if GivenDate is None:
        return jsonify({'status': 'failed', 'message': '请填写授权时间'})
    if role is None:
        return jsonify({'status': 'failed', 'message': '请填写角色'})
    # 通过token获取操作者的uid
    resultSet = sql.executeQuery(
        "select * from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    # 如果token过期或者不存在
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': 'token已过期'})
    # 保存操作者的uid
    OpUid = resultSet[0][1]
    # 通过uid，判断操作者是否有权限
    resultSet = sql.executeQuery(
        "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
        "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
        (OpUid,)
    )
    permissionYouHave = []
    for i in resultSet:
        permissionYouHave.append(i[0])
    if 'Salespeople' not in permissionYouHave or 'Technical personnel' not in permissionYouHave or 'Personnel of the Org personnel department' not in permissionYouHave:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    if 'Salespeople' in permissionYouHave:  # 如果是销售人员
        resultSet = sql.executeQuery("select * from users where username = %s", (username,))  # 查询用户是否存在
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '用户不存在'})
        resultSet1 = sql.executeQuery("select * from TheRoleOfUsers where Role = %s", (role,))  # 查询角色是否存在
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '角色不存在'})
        TheUserUid = resultSet[0][0]  # 保存用户的uid
        resultSet = sql.executeQuery(
            "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
            "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
            (TheUserUid,)
        )  # 查询用户已有的权限
        # 保存用户已有的权限
        permissionTheUserHave = []
        for i in resultSet:
            permissionTheUserHave.append(i[0])
        # 如果用户已有的权限中包含销售人员、技术人员和人事部人员，返回错误
        if 'Salespeople' in permissionTheUserHave or 'Technical personnel' in permissionTheUserHave or 'Personnel of the Org personnel department' in permissionTheUserHave:
            return jsonify({'status': 'failed', 'message': '不能修改销售人员、技术人员和人事部人员的角色'})
        # 如果角色是SVIP或VIP，返回错误
        if expireTime == '9999-12-31':
            return jsonify({'status': 'failed', 'message': '请填写过期时间'})
        # 插入新的权限
        sql.executeUpdate(
            "update permissionGiven set ROUId = (select ROUId from TheRoleOfUsers where Role = %s), GivenDate = "
            "%s, expireTime = %s, OperatorId = %s where uid = %s limit 1",
            (role, GivenDate, expireTime, OpUid, TheUserUid)
        )
        # 返回成功信息
        return jsonify({'status': 'success', 'message': '授权成功'})
    elif 'Personnel of the Org personnel department' in permissionYouHave:  # 如果是人事部人员
        resultSet = sql.executeQuery("select * from users where username = %s", (username,))  # 查询用户是否存在
        if len(resultSet) == 0:  # 如果用户不存在
            return jsonify({'status': 'failed', 'message': '用户不存在'})
        resultSet1 = sql.executeQuery("select * from TheRoleOfUsers where Role = %s", (role,))  # 查询角色是否存在
        if len(resultSet1) == 0:  # 如果角色不存在
            return jsonify({'status': 'failed', 'message': '角色不存在'})
        TheUserUid = resultSet[0][0]  # 保存用户的uid
        # 查询用户已有的权限
        resultSet = sql.executeQuery(
            "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
            "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
            (TheUserUid,)
        )
        # 保存用户已有的权限
        permissionTheUserHave = []
        for i in resultSet:
            permissionTheUserHave.append(i[0])
        if role in ['SVIP', 'VIP']:  # 如果角色是SVIP或VIP，返回错误
            return jsonify({'status': 'failed', 'message': '不能修改SVIP和VIP的角色'})
        if 'Personnel of the Org personnel department' in permissionTheUserHave:  # 如果用户已有的权限中包含人事部人员，返回错误
            return jsonify({'status': 'failed', 'message': '不能修改人事部人员的角色'})
        # 插入新的权限
        sql.executeUpdate(
            "update permissionGiven set ROUId = (select ROUId from TheRoleOfUsers where Role = %s), GivenDate = "
            "%s, expireTime = %s, OperatorId = %s where uid = %s limit 1",
            (role, GivenDate, expireTime, OpUid, TheUserUid)
        )
        # 返回成功信息
        return jsonify({'status': 'success', 'message': '授权成功'})


@userRoleOpApi.route('/api/userRole/deleteUserRole', methods=['POST'])
def deleteUserRole():
    # 获取前端传来的数据
    data = request.get_json()
    username = data.get('username')
    role = data.get('role', None)
    token = request.cookies.get('token')
    # 值的合法性检查
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    if role is None:
        return jsonify({'status': 'failed', 'message': '请填写角色'})
    # 通过token获取操作者的uid
    resultSet = sql.executeQuery(
        "select * from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    # 如果token过期或者不存在
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': 'token已过期'})
    # 保存操作者的uid
    OpUid = resultSet[0][1]
    # 通过uid，判断操作者是否有权限
    resultSet = sql.executeQuery(
        "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
        "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
        (OpUid,)
    )
    permissionYouHave = []
    for i in resultSet:
        permissionYouHave.append(i[0])
    if 'Salespeople' not in permissionYouHave or 'Technical personnel' not in permissionYouHave or 'Personnel of the Org personnel department' not in permissionYouHave:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    if 'Salespeople' in permissionYouHave:  # 如果是销售人员
        resultSet = sql.executeQuery("select * from users where username = %s", (username,))  # 查询用户是否存在
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '用户不存在'})
        resultSet1 = sql.executeQuery("select * from TheRoleOfUsers where Role = %s", (role,))  # 查询角色是否存在
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '角色不存在'})
        TheUserUid = resultSet[0][0]  # 保存用户的uid
        resultSet = sql.executeQuery(
            "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
            "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
            (TheUserUid,)
        )  # 查询用户已有的权限
        # 保存用户已有的权限
        permissionTheUserHave = []
        for i in resultSet:
            permissionTheUserHave.append(i[0])
        # 如果用户已有的权限中包含销售人员、技术人员和人事部人员，返回错误
        if 'Salespeople' in permissionTheUserHave or 'Technical personnel' in permissionTheUserHave or 'Personnel of the Org personnel department' in permissionTheUserHave:
            return jsonify({'status': 'failed', 'message': '不能修改人事部人员的角色'})
        # 删除权限
        sql.executeUpdate(
            "delete from permissionGiven where uid = %s and ROUId = (select ROUId from TheRoleOfUsers where Role "
            "= %s)",
            (TheUserUid, role)
        )
        # 返回成功信息
        return jsonify({'status': 'success', 'message': '删除成功'})
    elif 'Personnel of the Org personnel department' in permissionYouHave:  # 如果是人事部人员
        resultSet = sql.executeQuery("select * from users where username = %s", (username,))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '用户不存在'})
        resultSet1 = sql.executeQuery("select * from TheRoleOfUsers where Role = %s", (role,))
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '角色不存在'})
        TheUserUid = resultSet[0][0]
        resultSet = sql.executeQuery(
            "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
            "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
            (TheUserUid,)
        )
        permissionTheUserHave = []
        for i in resultSet:
            permissionTheUserHave.append(i[0])
        if role in ['SVIP', 'VIP']:
            return jsonify({'status': 'failed', 'message': '不能修改SVIP和VIP的角色'})
        if 'Personnel of the Org personnel department' in permissionTheUserHave:
            return jsonify({'status': 'failed', 'message': '不能修改人事部人员的角色'})
        sql.executeUpdate(
            "delete from permissionGiven where uid = %s and ROUId = (select ROUId from TheRoleOfUsers where Role "
            "= %s)",
            (TheUserUid, role)
        )
        return jsonify({'status': 'success', 'message': '删除成功'})


@userRoleOpApi.route('/api/userRole/insertUserRole', methods=['POST'])
def insertUserRole():
    # 获取前端传来的数据
    data = request.get_json()
    username = data.get('username')
    role = data.get('role', None)
    token = request.cookies.get('token')
    GivenDate = data.get('GivenDate')
    expireTime = data.get('expireTime', '9999-12-31')
    # 值的合法性检查
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    if GivenDate is None:
        return jsonify({'status': 'failed', 'message': '请填写授权时间'})
    if role is None:
        return jsonify({'status': 'failed', 'message': '请填写角色'})
    # 通过token获取操作者的uid
    resultSet = sql.executeQuery(
        "select * from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    # 如果token过期或者不存在
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': 'token已过期'})
    # 保存操作者的uid
    OpUid = resultSet[0][1]
    # 通过uid，判断操作者是否有权限
    resultSet = sql.executeQuery(
        "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
        "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
        (OpUid,)
    )
    permissionYouHave = []
    for i in resultSet:
        permissionYouHave.append(i[0])
    if 'Salespeople' not in permissionYouHave or 'Technical personnel' not in permissionYouHave or 'Personnel of the Org personnel department' not in permissionYouHave:
        return jsonify({'status': 'failed', 'message': '您没有权限'})
    if 'Salespeople' in permissionYouHave:  # 如果是销售人员
        resultSet = sql.executeQuery("select * from users where username = %s", (username,))  # 查询用户是否存在
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '用户不存在'})
        resultSet1 = sql.executeQuery("select * from TheRoleOfUsers where Role = %s", (role,))  # 查询角色是否存在
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '角色不存在'})
        TheUserUid = resultSet[0][0]  # 保存用户的uid
        resultSet = sql.executeQuery(
            "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
            "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
            (TheUserUid,)
        )  # 查询用户已有的权限
        # 保存用户已有的权限
        permissionTheUserHave = []
        for i in resultSet:
            permissionTheUserHave.append(i[0])
        # 如果用户已有的权限中包含销售人员、技术人员和人事部人员，返回错误
        if 'Salespeople' in permissionTheUserHave or 'Technical personnel' in permissionTheUserHave or 'Personnel of the Org personnel department' in permissionTheUserHave:
            return jsonify({'status': 'failed', 'message': '不能修改销售人员、技术人员和人事部人员的角色'})
        # 如果角色是SVIP或VIP，返回错误
        if expireTime == '9999-12-31':
            return jsonify({'status': 'failed', 'message': '请填写过期时间'})
        # 插入新的权限
        sql.executeUpdate(
            "insert into permissionGiven (uid, ROUId, GivenDate, expireTime, OperatorId) values (%s, %s, %s, %s, "
            "%s)",
            (TheUserUid, role, GivenDate, expireTime, OpUid)
        )
        # 返回成功信息
        return jsonify({'status': 'success', 'message': '授权成功'})
    elif 'Personnel of the Org personnel department' in permissionYouHave:  # 如果是人事部人员
        resultSet = sql.executeQuery("select * from users where username = %s", (username,))
        if len(resultSet) == 0:
            return jsonify({'status': 'failed', 'message': '用户不存在'})
        resultSet1 = sql.executeQuery("select * from TheRoleOfUsers where Role = %s", (role,))
        if len(resultSet1) == 0:
            return jsonify({'status': 'failed', 'message': '角色不存在'})
        TheUserUid = resultSet[0][0]
        resultSet = sql.executeQuery(
            "select PermissionName from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = "
            "TheRoleOfUsers.ROUId and permissionGiven.uid = %s",
            (TheUserUid,)
        )
        permissionTheUserHave = []
        for i in resultSet:
            permissionTheUserHave.append(i[0])
        if role in ['SVIP', 'VIP']:
            return jsonify({'status': 'failed', 'message': '不能修改SVIP和VIP的角色'})
        if 'Personnel of the Org personnel department' in permissionTheUserHave:
            return jsonify({'status': 'failed', 'message': '不能修改人事部人员的角色'})
        sql.executeUpdate(
            "insert into permissionGiven (uid, ROUId, GivenDate, expireTime, OperatorId) values (%s, %s, %s, %s, "
            "%s)",
            (TheUserUid, role, GivenDate, expireTime, OpUid)
        )
        return jsonify({'status': 'success', 'message': '授权成功'})
