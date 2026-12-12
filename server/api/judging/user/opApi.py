from flask import Blueprint, app, request, jsonify

from server.sessions import local_now, session_token, verifyUserLogin
from server.SQL import DatabasePool
from server.config import db_config

sql = DatabasePool('StorylineWeb', **db_config)

judgingUserOpApi = Blueprint('judgingUserOpApi', __name__, template_folder='templates')
@judgingUserOpApi.route('/api/judgingUser/list', methods=['GET'])
def judgingUserList():
    # 使用sessionId获取用户信息
    cookies = request.headers.get('Cookies')
    type = request.args.get('type')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return jsonify({'status': 'failed', 'message': '未登录账号'})
    res = sql.executeQuery(
        "select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and "
        "permissionGiven.uid = %s and TheRoleOfUsers.PermissionName = 'RoleChecker'",
        (uid,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '您的权限不足'})
    # 查看申请的详细信息
    if type == 'untreated':
        res = sql.executeQuery(
            'select users.avatar, judgingUserVerified.realname, users.username, judgingUserVerified.uid from users, judgingUserVerified where ApplicationStatus = \'等待审核\' and judgingUserVerified.uid=users.uid')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'realname': i[1],
                'name': i[2],
                'uid': i[3]
            })
    elif type == 'treated':
        res = sql.executeQuery(
            'select users.avatar, judgingUserVerified.realname, users.username, judgingUserVerified.uid from users, judgingUserVerified where (ApplicationStatus = \'通过\' or ApplicationStatus = \'不通过\') and judgingUserVerified.uid=users.uid')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'realname': i[1],
                'name': i[2],
                'uid': i[3]
            })
    elif type == 'all':
        res = sql.executeQuery(
            'select users.avatar, judgingUserVerified.realname, judgingUserVerified.name, judgingUserVerified.uid from users, judgingUserVerified where judgingUserVerified.uid=users.uid')
        result = []
        for i in res:
            result.append({
                'avatar': i[0],
                'realname': i[1],
                'name': i[2],
                'uid': i[3]
            })
    return jsonify({'status': 'success', 'data': result})

# templates文件夹是在当前位置下的templates文件夹

@judgingUserOpApi.route('/api/judgingUser/Approve', methods=['POST'])
def judgingUserApprove():
    # 使用sessionId获取用户信息
    data = request.get_json()
    ApplicationId = data.get('ApplicationId', None)
    Cookies = request.headers.get('Cookies')
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    res = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    # 获得uid
    uid = res[0][0]
    # 判断申请是否存在
    if ApplicationId is None:
        return jsonify({'status': 'fail', 'message': '申请不存在'})
    res = sql.executeQuery(
        "select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and "
        "permissionGiven.uid = %s and TheRoleOfUsers.PermissionName = 'RoleChecker'",
        (uid,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '您的权限不足'})
    # 查看申请的详细信息
    res = sql.executeQuery(
        "select * from judgingUserVerified where uid = %s and (ApplicationStatus = '等待审核' or ApplicationStatus = "
        "'通过' or ApplicationStatus = '不通过')",
        (ApplicationId,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'message': '申请不存在'})
    # 修改申请状态
    sql.executeUpdate(
        "update judgingUserVerified set ApplicationStatus = '通过' where uid = %s",
        (ApplicationId,)
    )
    sql.executeUpdate("update users set isVerified = '1' where uid = %s", (ApplicationId,))
    return jsonify({'status': 'success', 'message': '操作成功'})


@judgingUserOpApi.route('/api/judgingUser/Reject', methods=['POST'])
def judgingUserReject():
    # 使用sessionId获取用户信息
    data = request.get_json()
    ApplicationId = data.get('ApplicationId', None)
    RejectedReason = data.get('RejectedReason', None)
    Cookies = request.headers.get('Cookies')
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    res = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    # 获得uid
    uid = res[0][0]
    # 判断用户是否为管理员
    res = sql.executeQuery(
        "select * from permissionGiven, TheRoleOfUsers where permissionGiven.ROUId = TheRoleOfUsers.ROUId and "
        "permissionGiven.uid = %s and TheRoleOfUsers.PermissionName = 'RoleChecker'",
        (uid,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '您的权限不足'})
    # 查看申请的详细信息
    res = sql.executeQuery(
        "select * from judgingUserVerified where uid = %s and (ApplicationStatus = '等待审核' or ApplicationStatus = "
        "'通过' or ApplicationStatus = '不通过')",
        (ApplicationId,)
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'fail', 'massage': '申请不存在'})
    # 修改申请状态
    sql.executeUpdate(
        "update judgingUserVerified set ApplicationStatus = '不通过', rejectedReason = %s where uid = %s",
        (RejectedReason, ApplicationId)
    )
    sql.executeUpdate("update users set isVerified = '0' where uid = %s", (ApplicationId,))
    return jsonify({'status': 'success', 'message': '操作成功'})


