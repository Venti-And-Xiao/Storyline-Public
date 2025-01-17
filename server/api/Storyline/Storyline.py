from flask import Blueprint

Storyline = Blueprint('Storyline', __name__, template_folder='templates')


@mainpage.route('/api/Storyline')
def StorylineMain():
    pass
