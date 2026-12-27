"""Public portfolio feed. Run python3 api/pins.py for the local site."""
import json
import re
import time
import xml.etree.ElementTree as ET
from http.server import BaseHTTPRequestHandler, SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen

FEED = 'https://www.pinterest.com/sukrut_07/feed.rss'
PUBLIC = Path(__file__).resolve().parents[1] / 'public'
snapshot = PUBLIC / 'assets/pins.json'
cached = None
expires = 0


def parse_pins(xml):
    pins = []
    for item in ET.fromstring(xml).findall('./channel/item'):
        link = item.findtext('link', '')
        image = re.search(r'src="(https://i\.pinimg\.com/[\w./-]+)"', item.findtext('description', ''))
        if image and re.fullmatch(r'https://www\.pinterest\.com/pin/\d+/', link):
            pins.append(dict(image=image[1], link=link, title=item.findtext('title', '').strip()[:100]))
    return pins


def feed():
    global cached, expires
    now = time.time()
    if now >= expires:
        try:
            with urlopen(FEED, timeout=6) as response:
                pins = parse_pins(response.read(1000000))
            if len(pins) < 3:
                raise ValueError('Incomplete Pinterest feed')
            cached = json.dumps(pins).encode()
            expires = now + 86400 - (now + 19800) % 86400
        except (OSError, ET.ParseError, ValueError):
            expires = now + 600
    return cached or snapshot.read_bytes()


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        data = feed()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'public, max-age=300')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    from functools import partial
    from hearts import handler as Hearts
    from weather import handler as Weather
    from streak import handler as Streak

    class LocalSite(SimpleHTTPRequestHandler):
        respond = Hearts.respond

        def log_request(self, *args):
            if not self.path.startswith('/api/weather'):
                super().log_request(*args)

        def send_head(self):
            if Path(self.translate_path(self.path)).name.startswith(".hearts.sqlite3"):
                self.send_error(404)
                return None
            return super().send_head()

        def do_POST(self):
            if self.path == '/api/hearts':
                Hearts.do_POST(self)
            else:
                self.send_error(404)

        def do_GET(self):
            if self.path == '/api/hearts':
                Hearts.do_GET(self)
            elif self.path.split('?')[0] == '/api/streak':
                Streak.do_GET(self)
            elif self.path.split('?')[0] == '/api/weather':
                Weather.do_GET(self)
            elif self.path.split('?')[0] == '/api/pins':
                handler.do_GET(self)
            else:
                super().do_GET()

    import os
    ThreadingHTTPServer(('127.0.0.1', int(os.getenv('PORT', '8000'))), partial(LocalSite, directory=str(PUBLIC))).serve_forever()
