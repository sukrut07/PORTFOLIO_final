"""Shared homepage likes. Each page load gets one reversible vote."""
import json
import os
import re
import sqlite3
from contextlib import closing
from http.server import BaseHTTPRequestHandler
from pathlib import Path

INITIAL = 10
DATABASE = os.environ.get("HEARTS_DB", Path(__file__).resolve().parents[1] / ".hearts.sqlite3")


def total(vote=None, liked=False):
    with closing(sqlite3.connect(DATABASE)) as db, db:
        db.execute("CREATE TABLE IF NOT EXISTS homepage_likes (vote TEXT PRIMARY KEY)")
        if vote:
            if liked:
                db.execute("INSERT OR IGNORE INTO homepage_likes VALUES (?)", (vote,))
            else:
                db.execute("DELETE FROM homepage_likes WHERE vote = ?", (vote,))
        return INITIAL + db.execute("SELECT COUNT(*) FROM homepage_likes").fetchone()[0]


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond(total())

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 128 or self.headers.get_content_type() != "application/json":
                raise ValueError
            body = json.loads(self.rfile.read(size))
            vote, liked = body["vote"], body["liked"]
            if not re.fullmatch("[a-f0-9]{32}", vote) or not isinstance(liked, bool):
                raise ValueError
        except (ValueError, KeyError, TypeError):
            self.send_error(400)
            return
        self.respond(total(vote, liked))

    def respond(self, count):
        data = json.dumps({"count": count}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
