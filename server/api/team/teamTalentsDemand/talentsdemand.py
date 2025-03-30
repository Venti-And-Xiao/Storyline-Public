from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS
from server.config import timezone

from server.SQL import sql

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
currentTime = utc_now.astimezone(pytz.timezone(timezone))

talentsdemand2 = Blueprint('talentsdemand2', __name__, template_folder='templates')

CORS(talentsdemand2, supports_credentials=True)


@talentsdemand2.route('/api/team/talentsdemand2', methods=['GET'])
def talentsdemand_recruit():
    res = {}
    resultSet = sql.executeQuery(
        "select PersonnelDemandInformationId,position,SurplusNumber,RequirementDescription,salary,MeansOfPayments,teamId from PersonnelDemandInformation where teamId = %s" % request.args.get(
            'teamId'))
    res1 = []
    for i in resultSet:
        if i[5] == 1:
            res1.append({
                'id': i[0],
                'position': i[1],
                'SurplusNumber': i[2],
                'RequirementDescription': i[3],
                'salary': i[4],
                'MeansOfPayments': '元/天'
            })
        elif i[5] == 2:
            res1.append({
                'id': i[0],
                'position': i[1],
                'SurplusNumber': i[2],
                'RequirementDescription': i[3],
                'salary': i[4],
                'MeansOfPayments': '元/部'
            })
        else:
            res1.append({
                'id': i[0],
                'position': i[1],
                'SurplusNumber': i[2],
                'RequirementDescription': i[3],
                'salary': i[4],
                'MeansOfPayments': ''
            })
    return {'status': 'success', 'data': res1}
