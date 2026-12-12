from flask import Blueprint, request

from server.api.judging.common import current_user, fail, identifier, reviewer_required
from server.SQL import sql

judgingUserViewApi = Blueprint('judgingUserViewApi', __name__)

FIELDS = ('realName', 'age', 'name', 'email', 'phone', 'sex', 'QQ', 'WeChat', 'workExperience',
          'representativeWork', 'educationBackground', 'applyingTime', 'replyingTime', 'rejectedReason',
          'ApplicationStatus')


def applications(uid, own=False):
    if uid is None:
        return []
    query = ("SELECT realname, age, name, email, phone, sex, QQ, Wechat, WorkExperience, RepresentativeWork, "
             "EducationBackground, applyingTime, replyingTime, rejectedReason, ApplicationStatus "
             "FROM judgingUserVerified WHERE uid = %s")
    if not own:
        query += " AND ApplicationStatus IN ('等待审核', '通过', '不通过')"
    return sql.executeQuery(query + " ORDER BY applyingTime DESC", (uid,))


@judgingUserViewApi.route('/api/judgingUser/MyApplication', methods=['GET'])
def judgingUserMyApplication():
    uid = current_user()
    if uid is None:
        return fail('未登录')
    rows = applications(uid, own=True)
    data = dict(zip(FIELDS, rows[0])) if rows else {'ApplicationStatus': '未提交', 'sex': '男'}
    return {'status': 'success', 'data': data}


@judgingUserViewApi.route('/api/judgingUser/MyApplicationList', methods=['GET'])
def judgingUserMyApplicationList():
    uid = current_user()
    if uid is None:
        return fail('未登录')
    return {'status': 'success', 'data': [(uid, *row) for row in applications(uid, own=True)]}


@judgingUserViewApi.route('/api/judgingUser/someoneApplicationList', methods=['GET'])
@reviewer_required
def judgingUserSomeoneApplicationList():
    uid = identifier(request.args.get('uid'))
    if uid is None:
        return fail('无效的用户编号')
    return {'status': 'success', 'data': [(uid, *row) for row in applications(uid)]}


@judgingUserViewApi.route('/api/judgingUser/someoneApplication', methods=['GET'])
@reviewer_required
def judgingUserSomeoneApplication():
    uid = identifier(request.args.get('uid'))
    rows = applications(uid)
    if not rows:
        return fail('该用户没有申请')
    data = dict(zip(FIELDS, rows[0]))
    return {
        'status': 'success', 'ApplicationId': uid, 'uid': uid,
        'ApplicationStatus': data['ApplicationStatus'], 'applyingTime': data['applyingTime'],
        'replyingTime': data['replyingTime'], 'realname': data['realName'], 'age': data['age'],
        'WorkExperience': data['workExperience'], 'RepresentativeWork': data['representativeWork'],
        'EducationBackground': data['educationBackground'],
    }


@judgingUserViewApi.route('/api/judgingUser/get', methods=['GET'])
@reviewer_required
def judgingUserGet():
    rows = applications(identifier(request.args.get('uid')))
    if not rows:
        return fail('该用户没有申请')
    return {'status': 'success', 'data': dict(zip(FIELDS, rows[0]))}
