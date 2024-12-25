from flask import Blueprint

mainpage = Blueprint('mainpage', __name__)


@mainpage.route('/')
def mainPage():
    return 'mainPage'
