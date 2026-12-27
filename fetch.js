// Henter tracker + vejr til Kursraad Blue Phoenix og skriver fleet.json, wx.json, mod.json, hr.json, sea.json.
// Koeres af GitHub Actions. API-noeglen kommer fra hemmeligheden OPENMETEO_KEY og skrives aldrig ud.
const fs = require('fs'), { execSync } = require('child_process');
const KEY = (process.env.OPENMETEO_KEY || '').trim(), ME = 26;
const RACE = 'https://yb.tl/API3/Race/wtrotlprhu26/GetPositions?n=1';

async function get(url, name) {
  let err;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url), txt = await r.text();
      let j; try { j = JSON.parse(txt); } catch (e) { throw new Error('ikke JSON: ' + txt.slice(0, 120)); }
      if (j && j.error) throw new Error(j.reason || 'API-fejl');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return j;
    } catch (e) { err = e; await new Promise(s => setTimeout(s, 5000)); }
  }
  throw new Error(name + ': ' + String(err.message).replace(KEY || '\u0000', '***'));
}
const withKey = u => KEY ? u.replace('//api.open-meteo.com', '//customer-api.open-meteo.com')
  .replace('//marine-api.open-meteo.com', '//customer-marine-api.open-meteo.com') + '&apikey=' + encodeURIComponent(KEY) : u;
const req = u => { const q = new URL(u).searchParams, la = q.get('latitude').split(',').map(Number), lo = q.get('longitude').split(',').map(Number); return la.map((x, i) => [x, lo[i]]); };
const arr = j => Array.isArray(j) ? j : [j];
const col = (o, k, n) => Array.isArray(o[k]) ? o[k] : Array(n).fill(null);
const rm = f => { try { fs.unlinkSync(f); } catch (e) {} };

(async () => {
  // 1. tracker
  const race = await get(RACE, 'tracker');
  const boats = race.teams.filter(t => t.positions && t.positions[0]).map(t => { const p = t.positions[0]; return [t.marker, p.latitude, p.longitude, p.sogKnots, p.cog, p.dtfNm]; });
  const me = race.teams.find(t => t.marker == ME);
  if (!me || !me.positions || !me.positions[0]) throw new Error('marker 26 mangler i trackeren');
  fs.writeFileSync('fleet.json', JSON.stringify({ t: me.positions[0].gpsAt, boats }));

  // 2. adresser fra motoren
  const urls = {};
  execSync('node engine.js urls', { encoding: 'utf8' }).split('\n').forEach(l => { const m = l.match(/^(\w+)\s+(https:\S+)/); if (m) urls[m[1]] = m[2]; });
  const status = { hentet: new Date().toISOString(), t: me.positions[0].gpsAt, noegle: !!KEY, fejl: [] };

  // 3. WX (skal lykkes)
  { const j = arr(await get(withKey(urls.WX), 'WX')), q = req(urls.WX), t = j[0].daily.time;
    fs.writeFileSync('wx.json', JSON.stringify({ t, p: j.map((x, i) => [q[i][0], q[i][1], col(x.daily, 'wind_speed_10m_mean', t.length), col(x.daily, 'wind_direction_10m_dominant', t.length)]) })); }

  // 4. MOD, HR, SEA (maa gerne fejle; saa slettes filen)
  try { const j = arr(await get(withKey(urls.MOD), 'MOD')), q = req(urls.MOD), t = j[0].daily.time, n = t.length;
    const c = (x, v, m) => col(x.daily, v + '_' + m, n), E = 'ecmwf_ifs025', G = 'gfs_seamless', I = 'icon_seamless', S = 'wind_speed_10m_mean', D = 'wind_direction_10m_dominant';
    fs.writeFileSync('mod.json', JSON.stringify({ t, p: j.map((x, i) => [q[i][0], q[i][1], c(x, S, E), c(x, D, E), c(x, S, G), c(x, D, G), c(x, S, I), c(x, D, I), c(x, 'wind_gusts_10m_max', E)]) }));
  } catch (e) { rm('mod.json'); status.fejl.push(e.message); }

  try { const j = arr(await get(withKey(urls.HR), 'HR')), q = req(urls.HR), t = j[0].hourly.time, n = t.length;
    fs.writeFileSync('hr.json', JSON.stringify({ t, p: j.map((x, i) => [q[i][0], q[i][1], col(x.hourly, 'wind_speed_10m', n), col(x.hourly, 'wind_direction_10m', n), col(x.hourly, 'wind_gusts_10m', n)]) }));
  } catch (e) { rm('hr.json'); status.fejl.push(e.message); }

  try { const j = arr(await get(withKey(urls.SEA), 'SEA')), q = req(urls.SEA), a = j[0], z = j[j.length - 1], n = a.daily.time.length;
    const v = (o, k) => o[k] === undefined ? null : o[k];
    fs.writeFileSync('sea.json', JSON.stringify({
      boat: [v(a.current, 'wave_height'), v(a.current, 'wave_direction'), v(a.current, 'wave_period')],
      cur: j.slice(0, 4).map((x, i) => [q[i][0], q[i][1], v(x.current, 'ocean_current_velocity'), v(x.current, 'ocean_current_direction')]),
      sw: { d: a.daily.time, h: col(a.daily, 'swell_wave_height_max', n), dir: col(a.daily, 'swell_wave_direction_dominant', n), per: col(a.daily, 'swell_wave_period_max', n), wwh: col(a.daily, 'wind_wave_height_max', n), wwd: col(a.daily, 'wind_wave_direction_dominant', n) },
      ant: { d: z.daily.time, h: col(z.daily, 'swell_wave_height_max', z.daily.time.length), dir: col(z.daily, 'swell_wave_direction_dominant', z.daily.time.length) } }));
  } catch (e) { rm('sea.json'); status.fejl.push(e.message); }

  fs.writeFileSync('status.json', JSON.stringify(status));
  console.log('OK', status.t, status.fejl.length ? 'mangler: ' + status.fejl.join(' | ') : '');
})().catch(e => { console.error('FEJL', e.message); process.exit(1); });
