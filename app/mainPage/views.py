from flask import Blueprint, render_template

mainpage = Blueprint('mainpage', __name__, template_folder='templates')


@mainpage.route('/')
def mainPage():
    return render_template('index.html')
