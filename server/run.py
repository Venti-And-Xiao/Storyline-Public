from flask import Flask

app = Flask(__name__, static_folder='static', template_folder='templates')
app.register_blueprint(mainpage)

if __name__ == '__main__':
    app.run()
