const interval = 15 * 60 * 1000;

function conditions(code, day) {
  if (!Number.isFinite(code)) return ['Outdoor air', 'cloud'];
  if (code === 0) return [day ? 'Sunny' : 'Clear night', day ? 'sun' : 'moon'];
  if (code < 3) return ['Partly cloudy', 'cloud'];
  if (code === 3) return ['Overcast', 'cloud'];
  if (code < 50) return ['Fog', 'cloud'];
  if (code >= 95) return ['Thunderstorms', 'rain'];
  if ((code >= 71 && code <= 77) || code >= 85) return ['Snow', 'snow'];
  return [code < 60 ? 'Drizzle' : 'Rain', 'rain'];
}

async function request(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(8000), referrerPolicy:'no-referrer'});
  if (!response.ok) throw new Error('Weather unavailable');
  return response.json();
}

export function localWeather(tile, redraw) {
  const card = tile.querySelector('#wA');
  const fields = card.querySelectorAll('#aT, #aS b, #aS span, #aB span, #aSource');
  let pending = false, updated = 0, timer;
  function show(icon, ...values) {
    card.dataset.sky = icon;
    fields.forEach((field, index) => field.textContent = values[index]);
    tile.setAttribute('aria-label', 'Local weather, ' + values.join(', '));
    redraw();
  }

  async function load() {
    if (pending || Date.now() - updated < interval) return;
    clearTimeout(timer);
    pending = true;
    show('cloud', '–°', 'Local weather', 'Locating…', 'Nearby', '', '');
    try {
      // Never request a position on page load or retain exact coordinates.
      const position = await new Promise(resolve => {
        if (!navigator.geolocation) return resolve(null);
        navigator.geolocation.getCurrentPosition(resolve, () => resolve(null),
          {maximumAge: 300000, timeout: 9000, enableHighAccuracy: false});
      });
      const lat = (position?.coords.latitude ?? 18.52).toFixed(2);
      const lon = (position?.coords.longitude ?? 73.86).toFixed(2);
      const area = position ? 'Near you' : 'Pune · default';
      show('cloud', '–°', 'Checking weather', position ? 'Nearby stations' : 'Location off', area, '', '');
      const forecast = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon
        + '&current=temperature_2m,weather_code,is_day&hourly=precipitation_probability&forecast_hours=1&timeformat=unixtime';
      const [sensor, model] = await Promise.all([
        request('/api/weather?lat=' + lat + '&lon=' + lon).catch(() => null),
        request(forecast).catch(() => null)
      ]);
      const current = model?.current;
      const temp = sensor?.temperature ?? current?.temperature_2m;
      if (!Number.isFinite(temp)) throw new Error('Missing temperature');
      const [label, icon] = conditions(current?.weather_code, current?.is_day);
      const probability = model?.hourly?.precipitation_probability?.[0];
      const time = new Date((sensor?.time ?? current.time) * 1000)
        .toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12:false});
      const source = sensor ? 'NOAA ' + sensor.station + (current ? ' · Open-Meteo' : '') : 'Open-Meteo';
      show(icon, Math.round(temp) + '°', label, sensor ? 'Station · ' + sensor.km + ' km' : 'Local estimate',
        area, Number.isFinite(probability) ? 'Precip ' + probability + '%' : '', source + ' · ' + time + ' · °C');
      if (position) {
        updated = Date.now();
        timer = setTimeout(refresh, interval);
      }
    } catch {
      show('cloud', '–°', 'Weather offline', 'Reopen to retry', 'Unavailable', '', '');
    } finally {
      pending = false;
    }
  }

  const refresh = () => {
    if (updated && !document.hidden && tile.getAttribute('aria-expanded') === 'true') load();
  };
  document.addEventListener('visibilitychange', refresh);
  return load;
}
