"""Current public contribution streak for sukrut07, counted in India time."""
import json
import re
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler
from urllib.request import Request, urlopen

IST = timezone(timedelta(hours=5, minutes=30))
DAY = timedelta(days=1)


def calendar(year):
    url = f'https://github.com/users/sukrut07/contributions?from={year}-01-01&to={year}-12-31'
    request = Request(url, headers={'User-Agent': 'SukrutPortfolio/1.0'})
    with urlopen(request, timeout=6) as response:
        page = response.read().decode()
    cells = re.findall(r'data-date="([\d-]+)"[^>]*?data-level="(\d)"', page)
    return {date: level != '0' for date, level in cells}


def streak(today, fetch=calendar):
    day = today
    count = 0
    while True:
        days = fetch(day.year)
        year = day.year
        while day.year == year:
            # An unfinished day can still extend yesterday's streak.
            if days[day.isoformat()]:
                count += 1
            elif day != today:
                return count
            day -= DAY


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            days = streak(datetime.now(IST).date())
        except (OSError, ValueError, KeyError):
            self.send_error(503, 'Contribution calendar unavailable')
            return
        data = json.dumps({'days': days}).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'public, max-age=300, s-maxage=600')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)
