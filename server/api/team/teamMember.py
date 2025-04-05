from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server.SQL import sql
from server.config import timezone, webmaster

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamMember = Blueprint('teamMember', __name__, template_folder='templates')

CORS(teamMember, supports_credentials=True)


# 查看团队成员
@teamMember.route('/api/team/members', methods=['GET'])
def team_member():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        uid = "-1"
    else:
        token = dict([i.split('=') for i in Cookies.split('; ')]).get('token', None)
        if token is None:
            uid = "-1"
        else:
            resultSet = sql.executeQuery(
                "select uid from OnlineUser where token = '" + token + "'")
            if len(resultSet) > 0:
                uid = resultSet[0][0]
            else:
                return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    else:
        teamId = int(teamId)
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName, ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.teamId = " + str(
            teamId))
    res['isInTeam'] = False
    for i in resultSet:
        if i[1] == uid:
            res['permission'] = i[0]
            res['isInTeam'] = True
            break
    if not res['isInTeam']:
        resultSet = sql.executeQuery(
            "select users.uid, users.username, users.name, users.phone, users.Wechat, ThePermissionsOfTheUserInTheTeam.PermissionName, users.isVerified, users.displayPhone, users.displayWechat from ThePermissionsOfTheUserInTheTeam, users where ThePermissionsOfTheUserInTheTeam.uid = users.uid and ThePermissionsOfTheUserInTheTeam.teamId = " + str(
                teamId) + " and showYouInThisTeam = 1")
        res1 = []
        for i in resultSet:
            isVerified = 0
            resultSet1 = sql.executeQuery(
                "select 1 from permissionGiven where uid = " + str(i[0]))
            if i[0] == webmaster or len(resultSet1) > 0 or i[6] == 1:
                isVerified = 1
            if i[7] == 1:
                phone = i[3]
            else:
                phone = "保密"
            if i[8] == 1:
                Wechat = i[4]
            else:
                Wechat = "保密"
            res1.append({
                'uid': i[0],
                'username': i[1],
                'name': i[2],
                'phone': phone,
                'Wechat': Wechat,
                'permission': i[5],
                'isVerified': isVerified
            })
    else:
        resultSet = sql.executeQuery(
            "select users.uid, users.username, users.name, users.phone, users.Wechat, ThePermissionsOfTheUserInTheTeam.PermissionName, users.isVerified, users.displayPhone, users.displayWechat, ThePermissionsOfTheUserInTheTeam.showYouInThisTeam from ThePermissionsOfTheUserInTheTeam, users where ThePermissionsOfTheUserInTheTeam.uid = users.uid and ThePermissionsOfTheUserInTheTeam.teamId = " + str(
                teamId))
        res1 = []
        for i in resultSet:
            isVerified = 0
            resultSet1 = sql.executeQuery(
                "select 1 from permissionGiven where uid = " + str(i[0]))
            if i[0] == webmaster or len(resultSet1) > 0 or i[6] == 1:
                isVerified = 1
            res1.append({
                'uid': i[0],
                'username': i[1],
                'name': i[2],
                'phone': i[3],
                'Wechat': i[4],
                'permission': i[5],
                'isVerified': isVerified,
                'showYouInThisTeam': i[9]
            })
    return {'status': 'success', 'data': res1}


# 删除团队成员
@teamMember.route('/api/team/members/delete', methods=['POST'])
def remove_team_member():
    data = request.get_json()
    teamId = data.get('teamId')
    uid = data.get('uid')
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    resultSet = sql.executeQuery("select 1 from users where uid = " + str(uid))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '用户不存在'}
    TheUserUid = uid
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = " + teamId + " and uid = " + str(
            TheUserUid))
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '用户不在团队中'}
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName, ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where teamId = " + teamId + " and uid = " + str(
            OpUid))
    if OpUid == TheUserUid:
        return {'status': 'failed', 'message': '不能删除自己'}
    res = {'isInTeamAndHasPermission': False}
    for i in resultSet:
        if i[1] == OpUid and i[0] in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人',
                                      '人事管理员']:
            res['permission'] = i[0]
            res['isInTeamAndHasPermission'] = True
    # 判断是否有权限
    if not res['isInTeamAndHasPermission']:
        return {'status': 'failed', 'message': '您没有权限'}
    sql.executeUpdate("delete from ThePermissionsOfTheUserInTheTeam where teamId = " + teamId + " and uid = " + str(
        TheUserUid))
    return {'status': 'success', 'message': '删除成功'}


@teamMember.route('/api/team/getPermission', methods=['GET'])
def team_get_permission():
    resultSet = sql.executeQuery("select PermissionName, PermissionDescription from ThePermissionsInTheTeam")
    res = []
    for i in resultSet:
        res.append({
            'label': i[0],
            'value': i[0],
            'description': i[1]
        })
    return {'status': 'success', 'data': res}


