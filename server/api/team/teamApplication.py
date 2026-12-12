from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify

from server.sessions import local_now, session_token
from server.SQL import sql
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

teamApplication = Blueprint('teamApplication', __name__, template_folder='templates')

teamApplication.route('/api/team/application', methods=['GET'])

"""
create table judgingTeamVerified
(
    applicationId             bigint unsigned auto_increment
        primary key,
    teamId                    bigint unsigned                        not null,
    applyingTime              date                                   null,
    replyingTime              date                                   null,
    ApplicationStatus         varchar(1024) charset utf8 default '0' not null comment '申请状态',
    rejectedReason            longtext                               null comment '拒绝理由',
    RepresentativeWorksOfTeam longtext                               not null comment '剧组代表作',
    theHistoryOfTheTeam       longtext                               null comment '剧组的历史',
    SocialMediaOfTheTeam      longtext                               not null comment '团队的社交媒体',
    constraint judgingTeamVerified_ApplicationStatus_StatusName_fk
        foreign key (ApplicationStatus) references ApplicationStatus (StatusName),
    constraint judgingTeamVerified_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);


"""

@teamApplication.route('/api/team/application/get', methods=['GET'])
def team_application():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(Cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': 'Token无效'})
    res['uid'] = uid
    if teamId is None:
        return jsonify({'status': 'failed', 'message': '未指定团队'})
    else:
        teamId = int(teamId)
    # 从judgingTeamVerified获得所有内容
    resultSet = sql.executeQuery(
        "select judgingTeamVerified.applicationId, judgingTeamVerified.teamId, teams.teamName, teams.teamAvatar, "
        "judgingTeamVerified.ApplicationStatus, judgingTeamVerified.rejectedReason, "
        "judgingTeamVerified.RepresentativeWorksOfTeam, judgingTeamVerified.theHistoryOfTheTeam, "
        "judgingTeamVerified.SocialMediaOfTheTeam, teams.theEmailOfTeam, teams.theWechatOfTeam, teams.location, "
        "teams.thePhoneOfTeam from judgingTeamVerified, teams where teams.teamId = %s and "
        "judgingTeamVerified.teamId = teams.teamId",
        (teamId,)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'success', 'message': '没有申请'})
    for i in resultSet:
        res['applicationId'] = i[0]
        res['teamId'] = i[1]
        res['teamName'] = i[2]
        res['teamAvatar'] = i[3]
        res['ApplicationStatus'] = i[4]
        res['rejectedReason'] = i[5]
        res['RepresentativeWorksOfTeam'] = i[6]
        res['theHistoryOfTheTeam'] = i[7]
        res['SocialMediaOfTheTeam'] = i[8]
        res['theEmailOfTeam'] = i[9]
        res['theWechatOfTeam'] = i[10]
        res['location'] = i[11]
        res['thePhoneOfTeam'] = i[12]
        break
    return jsonify({"status": "success", "data": res})

# 剧组更新申请
@teamApplication.route('/api/team/application/update', methods=['POST'])
def team_application_update():
    data = request.get_json()
    teamId = request.args.get('teamId')
    cookies = request.headers.get('Cookies')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': 'Token无效'})
    if teamId is None:
        return jsonify({'status': 'failed', 'message': '未指定团队'})

    RepresentativeWorksOfTeam = data.get('RepresentativeWorksOfTeam')
    theHistoryOfTheTeam = data.get('theHistoryOfTheTeam')
    SocialMediaOfTheTeam = data.get('SocialMediaOfTheTeam')
    # if RepresentativeWorksOfTeam is None or theHistoryOfTheTeam is None or SocialMediaOfTheTeam is None or RepresentativeWorksOfTeam == '' or theHistoryOfTheTeam == '' or SocialMediaOfTheTeam == '' or RepresentativeWorksOfTeam == '<p><br></p>' or theHistoryOfTheTeam == '<p><br></p>' or SocialMediaOfTheTeam == '<p><br></p>':
    #     return jsonify({'status': 'failed', 'message': '请填写完整信息'})
    if RepresentativeWorksOfTeam in [None, '', '<p><br></p>'] or SocialMediaOfTheTeam in [None, '', '<p><br></p>'] or theHistoryOfTheTeam in [None, '', '<p><br></p>']:
        return jsonify({'status': 'failed', 'message': '请填写完整信息'})

    resultRes1 = sql.executeQuery(
        "select judgingTeamVerified.applicationId, judgingTeamVerified.teamId, teams.teamName, teams.teamAvatar, "
        "judgingTeamVerified.ApplicationStatus, judgingTeamVerified.rejectedReason, "
        "judgingTeamVerified.RepresentativeWorksOfTeam, judgingTeamVerified.theHistoryOfTheTeam, "
        "judgingTeamVerified.SocialMediaOfTheTeam, teams.theEmailOfTeam, teams.theWechatOfTeam, teams.location, "
        "teams.thePhoneOfTeam from judgingTeamVerified, teams where teams.teamId = %s and "
        "judgingTeamVerified.teamId = teams.teamId",
        (teamId,)
    )

    if len(resultRes1) == 0:
        currentTime = utc_now.astimezone(pytz.timezone(timezone))
        sql.executeUpdate(
            "insert into judgingTeamVerified (teamId, applyingTime, RepresentativeWorksOfTeam, "
            "theHistoryOfTheTeam, SocialMediaOfTheTeam, ApplicationStatus) values (%s, %s, %s, %s, %s, '等待审核')",
            (teamId, currentTime, RepresentativeWorksOfTeam, theHistoryOfTheTeam, SocialMediaOfTheTeam)
        )
        return jsonify({'status': 'success', 'message': '已创建申请'})
    else:
        if resultRes1[0][4] == '已通过':
            return jsonify({'status': 'failed', 'message': '已通过，不能修改'})
        else:
            sql.executeUpdate(
                "update judgingTeamVerified set RepresentativeWorksOfTeam = %s, theHistoryOfTheTeam = %s, "
                "SocialMediaOfTheTeam = %s, ApplicationStatus = '等待审核' where teamId = %s",
                (RepresentativeWorksOfTeam, theHistoryOfTheTeam, SocialMediaOfTheTeam, teamId)
            )
            return jsonify({'status': 'success', 'message': '已更新申请'})


