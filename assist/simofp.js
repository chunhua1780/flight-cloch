/* 模拟机 OFP：常常不完整（缺航路点坐标、油量表、日期乱）。
 * 先用普通解析器读；读不出或缺东西时，把原文交给自己的后台 AI（action simofp）整理，补齐后按普通 OFP 载入，标成 🎓 SIM。
 * 只用原文里有的数据；坐标原文没有的，用机场数据库补起降机场，航路点没坐标就不画。 */
(function () {
  'use strict';
  const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
  const hm = s => { const m = /^(\d{1,2}):?(\d{2})$/.exec(String(s || '').trim()); return m ? +m[1] * 60 + +m[2] : null; };
  const num = v => v == null || v === '' || isNaN(+v) ? null : +v;
  const isSimName = s => /\bSIM\b|SIMULATOR|\bFFS\b|LOFT/i.test(String(s || ''));
  // 缺东西：读不出、航路点太少、一半以上没坐标、没有航程油
  const incomplete = r => !r || !r.ok || (r.navlog || []).length < 3 || Object.keys(r.fixes || {}).length < (r.navlog || []).length * 0.5 || !(r.fuel && r.fuel.trip && r.fuel.trip.fuel);
  function apLL(icao) { try { if (typeof apPos === 'function') { const p = apPos(icao); if (p) return [p[0], p[1]]; } if (typeof S !== 'undefined' && S.AP && S.AP[icao]) { const a = S.AP[icao]; if (a.pos) return a.pos; if (a.lat != null) return [a.lat, a.lon]; if (Array.isArray(a) && a.length > 2) return [a[1], a[2]]; } } catch (e) {} return null; }
  function build(d, r0) {
    const base = r0 && r0.ok ? r0 : { pv: (window.OFP && OFP.PV) || 0, ok: true, flight: {}, route: '', times: {}, navlog: [], fixes: {}, alternates: [], airports: {}, notams: {}, warnings: [], fuel: {}, weights: {}, dispatch: [], dp: [], firs: [], firNames: {} };
    const r = JSON.parse(JSON.stringify(base)), F = d.flight || {}, T = d.times || {}, f = r.flight;
    ['no', 'cs', 'date', 'dep', 'arr', 'depIata', 'arrIata', 'type', 'reg', 'depRwy', 'arrRwy', 'destAltn'].forEach(k => { if (!f[k] && F[k]) f[k] = String(F[k]).toUpperCase().trim(); });
    if (!f.ofpn && num(F.ofpn)) f.ofpn = num(F.ofpn);
    if (!f.no) f.no = 'SIM'; f.digits = f.digits || String(f.no).replace(/\D/g, ''); f.depIata = f.depIata || f.dep || ''; f.arrIata = f.arrIata || f.arr || '';
    const dm = /^(\d{1,2})([A-Z]{3})/.exec(f.date || ''), now = new Date();
    if (!f.dateUTC) f.dateUTC = dm && MON[dm[2]] != null ? Date.UTC(now.getUTCFullYear(), MON[dm[2]], +dm[1]) : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const t = r.times; if (!t.std) { const s = hm(T.std); t.std = s != null ? f.dateUTC + s * 60e3 : Math.round(Date.now() / 60e3) * 60e3; }
    if (!t.trip && hm(T.trip) != null) t.trip = hm(T.trip); if (!t.taxi && num(T.taxi)) t.taxi = num(T.taxi); if (!t.groundDist && num(T.groundDist)) t.groundDist = num(T.groundDist); if (!t.plndFl && T.plndFl) t.plndFl = String(T.plndFl);
    if (!r.route && d.route) r.route = String(d.route);
    // 航路点：普通解析读出的太少就用 AI 的
    const NL = (d.navlog || []).filter(w => w && w.id);
    if ((r.navlog || []).length < 3 && NL.length >= 2) {
      let last = 0; r.navlog = NL.map((w, i) => { const e = hm(w.eet); const tt = e != null ? e : (i === 0 ? 0 : null); if (tt != null) last = tt; return { id: String(w.id).toUpperCase().trim(), t: tt, dist: num(w.dist), awy: w.awy || null, ai: 1 }; });
      // 没有时间的点：按距离 / 位置均匀插值
      const N = r.navlog, tr = t.trip || last || N.length * 10; N.forEach((w, i) => { if (w.t == null) { let a = i - 1; while (a > 0 && N[a].t == null) a--; let b = i + 1; while (b < N.length && N[b].t == null) b++; const ta = a >= 0 && N[a].t != null ? N[a].t : 0, tb = b < N.length && N[b].t != null ? N[b].t : tr; w.t = Math.round(ta + (tb - ta) * (i - a) / (b - a)); } });
      if (!t.trip) t.trip = N[N.length - 1].t || tr;
    }
    NL.forEach(w => { const id = String(w.id).toUpperCase().trim(); if (!r.fixes[id] && num(w.lat) != null && num(w.lon) != null && Math.abs(w.lat) <= 90 && Math.abs(w.lon) <= 180) r.fixes[id] = [+w.lat, +w.lon]; });
    (r.navlog || []).forEach(w => { if (!r.fixes[w.id] && typeof llName === 'function') { const c = llName(w.id); if (c) r.fixes[w.id] = c; } });   // S13E100 / N2830E05030 这种名字本身就是坐标
    [f.dep, f.arr].concat((r.navlog || []).map(w => w.id)).forEach(id => { if (id && !r.fixes[id] && /^[A-Z]{4}$/.test(id)) { const p = apLL(id); if (p) r.fixes[id] = p; } });
    if (!t.sta && t.std && t.trip) t.sta = t.std + ((t.taxi || 0) + t.trip) * 60e3;
    // 油量、重量、备降场
    const FU = d.fuel || {}, fu = r.fuel = r.fuel || {}, ff = (k, x) => { if (!(fu[k] && fu[k].fuel) && num(FU[k])) fu[k] = Object.assign({ fuel: num(FU[k]) }, x || {}); };
    ff('trip', { time: t.trip || null }); ff('cont'); ff('altn', { icao: f.destAltn || null }); ff('frsv'); ff('extra'); ff('taxi', { time: t.taxi || null }); ff('tof'); ff('ramp'); if (!fu.reason && FU.reason) fu.reason = String(FU.reason);
    const W = d.weights || {}, ww = r.weights = r.weights || {}; [['ezfw', 'mzfw'], ['etow', 'mtow'], ['elwt', 'mlwt']].forEach(([a, b]) => { if (!ww[a] && num(W[a]) && num(W[b])) ww[a] = [num(W[a]), num(W[b])]; });
    if (!(r.alternates || []).length && (d.alternates || []).length) r.alternates = d.alternates.filter(a => a && /^[A-Z]{4}$/.test(String(a.icao || '').toUpperCase())).map(a => ({ icao: String(a.icao).toUpperCase(), dist: num(a.dist), time: num(a.time), fuel: num(a.fuel) }));
    if ((d.notes || []).length) r.dispatch = (r.dispatch || []).concat(d.notes.map(String).slice(0, 8));
    r.sim = 1; f.sim = 1; r.warnings = (r.warnings || []).concat(['SIM OFP: AI']);
    return r;
  }
  async function fix(text, r0) {
    const key = typeof lsGet === 'function' && lsGet('key'); if (!navigator.onLine) throw new Error(typeof tt === 'function' ? tt('需要联网让 AI 整理', 'Needs internet for the AI') : 'offline');
    if (!key) throw new Error(typeof tt === 'function' ? tt('还没连上后台（口令 / Google 登录）', 'Not connected to the backend') : 'no key');
    const u = clockUrl() + '?k=' + encodeURIComponent(key), ask = async () => { const t = await (await fetch(u, { method: 'POST', body: JSON.stringify({ action: 'simofp', text: text.slice(0, 250000) }) })).text(); try { return JSON.parse(t); } catch (e) { return null; } };
    let j = await ask();
    if (!j || (!j.ok && !j.d && /unknown|action|未知/i.test(String(j.error || '')))) {   // 后台还是旧版（不认识 simofp）：让它马上更新，再问一次
      try { await fetch(u, { method: 'POST', body: JSON.stringify({ action: 'reload' }) }); } catch (e) {}
      await new Promise(ok => setTimeout(ok, 4000)); j = await ask(); }
    if (!j) throw new Error(typeof tt === 'function' ? tt('后台还没更新到新版（约 1 小时内自动更新），请稍后再点「再试一次」', 'Backend not updated yet (updates within ~1 h) — try again later') : 'backend old');
    if (!j.ok || !j.d) throw new Error(j.error || 'AI');
    return build(j.d, r0);
  }
  window.SIMOFP = { fix, build, incomplete, isSimName };
})();
