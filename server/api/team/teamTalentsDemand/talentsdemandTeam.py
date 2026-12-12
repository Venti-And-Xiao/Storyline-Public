from flask import Blueprint, request
from server.sessions import local_now, session_token

from server.SQL import sql

talentsdemand = Blueprint('talentsdemand', __name__, template_folder='templates')


@talentsdemand.route('/api/team/talentsdemand_Team', methods=['GET'])
def talentsdemand_team():
    teamId = request.args.get('teamId', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    resultSet = sql.executeQuery(
        "select "
        "PersonnelDemandInformationId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,`condition`,contact "
        "from PersonnelDemandInformation where PersonnelDemandInformation.teamId = %s",
        (teamId,)
    )
    res1 = []
    # 1为未开始，2为进行中，3为已结束
    condition1 = {'1': '未开始', '2': '进行中', '3': '已结束'}
    # 1为按天，2为按部
    MeansOfPayments1 = {'1': '元/天', '2': '元/部'}
    for i in resultSet:
        res1.append({
            'id': i[0],
            'position': i[1],
            'SurplusNumber': i[2],
            'RequirementDescription': i[3],
            'salary': i[4],
            'MeansOfPayments': MeansOfPayments1.get(str(i[5]), ''),
            'condition': condition1.get(str(i[6]), ''),
            'contact': i[7]
        })
    return {'status': 'success', 'data': res1}


@talentsdemand.route('/api/team/talentsdemand_Team/getTalentsdemand', methods=['GET'])
def talentsdemand_team_getTalentsdemand():
    teamId = request.args.get('teamId', type=int)
    TalentDemandId = request.args.get('id', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    if TalentDemandId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    resultSet = sql.executeQuery(
        "select "
        "PersonnelDemandInformationId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,`condition`,contact "
        "from PersonnelDemandInformation where PersonnelDemandInformation.teamId = %s and "
        "PersonnelDemandInformationId = %s",
        (teamId, TalentDemandId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '需求不存在'}
    # 1为未开始，2为进行中，3为已结束
    condition1 = {'1': '未开始', '2': '进行中', '3': '已结束'}
    # 1为按天，2为按部
    MeansOfPayments1 = {'1': '元/天', '2': '元/部'}
    res = {
        'id': resultSet[0][0],
        'position': resultSet[0][1],
        'SurplusNumber': resultSet[0][2],
        'RequirementDescription': resultSet[0][3],
        'salary': resultSet[0][4],
        'MeansOfPayments': MeansOfPayments1.get(str(resultSet[0][5]), ''),
        'condition': condition1.get(str(resultSet[0][6]), ''),
        'contact': resultSet[0][7],
        'MeansOfPaymentsValue': resultSet[0][5],
        'conditionValue': resultSet[0][6]
    }
    return {'status': 'success', 'data': res}


@talentsdemand.route('/api/team/talentsdemand_Team/add', methods=['POST'])
def talentsdemand_team_add():
    data = request.get_json()
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId', type=int)
    position = data.get('position')
    SurplusNumber = data.get('SurplusNumber')
    RequirementDescription = data.get('RequirementDescription')
    salary = data.get('salary')
    MeansOfPayments = data.get('MeansOfPayments')
    condition = data.get('condition')
    contact = data.get('contact')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = session_token(Cookies)
    if token is None:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    if position is None or SurplusNumber is None or RequirementDescription is None or salary is None or MeansOfPayments is None or contact is None or condition is None:
        return {'status': 'failed', 'message': '信息不完整'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        sql.executeUpdate(
            "insert into PersonnelDemandInformation "
            "(teamId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,`condition`,contact) "
            "values (%s,%s,%s,%s,%s,%s,%s,%s)",
            (
                teamId,
                position,
                SurplusNumber,
                RequirementDescription,
                salary,
                MeansOfPayments,
                condition,
                contact,
            )
        )
        return {'status': 'success'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}


@talentsdemand.route('/api/team/talentsdemand_Team/delete', methods=['POST'])
def talentsdemand_team_delete():
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId', type=int)
    TalentDemandId = request.args.get('id', type=int)
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = session_token(Cookies)
    if token is None:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    if TalentDemandId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        deleted = sql.executeUpdate(
            "delete from PersonnelDemandInformation where PersonnelDemandInformationId = %s and teamId = %s",
            (TalentDemandId, teamId)
        )
        if not deleted:
            return {'status': 'failed', 'message': '需求不存在'}
        return {'status': 'success'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}


@talentsdemand.route('/api/team/talentsdemand_Team/update', methods=['POST'])
def talentsdemand_team_update():
    data = request.get_json()
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId', type=int)
    TalentDemandId = request.args.get('id', type=int)
    position = data.get('position')
    SurplusNumber = data.get('SurplusNumber')
    RequirementDescription = data.get('RequirementDescription')
    salary = data.get('salary')
    MeansOfPayments = data.get('MeansOfPayments')
    condition = data.get('condition')
    contact = data.get('contact')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = session_token(Cookies)
    if token is None:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    if TalentDemandId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    if position is None or SurplusNumber is None or RequirementDescription is None or salary is None or MeansOfPayments is None or contact is None or condition is None:
        return {'status': 'failed', 'message': '信息不完整'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        sql.executeUpdate(
            "update PersonnelDemandInformation set position = %s,SurplusNumber = %s,RequirementDescription = "
            "%s,salary = %s,MeansOfPayments = %s,`condition` = %s,contact = %s where PersonnelDemandInformationId "
            "= %s and teamId = %s",
            (
                position,
                SurplusNumber,
                RequirementDescription,
                salary,
                MeansOfPayments,
                condition,
                contact,
                TalentDemandId,
                teamId,
            )
        )
        return {'status': 'success'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}
