from flask import Blueprint

Storyboard = Blueprint('Storyboard', __name__, template_folder='templates')


@mainpage.route('/api/Storyboard')
def StoryboardMain():
    pass
