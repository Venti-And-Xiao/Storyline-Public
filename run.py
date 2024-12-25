from flask import Flask

from app.mainPage.views import mainpage

app = Flask(__name__, static_folder='static', template_folder='templates', static_url_path='/')
app.register_blueprint(mainpage)

if __name__ == '__main__':
    app.run()
