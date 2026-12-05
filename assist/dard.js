/* 喜马拉雅山区飘降 / 释压逃逸航路（NH DARD）
   · 数据：私有仓库 flight-box/fidata/dard.json（公司图表资料，不放公开仓库），有网时取一次，存在 iPad 上离线用
   · 按 OFP 航路找出经过的走廊和决策点（DP）：DP 在航路上 → 用航路距离（精确）；GOT30 这类「基准点 + 距离」的点按航路算
   · 飞机（实际位置或拖动预览）在走廊里：没过 DP → 掉头那一侧的逃逸航路；过了 DP → 前方那一侧。适用的那组在地图上闪动、流动
   · 只是提示，以公司图表和 FMS 里的 ESCRT 航路为准
   用主页面的全局：S, map, L, th, esc, hmZ, atP, lsGet, lsSet, toast, $ */
(function () {
  'use strict';
  const lsGet = k => { try { return localStorage.getItem('fa.' + k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem('fa.' + k, v); } catch (e) {} };
  const R = 3440.065, rad = x => x * Math.PI / 180;
  const gc = (a, b) => { const p1 = rad(a[0]), p2 = rad(b[0]), dl = rad(b[1] - a[1]); return 2 * R * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2)); };
  const COL = ['#ff5d55', '#3fcf7f', '#6fb4ff', '#f3b13c', '#e26bff', '#4dd8d0', '#ff8fb1', '#c3e04a'];
  // 高度颜色：一万英尺以下绿色；一万英尺以上都是红色，越高越深（浅红 → 红 → 深红）
  const RED = ft => { const k = Math.max(0, Math.min(1, (ft - 10000) / 18000)); return 'hsl(0,' + Math.round(100 - k * 10) + '%,' + Math.round(80 - k * 58) + '%)'; };
  const TC = fl => fl == null ? '#8d9ab3' : fl * 100 >= 10000 ? RED(fl * 100) : '#30d158';
  const flc = TC;
  const KEY = [[10000, '10k'], [14000, '14k'], [18000, '18k'], [22000, '22k'], [28000, '28k']];
  let lastUse = '', D = null, RT = null, LY = null, open = lsGet('dard.txt') === '1', vis = lsGet('dard.vis') !== '0', full = lsGet('dard.full') === '1', lastSig = '', busy = false;

  function load() { try { D = JSON.parse(lsGet('dard') || 'null'); } catch (e) { D = null; } return D; }
  async function sync(force) {
    if (busy || !navigator.onLine || !window.CLOUD || !CLOUD.gh) return;
    if (!force && Date.now() - +(lsGet('dard.t') || 0) < 6 * 36e5) return;
    busy = true;
    try { const r = await CLOUD.gh('fidata/dard.json'); if (r) { const t = await r.text(); const j = JSON.parse(t); if (j && j.corridors) { lsSet('dard', t); lsSet('dard.t', String(Date.now())); D = j; RT = null; route(); } } } catch (e) {}
    busy = false;
  }

  // 航路投影：点 → 沿航路距离 + 偏离航路多远
  function proj(p) {
    const P = S.pts; let best = null;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1].pos, b = P[i].pos, k = Math.cos(rad((a[0] + b[0]) / 2));
      const ax = a[1] * k, ay = a[0], bx = b[1] * k, by = b[0], px = p[1] * k, py = p[0];
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const f = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
      const q = [ay + dy * f, (ax + dx * f) / k], x = gc(p, q);
      if (!best || x < best.x) best = { x, dist: P[i - 1].dist + (P[i].dist - P[i - 1].dist) * f, pos: q };
    }
    return best;
  }
  function posAtDist(d) {
    const P = S.pts; if (!P.length) return null;
    for (let i = 1; i < P.length; i++) if (d <= P[i].dist) { const a = P[i - 1], b = P[i], f = (d - a.dist) / Math.max(1e-6, b.dist - a.dist); return [a.pos[0] + (b.pos[0] - a.pos[0]) * f, a.pos[1] + (b.pos[1] - a.pos[1]) * f]; }
    return P[P.length - 1].pos;
  }
  const onRoute = id => S.pts.find(p => p.id === id && !p.interp);
  // 一个点的坐标：OFP 精确 > 数据库（ofp / apt / nav / fix13 / calc / est）
  function fx(id) {
    const o = S.ofp, w = onRoute(id); if (w) return { pos: w.pos, q: 'ofp', dist: w.dist };
    if (o && o.fixes && o.fixes[id]) return { pos: o.fixes[id], q: 'ofp' };
    if (typeof apPos === 'function' && /^[A-Z]{4}$/.test(id)) { try { const a = apPos(id); if (a) return { pos: a, q: 'apt' }; } catch (e) {} }
    const f = D.fixes[id]; return f ? { pos: [f[0], f[1]], q: f[2] } : null;
  }
  // DP 在航路上的位置
  function dpOnRoute(id) {
    const w = onRoute(id); if (w) return { dist: w.dist, pos: w.pos, exact: 1 };
    const al = D.along && D.along[id];
    if (al) { const b = onRoute(al[0]); const t = al.slice(2).map(onRoute).find(Boolean);
      if (b && t) { const d = b.dist + (t.dist > b.dist ? 1 : -1) * al[1]; return { dist: d, pos: posAtDist(d), exact: 1 }; } }
    const f = fx(id); if (!f) return null;
    const p = proj(f.pos); return p && p.x < 15 ? { dist: p.dist, pos: p.pos, exact: 0 } : null;
  }

  // 这条航路经过的走廊 / DP（换 OFP 时算一次）
  function build() {
    RT = []; if (!D || !S.ofp || S.pts.length < 2) return;
    D.corridors.forEach(c => {
      const names = new Set(); c.airways.forEach(s => s.split(/\s+/).forEach(t => { if (t !== 'DCT' && !/^[A-Z]{1,2}\d{1,3}$/.test(t)) names.add(t); }));
      c.dps.forEach(d => { names.add(d.id); d.mea.forEach(m => m.path.forEach(p => p.split('/').forEach(x => names.add(x)))); });
      const ds = []; c.dps.forEach(d => { const r = dpOnRoute(d.id); if (r) ds.push(Object.assign({ d, c }, r)); });
      if (!ds.length) return;
      // 走廊在航路上的范围：走廊里出现在航路上的点（航路名两端、剖面里的点）
      const hits = [...names].map(onRoute).filter(Boolean).map(w => w.dist).concat(ds.map(x => x.dist));
      let a = Math.min(...hits), b = Math.max(...hits); if (b - a < 60) { a -= 150; b += 150; }
      // 逃逸航路分成「掉头」（第一个点在 DP 后方）和「继续」（前方）
      ds.forEach(x => {
        x.esc = Array.isArray(x.d.esc) ? x.d.esc.map((e, i) => {
          const pts = e.seq.map(w => Object.assign({}, w, fx(w.id) || {}));
          const f = pts.find(w => w.pos && w.id !== x.d.id); let side = 'unk';
          if (f) { const p = f.dist != null ? { dist: f.dist } : proj(f.pos); if (p) side = p.dist < x.dist - 2 ? 'back' : p.dist > x.dist + 2 ? 'fwd' : 'unk'; }
          return Object.assign({}, e, { pts, side, col: COL[i % COL.length] });
        }) : [];
        // 「180 度转弯要向西」这类限制：两点之间
        const m = /between (\w+) and (\w+)/i.exec(c.note || '');
        if (m) { const p1 = dpOnRoute(m[1]), p2 = dpOnRoute(m[2]), ds2 = [p1, p2].filter(Boolean).map(q => q.dist);   // 宁可多提醒：从前一个点前 30 NM 到走廊末端
          x.turn = { a: ds2.length ? Math.min(...ds2) - 30 : a, b: Math.max(b, ...ds2), txt: c.note }; }
      });
      const score = [...names].filter(n => onRoute(n)).length;
      RT.push({ c, a, b, score, ds: ds.sort((p, q) => p.dist - q.dist) });
    });
    // 同一个 DP 出现在几张图里（例如 GOT30：J131 和 G325）：留和这条航路共同点最多的那张
    const best = {}; RT.forEach(r => r.ds.forEach(x => { const k = x.d.id; if (!best[k] || r.score > best[k].score) best[k] = r; }));
    RT.forEach(r => { r.ds = r.ds.filter(x => best[x.d.id] === r); });
    RT = RT.filter(r => r.ds.length).sort((p, q) => p.a - q.a);
  }

  // 现在（或预览位置）应该看哪个 DP、用哪一组
  function state() {
    const cur = S.cur; if (!RT || !RT.length || !cur) return null;
    const x = cur.dist || 0, NEAR = 300;
    const all = [].concat(...RT.map(r => r.ds)).sort((p, q) => p.dist - q.dist);
    const nx = all.find(d => d.dist > x), last = [...all].reverse().find(d => d.dist <= x);
    // 前面的 DP（没过 → 用它「掉头」那组）和刚过的 DP（过了 → 用它「继续」那组）：两个都有就用近的那个
    const c = [];
    if (nx && nx.dist - x <= NEAR && nx.esc.some(e => e.side === 'back')) c.push({ dp: nx, side: 'back', d: nx.dist - x });
    if (last && x - last.dist <= NEAR && last.esc.some(e => e.side === 'fwd')) c.push({ dp: last, side: 'fwd', d: x - last.dist });
    if (!c.length && nx && nx.dist - x <= NEAR / 2) c.push({ dp: nx, side: 'back', d: nx.dist - x });   // 前面的 DP 只有「继续」那组：也提前显示
    c.sort((p, q) => p.d - q.d);
    if (!c.length) return { mode: 'out', next: nx, x, all };
    return { mode: 'in', r: { c: c[0].dp.c }, nx, last, use: c[0], alt: c[1], x, all, next: nx };
  }

  // ---------- 地图 ----------
  // 地形颜色：这一段至少要保持的高度（两端 FLxxxA 取大）
  // 每一段的最低高度：图上的 MEA（profile_mea）和 FMS 逃逸航路的 FLxxxA，取大的那个 = 最低能下降到的高度
  function meaMap(d) {
    const m = {};
    (d.mea || []).forEach(r => { if (!r.ft) return; const ps = r.path.map(p => String(p).split('/'));
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) ps[i].forEach(a => ps[j].forEach(b => { [a + '|' + b, b + '|' + a].forEach(k => { m[k] = Math.max(m[k] || 0, r.ft); }); })); });
    return m;
  }
  function legMin(M, a, b, fa, fb) {
    const mea = (a && b && M[a + '|' + b]) || 0, fl = Math.max(fa || 0, fb || 0) * 100;
    return { ft: Math.max(mea, fl) || null, mea, fl };
  }
  const ftTxt = ft => ft >= 18000 ? 'FL' + Math.round(ft / 100) : ft.toLocaleString('en-US') + 'ft';
  // 从飞机现在的位置到逃逸航路第一个点：第一个点在航路上就沿航路走（掉头 = 往回飞），否则直飞过去
  // 智能接入：从飞机现在的位置看，逃逸航路上已经「过了」的点就跳过（到下一个点比先回到这个点更近 = 这个点已经在身后，回去是绕路）
  // 例：A → B → C，已经过了 B：直接接到 C 往后飞，不会先飞回 B。掉头时 B 在回去的路上，照样经过 B
  function joinIdx(fx) {
    const p = S.cur; if (!p || !p.pos) return 0; let j = 0;
    while (j < fx.length - 1 && gc(p.pos, fx[j + 1].pos) < gc(fx[j].pos, fx[j + 1].pos) - 2) j++;
    return j;
  }
  // 从飞机现在的位置，沿要飞的逃逸航路到备降场的实际距离（不是直线）：飞机 → 接入点（沿航路或直飞）→ 逃逸航路各点 → 机场
  function pathNm(e) {
    const p = S.cur; if (!p || !p.pos) return null; const fx = e.pts.filter(w => w.pos); if (!fx.length) return null;
    const j = joinIdx(fx), rest = fx.slice(j), pts = leadIn(rest[0]).concat(rest.map(w => w.pos));
    const ap = e.dest && typeof apPos === 'function' ? apPos(e.dest) : null; if (ap && gc(ap, pts[pts.length - 1]) > 3) pts.push(ap);
    let d = 0; for (let k = 1; k < pts.length; k++) d += gc(pts[k - 1], pts[k]); return Math.round(d);
  }
  function leadIn(f) {
    const p = S.cur; if (!p || !p.pos || !f) return [];
    if (f.dist == null) return [p.pos];
    const out = [p.pos], P = S.pts.filter(q => !q.interp || true);
    if (f.dist < p.dist) { for (let i = P.length - 1; i >= 0; i--) if (P[i].dist < p.dist && P[i].dist > f.dist) out.push(P[i].pos); }
    else { for (let i = 0; i < P.length; i++) if (P[i].dist > p.dist && P[i].dist < f.dist) out.push(P[i].pos); }
    return out;
  }
  // mins[k] = 第 k-1 → k 段最低高度（ft）
  function band(pts, mins, ests, hot) {
    for (let k = 1; k < pts.length; k++) {
      const ft = mins[k], ln = [pts[k - 1], pts[k]];
      L.polyline(ln, { color: TC(ft ? ft / 100 : null), weight: hot ? 26 : 12, opacity: hot ? (ests[k] ? .25 : .45) : .16, lineCap: 'round', interactive: false, className: hot ? 'dband' : '' }).addTo(LY);
    }
  }
  // 段旁边写最低高度（同一个高度连着的几段只写一次，写在最长那段中间）
  const LBL = [];
  function minLabels(pts, mins, info) {
    let k = 1;
    while (k < pts.length) {
      let j = k, best = k, bl = -1;
      while (j < pts.length && mins[j] === mins[k]) { const l = gc(pts[j - 1], pts[j]); if (l > bl) { bl = l; best = j; } j++; }
      const ft = mins[k];
      const a = pts[best - 1], b = pts[best], mid = a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : null;
      if (ft && bl > 20 && !LBL.some(q => q.ft === ft && gc(q.p, mid) < 60)) {
        LBL.push({ ft, p: mid });
        const c = TC(ft / 100), dark = ft >= 16000, it = info[best] || {};
        const tip = it.mea && it.mea >= it.fl ? 'MEA' : it.fl ? 'FMS' : '';
        L.marker(mid, { interactive: false, zIndexOffset: 700, icon: L.divIcon({ className: '', html: '<div class="dmin" style="background:' + c + ';color:' + (dark ? '#fff' : '#300') + '">▼' + ftTxt(ft) + (tip ? '<i>' + tip + '</i>' : '') + '</div>', iconSize: [0, 0], iconAnchor: [0, 0] }) }).addTo(LY);
      }
      k = j;
    }
  }
  function draw(st) {
    if (!LY) LY = L.layerGroup().addTo(map);
    const active = st && st.use, mv = st && st.mode === 'in' ? Math.round((st.x || 0) / 4) : 0;
    const sig = st ? [st.mode, active && active.dp.d.id + active.side, st.next && st.next.d.id, mv, vis].join('|') : 'none';
    if (sig === lastSig) return; lastSig = sig; LY.clearLayers(); GH.length = 0; LBL.length = 0;
    if (!RT || !RT.length || !vis) return;
    RT.forEach(r => r.ds.forEach(x => {
      const isA = active && active.dp === x;
      L.marker(x.pos, { interactive: false, zIndexOffset: 800, icon: L.divIcon({ className: '', html: '<div class="ddp' + (isA ? ' on' : '') + '">◆ DP ' + esc(x.d.id) + '</div>', iconSize: [90, 18], iconAnchor: [7, 9] }) }).addTo(LY);
      if (!isA && !(st && st.mode === 'out' && st.next === x)) return;   // 只画当前（或下一个）DP 的逃逸航路
      x.esc.forEach(e => {
        const hot = isA && e.side === active.side;
        const fx2 = e.pts.filter(w => w.pos);
        if (!fx2.length) return;
        // 要飞的那组从飞机位置画起；其它的从 DP 画起
        const jn = hot ? joinIdx(fx2) : 0, skip = fx2.slice(0, jn), prevId = jn ? fx2[jn - 1].id : x.d.id;
        if (jn) fx2.splice(0, jn);
        const lead = hot ? leadIn(fx2[0]) : [x.pos];
        const pts = lead.concat(fx2.map(w => w.pos)), f0 = fx2[0].fl, M = meaMap(x.d);
        const ids = lead.map((_, i) => i === lead.length - 1 ? prevId : null).concat(fx2.map(w => w.id));
        const fls = lead.map(() => f0).concat(fx2.map(w => w.fl)), ests = lead.map(() => false).concat(fx2.map(w => w.q === 'est'));
        const info = pts.map((_, k) => k ? legMin(M, ids[k - 1] || (k === 1 ? x.d.id : null), ids[k], fls[k - 1], fls[k]) : {});
        // 掉头沿航路回去的那几段：用 DP 到第一个点的 MEA
        const first = legMin(M, prevId, fx2[0].id, f0, f0);
        // 已经过了的点：灰色小圈，表示跳过
        skip.forEach(w => L.circleMarker(w.pos, { radius: 3, color: '#8d9ab3', weight: 1, fillColor: '#8d9ab3', fillOpacity: .5, interactive: false }).addTo(LY).bindTooltip(esc(w.id) + ' ✓', { permanent: true, direction: 'right', className: 'wp dwp', offset: [5, 0], opacity: .55 }));
        for (let k = 1; k < lead.length; k++) info[k] = first;
        if (lead.length) info[lead.length] = info[lead.length].mea ? info[lead.length] : first;
        const mins = info.map(i => i.ft || null);
        band(pts, mins, ests, hot);
        if (hot) minLabels(pts, mins, info);
        L.polyline(pts, { color: e.col, weight: hot ? 3 : 2, opacity: hot ? .95 : .45, dashArray: hot ? '12 10' : '4 6', interactive: false, className: hot ? 'dflow' : '' }).addTo(LY);
        if (hot) GH.push({ seg: pts, fls, mins, col: e.col, code: e.code, n: fx2.length, lead: lead.length });
        const dNm = hot ? pathNm(e) : null;   // 沿逃逸航路的实际距离
        fx2.forEach((w, k) => {
          const last = k === fx2.length - 1;
          L.circleMarker(w.pos, { radius: last ? 7 : 4, color: '#fff', weight: 1.5, fillColor: last ? e.col : TC(w.fl), fillOpacity: hot ? 1 : .6, interactive: false }).addTo(LY)
            .bindTooltip(esc(w.id) + (w.fl ? ' <b style="color:' + TC(w.fl) + '">' + w.fl + '</b>' : '') + (w.q === 'est' ? '≈' : '') + (hot && last && dNm != null ? ' <b>' + dNm + ' NM</b>' : ''), { permanent: hot || last, direction: 'right', className: 'wp dwp', offset: [6, 0] });
        });
      });
    }));
  }

  // ---------- 动画：幽灵飞机从现在的位置出发，按要飞的路线飞到备降场（循环），旁边显示这一段的最低高度 ----------
  const GH = []; let ghM = [], ghRaf = 0;
  const brgD = (a, b) => { const p1 = rad(a[0]), p2 = rad(b[0]), dl = rad(b[1] - a[1]); return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) * 180 / Math.PI + 360) % 360; };
  function ghost() {
    ghM.forEach(m => m.remove()); ghM = [];
    GH.forEach(g => { let tot = 0; g.len = g.seg.map((p, i) => i ? (tot += gc(g.seg[i - 1], p)) : 0); g.tot = tot; g.li = -1;
      g.m = L.marker(g.seg[0], { interactive: false, zIndexOffset: 900, icon: L.divIcon({ className: '', html: '<div class="dghost" style="color:' + g.col + '"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2 L20 21 L12 16.5 L4 21 Z" fill="currentColor" stroke="#000" stroke-width="1"/></svg></div>', iconSize: [26, 26], iconAnchor: [13, 13] }) })
        .bindTooltip('', { permanent: true, direction: 'top', className: 'dghl', offset: [0, -14] }).addTo(LY); ghM.push(g.m); });
    if (!ghRaf && GH.length) ghRaf = requestAnimationFrame(ghStep);
  }
  function ghStep(t) {
    ghRaf = 0; if (!GH.length || !vis) return;
    if (!document.hidden) GH.forEach((g, gi) => {
      if (!g.m || !g.tot) return;
      const T = Math.min(14000, Math.max(6000, g.tot * 12)), f = ((t + gi * 700) % (T + 1500)) / T, d = Math.min(1, f) * g.tot;   // 飞完停一下再从飞机位置重来
      let i = 1; while (i < g.len.length - 1 && g.len[i] < d) i++;
      const a = g.seg[i - 1], b = g.seg[i], k = (d - g.len[i - 1]) / Math.max(1e-6, g.len[i] - g.len[i - 1]);
      g.m.setLatLng([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      if (g.li !== i) { g.li = i; const ft = g.mins[i]; g.m.setTooltipContent(ft ? '<span style="color:' + TC(ft / 100) + '">▼' + ftTxt(ft) + '</span>' : '—'); }
      const el = g.m.getElement(); if (el && el.firstChild) { el.firstChild.style.transform = 'rotate(' + Math.round(brgD(a, b)) + 'deg)'; el.style.opacity = f > 1 ? .3 : 1; }
    });
    ghRaf = requestAnimationFrame(ghStep);
  }

  // ---------- 卡片 ----------
  const nmTo = (d, x) => Math.round(d.dist - x);
  const minTo = d => { const p = S.cur; return p && p.gs > 100 ? Math.round((d.dist - p.dist) / p.gs * 60) : null; };
  function escRow(e, big, nm) {
    return '<div class="desc' + (big ? ' big' : '') + '" style="border-left-color:' + e.col + '"><div class="dcode">' + esc(e.code) + ' <span class="ddest">→ ' + esc(e.name) + '</span>' + (nm != null ? ' <b class="dnm">' + nm + ' NM</b>' : '') + '</div>' +
      (big ? '<div class="dseq">' + e.seq.map(w => '<span>' + esc(w.id) + (w.fl ? '<i style="color:' + flc(w.fl) + '"> ≥FL' + w.fl + '</i>' : '') + '</span>').join('<b>›</b>') + '</div>' : '') + '</div>';
  }
  function card(st) {
    let el = $('dardc'); if (!el) { el = document.createElement('div'); el.id = 'dardc'; $('hud').parentNode.appendChild(el); el.addEventListener('click', ev => { const a = ev.target.closest('[data-dd]'); if (!a) return; ev.stopPropagation(); const k = a.dataset.dd; if (k === 'tog') { open = !open; lsSet('dard.txt', open ? '1' : '0'); tick(); } else if (k === 'vis') { vis = !vis; lsSet('dard.vis', vis ? '1' : '0'); lastSig = ''; tick(); } else if (k === 'info') sheet(); else if (k === 'full') { full = !full; lsSet('dard.full', full ? '1' : '0'); tick(); } }); }
    if (!RT || !RT.length || !st) { el.style.display = 'none'; place(); return; }
    el.style.display = 'block';
    const hd = '<div class="dhd"><b>🏔 DARD</b> <span>' + th('飘降 / 释压逃逸', 'Driftdown / Depress. escape') + '<br><i class="dleg">' + th('最低高度', 'Min alt') + ' <b style="color:#30d158">■</b>&lt;10k ' + KEY.map(k => '<b style="color:' + RED(k[0]) + '">■</b>' + k[1]).join(' ') + '</i></span><button data-dd="vis" title="map">' + (vis ? '🗺' : '🚫') + '</button><button data-dd="info">ⓘ</button><button data-dd="tog">✕</button></div>';
    if (!open) {   // 只留一个小按钮：颜色点 = 现在该掉头（红）/ 继续（绿）；点一下才出文字
      const sd = st.mode === 'in' && st.use ? st.use.side : '';
      el.className = 'mini' + (sd ? ' ' + sd : '');
      el.innerHTML = '<div class="dpill" data-dd="tog">🏔<i class="ddot"></i><span class="dkey">' + KEY.slice().reverse().map(k => '<b style="background:' + RED(k[0]) + '"></b>').join('') + '<b style="background:#30d158"></b></span></div>';
      place(); return; }
    let h = hd;
    if (st.mode === 'out') {
      el.className = '';
      h += st.next ? '<div class="dline">' + th('下一个决策点', 'Next DP') + ' <b>' + esc(st.next.d.id) + '</b> · ' + nmTo(st.next, st.x) + ' NM' + (minTo(st.next) != null ? ' · ' + minTo(st.next) + ' min' : '') + ' <span class="dsub">' + esc(st.next.c.airways.join(' / ')) + '</span></div>' : '<div class="dline">' + th('航路上的 DARD 走廊都已飞过', 'All DARD corridors passed') + '</div>';
      h += '<div class="dsub">' + th('航路上共有 ' + st.all.length + ' 个决策点（ⓘ 看全部）', st.all.length + ' DPs on this route (ⓘ for all)') + '</div>';
    } else {
      el.className = 'in';
      const u = st.use, x = st.x;
      h += '<div class="dsub">' + esc(st.r.c.airways.join(' / ')) + (st.r.c.page ? ' · p.' + esc(st.r.c.page) : '') + '</div>';
      if (st.nx) h += '<div class="dline">' + th('下一个 DP', 'Next DP') + ' <b>' + esc(st.nx.d.id) + '</b> <span class="dbig">' + nmTo(st.nx, x) + ' NM</span>' + (minTo(st.nx) != null ? ' · ' + minTo(st.nx) + ' min' : '') + (st.nx.exact ? '' : ' ≈') + '</div>';
      if (st.last) h += '<div class="dline dsub">' + th('已过 DP', 'Passed DP') + ' ' + esc(st.last.d.id) + ' · ' + Math.round(x - st.last.dist) + ' NM</div>';
      const tw = (st.nx && st.nx.turn) || (st.last && st.last.turn);
      if (tw && x >= tw.a && x <= tw.b + 5) h += '<div class="dwarn">⚠️ ' + th('180° 掉头必须向航迹<b>西侧</b>转（避开禁飞区）', '180° turn must be made <b>WEST</b> of track (NO FLY zone)') + '</div>';
      if (u) {
        const now = u.dp.esc.filter(e => e.side === u.side), other = u.dp.esc.filter(e => e.side !== u.side);
        h += '<div class="dnow ' + u.side + '">' + (u.side === 'back' ? th('现在发生飘降 / 释压 → <b>掉头</b>（还没过 ' + esc(u.dp.d.id) + '）', 'Event now → <b>TURN BACK</b> (before ' + esc(u.dp.d.id) + ')') : th('现在发生飘降 / 释压 → <b>继续向前</b>（已过 ' + esc(u.dp.d.id) + '）', 'Event now → <b>CONTINUE</b> (past ' + esc(u.dp.d.id) + ')')) + '</div>';
        h += now.map(e => escRow(e, full, pathNm(e))).join('') || '<div class="dsub">' + th('这一侧没有录入的逃逸航路，看图', 'No escape route stored for this side — see chart') + '</div>';
        if (full) { if (other.length) h += '<div class="dsub" style="margin-top:6px">' + (u.side === 'back' ? th('过了 ' + esc(u.dp.d.id) + ' 以后改用：', 'After ' + esc(u.dp.d.id) + ':') : th('另一侧：', 'Other side:')) + '</div>' + other.map(e => escRow(e, false)).join(''); }
        if (full) { if (st.alt) { const a = st.alt, s2 = a.dp.esc.filter(e => e.side === a.side); if (s2.length) h += '<div class="dsub" style="margin-top:6px">' + (a.side === 'back' ? th('离 ' + esc(a.dp.d.id) + ' 更近时（还没过它）：', 'Nearer ' + esc(a.dp.d.id) + ' (before it):') : th('刚过的 ' + esc(a.dp.d.id) + '：', 'Just past ' + esc(a.dp.d.id) + ':')) + '</div>' + s2.map(e => escRow(e, false)).join(''); } }
        if (full) { const dd = u.dp.d.dist, ks = Object.keys(dd); if (ks.length) h += '<div class="dsub">' + th('从 ', 'From ') + esc(u.dp.d.id) + '：' + ks.map(k => esc(k.replace(/_/g, ' ')) + ' ' + dd[k] + (typeof dd[k] === 'number' ? '' : '')).join(' · ') + ' NM</div>'; }
      } else if (!u) h += '<div class="dsub">' + th('这个 DP 的逃逸航路表没有录入，看图', 'Escape table not stored — see chart') + '</div>';
      h += '<div class="dfoot"><button class="dfull" data-dd="full">' + (full ? th('收起 ▴', 'Less ▴') : th('详细：航点和高度 ▾', 'Details: fixes & levels ▾')) + '</button> ' + th('提示用，以公司图表和 FMS ESCRT 为准', 'Advisory only — chart & FMS ESCRT govern') + '</div>';
    }
    el.innerHTML = h; place();
  }
  function place() { const el = $('dardc'), h = $('hud'); if (el && h) el.style.bottom = (h.offsetHeight + 70) + 'px'; }

  // ---------- 全部 DP（简令用） ----------
  function sheet() {
    let el = $('dardsh'); if (!el) { el = document.createElement('div'); el.id = 'dardsh'; document.body.appendChild(el); el.addEventListener('click', ev => { if (ev.target === el || ev.target.closest('[data-x]')) el.style.display = 'none'; }); }
    let h = '<div class="dbox"><div class="dhd"><b>🏔 ' + th('这条航路上的 DARD 决策点', 'DARD decision points on this route') + '</b><button data-x>✕</button></div>';
    if (!RT || !RT.length) h += '<p class="dsub">' + th('这条航路不经过数据库里的走廊。', 'This route does not use any stored corridor.') + '</p>';
    (RT || []).forEach(r => {
      h += '<div class="dcor"><div class="dct">' + esc(r.c.airways.join(' / ')) + ' <span class="dsub">' + esc(r.c.id.replace('CORRIDOR_', '#')) + (r.c.page ? ' · p.' + esc(r.c.page) : '') + (r.c.date ? ' · ' + esc(r.c.date) : '') + '</span></div>';
      if (r.c.note) h += '<div class="dwarn">⚠️ ' + esc(r.c.note) + '</div>';
      r.ds.forEach(x => {
        h += '<div class="ddpb"><b>DP ' + esc(x.d.id) + '</b> <span class="dsub">' + th('航路距离', 'route dist') + ' ' + Math.round(x.dist) + ' NM' + (S.ofp ? ' · ' + hmZ(atP(timeAt(x.dist))) : '') + (x.exact ? '' : ' ≈') + '</span>';
        const bk = x.esc.filter(e => e.side === 'back'), fw = x.esc.filter(e => e.side === 'fwd'), uk = x.esc.filter(e => e.side === 'unk');
        if (bk.length) h += '<div class="dnow back">' + th('过 DP 之前 → 掉头', 'Before DP → turn back') + '</div>' + bk.map(e => escRow(e, true)).join('');
        if (fw.length) h += '<div class="dnow fwd">' + th('过 DP 之后 → 继续', 'After DP → continue') + '</div>' + fw.map(e => escRow(e, true)).join('');
        if (uk.length) h += '<div class="dnow">' + th('方向看图', 'Direction: see chart') + '</div>' + uk.map(e => escRow(e, true)).join('');
        if (!x.esc.length) h += '<div class="dsub">' + esc((x.d.esc && x.d.esc.text) || '') + '</div>';
        h += '<div class="dsub">' + th('距离：', 'Distances: ') + Object.keys(x.d.dist).map(k => esc(k.replace(/_/g, ' ')) + ' ' + x.d.dist[k]).join(' · ') + '</div>';
        h += '<div class="dmea">' + x.d.mea.map(m => '<span>' + esc(m.path.join(' → ')) + ' <b style="color:' + flc(m.ft / 100) + '">' + esc(m.raw) + '</b></span>').join('') + '</div></div>';
      });
      h += '</div>';
    });
    if (D && D.issues && D.issues.length) h += '<details class="dsub"><summary>' + th('数据核对提醒（' + D.issues.length + '）', 'Data notes (' + D.issues.length + ')') + '</summary><ul>' + D.issues.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></details>';
    h += '<p class="dfoot">' + th('数据：NH DARD 图（手工录入）。地图上虚线 = 位置估算。提示用，以公司图表和 FMS ESCRT 为准。', 'Data: NH DARD charts (typed in). Dotted = estimated position. Advisory only.') + '</p></div>';
    el.innerHTML = h; el.style.display = 'flex';
  }
  function timeAt(d) { const P = S.pts; for (let i = 1; i < P.length; i++) if (d <= P[i].dist) { const a = P[i - 1], b = P[i]; return a.t + (b.t - a.t) * (d - a.dist) / Math.max(1e-6, b.dist - a.dist); } return P.length ? P[P.length - 1].t : 0; }

  // ---------- 接口 ----------
  function route() { RT = null; lastSig = ''; if (!D) load(); if (D && S.ofp) build(); tick(); }
  function tick() { if (!D || !S.ofp) { card(null); if (LY) LY.clearLayers(); return; } if (!RT) build(); const st = state(); const ls = lastSig; draw(st); card(st); if (ls !== lastSig) { ghost(); const u = st && st.use ? st.use.dp.d.id + st.use.side : ''; if (u && u !== lastUse) frame(); lastUse = u; } }
  // 换到新的一组逃逸航路：地图让出卡片的位置，把飞机和要飞的航路都框进来
  function frame() {
    if (!GH.length || !S.cur || !S.cur.pos) return;
    try { const pts = [S.cur.pos].concat(...GH.map(g => g.seg)), el = $('dardc'), hd = $('hud'), cw = el && el.offsetWidth || 0, mw = map.getSize().x;
      const P = typeof mapPad === 'function' ? mapPad() : { l: 0, r: 0, t: 0, b: 0 };
      map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [P.l + (open && mw - cw > 320 ? cw + 30 : 50), P.t + 50], paddingBottomRight: [P.r + 50, Math.max(P.b, (hd && hd.offsetHeight || 0)) + 90], maxZoom: 7, animate: true }); } catch (e) {}
  }
  load(); setTimeout(() => sync(), 4000); window.addEventListener('online', () => sync());
  window.DARD = { route, tick, sync, sheet, _rt: () => RT, _st: state };
})();
