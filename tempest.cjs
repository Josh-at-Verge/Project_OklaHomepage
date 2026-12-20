'use strict';

// Only normalized readings and the matching ZIP cross into the local page.
function normalize(payload, zip, now = Date.now()) {
  const obs = payload?.obs?.[0];
  const time = obs?.timestamp * 1000;
  const number = Number.isFinite;
  if (!number(time) || time > now + 60000 || now - time > 15 * 60000 ||
      !number(obs.air_temperature)) throw Error('No recent Tempest observation');
  const fahrenheit = x => number(x) ? x * 1.8 + 32 : null;
  const speed = obs.wind_avg;
  const bearing = obs.wind_direction;
  const compass = 'N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');
  const direction = number(bearing) && bearing >= 0 && bearing <= 360
    ? compass[Math.round(bearing / 22.5) % 16] + ' ' : '';
  return {
    zip, time, temp: fahrenheit(obs.air_temperature),
    feels: fahrenheit(obs.feels_like), dew: fahrenheit(obs.dew_point),
    humidity: number(obs.relative_humidity) ? obs.relative_humidity : null,
    rain: number(obs.precip_accum_local_day) ? obs.precip_accum_local_day / 25.4 : null,
    wind: !number(speed) ? '—' : speed === 0 ? 'Calm' : direction + Math.round(speed * 2.23694) + ' mph'
  };
}

async function readStation(env = process.env, request = fetch) {
  const { TEMPEST_STATION_ID: id, TEMPEST_TOKEN: token, TEMPEST_ZIP: zip } = env;
  if (!id && !token && !zip) return null;
  if (!/^\d+$/.test(id || '') || !/^\d{5}$/.test(zip || '') || !token?.trim())
    throw Error('Incomplete Tempest settings');
  const response = await request('https://swd.weatherflow.com/swd/rest/observations/station/' + id, {
    headers: { Authorization: 'Bearer ' + token.trim() },
    redirect: 'error', signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error('Tempest unavailable');
  return normalize(await response.json(), zip);
}
module.exports = { normalize, readStation };
