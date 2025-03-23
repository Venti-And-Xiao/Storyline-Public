from datetime import datetime

import pytz
from flask import Blueprint, request
from flask_cors import CORS

from server.SQL import sql

# Get the current time in UTC
utc_now = datetime.now(pytz.utc)

# Convert the current time to the East 8th time zone (UTC+8)
east_8_time = utc_now.astimezone(pytz.timezone('Asia/Shanghai'))

requirementsforitems = Blueprint('requirementsforitems', __name__, template_folder='templates')

CORS(requirementsforitems, supports_credentials=True)


def verifyUserLogin(cookies):
    if cookies is None or len(cookies) == 0:
        return False, None
    try:
        token = dict([i.split('=') for i in cookies.split('; ')])['token']
        resultSet = sql.executeQuery(
            "select uid from OnlineUser where token = '" + token + "'")
    except KeyError:
        return False, None
    if len(resultSet) > 0:
        return True, resultSet[0][0]
    else:
        return False, None


@requirementsforitems.route('/api/team/requirementsforitems/list', methods=['GET'])
def requirementsforitems_list():
    res = {}
    teamId = request.args.get('teamId')
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    else:
        teamId = int(teamId)
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s" % (uid, teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    resultSet = sql.executeQuery(
        "select RequirementsForItemsId, ItemName, ItemNumber, RequirementDescription, price,MeansOfPayments,`Status`,contact from RequirementsForItems where RequirementsForItems.teamId = " + str(
            teamId))
    res1 = []
    # 1为未开始，2为进行中，3为已结束
    condition1 = {'1': '未开始', '2': '进行中', '3': '已结束'}
    # 1为按天，2为按部
    MeansOfPayments1 = {'1': '元/天', '2': '元/月'}
    for i in resultSet:
        res1.append({
            'id': i[0],
            'ItemName': i[1],
            'ItemNumber': i[2],
            'RequirementDescription': i[3],
            'price': i[4],
            'MeansOfPayments': MeansOfPayments1.get(str(i[5]), ''),
            'Status': condition1.get(str(i[6]), ''),
            'contact': i[7]
        })
    return {'status': 'success', 'data': res1}


@requirementsforitems.route('/api/team/requirementsforitems/getRequirementsforitems', methods=['GET'])
def requirementsforitems_getRequirementsforitems():
    res = {}
    teamId = request.args.get('teamId')
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s" % (uid, teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    RequirementsForItemsId = request.args.get('id')
    if RequirementsForItemsId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    resultSet = sql.executeQuery(
        "select RequirementsForItemsId, ItemName, ItemNumber, RequirementDescription, price,MeansOfPayments,`Status`,contact from RequirementsForItems where RequirementsForItems.teamId = " + str(
            teamId) + " and RequirementsForItems.RequirementsForItemsId = " + RequirementsForItemsId)
    res1 = []
    # 1为未开始，2为进行中，3为已结束
    condition1 = {'1': '未开始', '2': '进行中', '3': '已结束'}
    # 1为按天，2为按部
    MeansOfPayments1 = {'1': '元/天', '2': '元/月'}
    for i in resultSet:
        res1 = {
            'id': i[0],
            'ItemName': i[1],
            'ItemNumber': i[2],
            'RequirementDescription': i[3],
            'price': i[4],
            'MeansOfPayments': MeansOfPayments1.get(str(i[5]), ''),
            'statusValue': condition1.get(str(i[6]), ''),
            'contact': i[7],
            'status': i[6],
            'MeansOfPaymentsValue': i[5]
        }
        break
    return {'status': 'success', 'data': res1}


