"""Find a recent nearby outdoor thermometer reading from NOAA's METAR feed."""
import json
import math
import time
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, urlopen


def nearest(reports, lat, lon, now):
    candidates = []
    for obs in reports:
        try:
            age = now - obs['obsTime']
            if not 0 <= age <= 90 * 60 or not math.isfinite(obs['temp']):
                continue
            a = math.sin(math.radians(obs['lat'] - lat) / 2) ** 2
            a += (math.cos(math.radians(lat)) * math.cos(math.radians(obs['lat']))
                  * math.sin(math.radians(obs['lon'] - lon) / 2) ** 2)
            km = 12742 * math.asin(math.sqrt(a))
            if km <= 30:
                candidates.append(dict(station=obs['icaoId'], km=round(km, 1),
                                       temperature=obs['temp'], time=obs['obsTime']))
        except (KeyError, TypeError, ValueError):
            continue
    return min(candidates, key=lambda r: (r['km'], -r['time']), default=None)


def station(lat, lon):
    # Request a region, then select the closest recent observation locally.
    dx = .3 / max(.01, math.cos(math.radians(lat)))
    bounds = (max(-90, lat-.3), max(-180, lon-dx), min(90, lat+.3), min(180, lon+dx))
    box = ','.join(f'{v:.3f}' for v in bounds)
    request = Request('https://aviationweather.gov/api/data/metar?format=json&bbox=' + box,
                      headers={'User-Agent': 'PortfolioLocalWeather/1.0 (portfoliosukrut.vercel.app)'})
    with urlopen(request, timeout=5) as response:
        if response.status == 204:
            return None
        return nearest(json.load(response), lat, lon, time.time())


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = parse_qs(urlsplit(self.path).query)
        try:
            lat, lon = (round(float(query[k][0]), 2) for k in ('lat', 'lon'))
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                raise ValueError
        except (KeyError, ValueError):
            self.send_error(400)
            return
        try:
            result = station(lat, lon)
        except (OSError, ValueError, TypeError):
            result = None
        data = json.dumps(result).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)