@teamApplication.route('/api/team/application/save', methods=['POST'])
def team_application_save():
    data = request.get_json()
    teamId = request.args.get('teamId')
    cookies = request.headers.get('Cookies')
    if cookies is None or len(cookies) == 0:
        return jsonify({'status': 'failed', 'message': '未登录'})
    token = session_token(cookies)
    if token is None:
        return jsonify({'status': 'failed', 'message': '未登录'})
    resultSet = sql.executeQuery(
        "select uid from OnlineUser where token = %s and OnlineUser.expireTime > %s",
        (token, local_now())
    )
    if len(resultSet) > 0:
        uid = resultSet[0][0]
    else:
        return jsonify({'status': 'failed', 'message': 'Token无效'})
    if teamId is None:
        return jsonify({'status': 'failed', 'message': '未指定团队'})

    RepresentativeWorksOfTeam = data.get('RepresentativeWorksOfTeam', '')
    theHistoryOfTheTeam = data.get('theHistoryOfTheTeam', '')
    SocialMediaOfTheTeam = data.get('SocialMediaOfTheTeam', '')

    resultRes = sql.executeQuery(
        "select judgingTeamVerified.applicationId, judgingTeamVerified.teamId, teams.teamName, teams.teamAvatar, "
        "judgingTeamVerified.ApplicationStatus, judgingTeamVerified.rejectedReason, "
        "judgingTeamVerified.RepresentativeWorksOfTeam, judgingTeamVerified.theHistoryOfTheTeam, "
        "judgingTeamVerified.SocialMediaOfTheTeam, teams.theEmailOfTeam, teams.theWechatOfTeam, teams.location, "
        "teams.thePhoneOfTeam from judgingTeamVerified, teams where teams.teamId = %s and "
        "judgingTeamVerified.teamId = teams.teamId",
        (teamId,)
    )

    if len(resultRes) == 0:
        currentTime = utc_now.astimezone(pytz.timezone(timezone))
        sql.executeUpdate(
            "insert into judgingTeamVerified (teamId, applyingTime, RepresentativeWorksOfTeam, "
            "theHistoryOfTheTeam, SocialMediaOfTheTeam) values (%s, %s, %s, %s, %s)",
            (teamId, currentTime, RepresentativeWorksOfTeam, theHistoryOfTheTeam, SocialMediaOfTheTeam)
        )
        return jsonify({'status': 'success', 'message': '已保存申请'})
    else:
        if resultRes[0][4] == '已通过':
            return jsonify({'status': 'failed', 'message': '已通过，不能修改'})
        else:
            sql.executeUpdate(
                "update judgingTeamVerified set RepresentativeWorksOfTeam = %s, theHistoryOfTheTeam = %s, "
                "SocialMediaOfTheTeam = %s where teamId = %s",
                (RepresentativeWorksOfTeam, theHistoryOfTheTeam, SocialMediaOfTheTeam, teamId)
            )
            return jsonify({'status': 'success', 'message': '已保存申请'})
