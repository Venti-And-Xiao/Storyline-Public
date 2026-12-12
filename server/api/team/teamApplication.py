from flask import Blueprint, request

from server.api.team.teamPermissions import is_team_admin
from server.sessions import local_now, verifyUserLogin
from server.SQL import sql

teamApplication = Blueprint('teamApplication', __name__, template_folder='templates')
APPLICATION_FIELDS = ('RepresentativeWorksOfTeam', 'theHistoryOfTheTeam', 'SocialMediaOfTheTeam')


@teamApplication.route('/api/team/application/get', methods=['GET'])
def team_application():
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    team_id = request.args.get('teamId', type=int)
    with sql.transaction() as cursor:
        if not is_team_admin(cursor, team_id, uid):
            return {'status': 'failed', 'message': '您没有权限'}
        # A new team does not have an application row yet. Always return the same form shape.
        cursor.execute(
            "SELECT a.applicationId, t.teamId, t.teamName, t.teamAvatar, a.ApplicationStatus, a.rejectedReason, "
            "a.RepresentativeWorksOfTeam, a.theHistoryOfTheTeam, a.SocialMediaOfTheTeam, t.theEmailOfTeam, "
            "t.theWechatOfTeam, t.location, t.thePhoneOfTeam FROM teams t LEFT JOIN judgingTeamVerified a "
            "ON a.teamId = t.teamId WHERE t.teamId = %s ORDER BY a.applicationId DESC LIMIT 1",
            (team_id,),
        )
        row = cursor.fetchone()
        if not row:
            return {'status': 'failed', 'message': '团队不存在'}
        data = dict(zip((column[0] for column in cursor.description), row))
    data['uid'] = uid
    if data['ApplicationStatus'] in (None, '0'):
        data['ApplicationStatus'] = '未提交'
    for field in APPLICATION_FIELDS:
        data[field] = data[field] or ''
    return {'status': 'success', 'data': data}


@teamApplication.route('/api/team/application/update', methods=['POST'])
def team_application_update():
    return _write_application(submit=True)


@teamApplication.route('/api/team/application/save', methods=['POST'])
def team_application_save():
    return _write_application(submit=False)


def _write_application(submit):
    logged_in, uid = verifyUserLogin(request.headers.get('Cookies'))
    if not logged_in:
        return {'status': 'failed', 'message': '未登录'}
    team_id = request.args.get('teamId', type=int)
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'status': 'failed', 'message': '参数错误'}
    values = tuple(data.get(field, '') for field in APPLICATION_FIELDS)
    if not all(isinstance(value, str) for value in values):
        return {'status': 'failed', 'message': '申请内容格式错误'}
    if submit and any(value.strip() in ('', '<p><br></p>') for value in values):
        return {'status': 'failed', 'message': '请填写完整信息'}

    with sql.transaction() as cursor:
        cursor.execute(
            "SELECT COALESCE(u.name, u.username), t.teamDescription FROM teams t "
            "JOIN users u ON t.teamCreatorId = u.uid WHERE t.teamId = %s FOR UPDATE", (team_id,),
        )
        team = cursor.fetchone()
        if not team or not is_team_admin(cursor, team_id, uid):
            return {'status': 'failed', 'message': '您没有权限'}
        cursor.execute("SELECT applicationId, ApplicationStatus FROM judgingTeamVerified WHERE teamId = %s "
                       "ORDER BY applicationId DESC LIMIT 1 FOR UPDATE", (team_id,))
        application = cursor.fetchone()
        if application and application[1] in ('通过', '已通过'):
            return {'status': 'failed', 'message': '已通过，不能修改'}
        if application and application[1] == '等待审核' and not submit:
            return {'status': 'failed', 'message': '申请正在审核，如需更新请重新提交'}
        status = '等待审核' if submit else '未提交'
        applying_time = local_now().date() if submit else None
        params = (status, applying_time, *team, *values)
        if application:
            cursor.execute(
                "UPDATE judgingTeamVerified SET ApplicationStatus = %s, applyingTime = %s, theCreatorsOfTeam = %s, "
                "teamDescription = %s, RepresentativeWorksOfTeam = %s, theHistoryOfTheTeam = %s, "
                "SocialMediaOfTheTeam = %s, rejectedReason = NULL, replyingTime = NULL WHERE applicationId = %s",
                (*params, application[0]),
            )
        else:
            cursor.execute(
                "INSERT INTO judgingTeamVerified (ApplicationStatus, applyingTime, theCreatorsOfTeam, teamDescription, "
                "RepresentativeWorksOfTeam, theHistoryOfTheTeam, SocialMediaOfTheTeam, teamId) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s)", (*params, team_id),
            )
    return {'status': 'success', 'message': '已提交申请' if submit else '已保存草稿', 'ApplicationStatus': status}
