from flask import Blueprint, request

from server.sessions import verifyUserLogin
from server.SQL import sql

requirementsforitems = Blueprint('requirementsforitems', __name__, template_folder='templates')


@requirementsforitems.route('/api/team/requirementsforitems/list', methods=['GET'])
def requirementsforitems_list():
    teamId = request.args.get('teamId', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    resultSet = sql.executeQuery(
        "select RequirementsForItemsId, ItemName, ItemNumber, RequirementDescription, "
        "price,MeansOfPayments,`Status`,contact from RequirementsForItems where RequirementsForItems.teamId = %s",
        (teamId,)
    )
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
    teamId = request.args.get('teamId', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    RequirementsForItemsId = request.args.get('id', type=int)
    if RequirementsForItemsId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    resultSet = sql.executeQuery(
        "select RequirementsForItemsId, ItemName, ItemNumber, RequirementDescription, "
        "price,MeansOfPayments,`Status`,contact from RequirementsForItems where RequirementsForItems.teamId = %s "
        "and RequirementsForItems.RequirementsForItemsId = %s",
        (teamId, RequirementsForItemsId)
    )
    if not resultSet:
        return {'status': 'failed', 'message': '需求不存在'}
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
    teamId = request.args.get('teamId', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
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
    except (TypeError, ValueError):
        return {'status': 'failed', 'message': '需求数量必须为数字'}
    if RequirementDescription is None:
        return {'status': 'failed', 'message': '未指定需求描述'}
    if price is None:
        return {'status': 'failed', 'message': '未指定价格'}
    if MeansOfPayments is None:
        return {'status': 'failed', 'message': '未指定支付方式'}
    if contact is None:
        return {'status': 'failed', 'message': '未指定联系方式'}
    # IDs are local to a team. Serialize allocation with other inserts for that team.
    with sql.transaction() as cursor:
        cursor.execute("SELECT teamId FROM teams WHERE teamId = %s FOR UPDATE", (teamId,))
        if not cursor.fetchone():
            return {'status': 'failed', 'message': '剧组不存在'}
        cursor.execute(
            "SELECT COALESCE(MAX(RequirementsForItemsId), 0) + 1 FROM RequirementsForItems WHERE teamId = %s",
            (teamId,)
        )
        newId = cursor.fetchone()[0]
        cursor.execute(
            "INSERT INTO RequirementsForItems (RequirementsForItemsId, teamId, ItemName, ItemNumber, "
            "RequirementDescription, price, MeansOfPayments, contact, Status) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
            (newId, teamId, ItemName, ItemNumber, RequirementDescription, price, MeansOfPayments, contact, status)
        )
    return {'status': 'success'}


@requirementsforitems.route('/api/team/requirementsforitems/update', methods=['POST'])
def requirementsforitems_update():
    teamId = request.args.get('teamId', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    RequirementsForItemsId = request.args.get('id', type=int)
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
    except (TypeError, ValueError):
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
        "update RequirementsForItems set ItemName = %s, ItemNumber = %s, RequirementDescription = %s, price = %s, "
        "MeansOfPayments = %s, contact = %s, status = %s where RequirementsForItemsId = %s and teamId = %s",
        (
            ItemName,
            ItemNumber,
            RequirementDescription,
            price,
            MeansOfPayments,
            contact,
            status,
            RequirementsForItemsId,
            teamId,
        )
    )
    return {'status': 'success'}


@requirementsforitems.route('/api/team/requirementsforitems/delete', methods=['POST'])
def requirementsforitems_delete():
    teamId = request.args.get('teamId', type=int)
    if teamId is None:
        return {'status': 'failed', 'message': '未指定团队'}
    cookies = request.headers.get('Cookies')
    isLogin, uid = verifyUserLogin(cookies)
    if not isLogin:
        return {'status': 'failed', 'message': '未登录'}
    resultSet = sql.executeQuery(
        "select PermissionName from ThePermissionsOfTheUserInTheTeam where uid = %s and teamId = %s",
        (uid, teamId)
    )
    if len(resultSet) == 0:
        return {'status': 'failed', 'message': '您不在该团队中'}
    if resultSet[0][0] not in ['导演', '出品人', '制片人', '制片主任', '电影制片人', '人事管理员', '剧组管理员']:
        return {'status': 'failed', 'message': '您没有权限'}
    RequirementsForItemsId = request.args.get('id', type=int)
    if RequirementsForItemsId is None:
        return {'status': 'failed', 'message': '未指定需求'}
    deleted = sql.executeUpdate(
        "delete from RequirementsForItems where RequirementsForItemsId = %s and teamId = %s",
        (RequirementsForItemsId, teamId)
    )
    if not deleted:
        return {'status': 'failed', 'message': '需求不存在'}
    return {'status': 'success'}
