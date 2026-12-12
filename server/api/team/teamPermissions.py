TEAM_ADMINS = {'出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人'}


def is_team_admin(cursor, team_id, uid):
    cursor.execute(
        "SELECT PermissionName FROM ThePermissionsOfTheUserInTheTeam WHERE teamId = %s AND uid = %s",
        (team_id, uid),
    )
    row = cursor.fetchone()
    return row is not None and row[0] in TEAM_ADMINS