@requirementsforitems.route('/api/team/requirementsforitems/add', methods=['POST'])
def requirementsforitems_add():
    res = {}
    teamId = request.args.get('teamId')
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s" % (uid, teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    result = sql.executeQuery("select max(RequirementsForItemsId) from RequirementsForItems where teamId = %s" % teamId)
    if result[0][0] is None:
        newId = 1
    else:
        newId = result[0][0] + 1
    data = request.get_json()
    ItemName = data.get('ItemName')
    ItemNumber = data.get('ItemNumber')
    RequirementDescription = data.get('RequirementDescription')
    price = data.get('price')
    MeansOfPayments = data.get('MeansOfPayments')
    contact = data.get('contact')
    status = data.get('Status')
    if ItemName is None:
        return {'status': 'failed', 'message': '未指定需求名称'}
    if ItemNumber is None:
        return {'status': 'failed', 'message': '未指定需求数量'}
    try:
        ItemNumber = int(ItemNumber)
    except Exception as e:
        return {'status': 'failed', 'message': '需求数量必须为数字'}
    if RequirementDescription is None:
        return {'status': 'failed', 'message': '未指定需求描述'}
    if price is None:
        return {'status': 'failed', 'message': '未指定价格'}
    if MeansOfPayments is None:
        return {'status': 'failed', 'message': '未指定支付方式'}
    if contact is None:
        return {'status': 'failed', 'message': '未指定联系方式'}
    sql.executeUpdate(
        "insert into RequirementsForItems (RequirementsForItemsId, teamId, ItemName, ItemNumber, RequirementDescription, price, MeansOfPayments, contact, Status) values (%s, %s, '%s', %s, '%s', %s, %s, '%s', %s)" % (
            newId, teamId, ItemName, ItemNumber, RequirementDescription, price, MeansOfPayments, contact, status))
    return {'status': 'success'}


@requirementsforitems.route('/api/team/requirementsforitems/update', methods=['POST'])
def requirementsforitems_update():
    res = {}
    teamId = request.args.get('teamId')
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s" % (uid, teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    RequirementsForItemsId = request.args.get('id')
    data = request.get_json()
    ItemName = data.get('ItemName')
    ItemNumber = data.get('ItemNumber')
    RequirementDescription = data.get('RequirementDescription')
    price = data.get('price')
    MeansOfPayments = data.get('MeansOfPayments')
    contact = data.get('contact')
    status = data.get('Status')
    if RequirementsForItemsId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    if ItemName is None:
        return {'status': 'failed', 'message': '未指定需求名称'}
    if ItemNumber is None:
        return {'status': 'failed', 'message': '未指定需求数量'}
    try:
        ItemNumber = int(ItemNumber)
    except Exception as e:
        return {'status': 'failed', 'message': '需求数量必须为数字'}
    if RequirementDescription is None:
        return {'status': 'failed', 'message': '未指定需求描述'}
    if price is None:
        return {'status': 'failed', 'message': '未指定价格'}
    if MeansOfPayments is None:
        return {'status': 'failed', 'message': '未指定支付方式'}
    if contact is None:
        return {'status': 'failed', 'message': '未指定联系方式'}
    if status is None:
        return {'status': 'failed', 'message': '未指定状态'}
    sql.executeUpdate(
        "update RequirementsForItems set ItemName = '%s', ItemNumber = %s, RequirementDescription = '%s', price = %s, MeansOfPayments = %s, contact = '%s', status = %s where RequirementsForItemsId = %s and teamId = %s" % (
            ItemName, ItemNumber, RequirementDescription, price, MeansOfPayments, contact, status,
            RequirementsForItemsId, teamId))
    return {'status': 'success'}


@requirementsforitems.route('/api/team/requirementsforitems/delete', methods=['POST'])
def requirementsforitems_delete():
    res = {}
    teamId = request.args.get('teamId')
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s" % (uid, teamId))
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    RequirementsForItemsId = request.args.get('id')
    if RequirementsForItemsId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    sql.executeUpdate(
        "delete from RequirementsForItems where RequirementsForItemsId = %s and teamId = %s" % (
            RequirementsForItemsId, teamId))
    return {'status': 'success'}
