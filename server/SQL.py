import os
import pymysql
from dbutils.pooled_db import PooledDB

from server.config import db, db_config


class DatabasePool:
    def __init__(self, db, **config):
        self.config = config
        self.db = db
        self.pool = None

    def createPool(self):
        try:
            self.pool = PooledDB(creator=pymysql, mincached=2, maxcached=50, maxshared=0, maxconnections=100,
                                 blocking=True,
                                 setsession=[], **self.config)
        except Exception as e:
            print(e)
            self.pool = None
        return self.pool

    def getConnection(self):
        if self.pool is None:
            self.createPool()
        return self.pool.connection()

    def execute(self, sql):
        conn = self.getConnection()
        cur = conn.cursor()
        cur.execute(sql)
        data = cur.fetchall()
        cur.close()
        conn.close()
        return data

    def executeUpdate(self, sql):
        conn = self.getConnection()
        cur = conn.cursor()
        cur.execute(sql)
        conn.commit()
        cur.close()
        conn.close()

    def executeQuery(self, sql):
        conn = self.getConnection()
        cur = conn.cursor()
        cur.execute(sql)
        data = cur.fetchall()
        cur.close()
        conn.close()
        return data

    def close(self):
        if self.pool is not None:
            self.pool.close()
            self.pool = None


if __name__ == '__main__':
    db_config = {
        'host': '127.0.0.1',
        'port': 3306,
        'user': 'storyline',
        'password': os.getenv('STORYLINE_DB_PASSWORD', ''),
        'database': 'StorylineWeb',
        'charset': 'utf8'
    }
    sql = DatabasePool('StorylineWeb', **db_config)
    res = sql.executeQuery("select * from users")
    print(res)
    res = sql.executeQuery("select * from users")
    print(res)
else:
    sql = DatabasePool(db, **db_config)
