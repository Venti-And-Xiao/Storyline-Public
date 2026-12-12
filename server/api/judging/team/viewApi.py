from flask import Blueprint, request

from server.api.judging.common import current_user, fail, identifier, payload, reviewer_required
from server.api.team.teamPermissions import is_team_admin
from server.SQL import sql

judgingTeamViewApi = Blueprint('judgingTeamViewApi', __name__)


@judgingTeamViewApi.route('/api/judgingTeam/ApplicationDetail', methods=['POST'])
@reviewer_required
def judgingTeamDetail():
    application_id = identifier(payload().get('ApplicationId'))
    if application_id is None:
        return fail('无效的申请编号')
    rows = sql.executeQuery(
        "SELECT a.applicationId, a.teamId, t.teamName, t.teamAvatar, a.ApplicationStatus, a.rejectedReason, "
        "a.RepresentativeWorksOfTeam, a.theHistoryOfTheTeam, a.SocialMediaOfTheTeam, t.theEmailOfTeam, "
        "t.theWechatOfTeam, t.location, t.thePhoneOfTeam, a.teamDescription, a.theCreatorsOfTeam "
        "FROM judgingTeamVerified a JOIN teams t ON t.teamId = a.teamId "
        "WHERE a.applicationId = %s AND a.ApplicationStatus IN ('等待审核', '通过', '不通过')",
        (application_id,),
    )
    if not rows:
        return fail('申请不存在')
    fields = ('applicationId', 'teamId', 'teamName', 'teamAvatar', 'ApplicationStatus', 'rejectedReason',
              'RepresentativeWorksOfTeam', 'theHistoryOfTheTeam', 'SocialMediaOfTheTeam', 'theEmailOfTeam',
              'theWechatOfTeam', 'location', 'thePhoneOfTeam', 'teamDescription', 'theCreatorsOfTeam')
    return {'status': 'success', 'data': dict(zip(fields, rows[0]))}


@judgingTeamViewApi.route('/api/judgingTeam/MyApplicationList', methods=['GET'])
def judgingTeamMyApplication():
    uid = current_user()
    team_id = identifier(request.args.get('teamId'))
    if uid is None:
        return fail('未登录')
    if team_id is None:
        return fail('无效的团队编号')
    with sql.transaction() as cursor:
        if not is_team_admin(cursor, team_id, uid):
            return fail('您的权限不足')
        cursor.execute(
            "SELECT * FROM judgingTeamVerified WHERE teamId = %s ORDER BY applicationId DESC", (team_id,)
        )
        rows = cursor.fetchall()
    return {'status': 'success', 'data': rows}
