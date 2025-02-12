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
        "select PersonnelDemandInformationId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,teamId from PersonnelDemandInformation where PersonnelDemandInformation.teamId = " + str(
            teamId))
    res1 = []
    for i in resultSet:
        if i[4] == 1:
            res1.append({
                'id' : i[0],
                'position' : i[1],
                'SurplusNumber' : i[2],
                'RequirementDescription' : i[3],
                'salary' : i[4],
                'MeansOfPayments' : '元/天'
            })
        elif i[4] == 2:
            res1.append({
                'id' : i[0],
                'position' : i[1],
                'SurplusNumber' : i[2],
                'RequirementDescription' : i[3],
                'salary' : i[4],
                'MeansOfPayments' : '元/部'
            })
        else:
            res1.append({
                'id' : i[0],
                'position' : i[1],
                'SurplusNumber' : i[2],
                'RequirementDescription' : i[3],
                'salary' : i[4],
                'MeansOfPayments' : ''
            })
    return {'status': 'success', 'data': res1}