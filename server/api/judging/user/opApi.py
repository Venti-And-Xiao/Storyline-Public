from flask import Blueprint

from server.api.judging.common import application_list, current_user, decision, fail, payload, reviewer_required
from server.sessions import local_now
from server.SQL import sql

judgingUserOpApi = Blueprint('judgingUserOpApi', __name__)


@judgingUserOpApi.route('/api/judgingUser/list', methods=['GET'])
@reviewer_required
def judgingUserList():
    return application_list(
        "SELECT u.avatar, a.realname, u.username, a.uid FROM judgingUserVerified a "
        "JOIN users u ON u.uid = a.uid WHERE a.ApplicationStatus IN %s ORDER BY a.applyingTime DESC, a.uid",
        ('avatar', 'realname', 'name', 'uid'),
    )


@judgingUserOpApi.route('/api/judgingUser/Approve', methods=['POST'])
@reviewer_required
def judgingUserApprove():
    return decision(approved=True, team=False)


@judgingUserOpApi.route('/api/judgingUser/Reject', methods=['POST'])
@reviewer_required
def judgingUserReject():
    return decision(approved=False, team=False)


@judgingUserOpApi.route('/api/judgingUser/add', methods=['POST'])
def judgingUserAdd():
    return write_application(submit=True)


@judgingUserOpApi.route('/api/judgingUser/save', methods=['POST'])
def judgingUserSave():
    return write_application(submit=False)


def write_application(submit):
    uid = current_user()
    if uid is None:
        return fail('未登录')
    data = payload()
    if not data:
        return fail('缺少申请表')
    fields = {
        'realName': '真实姓名', 'name': '艺名', 'email': '邮箱', 'phone': '手机号', 'sex': '性别',
        'QQ': 'QQ', 'WeChat': '微信', 'workExperience': '工作经历', 'representativeWork': '代表作品',
        'educationBackground': '教育背景',
    }
    values = []
    for key, label in fields.items():
        value = data.get(key)
        if value is None:
            value = ''
        if not isinstance(value, (str, int)) or isinstance(value, bool):
            return fail(f'{label}格式错误')
        text = str(value).strip()
        if submit and text in ('', '<p><br></p>'):
            return fail(f'{label}不能为空')
        values.append(text)
    age = data.get('age')
    if not submit and age in (None, '', 0, '0'):
        age = 0
    elif not str(age).isascii() or not str(age).isdecimal() or len(str(age)) > 10 or not 0 < int(age) <= 2147483647:
        return fail('请输入有效年龄')
    values.extend((int(age), local_now().date(), '等待审核' if submit else '未提交', uid))

    with sql.transaction() as cursor:
        # Lock the parent even on first save: the original schema has no unique key on application uid.
        cursor.execute("SELECT uid FROM users WHERE uid = %s FOR UPDATE", (uid,))
        if not cursor.fetchone():
            return fail('未登录')
        cursor.execute("SELECT ApplicationStatus FROM judgingUserVerified WHERE uid = %s FOR UPDATE", (uid,))
        existing = cursor.fetchone()
        if existing and existing[0] not in ('未提交', '不通过') and not (submit and existing[0] == '等待审核'):
            return fail('申请已提交或已通过，不能修改')
        if existing:
            cursor.execute(
                "UPDATE judgingUserVerified SET realname = %s, name = %s, email = %s, phone = %s, sex = %s, "
                "QQ = %s, Wechat = %s, WorkExperience = %s, RepresentativeWork = %s, EducationBackground = %s, "
                "age = %s, applyingTime = %s, ApplicationStatus = %s, replyingTime = NULL, rejectedReason = NULL "
                "WHERE uid = %s", tuple(values),
            )
        else:
            cursor.execute(
                "INSERT INTO judgingUserVerified (realname, name, email, phone, sex, QQ, Wechat, WorkExperience, "
                "RepresentativeWork, EducationBackground, age, applyingTime, ApplicationStatus, uid) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)", tuple(values),
            )
    return {'status': 'success', 'message': '提交成功' if submit else '保存成功'}
