// Samler historik til analyse af, hvordan RX45-baadene reagerer paa vind, stroem og soe.
// Skriver hist.json (alle holds positioner siden start) og histwx.json (vind, boelger og stroem
// langs RX45-baadenes spor siden start). Koeres af GitHub Actions hoejst hver 12. time.
// API-noeglen kommer fra hemmeligheden OPENMETEO_KEY og skrives aldrig ud.
const fs = require('fs');
const KEY = (process.env.OPENMETEO_KEY || '').trim();
const RX45 = [22, 23, 24, 25, 26, 27], START = 1797409680; // loebets start, sekunder (16/12 08:28 UTC)
const RACE = 'https://yb.tl/API3/Race/wtrotlprhu26/GetPositions?n=150';
const NOW = new Date().toISOString();
const scrub = s => String(s).replace(KEY || '\u0000', '***');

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
  throw new Error(name + ': ' + scrub(err.message));
}
const arr = j => Array.isArray(j) ? j : [j];
const r2 = x => x == null ? null : Math.round(x * 100) / 100;

(async () => {
  try { const old = JSON.parse(fs.readFileSync('hist.json', 'utf8'));
    if (!process.env.FORCE && Date.now() - Date.parse(old.hentet) < 12 * 36e5 && fs.existsSync('histwx.json') && fs.existsSync('histpr.json')) { console.log('historik er frisk, springer over'); return; }
  } catch (e) {}

  // 1. alle holds positioner siden start
  const race = await get(RACE, 'tracker');
  const teams = race.teams.filter(t => t.positions && t.positions.length).map(t => ({
    m: t.marker, n: t.name || '',
    p: t.positions.map(p => [Math.round(Date.parse(p.gpsAt) / 1000), p.latitude, p.longitude, p.sogKnots, p.cog, p.dtfNm])
      .filter(p => isFinite(p[0]) && p[0] >= START - 3600).sort((a, b) => a[0] - b[0])
  }));
  fs.writeFileSync('hist.json', JSON.stringify({ hentet: NOW, start: START, felter: ['tid (sek)', 'lat', 'lon', 'sog kn', 'cog', 'dtf nm'], teams }));
  console.log('hist.json:', teams.length, 'hold,', teams.reduce((a, t) => a + t.p.length, 0), 'positioner');

  // 2. punkter langs RX45-baadenes spor: hver baads position ca. hver 12. time, afrundet til 0,5 grad
  const seen = new Set(), pts = [];
  for (const t of teams.filter(t => RX45.includes(+t.m))) {
    let last = -1e9;
    for (const p of t.p) if (p[0] - last >= 12 * 3600 || p === t.p[t.p.length - 1]) { last = p[0];
      const la = Math.round(p[1] * 2) / 2, lo = Math.round(p[2] * 2) / 2, k = la + '|' + lo;
      if (!seen.has(k)) { seen.add(k); pts.push([la, lo]); } }
  }
  if (!pts.length) throw new Error('ingen RX45-positioner i trackeren');
  const P = pts.slice(0, 90), days = Math.min(60, Math.ceil((Date.now() / 1000 - START) / 86400) + 1);
  const base = KEY ? 'customer-' : '', key = KEY ? '&apikey=' + encodeURIComponent(KEY) : '';
  const ll = 'latitude=' + P.map(p => p[0]).join(',') + '&longitude=' + P.map(p => p[1]).join(',');
  const out = { hentet: NOW, pts: P, fejl: [] };

  // 3. vind siden start (time for time, gemt hver 3. time)
  const pick = (h, k, ix) => ix.map(i => Array.isArray(h[k]) ? r2(h[k][i]) : null);
  try { const WV = ['wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m'];
    const j = arr(await get('https://' + base + 'api.open-meteo.com/v1/forecast?' + ll + '&hourly=' + WV.join(',') + '&wind_speed_unit=kn&past_days=' + days + '&forecast_days=1&timezone=UTC' + key, 'vind'));
    if (j.length != P.length) throw new Error('vind: forkert antal punkter');
    const t = j[0].hourly.time, ix = t.map((_, i) => i).filter(i => i % 3 == 0);
    out.wind = { t: ix.map(i => t[i]), v: WV, p: j.map(x => WV.map(k => pick(x.hourly, k, ix))) };
  } catch (e) { out.fejl.push(scrub(e.message)); }

  // 4. boelger (samlet soe, to doenninger, vindsoe) og havstroem siden start
  try { const SV = ['wave_height', 'wave_direction', 'wave_period', 'swell_wave_height', 'swell_wave_direction', 'swell_wave_period',
      'secondary_swell_wave_height', 'secondary_swell_wave_direction', 'secondary_swell_wave_period',
      'wind_wave_height', 'wind_wave_direction', 'wind_wave_period', 'ocean_current_velocity', 'ocean_current_direction'];
    const j = arr(await get('https://' + base + 'marine-api.open-meteo.com/v1/marine?' + ll + '&hourly=' + SV.join(',') + '&past_days=' + days + '&forecast_days=1&timezone=UTC' + key, 'soe'));
    if (j.length != P.length) throw new Error('soe: forkert antal punkter');
    const t = j[0].hourly.time, ix = t.map((_, i) => i).filter(i => i % 3 == 0);
    out.sea = { t: ix.map(i => t[i]), v: SV, p: j.map(x => SV.map(k => pick(x.hourly, k, ix))) };
  } catch (e) { out.fejl.push(scrub(e.message)); }

  fs.writeFileSync('histwx.json', JSON.stringify(out));

  // 5. histpr.json: hvad prognosen sagde 1-7 doegn foer, holdt op mod vejret som det blev (Open-Meteos "previous runs"),
  //    i 12 punkter omkring og foran baaden, hver 6. time de seneste 14 doegn. Bruges af laer.js til at maale, hvor meget prognosen skal vaegte.
  try { const me = teams.find(t => +t.m == 26), lp = me && me.p[me.p.length - 1]; if (!lp) throw new Error('marker 26 mangler');
    const la0 = Math.round(lp[1]), lo0 = Math.round(lp[2]), Q = []; for (const dl of [3, 0, -3, -6, -9, -12]) for (const da of [0, -2]) Q.push([la0 + da, Math.max(-62, lo0 + dl)]);
    const V = ['wind_speed_10m', 'wind_direction_10m'], L = [1, 2, 3, 4, 5, 6, 7], vars = []; V.forEach(v => { vars.push(v); L.forEach(l => vars.push(v + '_previous_day' + l)); });
    const q = '?latitude=' + Q.map(p => p[0]).join(',') + '&longitude=' + Q.map(p => p[1]).join(',') + '&hourly=' + vars.join(',') + '&past_days=14&forecast_days=1&temporal_resolution=hourly_6&wind_speed_unit=kn&timezone=UTC';
    let j; try { if (!KEY) throw new Error('ingen noegle'); j = arr(await get('https://customer-previous-runs-api.open-meteo.com/v1/forecast' + q + key, 'tidligere koersler')); }
    catch (e) { j = arr(await get('https://previous-runs-api.open-meteo.com/v1/forecast' + q, 'tidligere koersler (aaben)')); }
    if (j.length != Q.length) throw new Error('tidligere koersler: forkert antal punkter');
    const t = j[0].hourly.time;
    fs.writeFileSync('histpr.json', JSON.stringify({ hentet: NOW, t, leads: L, pts: Q, p: j.map(x => ({ s: [x.hourly.wind_speed_10m].concat(L.map(l => x.hourly['wind_speed_10m_previous_day' + l] || null)), d: [x.hourly.wind_direction_10m].concat(L.map(l => x.hourly['wind_direction_10m_previous_day' + l] || null)) })) }));
    console.log('histpr.json:', Q.length, 'punkter,', t.length, 'tidspunkter');
  } catch (e) { console.log('histpr sprunget over: ' + scrub(e.message)); }
  console.log('histwx.json:', P.length, 'punkter,', days, 'doegn, fejl:', out.fejl.length ? out.fejl.join(' | ') : 'ingen');
})().catch(e => { console.error('HISTORIK FEJL: ' + scrub(e.message)); process.exit(1); });
