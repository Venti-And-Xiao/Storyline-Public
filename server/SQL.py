from contextlib import contextmanager
from threading import Lock

import pymysql
from dbutils.pooled_db import PooledDB

from server.config import db, db_config


class DatabasePool:
    def __init__(self, db, **config):
        self.config = config
        self.db = db
        self.pool = None
        self._pool_lock = Lock()

    def createPool(self):
        # The Flask development server handles simultaneous requests in threads.
        with self._pool_lock:
            if self.pool is None:
                self.pool = PooledDB(
                    creator=pymysql, mincached=2, maxcached=50,
                    maxconnections=100, blocking=True, **self.config,
                )
            return self.pool

    def getConnection(self):
        return self.createPool().connection()

    @contextmanager
    def transaction(self):
        conn = self.getConnection()
        try:
            conn.begin()
            with conn.cursor() as cursor:
                yield cursor
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def execute(self, sql, params=None):
        return self.executeQuery(sql, params)

    def executeUpdate(self, sql, params=None):
        with self.transaction() as cursor:
            return cursor.execute(sql, params)

    def executeQuery(self, sql, params=None):
        conn = self.getConnection()
        try:
            with conn.cursor() as cursor:
                cursor.execute(sql, params)
                return cursor.fetchall()
        finally:
            conn.close()

    def close(self):
        with self._pool_lock:
            if self.pool is not None:
                self.pool.close()
                self.pool = None


sql = DatabasePool(db, **db_config)
