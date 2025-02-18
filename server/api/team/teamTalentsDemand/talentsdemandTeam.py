from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server.SQL import sql

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))

talentsdemand = Blueprint('talentsdemand', __name__, template_folder='templates')

CORS(talentsdemand, supports_credentials=True)


@talentsdemand.route('/api/team/talentsdemand_Team', methods=['GET'])
def talentsdemand_team():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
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
        "select PersonnelDemandInformationId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,`condition`,contact from PersonnelDemandInformation where PersonnelDemandInformation.teamId = " + str(
            teamId))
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
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    TalentDemandId = request.args.get('id')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    if TalentDemandId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    resultSet = sql.executeQuery(
        "select PersonnelDemandInformationId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,`condition`,contact from PersonnelDemandInformation where PersonnelDemandInformation.teamId = " + str(
            teamId) + " and PersonnelDemandInformationId = " + str(TalentDemandId))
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
    teamId = request.args.get('teamId')
    position = data.get('position')
    SurplusNumber = data.get('SurplusNumber')
    RequirementDescription = data.get('RequirementDescription')
    salary = data.get('salary')
    MeansOfPayments = data.get('MeansOfPayments')
    condition = data.get('condition')
    contact = data.get('contact')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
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
    if position is None or SurplusNumber is None or RequirementDescription is None or salary is None or MeansOfPayments is None or contact is None or condition is None:
        return {'status': 'failed', 'message': '信息不完整'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员']:
        sql.executeUpdate(
            "insert into PersonnelDemandInformation (teamId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,`condition`,contact) values ({},'{}',{},'{}',{},{},{},'{}')".format(
                teamId, position, SurplusNumber, RequirementDescription, salary, MeansOfPayments, condition, contact))
        return {'status': 'success'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}


@talentsdemand.route('/api/team/talentsdemand_Team/delete', methods=['POST'])
def talentsdemand_team_delete():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    TalentDemandId = request.args.get('id')
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return {'status': 'failed', 'message': 'Token无效'}
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    if TalentDemandId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员']:
        sql.executeUpdate(
            "delete from PersonnelDemandInformation where PersonnelDemandInformationId = " + str(
                TalentDemandId) + " and teamId = " + str(teamId))
        return {'status': 'success'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}


@talentsdemand.route('/api/team/talentsdemand_Team/update', methods=['POST'])
def talentsdemand_team_update():
    data = request.get_json()
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    TalentDemandId = request.args.get('id')
    position = data.get('position')
    SurplusNumber = data.get('SurplusNumber')
    RequirementDescription = data.get('RequirementDescription')
    salary = data.get('salary')
    MeansOfPayments = data.get('MeansOfPayments')
    condition = data.get('condition')
    contact = data.get('contact')
    print(position, SurplusNumber, RequirementDescription, salary, MeansOfPayments, condition, contact)
    print(type(position), type(str(SurplusNumber)), type(RequirementDescription), type(salary), type(MeansOfPayments),
          type(condition), type(contact))
    if Cookies is None or len(Cookies) == 0:
        return {'status': 'failed', 'message': '未登录'}
    token = dict([i.split('=') for i in Cookies.split('; ')])['token']
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = '" + token + "'")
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
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = " + str(uid) + " and teamId = " + str(
            teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员']:
        sql.executeUpdate(
            "update PersonnelDemandInformation set position = '{}',SurplusNumber = {},RequirementDescription = '{}',salary = {},MeansOfPayments = {},`condition` = '{}',contact = '{}' where PersonnelDemandInformationId = {} and teamId = {}".format(
                position, SurplusNumber, RequirementDescription, salary, MeansOfPayments, condition, contact,
                TalentDemandId, teamId))
        return {'status': 'success'}
    else:
        return {'status': 'failed', 'message': '您没有权限'}
