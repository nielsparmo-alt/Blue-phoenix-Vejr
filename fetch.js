// Henter tracker + vejr til Kursraad Blue Phoenix og skriver fleet.json, wx.json, mod.json, hr.json, sea.json
// samt de ekstra filer wx6.json (taet vindnet), cur.json (havstroem langs ruten), ens.json (ECMWF-ensemble)
// og wav.json (boelger langs ruten).
// Koeres af GitHub Actions. API-noeglen kommer fra hemmeligheden OPENMETEO_KEY og skrives aldrig ud.
const fs = require('fs'), { execSync } = require('child_process');
const KEY = (process.env.OPENMETEO_KEY || '').trim(), ME = 26;
const NOW = new Date().toISOString(); // samme hentetidspunkt stemples i alle filer fra denne koersel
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
  const status = { hentet: NOW, t: me.positions[0].gpsAt, noegle: !!KEY, fejl: [] };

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


  // 5. EKSTRA (kraever ikke aendringer i de gamle filer; maa gerne fejle)
  const [, LAT, LON] = boats.find(b => b[0] == ME), R = Math.PI / 180, r2 = x => Math.round(x * 100) / 100;
  const base = KEY ? 'customer-' : '';
  const uniq = a => [...new Set(a)];
  const vec = (sp, di) => { let e = 0, n = 0, k = 0; sp.forEach((s, i) => { if (s != null && di[i] != null) { e += s * Math.sin(di[i] * R); n += s * Math.cos(di[i] * R); k++; } }); return k ? [e / k, n / k, k] : null; };
  const dirOf = (e, n) => Math.round(((Math.atan2(e, n) / R) % 360 + 360) % 360) % 360;
  const byDay = time => { const d = {}; time.forEach((t, i) => (d[t.slice(0, 10)] = d[t.slice(0, 10)] || []).push(i)); return d; };

  // 5a. wx6.json: taet vindnet (1 grad), 6-timers vaerdier, 7 doegn
  try { const top = Math.max(21, Math.min(24, Math.ceil(LAT + 0.5)));
    const las = [0, 1, 2, 3, 4, 5, 6].map(j => top - j), los = uniq(Array.from({ length: 13 }, (_, i) => Math.max(-62, Math.round(LON) - i)));
    const pts = []; los.forEach(lo => las.forEach(la => pts.push([la, lo])));
    const u = 'https://' + base + 'api.open-meteo.com/v1/forecast?latitude=' + pts.map(p => p[0]).join(',') + '&longitude=' + pts.map(p => p[1]).join(',') + '&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&temporal_resolution=hourly_6&wind_speed_unit=kn&forecast_days=7&timezone=UTC' + (KEY ? '&apikey=' + encodeURIComponent(KEY) : '');
    const j = arr(await get(u, 'WX6')), t = j[0].hourly.time, n = t.length;
    if (j.length != pts.length) throw new Error('WX6: forkert antal punkter');
    fs.writeFileSync('wx6.json', JSON.stringify({ t, p: j.map((x, i) => [pts[i][0], pts[i][1], col(x.hourly, 'wind_speed_10m', n), col(x.hourly, 'wind_direction_10m', n), col(x.hourly, 'wind_gusts_10m', n)]) }));
  } catch (e) { rm('wx6.json'); status.fejl.push(e.message); }

  // 5b. cur.json: havstroem i en korridor langs ruten (0,5 grad), doegnmiddel pr. dag
  try { const G = [17.05, -61.5], lo0 = Math.round(LON * 2) / 2, pts = [];
    uniq(Array.from({ length: 21 }, (_, k) => Math.max(-61.5, lo0 - 0.5 * k))).forEach(lo => { const c = Math.round((LAT + (G[0] - LAT) * (lo - LON) / (G[1] - LON)) * 2) / 2; for (let m = -3; m <= 3; m++) pts.push([c + 0.5 * m, lo]); });
    const u = 'https://' + base + 'marine-api.open-meteo.com/v1/marine?latitude=' + pts.map(p => p[0]).join(',') + '&longitude=' + pts.map(p => p[1]).join(',') + '&hourly=ocean_current_velocity,ocean_current_direction&forecast_days=10&timezone=UTC' + (KEY ? '&apikey=' + encodeURIComponent(KEY) : '');
    const j = arr(await get(u, 'CUR')), days = byDay(j[0].hourly.time), d = Object.keys(days);
    if (j.length != pts.length) throw new Error('CUR: forkert antal punkter');
    fs.writeFileSync('cur.json', JSON.stringify({ d, p: j.map((x, i) => { const sp = [], di = [];
      d.forEach(day => { const ix = days[day], m = vec(ix.map(q => x.hourly.ocean_current_velocity[q]), ix.map(q => x.hourly.ocean_current_direction[q]));
        if (m && m[2] >= 6) { sp.push(r2(Math.hypot(m[0], m[1]))); di.push(dirOf(m[0], m[1])); } else { sp.push(null); di.push(null); } });
      return [pts[i][0], pts[i][1], sp, di]; }) }));
  } catch (e) { rm('cur.json'); status.fejl.push(e.message); }

  // 5c. ens.json: ensembler fra ECMWF (51 koersler, 15 doegn), GFS (31, 10 doegn) og ICON (40, ca. 7 doegn) lagt sammen i de tre MOD-punkter, doegnvaerdier 15 doegn
  try { const q = req(urls.MOD);
    const u = 'https://' + base + 'ensemble-api.open-meteo.com/v1/ensemble?latitude=' + q.map(p => p[0]).join(',') + '&longitude=' + q.map(p => p[1]).join(',') + '&hourly=wind_speed_10m,wind_direction_10m&models=ecmwf_ifs025,gfs025,icon_seamless&temporal_resolution=hourly_6&wind_speed_unit=kn&forecast_days=15&timezone=UTC' + (KEY ? '&apikey=' + encodeURIComponent(KEY) : '');
    const j = arr(await get(u, 'ENS')), days = byDay(j[0].hourly.time), d = Object.keys(days);
    const pc = (a, f) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * f, l = Math.floor(i); return Math.round((s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l)) * 10) / 10; };
    let nm = 0; const nd = [];
    const p = j.map((x, i) => { const mem = Object.keys(x.hourly).filter(k => k.startsWith('wind_speed_10m')); nm = mem.length;
      const o = [q[i][0], q[i][1], [], [], [], [], []];
      d.forEach(day => { const ix = days[day], sp = [], uv = [];
        mem.forEach(k => { const s = ix.map(z => x.hourly[k][z]), dd = ix.map(z => (x.hourly[k.replace('speed', 'direction')] || [])[z]), ok = s.filter(v => v != null), m = vec(s, dd);
          if (ok.length >= 2 && m) { sp.push(ok.reduce((a, b) => a + b, 0) / ok.length); const h = Math.hypot(m[0], m[1]) || 1; uv.push([m[0] / h, m[1] / h]); } });
        if (i == 0) nd.push(sp.length);
        if (sp.length < 5) { for (let c = 2; c < 7; c++) o[c].push(null); return; }
        const e = uv.reduce((a, b) => a + b[0], 0) / uv.length, n = uv.reduce((a, b) => a + b[1], 0) / uv.length, RR = Math.min(1, Math.hypot(e, n));
        o[2].push(pc(sp, 0.1)); o[3].push(pc(sp, 0.5)); o[4].push(pc(sp, 0.9)); o[5].push(dirOf(e, n)); o[6].push(Math.round(Math.sqrt(-2 * Math.log(Math.max(RR, 1e-6))) / R)); });
      return o; });
    fs.writeFileSync('ens.json', JSON.stringify({ t: d, n: nm, nd, m: 'ECMWF, GFS og ICON', p })); // nd: antal koersler med data pr. doegn (falder, naar GFS og ICON loeber ud)
  } catch (e) { rm('ens.json'); status.fejl.push(e.message); }

  // 5d. wav.json: boelger langs ruten (1 grad), hver 6. time i 8 doegn: samlet soe, doenning, sekundaer doenning og vindsoe
  try { const G = [17.05, -61.5], pts = [], V = ['wave_height', 'wave_direction', 'wave_period', 'swell_wave_height', 'swell_wave_direction', 'swell_wave_period', 'secondary_swell_wave_height', 'secondary_swell_wave_direction', 'secondary_swell_wave_period', 'wind_wave_height', 'wind_wave_direction', 'wind_wave_period'];
    uniq(Array.from({ length: 13 }, (_, k) => Math.max(-61, Math.round(LON) - k))).forEach(lo => { const c = Math.round((LAT + (G[0] - LAT) * (lo - LON) / (G[1] - LON)) * 2) / 2; for (let m = -1; m <= 1; m++) pts.push([c + m, lo]); });
    const u = 'https://' + base + 'marine-api.open-meteo.com/v1/marine?latitude=' + pts.map(p => p[0]).join(',') + '&longitude=' + pts.map(p => p[1]).join(',') + '&hourly=' + V.join(',') + '&forecast_days=8&temporal_resolution=hourly_6&timezone=UTC' + (KEY ? '&apikey=' + encodeURIComponent(KEY) : '');
    const j = arr(await get(u, 'WAV')), t = j[0].hourly.time, n = t.length;
    if (j.length != pts.length) throw new Error('WAV: forkert antal punkter');
    fs.writeFileSync('wav.json', JSON.stringify({ t, v: V, p: j.map((x, i) => [pts[i][0], pts[i][1], ...V.map(k => col(x.hourly, k, n))]) }));
  } catch (e) { rm('wav.json'); status.fejl.push(e.message); }

  // 6. stempl alle filer med samme "hentet", saa man kan se, at de hoerer til samme koersel
  for (const f of ['fleet', 'wx', 'mod', 'hr', 'sea', 'wx6', 'cur', 'ens', 'wav']) { try { const j = JSON.parse(fs.readFileSync(f + '.json', 'utf8')); fs.writeFileSync(f + '.json', JSON.stringify({ hentet: NOW, ...j })); } catch (e) {} }
  fs.writeFileSync('status.json', JSON.stringify(status));
  console.log('OK', status.t, status.fejl.length ? 'mangler: ' + status.fejl.join(' | ') : '');
})().catch(e => { console.error('FEJL', e.message); process.exit(1); });
