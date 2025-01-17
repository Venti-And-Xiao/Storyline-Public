from flask import Blueprint

teamMember = Blueprint('teamMember', __name__, template_folder='templates')


@mainpage.route('/api/team/teamMember')
def teamMemberMain():
    pass
