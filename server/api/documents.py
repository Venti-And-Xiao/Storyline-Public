"""List personal and team documents with the caller's role in the owning team."""

from typing import NamedTuple

from flask import jsonify, request

from server.SQL import sql


DOCUMENT_ADMINS = frozenset({'副导演', '导演', '出品人', '制片人', '制片主任', '电影制片人', '剧组管理员'})
DOCUMENT_EDITORS = DOCUMENT_ADMINS | {'剧务', '编剧'}


class _Document(NamedTuple):
    table: str
    link_prefix: str
    column_prefix: str
    login_error: str


# The schema uses different casing for tables, links and columns. Only these
# fixed identifiers enter SQL. Filters and user IDs are always bound values.
_DOCUMENTS = {
    'script': _Document('Script', 'script', 'Script', '未登录账号，无法获取剧本列表'),
    'storyline': _Document('Storyline', 'Storyline', 'Storyline', '未登录账号，无法获得故事线列表'),
    'storyboard': _Document('storyboard', 'storyboard', 'Storyboard', '未登录账号，无法查看分镜表列表'),
}
_FINISHED = {'doing': 0, 'done': 1}


def _list_rows(doc, uid, scope, trashed, team_id, status):
    prefix = doc.column_prefix
    fields = f'd.{prefix}Id, d.{prefix}Name, d.{prefix}Description, d.cover'
    queries, values = [], []
    if scope in ('personal', 'all'):
        queries.append(
            f"SELECT {fields}, u.name, 'personal', NULL FROM {doc.table} d "
            f"JOIN {doc.link_prefix}_personal p ON p.{prefix}Id = d.{prefix}Id "
            "JOIN users u ON u.uid = p.uid WHERE p.uid = %s AND d.isInTrashBin = %s"
        )
        values.extend((uid, trashed))
    if scope in ('team', 'all'):
        # A link table need not enforce uniqueness. Keep one result per
        # document in a team even when querying it without the personal UNION.
        select = 'SELECT DISTINCT' if team_id is not None else 'SELECT'
        query = (
            f"{select} {fields}, t.teamName, 'team', m.PermissionName FROM {doc.table} d "
            f"JOIN {doc.link_prefix}_team l ON l.{prefix}Id = d.{prefix}Id "
            "JOIN teams t ON t.teamId = l.teamId "
            "JOIN ThePermissionsOfTheUserInTheTeam m ON m.teamId = t.teamId "
            "WHERE m.uid = %s AND d.isInTrashBin = %s"
        )
        values.extend((uid, trashed))
        if team_id is not None:
            query += ' AND t.teamId = %s'
            values.append(team_id)
        if status is not None:
            query += ' AND d.isFinished = %s'
            values.append(_FINISHED[status])
        queries.append(query)
    return sql.executeQuery(' UNION '.join(queries), tuple(values))


def _list_item(row, kind, trashed, legacy_team_trash):
    item_id, name, description, image, owner, scope, role = row
    item = dict(id=item_id, name=name, description=description, image=image, owner=owner, type=scope)
    if scope == 'personal':
        item['isOwner'] = True
    elif not legacy_team_trash:
        item.update(PermissionName=role, isAdminInTeam=role in DOCUMENT_ADMINS)
    if trashed or kind != 'script':
        item['isInTrash'] = trashed
    return item


def list_documents(kind, session, *, trashed=False, legacy_team_trash=False):
    """Serve the shared list routes and the original team-only script trash route."""
    doc = _DOCUMENTS[kind]
    logged_in, uid = session
    if not logged_in:
        return jsonify(status='failed', message='未登录' if trashed else doc.login_error)

    scope = 'team' if legacy_team_trash else request.args.get('type')
    team_id = request.args.get('teamId')
    status = None if trashed else request.args.get('status')
    if scope not in ('personal', 'team', 'all'):
        return jsonify(status='failed', message='参数错误')
    if legacy_team_trash and team_id is None:
        return jsonify(status='failed', message='您不在此团队中')
    if scope != 'team' and team_id is not None:
        # Trash and the personal storyboard list historically ignore teamId.
        if not trashed and not (kind == 'storyboard' and scope == 'personal'):
            return jsonify(status='failed', message='参数错误')
        team_id = None
    if team_id is not None and not (team_id.isascii() and team_id.isdigit() and len(team_id) <= 20):
        return jsonify(status='failed', message='参数错误')
    if status is not None and (team_id is None or status not in _FINISHED):
        return jsonify(status='failed', message='参数错误')

    rows = _list_rows(doc, uid, scope, trashed, team_id, status)
    # Board lists and finished scripts return an empty list for non-members.
    # The other routes distinguish a missing membership from an empty team.
    check_membership = kind == 'storyline' or (kind == 'script' and status != 'done')
    if not rows and team_id is not None and check_membership:
        member = sql.executeQuery(
            'SELECT 1 FROM ThePermissionsOfTheUserInTheTeam WHERE uid = %s AND teamId = %s', (uid, team_id)
        )
        if not member:
            return jsonify(status='failed', message='您不在此团队中')
    return jsonify(status='success', data=[_list_item(row, kind, trashed, legacy_team_trash) for row in rows])
