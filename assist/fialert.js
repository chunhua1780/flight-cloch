/* Flight Assist 提醒（和手机 Panel 一样）：进入区域 / 国家 / 管制区时弹出要做的事
   · 区域提醒：你的 Flight Intelligence 数据库（审核过、在有效期内的），按前方航路 × 时间 × 高度
   · 提醒规则（rule）：进入前 / 进入时 / 区内每 n 分钟 / 离开前…… 以及起飞后、落地前这类按航班阶段的
   · 程序类（proc）：起飞前 / 起飞后 / 落地前，按起降机场和经过的管制区
   · 国家应急程序（WAC）：进入一个新国家的第一个管制区前 25 分钟出现，到进入后 10 分钟
   新出现的卡片闪动 + 响一声（警告：三声，每 2 分钟一次，直到确认）。✓ 确认后这一班不再弹
   用主页面的全局：S, th, tt, esc, hmZ, dur, atP, posAt, firLegs, FIRB, inRing, FIRALIAS, openFir, toast, clockUrl, $, LANG */
(function () {
  'use strict';
  const lsGet = k => { try { return localStorage.getItem('fa.' + k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem('fa.' + k, v); } catch (e) {} };
  const MIN = 60e3, rad = Math.PI / 180;
  const gcNm = (a, b) => { const x = Math.sin((b[0] - a[0]) * rad / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2; return 3440 * 2 * Math.asin(Math.min(1, Math.sqrt(x))); };
  let DB = null; try { DB = JSON.parse(lsGet('fidb') || 'null'); } catch (e) {}
  let busy = false, lastCalc = 0, lastSig = '', OUT = [], FLASHED = {}, BEEPED = {}, SPAN = {}, spanKey = '';

  // ---------- 数据库：有网时从后台取（和 data.html / fi.html 同一份，存在 iPad 上） ----------
  async function sync(force) {
    if (busy || !navigator.onLine || !lsGet('key')) return;
    if (!force && Date.now() - +(lsGet('fit') || 0) < 3 * 3600e3) return;
    busy = true;
    try { const r = await fetch(clockUrl() + '?k=' + encodeURIComponent(lsGet('key')), { method: 'POST', body: JSON.stringify({ action: 'figet' }) });
      const j = JSON.parse(await r.text()); if (j && j.ok && j.db) { DB = j.db; try { lsSet('fidb', JSON.stringify(DB)); } catch (e) {} lsSet('fit', String(Date.now())); SPAN = {}; spanKey = ''; } } catch (e) {}
    busy = false;
  }

  // ---------- 声音 ----------
  let AC = null;
  function beep(n, hi) {
    if (lsGet('snd') === 'off') return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      for (let i = 0; i < n; i++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .32; o.frequency.value = hi ? 1250 : 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .25); } } catch (e) {}
  }

  // ---------- 几何 ----------
  const usable = (x, t) => x.kind !== 'wpt' && x.status === 'approved' && !(x.to && Date.parse(x.to) < t) && !(x.from && Date.parse(x.from) > t + 864e5);
  const activeAt = (x, t) => !(x.to && Date.parse(x.to) < t) && !(x.from && Date.parse(x.from) > t);
  const BOUNDARY = /^(FIR|UIR|CTA|TMA)$/;
  const alias = c => (typeof FIRALIAS !== 'undefined' && FIRALIAS[c]) || c;
  const G = {};
  function firRings(code) { if (typeof FIRB === 'undefined' || !FIRB || !code) return null; let F = FIRB.filter(f => f.id === code); if (!F.length) F = FIRB.filter(f => f.id === alias(code)); return F.length ? [].concat.apply([], F.map(f => f.rings)) : null; }
  function geom(x) {
    if (G[x.id]) return G[x.id]; let R = null;
    if (x.poly && x.poly.length >= 3) R = [x.poly.map(p => [p[1], p[0]])];
    else if (x.circle && x.circle.nm) { const c = x.circle, p = []; for (let a = 0; a < 360; a += 10) p.push([c.lon + c.nm / 60 * Math.sin(a * rad) / Math.cos(c.lat * rad), c.lat + c.nm / 60 * Math.cos(a * rad)]); R = [p]; }
    else if (x.firOnly) R = (x.firs || []).length ? [].concat.apply([], x.firs.map(c => firRings(c) || [])) : firRings(x.fir);
    if (!R || !R.length) return null;
    const bb = [180, 90, -180, -90]; R.forEach(r => r.forEach(([a, b]) => { bb[0] = Math.min(bb[0], a); bb[1] = Math.min(bb[1], b); bb[2] = Math.max(bb[2], a); bb[3] = Math.max(bb[3], b); }));
    return (G[x.id] = { R, bb });
  }
  const inG = (g, lat, lon) => !(lon < g.bb[0] || lon > g.bb[2] || lat < g.bb[1] || lat > g.bb[3]) && g.R.some(r => inRing(lon, lat, r));
  // 按计划的高度剖面（大概）：爬升 ~2000 ft/min 到巡航高度，落地前 30 分钟开始下降
  function cruiseFt() { const m = /(\d{3})/.exec((S.ofp.times && S.ofp.times.plndFl) || ''); return m ? +m[1] * 100 : 35000; }
  const altAt = m => { const tr = S.ofp.times.trip || 0, cr = cruiseFt(); return Math.max(0, Math.min(cr, m * 1800, (tr - m) * 1200)); };
  // 航路上的 FIR（OFP 的 + 边界库补的）：进出的计划分钟
  function firSpans(codes) { const out = []; (typeof firLegs === 'function' ? firLegs() : []).forEach(l => { if (codes.some(c => c === l.code || alias(c) === alias(l.code) || (l.nc && alias(c) === l.nc))) out.push([l.from, l.to]); }); return out; }
  // 一个区域：这条航线什么时候在里面（计划分钟，按高度过滤；可能进出几次）
  function spans(x) {
    if (SPAN[x.id] !== undefined) return SPAN[x.id];
    const W = x.where || x, tr = S.ofp.times.trip || 0, lo = (+x.lower || 0) - 1000, hi = (x.upper ? +x.upper : 99999) + 1000;
    let sp = [];
    const firs = (W.firs || []).concat(W.fir ? [W.fir] : []);
    if (firs.length && !(W.poly || []).length && !W.circle) sp = firSpans(firs);
    if (!sp.length) { const g = geom(Object.assign({ firOnly: !!firs.length }, x, { poly: W.poly || x.poly, circle: W.circle || x.circle, fir: W.fir || x.fir, firs: W.firs || x.firs }));
      if (g) { let a = null; for (let m = 0; m <= tr; m++) { const p = (posAt(m) || {}).pos, al = altAt(m), inn = p && inG(g, p[0], p[1]) && al >= lo && al <= hi;
        if (inn && a === null) a = m; if (!inn && a !== null) { sp.push([a, m]); a = null; } } if (a !== null) sp.push([a, tr]); } }
    return (SPAN[x.id] = sp.length ? sp : null);
  }
  const icaoIn = (c, list) => !!c && (list || []).some(p => c.indexOf(p) === 0);
  function procMatch(T) {
    if (!T || typeof T !== 'object') return false; const o = S.ofp.flight, F = (S.ofp.firs || []).map(f => f.code);
    if (T.dep && !icaoIn(o.dep, T.dep)) return false; if (T.arr && !icaoIn(o.arr, T.arr)) return false;
    if (T.arrExclude && icaoIn(o.arr, T.arrExclude)) return false; if (T.depExclude && icaoIn(o.dep, T.depExclude)) return false;
    if (T.route && !F.some(f => icaoIn(f, T.route) || icaoIn(alias(f), T.route))) return false;
    return !!(T.dep || T.arr || T.route);
  }

  // ---------- 算出现在要显示的提醒 ----------
  const PH = { before_std: ['起飞前', 'before STD'], after_takeoff: ['起飞后', 'after T/O'], top_of_climb: ['爬升顶点', 'at TOC'], before_tod: ['下降前', 'before TOD'], before_landing: ['落地前', 'before landing'], after_landing: ['落地后', 'after landing'], before_entry: ['进入前', 'before entry'], on_entry: ['进入时', 'on entry'], after_entry: ['进入后', 'after entry'], every: ['区内每', 'every'], before_exit: ['离开前', 'before exit'], on_exit: ['离开时', 'on exit'] };
  const AREA = /^(before_entry|on_entry|after_entry|every|before_exit|on_exit)$/;
  function calc(now, el) {
    const o = S.ofp, out = [], tr = o.times.trip || 0, air = el > 0 && el < tr, ph = el <= 0 ? 0 : el < tr ? 1 : 2;   // 没填 ATD 就按计划时间
    const items = (DB && DB.items) || [];
    // 1) 区域
    items.forEach(x => {
      if (x.kind === 'rule' || x.kind === 'proc' || x.kind === 'notam' || !usable(x, now) || (BOUNDARY.test(x.type) && !x.msg && !x.msgEn)) return;
      if (!(x.poly || x.circle || x.fir || (x.firs || []).length)) return;
      const sp = spans(x); if (!sp || ph === 2) return;
      const inS = sp.find(s => el >= s[0] && el <= s[1]);
      if (inS && air && activeAt(x, now)) { out.push({ x, id: x.id, when: tt('已在区内', 'INSIDE'), lv: x.level || 'caution' }); return; }
      const nx = sp.find(s => s[0] > el); if (!nx) return;
      const dm = nx[0] - Math.max(0, el), p0 = (posAt(Math.max(0, el)) || {}), p1 = (posAt(nx[0]) || {}), nm = p0.dist != null && p1.dist != null ? p1.dist - p0.dist : 1e9;
      if (dm <= (x.alertMin || 0) || nm <= (x.alertNm || 0)) out.push({ x, id: x.id, when: Math.round(dm) + ' min · ' + Math.round(nm) + ' NM', lv: x.level || 'caution' });
    });
    // 2) 提醒规则
    items.forEach(x => {
      if (x.kind !== 'rule' || !usable(x, now) || !(x.steps || []).length) return;
      const W = x.where || {}, areaR = W.fir || (W.firs || []).length || (W.poly || []).length >= 3 || W.circle;
      if ((W.dep || W.arr || W.route) && !procMatch({ dep: W.dep, arr: W.arr, route: W.route, arrExclude: W.arrExclude, depExclude: W.depExclude })) return;
      const sp0 = areaR ? spans({ id: 'r:' + x.id, where: W, lower: x.lower, upper: x.upper }) : null; if (areaR && !sp0) return;
      const off = atP(0), on = atP(tr);
      (sp0 || [null]).forEach((ab, si) => x.steps.forEach((st, i) => {
        if (si > 0 && !AREA.test(st.when)) return;
        const m = +st.min || 0; let T = null, show = (st.show || 15) * MIN, tag = '';
        if (AREA.test(st.when)) { if (!ab) return; const tA = atP(ab[0]), tB = atP(ab[1]);
          if (st.when === 'before_entry') { if (st.nm) { const dA = (posAt(ab[0]) || {}).dist || 0; let mm = ab[0]; while (mm > 0 && dA - ((posAt(mm) || {}).dist || 0) < st.nm) mm--; T = atP(mm); } else T = tA - m * MIN; }
          else if (st.when === 'on_entry') T = tA; else if (st.when === 'after_entry') T = tA + m * MIN;
          else if (st.when === 'every') { if (now < tA || now > tB || !m) return; const k = Math.floor((now - tA) / (m * MIN)); T = tA + k * m * MIN; show = m * MIN; tag = '.' + k; }
          else if (st.when === 'before_exit') T = tB - m * MIN; else if (st.when === 'on_exit') T = tB;
        } else {
          if (st.when === 'before_std') T = (o.times.std || off) - m * MIN; else if (st.when === 'after_takeoff') T = off + m * MIN; else if (st.when === 'top_of_climb') T = off + (20 + m) * MIN;
          else if (st.when === 'before_tod') T = on - (30 + m) * MIN; else if (st.when === 'before_landing') T = on - m * MIN; else if (st.when === 'after_landing') T = on + m * MIN; else return;
          if (/^(after_takeoff|top_of_climb|before_tod|before_landing)$/.test(st.when) && ph !== 1) return;
        }
        if (T === null || now < T || now >= T + show) return;
        const lab = (PH[st.when] ? tt(PH[st.when][0], PH[st.when][1]) : st.when) + (st.when === 'every' ? ' ' + m + ' min' : st.nm ? ' ' + st.nm + ' NM' : m ? ' ' + m + ' min' : '');
        out.push({ x: Object.assign({}, x, { msg: st.zh || st.en, msgEn: st.en || st.zh, actions: (st.do || []).length ? st.do : [] }), id: 'rule:' + x.id + '.' + i + (si ? '.s' + si : '') + tag, when: lab, lv: st.level || x.level || 'caution' });
      }));
    });
    // 3) 程序类：起飞前 / 起飞后 / 落地前
    items.forEach(x => {
      if (x.kind !== 'proc' || x.trigger === 'timeline' || x.trigger === 'gnss' || !usable(x, now) || !activeAt(x, now) || !procMatch(x.trigger)) return;
      const P = x.phases || [], toStd = ((o.times.std || 0) - now) / MIN, d = P.find(q => q.key === 'dep'), t = P.find(q => q.key === 'toc'), a = P.find(q => q.key === 'dest' || q.key === 'arr');
      let p = null, lab = '';
      if (d && ph === 0 && toStd <= (d.before || 9999)) { p = d; lab = tt('起飞前', 'Before departure'); }
      else if (t && ph === 1 && el < 60) { p = t; lab = tt('起飞后', 'After take-off'); }
      else if (a && ph === 1 && tr - el <= (a.before || 100)) { p = a; lab = tt('落地前 ', 'Before landing ') + dur(tr - el); }
      if (!p) return;
      out.push({ x: Object.assign({}, x, { msg: (p.zh ? p.zh + '：' : '') + (x.msg || ''), msgEn: (p.en ? p.en + ': ' : '') + (x.msgEn || ''), actions: p.steps || x.actions || [] }), id: 'proc:' + x.id + '.' + p.key, when: lab, lv: x.level || 'caution' });
    });
    // 4) 国家应急程序：进入一个新国家前 25 分钟 → 进入后 10 分钟
    if (window.WAC && WAC.has() && ph !== 2 && typeof firLegs === 'function') {
      const seen = {}; firLegs().slice().sort((a, b) => a.from - b.from).forEach(l => (WAC.country(l.code) || []).forEach(c => {
        if (seen[c.n]) return; seen[c.n] = 1; const dt = l.from - Math.max(0, el);
        if (dt > 25 || dt < -10 || (ph === 0 && l.from > 25)) return;
        const tops = (c.t || []).filter(t => t.x).map(t => t.h);
        out.push({ x: { id: 'wac:' + c.n, name: '🌐 ' + c.n + tt(' 应急程序', ' contingency'), msg: tt('进入 ', 'Entering ') + l.code + (tops.length ? ' · ' + tops.slice(0, 4).join(' · ') : ' · CRAR ' + (c.crar || '')), actions: [] }, id: 'wac:' + c.n, when: dt > 0 ? Math.round(dt) + ' min' : tt('已进入', 'entered'), lv: 'info', fir: l.code });
      }));
    }
    const R = { warning: 3, caution: 2, info: 1 };
    return out.sort((a, b) => (R[b.lv] || 0) - (R[a.lv] || 0));
  }

  // ---------- 卡片 ----------
  const flKey = () => S.ofp.flight.no + S.ofp.flight.date;
  const ackK = a => 'fiack.' + flKey() + '.' + a.id + '.' + (a.x.ver || 0);
  function card(list) {
    let el = $('fial');
    if (!el) { el = document.createElement('div'); el.id = 'fial'; $('wwarn').parentNode.appendChild(el);
      el.addEventListener('click', ev => { const b = ev.target.closest('[data-ack]'); if (b) { ev.stopPropagation(); lsSet(b.dataset.ack, String(Date.now())); lastSig = ''; tick(true); return; }
        const f = ev.target.closest('[data-fir]'); if (f && typeof openFir === 'function') openFir(f.dataset.fir); }); }
    const ww = $('wwarn'); el.style.top = Math.max(58, ww && ww.offsetHeight ? ww.offsetTop + ww.offsetHeight + 8 : 0) + 'px';   // 预览条下面
    const live = list.filter(a => !lsGet(ackK(a)));
    const h = live.slice(0, 4).map(a => { const x = a.x, txt = LANG === 'en' ? (x.msgEn || x.msg) : (x.msg || x.msgEn), acts = (x.actions || []).filter(t => t && (t.zh || t.en));
      return '<div class="fia ' + a.lv + (FLASHED[a.id] && Date.now() - FLASHED[a.id] < 15000 ? ' fl' : '') + '"' + (a.fir ? ' data-fir="' + esc(a.fir) + '"' : '') + '><div class="ft"><b>' + (a.lv === 'warning' ? '⛔ ' : a.lv === 'caution' ? '⚠︎ ' : 'ⓘ ') + esc(x.name || '') + '</b><span>' + esc(a.when || '') + '</span></div>'
        + (txt ? '<div class="fm">' + esc(txt) + (LANG === 'both' && x.msgEn && x.msg && x.msgEn !== x.msg ? '<small>' + esc(x.msgEn) + '</small>' : '') + '</div>' : '')
        + (acts.length ? '<ol>' + acts.slice(0, 6).map(t => '<li>' + esc(LANG === 'en' ? (t.en || t.zh) : (t.zh || t.en)) + '</li>').join('') + '</ol>' : '')
        + '<div class="fb">' + (a.fir ? '<span class="fd">' + tt('点开看全文', 'tap for details') + '</span>' : '') + '<button data-ack="' + esc(ackK(a)) + '">✓ ' + tt('确认', 'ACK') + '</button></div></div>'; }).join('')
      + (live.length > 4 ? '<div class="fmore">+' + (live.length - 4) + '</div>' : '');
    if (el.innerHTML !== h) el.innerHTML = h;
    el.style.display = h ? 'flex' : 'none';
    return live;
  }

  function tick(force) {
    if (!S.ofp || !S.pts || !S.pts.length) { const e = $('fial'); if (e) e.style.display = 'none'; return; }
    const pv = S.drag != null, el = S.elView != null ? S.elView : 0, now = pv ? atP(el) : Date.now() + (S.sim || 0);
    const k = flKey() + '|' + (S.ofp.flight.ofpn || '') + '|' + (DB ? DB.v || DB.t || 0 : 0) + '|' + !!(typeof FIRB !== 'undefined' && FIRB);
    if (k !== spanKey) { spanKey = k; for (const q in SPAN) delete SPAN[q]; for (const q in G) delete G[q]; }
    if (!force && Date.now() - lastCalc < 5000 && !pv) { card(OUT); return; }
    lastCalc = Date.now(); OUT = calc(now, el);
    const live = card(OUT), sig = live.map(a => a.id).join(',');
    if (!pv && !S.demo) live.forEach(a => {
      if (!FLASHED[a.id]) { FLASHED[a.id] = Date.now(); if (a.lv !== 'info') beep(a.lv === 'warning' ? 3 : 1, a.lv === 'warning'); setTimeout(() => card(OUT), 15500); }
      else if (a.lv === 'warning' && Date.now() - (BEEPED[a.id] || FLASHED[a.id]) > 115e3) { BEEPED[a.id] = Date.now(); beep(3, true); }
    });
    lastSig = sig;
  }

  setTimeout(() => sync(), 4000); setInterval(() => sync(), 30 * 60e3);
  window.FIA = { tick, sync, beep, _calc: () => OUT, _db: () => DB };
})();
