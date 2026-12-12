from flask import Blueprint

from server.api.judging.common import application_list, decision, reviewer_required

judgingTeamOpApi = Blueprint('judgingTeamOpApi', __name__)


@judgingTeamOpApi.route('/api/judgingTeam/list', methods=['GET'])
@reviewer_required
def judgingTeamList():
    return application_list(
        "SELECT t.teamAvatar, t.teamName, a.teamId, a.applicationId, a.theCreatorsOfTeam, a.teamDescription "
        "FROM judgingTeamVerified a JOIN teams t ON a.teamId = t.teamId "
        "WHERE a.ApplicationStatus IN %s ORDER BY a.applyingTime DESC, a.applicationId DESC",
        ('avatar', 'teamname', 'teamId', 'ApplicationId', 'theCreatorsOfTeam', 'teamDescription'),
    )


@judgingTeamOpApi.route('/api/judgingTeam/Approve', methods=['POST'])
@reviewer_required
def judgingTeamApprove():
    return decision(approved=True, team=True)


@judgingTeamOpApi.route('/api/judgingTeam/Reject', methods=['POST'])
@reviewer_required
def judgingTeamReject():
    return decision(approved=False, team=True)
