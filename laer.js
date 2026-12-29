// Laerer baadtypen RX45 at kende ud fra hist.json (alle positioner siden start) og histwx.json
// (vind, boelger og stroem langs sporene). Skriver laer.json: en maaletabel og de laerte tal.
// Ingen netadgang, ingen noegle. Koeres efter hist.js.
//
// Model pr. stykke mellem to positioner (ca. 4 timer), maalt langs baadens faktiske retning over grund:
//   fart over grund = rofart(baad) - tab * krydssoe(0..1) + K * medvind + a * medstroem
// K er vindens skub (motoren bruger 0,065), tab/rofart er krydssoe-fradraget (motoren bruger 0,35),
// a boer vaere 1, hvis stroemprognosen passer. Pauser og stykket lige efter en pause holdes ude.
const fs = require('fs');
const RX45 = [22, 23, 24, 25, 26, 27], R = Math.PI / 180, NOW = new Date().toISOString();
const r2 = x => x == null || !isFinite(x) ? null : Math.round(x * 100) / 100, r3 = x => x == null || !isFinite(x) ? null : Math.round(x * 1000) / 1000;
const cl = x => Math.max(0, Math.min(1, x)), an2 = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const H = JSON.parse(fs.readFileSync('hist.json', 'utf8')), X = JSON.parse(fs.readFileSync('histwx.json', 'utf8'));
if (!X.wind || !X.sea) { console.error('LAER: histwx.json mangler vind eller soe'); process.exit(1); }
const tms = a => a.map(s => Date.parse(s.length == 16 ? s + ':00Z' : s)), TW = tms(X.wind.t), TS = tms(X.sea.t);
const nearT = (T, t) => { let b = 0; for (let i = 1; i < T.length; i++) if (Math.abs(T[i] - t) < Math.abs(T[b] - t)) b = i; return Math.abs(T[b] - t) <= 2.1 * 36e5 ? b : -1; };
const nearP = (la, lo) => { let b = -1, bd = 1e9; X.pts.forEach((p, i) => { const d = Math.hypot(p[0] - la, (p[1] - lo) * Math.cos(la * R)) * 60; if (d < bd) { bd = d; b = i; } }); return bd <= 75 ? b : -1; };
const wi = k => X.wind.v.indexOf(k), si = k => X.sea.v.indexOf(k);

// 1. maaletabel
const obs = []; let nAll = 0, nPause = 0, nNoWx = 0;
for (const t of H.teams.filter(t => RX45.includes(+t.m))) {
  let prevPause = true; // foerste stykke efter start/huller regnes ikke
  for (let i = 1; i < t.p.length; i++) {
    const a = t.p[i - 1], b = t.p[i], h = (b[0] - a[0]) / 3600; if (h < 2.5 || h > 6.5) { prevPause = true; continue; }
    nAll++;
    const ml = (a[1] + b[1]) / 2, dn = (b[1] - a[1]) * 60, de = (b[2] - a[2]) * 60 * Math.cos(ml * R), v = Math.hypot(dn, de) / h, cog = (Math.atan2(de, dn) / R + 360) % 360;
    const pause = v < 0.8 || (b[3] != null && b[3] < 0.8) || (a[3] != null && a[3] < 0.8);
    if (pause || prevPause) { if (pause) nPause++; prevPause = pause; continue; }
    prevPause = false;
    const tm = (a[0] + b[0]) * 500, pi = nearP(ml, (a[2] + b[2]) / 2), iw = nearT(TW, tm), is = nearT(TS, tm);
    if (pi < 0 || iw < 0 || is < 0) { nNoWx++; continue; }
    const W = X.wind.p[pi], S = X.sea.p[pi], ws = W[wi('wind_speed_10m')][iw], wd = W[wi('wind_direction_10m')][iw], g = W[wi('wind_gusts_10m')][iw];
    const cv = S[si('ocean_current_velocity')][is], cd = S[si('ocean_current_direction')][is];
    if (ws == null || wd == null) { nNoWx++; continue; }
    const sys = [['wind_wave', 0], ['swell_wave', 1], ['secondary_swell_wave', 2]].map(([k]) => [S[si(k + '_height')][is], S[si(k + '_direction')][is], S[si(k + '_period')][is]]);
    const A = sys.filter(q => q[0] != null && q[1] != null), P = [];
    for (let x = 0; x < A.length; x++) for (let y = x + 1; y < A.length; y++) P.push(cl((Math.min(A[x][0], A[y][0]) - 0.8) / 0.8) * cl((an2(A[x][1], A[y][1]) - 40) / 50));
    P.sort((x, y) => y - x); const s = Math.min(1, (P[0] || 0) + 0.5 * (P[1] || 0));
    const tail = ws * Math.cos((wd + 180 - cog) * R), ck = cv == null || cd == null ? null : cv / 1.852, ctail = ck == null ? 0 : ck * Math.cos((cd - cog) * R);
    obs.push({ m: +t.m, t: b[0], v: r2(v), cog: Math.round(cog), ws: r2(ws), wd, g, tail: r2(tail), cur: r2(ck), cd, ctail: r2(ctail), s: r2(s), hs: S[si('wave_height')][is], sys });
  }
}

