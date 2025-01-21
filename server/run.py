from flask import Flask
from flask_cors import CORS

app = Flask(__name__, static_folder='static', template_folder='templates')
app.register_blueprint(mainpage)
CORS(app, supports_credentials=True)

if __name__ == '__main__':
    app.run()
