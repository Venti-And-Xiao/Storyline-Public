from datetime import datetime

import pytz
from flask import Blueprint, request, jsonify

from server.sessions import local_now, session_token
from server.SQL import sql
from server.config import timezone

utc_now = datetime.now(pytz.utc)

currentTime = utc_now.astimezone(pytz.timezone(timezone))

overviewTeam = Blueprint('overviewTeam', __name__, template_folder='templates')


@overviewTeam.route('/api/team/overview', methods=['GET'])
def overview_team():
    res = {}
    Cookies = request.headers.get('Cookies')
    teamId = request.args.get('teamId')
    if Cookies is None or len(Cookies) == 0:
        uid = "-1"
    else:
        token = session_token(Cookies)
        if token is None:
            uid = "-1"
        else:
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
    resultSet = sql.executeQuery(
        "select teams.teamName, teams.teamDescription, teams.teamAvatar, teams.theWechatOfTeam, "
        "teams.thePhoneOfTeam, teams.location, teams.theEmailOfTeam, teams.teamIntroduce from teams where "
        "teams.teamId = %s",
        (teamId,)
    )
    if len(resultSet) == 0:
        return jsonify({'status': 'failed', 'message': '团队不存在'})
    for i in resultSet:
        res['teamName'] = i[0]
        res['teamDescription'] = i[1]
        res['teamAvatar'] = i[2]
        res['theWechatOfTeam'] = i[3]
        res['thePhoneOfTeam'] = i[4]
        res['location'] = i[5]
        res['theEmailOfTeam'] = i[6]
        res['teamIntroduce'] = i[7]
        break
    resultSet = sql.executeQuery(
        "select ThePermissionsOfTheUserInTheTeam.PermissionName, ThePermissionsOfTheUserInTheTeam.uid from "
        "ThePermissionsOfTheUserInTheTeam where ThePermissionsOfTheUserInTheTeam.teamId = %s",
        (teamId,)
    )
    res['isInTeam'] = False
    for i in resultSet:
        if i[1] == uid:
            res['permission'] = i[0]
            if res['permission'] in ['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人']:
                res['isAdminInTeam'] = True
            else:
                res['isAdminInTeam'] = False
            res['isInTeam'] = True
            break
    if res['isInTeam']:
        # 统计所有的成员
        resultSet = sql.executeQuery(
            "select ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where "
            "ThePermissionsOfTheUserInTheTeam.teamId = %s",
            (teamId,)
        )
        res['memberCount'] = len(resultSet)
        # 统计所有的storyboard
        resultSet = sql.executeQuery(
            "select storyboard_team.storyboardId, storyboard.isFinished, storyboard.isInTrashBin from storyboard, "
            "storyboard_team where storyboard_team.storyboardId = storyboard.StoryboardId and "
            "storyboard_team.teamId = %s",
            (teamId,)
        )
        res1 = []
        for i in resultSet:
            res1.append({
                'storyboardId': i[0],
                'isFinished': i[1],
                'isInTrashBin': i[2]
            })
        res['storyboardCountAll'] = len(res1)
        res['storyboardCountDoing'], res['storyboardCountDone'], res['storyboardCountTrash'] = 0, 0, 0
        for i in res1:
            if i['isFinished'] == 0 and i['isInTrashBin'] == 0:
                res['storyboardCountDoing'] += 1
            elif i['isFinished'] == 1 and i['isInTrashBin'] == 0:
                res['storyboardCountDone'] += 1
            elif i['isInTrashBin'] == 1:
                res['storyboardCountTrash'] += 1
        # 统计所有的Storyline
        resultSet = sql.executeQuery(
            "select Storyline_team.StorylineId, Storyline.isFinished, Storyline.isInTrashBin from Storyline, "
            "Storyline_team where Storyline_team.StorylineId = Storyline.StorylineId and Storyline_team.teamId = "
            "%s",
            (teamId,)
        )
        res1 = []
        for i in resultSet:
            res1.append({
                'storylineId': i[0],
                'isFinished': i[1],
                'isInTrashBin': i[2]
            })
        res['storylineCountAll'] = len(res1)
        res['storylineCountDoing'], res['storylineCountDone'], res['storylineCountTrash'] = 0, 0, 0
        for i in res1:
            if i['isFinished'] == 0 and i['isInTrashBin'] == 0:
                res['storylineCountDoing'] += 1
            elif i['isFinished'] == 1 and i['isInTrashBin'] == 0:
                res['storylineCountDone'] += 1
            elif i['isInTrashBin'] == 1:
                res['storylineCountTrash'] += 1
        # 统计所有的Script
        resultSet = sql.executeQuery(
            "select script_team.ScriptId, Script.isFinished, Script.isInTrashBin from Script, script_team where "
            "script_team.ScriptId = Script.ScriptId and script_team.teamId = %s",
            (teamId,)
        )
        res1 = []
        for i in resultSet:
            res1.append({
                'scriptId': i[0],
                'isFinished': i[1],
                'isInTrashBin': i[2]
            })
        res['scriptCountAll'] = len(res1)
        res['scriptCountDoing'], res['scriptCountDone'], res['scriptCountTrash'] = 0, 0, 0
        for i in res1:
            if i['isFinished'] == 0 and i['isInTrashBin'] == 0:
                res['scriptCountDoing'] += 1
            elif i['isFinished'] == 1 and i['isInTrashBin'] == 0:
                res['scriptCountDone'] += 1
            elif i['isInTrashBin'] == 1:
                res['scriptCountTrash'] += 1
    else:
        # 统计公开的成员
        resultSet = sql.executeQuery(
            "select ThePermissionsOfTheUserInTheTeam.uid from ThePermissionsOfTheUserInTheTeam where "
            "ThePermissionsOfTheUserInTheTeam.teamId = %s and ThePermissionsOfTheUserInTheTeam.showYouInThisTeam "
            "= 1",
            (teamId,)
        )
        res['memberCount'] = len(resultSet)
        # 统计公开的storyboard
        resultSet = sql.executeQuery(
            "select storyboard_team.storyboardId, storyboard.isFinished, storyboard.isInTrashBin from storyboard, "
            "storyboard_team where storyboard_team.storyboardId = storyboard.StoryboardId and "
            "storyboard_team.teamId = %s and isPublic = 1",
            (teamId,)
        )
        res1 = []
        for i in resultSet:
            res1.append({
                'storyboardId': i[0],
                'isFinished': i[1],
                'isInTrashBin': i[2]
            })
        res['storyboardCountAll'] = len(res1)
        res['storyboardCountDoing'], res['storyboardCountDone'], res['storyboardCountTrash'] = 0, 0, 0
        for i in res1:
            if i['isFinished'] == 0 and i['isInTrashBin'] == 0:
                res['storyboardCountDoing'] += 1
            elif i['isFinished'] == 1 and i['isInTrashBin'] == 0:
                res['storyboardCountDone'] += 1
            elif i['isInTrashBin'] == 1:
                res['storyboardCountTrash'] += 1
        # 统计公开的Storyline
        resultSet = sql.executeQuery(
            "select Storyline_team.StorylineId, Storyline.isFinished, Storyline.isInTrashBin from Storyline, "
            "Storyline_team where Storyline_team.StorylineId = Storyline.StorylineId and Storyline_team.teamId = "
            "%s and isPublic = 1",
            (teamId,)
        )
        res1 = []
        for i in resultSet:
            res1.append({
                'storylineId': i[0],
                'isFinished': i[1],
                'isInTrashBin': i[2]
            })
        res['storylineCountAll'] = len(res1)
        res['storylineCountDoing'], res['storylineCountDone'], res['storylineCountTrash'] = 0, 0, 0
        for i in res1:
            if i['isFinished'] == 0 and i['isInTrashBin'] == 0:
                res['storylineCountDoing'] += 1
            elif i['isFinished'] == 1 and i['isInTrashBin'] == 0:
                res['storylineCountDone'] += 1
            elif i['isInTrashBin'] == 1:
                res['storylineCountTrash'] += 1
        # 统计公开的Script
        resultSet = sql.executeQuery(
            "select script_team.ScriptId, Script.isFinished, Script.isInTrashBin from Script, script_team where "
            "script_team.ScriptId = Script.ScriptId and script_team.teamId = %s and isPublic = 1",
            (teamId,)
        )
        res1 = []
        for i in resultSet:
            res1.append({
                'scriptId': i[0],
                'isFinished': i[1],
                'isInTrashBin': i[2]
            })
        res['scriptCountAll'] = len(res1)
        res['scriptCountDoing'], res['scriptCountDone'], res['scriptCountTrash'] = 0, 0, 0
        for i in res1:
            if i['isFinished'] == 0 and i['isInTrashBin'] == 0:
                res['scriptCountDoing'] += 1
            elif i['isFinished'] == 1 and i['isInTrashBin'] == 0:
                res['scriptCountDone'] += 1
            elif i['isInTrashBin'] == 1:
                res['scriptCountTrash'] += 1
    return jsonify({'status': 'success', 'data': res})
