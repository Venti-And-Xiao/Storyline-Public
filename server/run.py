from threading import Thread

from flask import Flask
from flask_cors import CORS

app = Flask(__name__, static_folder='static', template_folder='templates')
app.register_blueprint(mainpage)
CORS(app, supports_credentials=True)


def run():
    app.run()


def removeExpiringToken():
    while True:
        time.sleep(60)
        # 将现在的时间转化为UTC格式
        current_time = time.strftime('%Y-%m-%d %H:%M:%S', time.gmtime(time.time()))
        sql.executeUpdate("delete from OnlineUser where expireTime < '" + current_time + "'")


if __name__ == '__main__':
    thread1 = Thread(target=run)
    thread2 = Thread(target=removeExpiringToken)
    thread1.start()
    thread2.start()
