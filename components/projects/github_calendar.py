"""Refresh the public GitHub snapshot before building About."""
import calendar, datetime, json, re
from pathlib import Path
from urllib.request import Request, urlopen

def parse(html, year):
    total = re.search(r'id="js-contribution-activity-description"[^>]*>\s*([\d,]+)', html)[1]
    tips = dict(re.findall(r'<tool-tip [^>]*for="(contribution-day-component-[^"]+)"[^>]*>(No|[\d,]+) contribution', html))
    days = {}
    for date, key, level in re.findall(r'data-date="(.*?)" id="(contribution-day-component-[^"]+)" data-level="(\d)"', html):
        if date.startswith(str(year)):
            days[date] = [int(tips[key].replace('No','0').replace(',','')),int(level)]
    if len(days) != 365 + calendar.isleap(year) or sum(d[0] for d in days.values()) != int(total.replace(',','')):
        raise ValueError(f'Incomplete calendar for {year}')
    return [days[key] for key in sorted(days)]

if __name__ == '__main__':
    result = {}
    for year in range(2024, datetime.date.today().year+1):
        url = f'https://github.com/users/sukrut07/contributions?from={year}-01-01&to={year}-12-31'
        result[year] = parse(urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=15).read().decode(),year)
    Path(__file__).with_name('contributions.json').write_text(json.dumps(result))