@teamMember.route('/api/team/members/add', methods=['POST'])
def team_members_add():
    data = request.get_json()
    teamId = data.get('teamId')
    username = data.get('username')
    role = data.get('permission')
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    resultSet = sql.executeQuery("select uid from users where username = '" + username + "'")
    companyWorkers = sql.executeQuery(
        "select users.uid from permissionGiven, users where permissionGiven.uid = users.uid and permissionGiven.ROUId IN (select ROUId from TheRoleOfUsers where PermissionName = 'Personnel of the Org personnel department' or PermissionName = 'RoleChecker' or PermissionName = 'Salespeople' or PermissionName = 'Technical personnel')")
    companyWorkers = [i[0] for i in companyWorkers]
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '用户不存在'}
    else:
        if str(resultSet[0][0]) == str(OpUid):
            return {'status': 'failed', 'message': '不能添加自己'}
        elif str(resultSet[0][0]) == str(webmaster):
            return {'status': 'failed', 'message': '不能添加网站管理员'}
        elif resultSet[0][0] in companyWorkers:
            return {'status': 'failed', 'message': '不能添加公司员工'}
    TheUserUid = resultSet[0][0]
    resultSet = sql.executeQuery("select 1 from ThePermissionsInTheTeam where PermissionName = '" + role + "'")
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '权限不存在'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(
            TheUserUid) + "'")
    if len(IsTheUserInTeam) != 0:
        return {'status': 'failed', 'message': '用户已在团队中'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(
            OpUid) + "'")
    if resultSet[0][0] in ['制片人', '导演', '出品人', '电影制片人', '人事管理员', '剧组管理员']:
        sql.executeUpdate(
            "insert into ThePermissionsOfTheUserInTheTeam (teamId, uid, PermissionName) values ('" + teamId + "', '" + str(
                TheUserUid) + "', '" + role + "')")
        return {'status': 'success', 'message': '添加成功'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}


@teamMember.route('/api/team/members/exit', methods=['POST'])
def team_members_exit():
    data = request.get_json()
    teamId = data.get('teamId')
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(
            OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    elif IsTheUserInTeam[0][0] in ['制片人', '导演', '出品人', '电影制片人', '人事管理员', '剧组管理员']:
        resultSet = sql.executeQuery(
            "select count(*) from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and PermissionName in ('制片人', '导演', '出品人', '电影制片人', '人事管理员', '剧组管理员')")
        if resultSet[0][0] == 1:
            return {'status': 'failed',
                    'message': '团队中至少需要一个制片人、导演、出品人、电影制片人、人事管理员或剧组管理员'}
    sql.executeUpdate(
        "delete from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    return {'status': 'success', 'message': '退出成功'}


@teamMember.route('/api/team/members/modify', methods=['POST'])
def team_members_modify():
    data = request.get_json()
    teamId = data.get('teamId')
    uid = data.get('uid')
    role = data.get('role')
    Cookies = request.headers.get('Cookies')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    resultSet = sql.executeQuery("select uid from users where uid = '" + str(uid) + "'")
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '用户不存在'}
    TheUserUid = uid
    resultSet = sql.executeQuery("select 1 from ThePermissionsInTheTeam where PermissionName = '" + role + "'")
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '权限不存在'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(
            TheUserUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '用户不在团队中'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(
            OpUid) + "'")
    if TheUserUid == OpUid:
        return {'status': 'failed', 'message': '不能修改自己'}
    elif resultSet[0][0] in ['制片人', '导演', '出品人', '电影制片人', '人事管理员', '剧组管理员']:
        sql.executeUpdate(
            "update ThePermissionsOfTheUserInTheTeam set PermissionName = '" + role + "' where teamId = '" + teamId + "' and uid = '" + str(
                TheUserUid) + "'")
        return {'status': 'success', 'message': '修改成功'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}


@teamMember.route('/api/team/teamMember/setshowYouInThisTeam', methods=['POST'])
def setshowYouInThisTeam():
    data = request.get_json()
    teamId = data.get('teamId')
    showYouInThisTeam = data.get('show')
    Cookies = request.headers.get('Cookies')
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    if token is None:
        return {'status': 'failed', 'message': '请先登录'}
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    uid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + str(teamId) + "' and uid = '" + str(
            uid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    sql.executeUpdate(
        "update ThePermissionsOfTheUserInTheTeam set showYouInThisTeam = " + str(
            showYouInThisTeam) + " where teamId = '" + str(teamId) + "' and uid = '" + str(
            uid) + "'")
    return {'status': 'success', 'message': '设置成功'}


@teamMember.route('/api/team/teamMember/getShowYouInThisTeam', methods=['GET'])
def getShowYouInThisTeam():
    teamId = request.args.get('teamId')
    Cookies = request.headers.get('Cookies')
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    if token is None:
        return {'status': 'failed', 'message': '请先登录'}
    resultSet = sql.executeQuery("select uid from OnlineUser where token = '" + token + "'")
    uid = resultSet[0][0]
    if resultSet is None or len(resultSet) == 0:
        return {'status': 'failed', 'message': '请先登录'}
    IsTheUserInTeam = sql.executeQuery(
        "select 1 from ThePermissionsOfTheUserInTheTeam where teamId = '" + str(teamId) + "' and uid = '" + str(
            uid) + "'")
    if len(IsTheUserInTeam) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    resultSet = sql.executeQuery(
        "select showYouInThisTeam from ThePermissionsOfTheUserInTheTeam where teamId = '" + str(
            teamId) + "' and uid = '" + str(
            uid) + "'")
    return {'status': 'success', 'data': resultSet[0][0]}
