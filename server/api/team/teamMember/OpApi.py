from flask import Blueprint

from server import SQL
from server.config import db_config

sql = SQL.DatabasePool('StorylineWeb', **db_config)
teamMemberOpApi = Blueprint('teamMemberOpApi', __name__, template_folder='templates')


@teamMemberOpApi.route('/api/team/teamMemberList', methods=['GET'])
def teamMemberMain():
    teamId = request.args.get('teamId')
    token = request.cookies.get('token')
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    resultSet = sql.executeQuery("select * from OnlineUser where token = '" + token + "'")
    uid = resultSet[0][1]
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    IsTheUserInTeam = sql.executeQuery(
        "select * from TeamMember where teamId = '" + teamId + "' and uid = '" + str(uid) + "'")
    if len(IsTheUserInTeam) == 0:  # 如果用户不在团队中，只显示showYouInThisTeam为1的用户
        res = sql.executeQuery(
            "select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and showYouInThisTeam = 1")
        return jsonify({'status': 'failed', 'ressult': res})
    else:  # 如果用户在团队中，显示所有用户
        res = sql.executeQuery("select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "'")
        return jsonify({'status': 'success', 'ressult': res})


@teamMemberOpApi.route('/api/team/teamMember/add', methods=['POST'])
def addTeamMember():
    data = request.get_json()
    teamId = data.get('teamId')
    username = data.get('username')
    role = data.get('role')
    token = request.cookies.get('token')
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    resultSet = sql.executeQuery("select * from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][1]
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    IsTheUserInTeam = sql.executeQuery(
        "select * from TeamMember where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return jsonify({'status': 'failed', 'message': '您不在该团队中'})
    resultSet = sql.executeQuery("select * from users where username = '" + username + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '用户不存在'})
    resultSet = sql.executeQuery("select * from ThePermissionsInTheTeam where role = '" + role + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '权限不存在'})
    # 判断用户是否已经在团队中
    TheUserUid = resultSet[0][0]
    IsTheUserInTeam = sql.executeQuery(
        "select * from TeamMember where teamId = '" + teamId + "' and uid = '" + str(TheUserUid) + "'")
    if len(IsTheUserInTeam) != 0:
        return jsonify({'status': 'failed', 'message': '用户已在团队中'})
    # 判断权限
    resultSet = sql.executeQuery(
        "select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if resultSet[0][2] in ['制片人', '导演', '出品人', '电影制片人', '人事管理员']:
        sql.executeUpdate("insert into TeamMember (teamId, uid, permissionName) values ('" + teamId + "', '" + str(
            TheUserUid) + "', '" + role + "')")
        return jsonify({'status': 'success', 'message': '添加成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


@teamMemberOpApi.route('/api/team/teamMember/delete', methods=['POST'])
def deleteTeamMember():
    data = request.get_json()
    teamId = data.get('teamId')
    username = data.get('username')
    token = request.cookies.get('token')
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    resultSet = sql.executeQuery("select * from OnlineUser where token = '" + token + "'")
    OpUid = resultSet[0][1]
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    IsTheUserInTeam = sql.executeQuery(
        "select * from TeamMember where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return jsonify({'status': 'failed', 'message': '您不在该团队中'})
    resultSet = sql.executeQuery("select * from users where username = '" + username + "'")
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '用户不存在'})
    TheUserUid = resultSet[0][0]
    IsTheUserInTeam = sql.executeQuery(
        "select * from TeamMember where teamId = '" + teamId + "' and uid = '" + str(TheUserUid) + "'")
    if len(IsTheUserInTeam) == 0:
        return jsonify({'status': 'failed', 'message': '用户不在团队中'})
    resultSet = sql.executeQuery(
        "select * from ThePermissionsOfTheUserInTheTeam where teamId = '" + teamId + "' and uid = '" + str(OpUid) + "'")
    if uid == TheUserUid:
        return jsonify({'status': 'failed', 'message': '不能删除自己'})
    if resultSet[0][2] in ['制片人', '导演', '出品人', '电影制片人', '人事管理员'] and resultSet[0][2] not in ['制片人',
                                                                                                               '导演',
                                                                                                               '出品人',
                                                                                                               '电影制片人']:
        sql.executeUpdate("delete from TeamMember where teamId = '" + teamId + "' and uid = '" + str(TheUserUid) + "'")
        return jsonify({'status': 'success', 'message': '删除成功'})
    else:
        return jsonify({'status': 'failed', 'message': '您没有权限'})


@teamMemberOpApi.route('/api/team/teamMember/setshowYouInThisTeam', methods=['POST'])
def setshowYouInThisTeam():
    data = request.get_json()
    teamId = data.get('teamId')
    showYouInThisTeam = data.get('showYouInThisTeam')
    token = request.cookies.get('token')
    if token is None:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    resultSet = sql.executeQuery("select * from OnlineUser where token = '" + token + "'")
    uid = resultSet[0][1]
    if resultSet is None or len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '请先登录'})
    IsTheUserInTeam = sql.executeQuery(
        "select * from TeamMember where teamId = '" + teamId + "' and uid = '" + str(uid) + "'")
    if len(IsTheUserInTeam) == 0:
        return jsonify({'status': 'failed', 'message': '您不在该团队中'})
    sql.executeUpdate(
        "update ThePermissionsOfTheUserInTheTeam set showYouInThisTeam = '" + showYouInThisTeam + "' where teamId = '" + teamId + "' and uid = '" + str(
            uid) + "'")
    return jsonify({'status': 'success', 'message': '设置成功'})