@judgingUserOpApi.route('/api/judgingUser/add', methods=['POST'])
def judgingUserAdd():
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    data = request.get_json()
    realName = data.get('realName', None)
    if realName is None or realName == '':
        return jsonify({'status': 'failed', 'message': '真实姓名不能为空'})
    name = data.get('name', None)
    if name is None or name == '':
        return jsonify({'status': 'failed', 'message': '艺名不能为空'})
    age = data.get('age', None)
    if age is None or age == '':
        return jsonify({'status': 'failed', 'message': '年龄不能为空'})
    sex = data.get('sex', None)
    if sex is None or sex == '':
        return jsonify({'status': 'failed', 'message': '性别不能为空'})
    phone = data.get('phone', None)
    if phone is None or phone == '':
        return jsonify({'status': 'failed', 'message': '手机号不能为空'})
    email = data.get('email', None)
    if email is None or email == '':
        return jsonify({'status': 'failed', 'message': '邮箱不能为空'})
    QQ = data.get('QQ', None)
    if QQ is None or QQ == '':
        return jsonify({'status': 'failed', 'message': 'QQ不能为空'})
    WeChat = data.get('WeChat', None)
    if WeChat is None or WeChat == '':
        return jsonify({'status': 'failed', 'message': '微信不能为空'})
    WorkExperience = data.get('workExperience', None)
    if WorkExperience is None or WorkExperience == '':
        return jsonify({'status': 'failed', 'message': '工作经历不能为空'})
    RepresentativeWorks = data.get('representativeWork', None)
    if RepresentativeWorks is None or RepresentativeWorks == '':
        return jsonify({'status': 'failed', 'message': '代表作品不能为空'})
    EducationBackground = data.get('educationBackground', None)
    if EducationBackground is None or EducationBackground == '':
        return jsonify({'status': 'failed', 'message': '教育背景不能为空'})
    res = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if res is None or len(res) == 0:
        return jsonify({'status': 'failed', 'message': 'token已过期'})
    uid = res[0][0]
    res = sql.executeQuery("select 1 from judgingUserVerified where uid = %s", (uid,))
    if res is not None and len(res) > 0:
        # 已经申请过，属于更新申请内容行为
        sql.executeUpdate(
            "update judgingUserVerified set realname = %s, name = %s, age = %s, email = %s, phone = %s, QQ = %s, "
            "Wechat = %s, WorkExperience = %s, RepresentativeWork = %s, EducationBackground = %s, sex = %s, "
            "ApplicationStatus = '等待审核' where uid = %s",
            (
                realName,
                name,
                age,
                email,
                phone,
                QQ,
                WeChat,
                WorkExperience,
                RepresentativeWorks,
                EducationBackground,
                sex,
                uid,
            )
        )
        return jsonify({'status': 'success', 'message': '更新成功'})
    else:
        # 未申请过，属于新增申请行为
        currentTime = sql.executeQuery('select now()')[0][0]
        currentTime = currentTime.strftime('%Y-%m-%d')
        sql.executeUpdate(
            "insert into judgingUserVerified (uid, realname, name, age, email, phone, sex, QQ, Wechat, "
            "WorkExperience, RepresentativeWork, EducationBackground, applyingTime, ApplicationStatus) values "
            "(%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, '等待审核')",
            (
                uid,
                realName,
                name,
                age,
                email,
                phone,
                sex,
                QQ,
                WeChat,
                WorkExperience,
                RepresentativeWorks,
                EducationBackground,
                currentTime,
            )
        )
        return jsonify({'status': 'success', 'message': '提交成功'})


@judgingUserOpApi.route('/api/judgingUser/save', methods=['POST'])
def judgingUserSave():
    data = request.get_json()
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    else:
        res = sql.executeQuery(
            "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
            (token, local_now())
        )
        if res is None or len(res) == 0:
            return jsonify({'status': 'failed', 'message': 'token已过期'})
        uid = res[0][0]
    realName = data.get('realName', None)
    if realName is None:
        realName = ''
    name = data.get('name', '')
    age = data.get('age', '0')
    if age == '':
        age = '0'
    sex = data.get('sex', '')
    phone = data.get('phone', '')
    email = data.get('email', '')
    QQ = data.get('QQ', '')
    WeChat = data.get('WeChat', '')
    WorkExperience = data.get('workExperience', '')
    RepresentativeWorks = data.get('representativeWork', '')
    EducationBackground = data.get('educationBackground', '')
    res = sql.executeQuery("select 1 from judgingUserVerified where uid = %s", (uid,))
    if res is not None and len(res) > 0:
        # 已经申请过，属于更新申请内容行为
        sql.executeUpdate(
            "update judgingUserVerified set realname = %s, name = %s, age = %s, email = %s, phone = %s, QQ = %s, "
            "Wechat = %s, WorkExperience = %s, RepresentativeWork = %s, EducationBackground = %s, sex = %s where "
            "uid = %s",
            (
                realName,
                name,
                age,
                email,
                phone,
                QQ,
                WeChat,
                WorkExperience,
                RepresentativeWorks,
                EducationBackground,
                sex,
                uid,
            )
        )
        return jsonify({'status': 'success', 'message': '保存成功'})
    else:
        # 未申请过，属于新增申请行为
        currentTime = sql.executeQuery('select now()')[0][0]
        currentTime = currentTime.strftime('%Y-%m-%d')
        sql.executeUpdate(
            "insert into judgingUserVerified (uid, realname, name, age, email, phone, sex, QQ, Wechat, "
            "WorkExperience, RepresentativeWork, EducationBackground, applyingTime, ApplicationStatus) values "
            "(%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, '未提交')",
            (
                uid,
                realName,
                name,
                age,
                email,
                phone,
                sex,
                QQ,
                WeChat,
                WorkExperience,
                RepresentativeWorks,
                EducationBackground,
                currentTime,
            )
        )
        return jsonify({'status': 'success', 'message': '保存成功'})