// 2. mindste kvadraters metode med en rofart pr. baad
function ols(rows, cols) { // rows: [{y, x:[...]}]
  const n = rows.length, k = cols; if (n <= k + 2) return null;
  const A = Array.from({ length: k }, () => Array(k).fill(0)), bv = Array(k).fill(0);
  for (const r of rows) for (let i = 0; i < k; i++) { bv[i] += r.x[i] * r.y; for (let j = 0; j < k; j++) A[i][j] += r.x[i] * r.x[j]; }
  const M = A.map((row, i) => row.concat(Array.from({ length: k }, (_, j) => i == j ? 1 : 0)));
  for (let i = 0; i < k; i++) { let p = i; for (let j = i + 1; j < k; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; if (Math.abs(M[p][i]) < 1e-9) return null;
    [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; for (let j = 0; j < 2 * k; j++) M[i][j] /= d;
    for (let j = 0; j < k; j++) if (j != i) { const f = M[j][i]; for (let c = 0; c < 2 * k; c++) M[j][c] -= f * M[i][c]; } }
  const inv = M.map(r => r.slice(k)), beta = inv.map(r => r.reduce((s, v, j) => s + v * bv[j], 0));
  let sse = 0; for (const r of rows) { const e = r.y - r.x.reduce((s, v, j) => s + v * beta[j], 0); sse += e * e; }
  const s2 = sse / (n - k); return { beta, se: inv.map((r, i) => Math.sqrt(Math.max(0, r[i] * s2))), rms: Math.sqrt(sse / n), n };
}
const boats = [...new Set(obs.map(o => o.m))].sort((a, b) => a - b), nb = boats.length, dum = o => boats.map(m => o.m == m ? 1 : 0);
const corr = (f, g) => { const n = obs.length; if (n < 3) return null; const mf = obs.reduce((s, o) => s + f(o), 0) / n, mg = obs.reduce((s, o) => s + g(o), 0) / n; let a = 0, b = 0, c = 0; for (const o of obs) { a += (f(o) - mf) * (g(o) - mg); b += (f(o) - mf) ** 2; c += (g(o) - mg) ** 2; } return b && c ? r2(a / Math.sqrt(b * c)) : null; };
// frit: rofart, krydssoe, vind og stroem. fast: stroemmen sat til 1:1 (fysisk forventning)
const fri = ols(obs.map(o => ({ y: o.v, x: dum(o).concat([o.s, o.tail, o.ctail]) })), nb + 3);
const fast = ols(obs.map(o => ({ y: o.v - o.ctail, x: dum(o).concat([o.s, o.tail]) })), nb + 2);
const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const pack = (f, hasA) => { if (!f) return null; const rb = f.beta.slice(0, nb), rbar = mean(rb), bs = f.beta[nb], K = f.beta[nb + 1];
  return { n: f.n, rms: r2(f.rms), rofart: boats.map((m, i) => ({ m, r: r2(rb[i]), se: r2(f.se[i]), n: obs.filter(o => o.m == m).length })),
    K: { v: r3(K), se: r3(f.se[nb + 1]) }, x: { v: r3(-bs / rbar), se: r3(f.se[nb] / rbar) }, a: hasA ? { v: r2(f.beta[nb + 2]), se: r2(f.se[nb + 2]) } : null }; };
const F = pack(fri, true), G = pack(fast, false);

// 3. maa motoren bruge tallene? Kun med nok rene maalinger, lille usikkerhed og tal inden for det rimelige.
let brug = null; const hvorfor = [];
if (!G) hvorfor.push('for faa rene maalinger (' + obs.length + ')');
else { if (G.n < 150) hvorfor.push('kun ' + G.n + ' rene maalinger (kraever 150)');
  if (!(G.K.se < 0.01)) hvorfor.push('vindskubbet er for usikkert (+/- ' + G.K.se + ')');
  if (!(G.x.se < 0.06)) hvorfor.push('krydssoe-tabet er for usikkert (+/- ' + G.x.se + ')');
  if (!(G.K.v >= 0.03 && G.K.v <= 0.10)) hvorfor.push('vindskubbet ' + G.K.v + ' ligger uden for 0,03-0,10');
  if (!hvorfor.length) brug = { K: G.K.v, x: Math.max(0, Math.min(0.35, G.x.v)) }; }

// 4. foelger baadene vinden? COG = (1-beta)*oensket kurs + beta*medvindsretning. beta maales som haeldningen af COG mod
//    medvindsretningen (vind over 12 kn, de seneste 6 doegn, en konstant pr. baad). Og: vindens skub paa tvaers af aksen mod maal.
const sgn = (a, b) => ((a - b + 540) % 360) - 180, tmax = obs.length ? Math.max(...obs.map(o => o.t)) : 0;
const betaFit = S => { const bs = [...new Set(S.map(o => o.m))], mu = {}; if (S.length < bs.length + 8) return null;
  bs.forEach(m => { const q = S.filter(o => o.m == m); mu[m] = [mean(q.map(o => sgn(o.wd + 180, 265))), mean(q.map(o => sgn(o.cog, 265)))]; });
  let sxy = 0, sxx = 0, sse = 0; for (const o of S) { const dx = sgn(o.wd + 180, 265) - mu[o.m][0], dy = sgn(o.cog, 265) - mu[o.m][1]; sxy += dx * dy; sxx += dx * dx; }
  if (!(sxx > 0)) return null; const b = sxy / sxx; for (const o of S) { const dx = sgn(o.wd + 180, 265) - mu[o.m][0], dy = sgn(o.cog, 265) - mu[o.m][1]; sse += (dy - b * dx) ** 2; }
  return { v: r2(b), se: r2(Math.sqrt(sse / Math.max(1, S.length - bs.length - 1) / sxx)), n: S.length }; };
const recent = obs.filter(o => o.ws > 12 && o.t > tmax - 6 * 86400);
const med = { alle: betaFit(recent), b26: betaFit(recent.filter(o => o.m == 26)) };
const AX = 265, cmp = (spd, to) => [spd * Math.cos((to - AX) * R), spd * Math.sin((to - AX) * R)];
const side = ols(obs.map(o => { const vx = cmp(o.v, o.cog)[1], wx = cmp(o.ws, o.wd + 180)[1], cx = o.cur == null ? 0 : cmp(o.cur, o.cd)[1]; return { y: vx, x: dum(o).concat([wx, cx]) }; }), nb + 2);
const tvaers = side ? { K: { v: r3(side.beta[nb]), se: r3(side.se[nb]) }, a: { v: r2(side.beta[nb + 1]), se: r2(side.se[nb + 1]) } } : null;
const spand = f => obs.length ? [r2(Math.min(...obs.map(f))), r2(Math.max(...obs.map(f)))] : null;
// PROG: hvor meget skal prognosen vaegte mod normal passatvind, maalt pr. doegn frem (1-7) paa de seneste 14 doegns vejr.
// For hvert doegn frem findes den vaegt w, der giver mindst fejl i w*prognose + (1-w)*normalvind (vektor, mindste kvadrater).
// Doegn 8-15 kan ikke maales (Open-Meteo gemmer kun 7 doegn tilbage) og fremskrives med den halve haeldning fra doegn 3-7 (bund 0,35).
const prog = (() => { try {
  const Pj = JSON.parse(fs.readFileSync('histpr.json', 'utf8')), RR = Math.PI / 180;
  const ipl = (x, t) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * Math.max(0, (x - a[0]) / (b[0] - a[0])); } return t[t.length - 1][1]; };
  const clim = (la, lo) => { const sp = ipl(la, [[14, 15], [18, 15], [20, 14], [22, 12.5], [24, 10.5], [26, 8.5]]), d = ipl(-lo, [[40, 75], [50, 82]]) * RR; return [-sp * Math.sin(d), -sp * Math.cos(d)]; };
  const vecOf = (sp, di) => sp == null || di == null ? null : [-sp * Math.sin(di * RR), -sp * Math.cos(di * RR)];
  const now = Date.now(), lead = [];
  for (const L of Pj.leads) { let num = 0, den = 0, sf = 0, sc = 0, n = 0;
    Pj.p.forEach((pt, pi) => { const c = clim(Pj.pts[pi][0], Pj.pts[pi][1]); if (!pt.s[L] || !pt.d[L]) return;
      Pj.t.forEach((tt, i) => { if (Date.parse(tt + ':00Z') > now) return; const o = vecOf(pt.s[0][i], pt.d[0][i]), f = vecOf(pt.s[L][i], pt.d[L][i]); if (!o || !f) return;
        const cf = [c[0] - f[0], c[1] - f[1]], co = [c[0] - o[0], c[1] - o[1]], fo = [f[0] - o[0], f[1] - o[1]];
        num += co[0] * cf[0] + co[1] * cf[1]; den += cf[0] * cf[0] + cf[1] * cf[1]; sf += fo[0] * fo[0] + fo[1] * fo[1]; sc += co[0] * co[0] + co[1] * co[1]; n++; }); });
    if (n >= 100 && den > 0) lead.push({ d: L, n, w: r2(Math.max(0, Math.min(1, num / den))), fejl: r2(Math.sqrt(sf / n)), normal: r2(Math.sqrt(sc / n)) }); }
  if (lead.length < 5) return { ok: false, hvorfor: 'for faa maalinger (' + lead.length + ' doegn frem)', hentet: Pj.hentet };
  const fit = lead.filter(x => x.d >= 3), mx = fit.reduce((a, x) => a + x.d, 0) / fit.length, my = fit.reduce((a, x) => a + x.w, 0) / fit.length;
  const slope = Math.min(0, fit.reduce((a, x) => a + (x.d - mx) * (x.w - my), 0) / Math.max(1e-9, fit.reduce((a, x) => a + (x.d - mx) * (x.d - mx), 0)));
  const last = lead[lead.length - 1], w = [];
  for (let k = 0; k <= 15; k++) { const m = lead.find(x => x.d == k); w.push(k == 0 ? 1 : m ? m.w : k < lead[0].d ? 1 : r2(Math.max(0.35, Math.min(last.w, last.w + slope / 2 * (k - last.d))))); }
  for (let k = 1; k <= 15; k++) w[k] = Math.min(w[k], w[k - 1]); // maa ikke stige med afstanden
  return { ok: true, hentet: Pj.hentet, punkter: Pj.pts.length, doegn: 14, lead, haeldning: r3(slope), maaltTil: last.d, w };
} catch (e) { return { ok: false, hvorfor: String(e.message).slice(0, 120) }; } })();
fs.writeFileSync('laer.json', JSON.stringify({ hentet: NOW, prog, hist: H.hentet, antal: { stykker: nAll, pauser: nPause, udenVejr: nNoWx, rene: obs.length },
  spand: { medvind: spand(o => o.tail), medstroem: spand(o => o.ctail), krydssoe: spand(o => o.s) },
  kor: { vind_krydssoe: corr(o => o.tail, o => o.s), vind_stroem: corr(o => o.tail, o => o.ctail) },
  fri: F, fast: G, med, tvaers, brug, hvorfor, motor: { K: 0.065, x: 0.35 }, obs }));
console.log('laer.json:', obs.length, 'rene maalinger af', nAll, '(pauser', nPause + ', uden vejr', nNoWx + ')');
if (G) console.log('stroem 1:1 -> K', G.K.v, '+/-', G.K.se, '| krydssoe-tab', G.x.v, '+/-', G.x.se, '| rofart', G.rofart.map(b => b.m + ':' + b.r).join(' '), '| rms', G.rms);
if (F) console.log('frit    -> K', F.K.v, '+/-', F.K.se, '| krydssoe-tab', F.x.v, '+/-', F.x.se, '| stroem a', F.a.v, '+/-', F.a.se);
console.log('foelger vinden: alle', JSON.stringify(med.alle), '| baad 26', JSON.stringify(med.b26), '| skub paa tvaers', JSON.stringify(tvaers));
console.log(brug ? 'motoren maa bruge: ' + JSON.stringify(brug) : 'motoren beholder sine tal: ' + hvorfor.join('; '));
