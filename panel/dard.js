/* 喜马拉雅飘降 / 释压逃逸航路（NH DARD）—— 手机 Panel（墨水屏）版
   · 数据和 iPad 一样：私有 flight-box/fidata/dard.json（有网时每 6 小时取一次，存在手机上离线用）
   · 墨水屏亮度低、颜色淡：不用动画和淡色，全部用黑白高对比 ——
       要飞的那组：白边粗黑线 + 箭头（飞的方向）；一万英尺以上的段下面加一条粗的深色底带（彩色屏是红色）
       每段旁边黑底白字写最低高度「▼14000」；备降场双圈 + 「OPKC 382NM」（沿逃逸航路的实际距离）
       地图左下一块白底黑框的卡片：掉头 / 继续、FMS 代码、距离；点一下看航点和高度
   · 只是提示，以公司图表和 FMS 里的 ESCRT 航路为准
   用主页面的全局：ls, X, XS, esc, APT, LANG, ghRaw, dlon, draw, $ */
(function () {
  'use strict';
  const R = 3440.065, rad = x => x * Math.PI / 180;
  const gc = (a, b) => { const p1 = rad(a[0]), p2 = rad(b[0]), dl = rad(b[1] - a[1]); return 2 * R * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2)); };
  let D = null, RTK = '', RT = [], P = [], open = false, busy = false, ST = null;
  try { D = JSON.parse(localStorage.getItem('pnl.dard') || 'null'); } catch (e) {}

  async function sync(force) {
    if (busy || !navigator.onLine || typeof ghRaw !== 'function') return;
    if (!force && Date.now() - +(localStorage.getItem('pnl.dardt') || 0) < 6 * 36e5) return;
    busy = true;
    try { const r = await ghRaw('fidata/dard.json'); if (r) { const t = await r.text(), j = JSON.parse(t); if (j && j.corridors) { D = j; RTK = ''; try { localStorage.setItem('pnl.dard', t); } catch (e) {} localStorage.setItem('pnl.dardt', String(Date.now())); try { draw(); } catch (e) {} } } } catch (e) {}
    busy = false;
  }

  // ---------- 航路：点 + 累计距离 ----------
  function route(L) {
    P = []; let d = 0; (L.n || []).filter(w => w.length >= 4).forEach((w, i, a) => { if (i) d += gc([a[i - 1][2], a[i - 1][3]], [w[2], w[3]]); P.push({ id: w[0], t: w[1], pos: [w[2], w[3]], dist: d }); });
  }
  function proj(p) {
    let best = null;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1].pos, b = P[i].pos, k = Math.cos(rad((a[0] + b[0]) / 2));
      const ax = a[1] * k, ay = a[0], bx = (a[1] + dlon(b[1], a[1])) * k, by = b[0], px = (a[1] + dlon(p[1], a[1])) * k, py = p[0], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const f = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)), q = [ay + dy * f, (ax + dx * f) / k], x = gc(p, q);
      if (!best || x < best.x) best = { x, dist: P[i - 1].dist + (P[i].dist - P[i - 1].dist) * f, pos: q }; }
    return best;
  }
  function posAtDist(d) { for (let i = 1; i < P.length; i++) if (d <= P[i].dist) { const a = P[i - 1], b = P[i], f = (d - a.dist) / Math.max(1e-6, b.dist - a.dist); return [a.pos[0] + (b.pos[0] - a.pos[0]) * f, a.pos[1] + dlon(b.pos[1], a.pos[1]) * f]; } return P.length ? P[P.length - 1].pos : null; }
  const onRoute = id => P.find(p => p.id === id);
  function fx(id) {
    const w = onRoute(id); if (w) return { pos: w.pos, q: 'ofp', dist: w.dist };
    if (/^[A-Z]{4}$/.test(id) && APT && APT[id]) return { pos: APT[id], q: 'apt' };
    const f = D.fixes[id]; return f ? { pos: [f[0], f[1]], q: f[2] } : null;
  }
  function dpOnRoute(id) {
    const w = onRoute(id); if (w) return { dist: w.dist, pos: w.pos, exact: 1 };
    const al = D.along && D.along[id];
    if (al) { const b = onRoute(al[0]), t = al.slice(2).map(onRoute).find(Boolean); if (b && t) { const d = b.dist + (t.dist > b.dist ? 1 : -1) * al[1]; return { dist: d, pos: posAtDist(d), exact: 1 }; } }
    const f = fx(id); if (!f) return null; const p = proj(f.pos); return p && p.x < 15 ? { dist: p.dist, pos: p.pos, exact: 0 } : null;
  }
  // 和 iPad 同样的规则：经过的走廊、DP、每组逃逸航路是「掉头」还是「继续」；同一个 DP 在几张图里 → 留和航路共同点最多的那张
  function build(L) {
    RT = []; route(L); if (!D || P.length < 2) return;
    D.corridors.forEach(c => {
      const names = new Set(); c.airways.forEach(s => s.split(/\s+/).forEach(t => { if (t !== 'DCT' && !/^[A-Z]{1,2}\d{1,3}$/.test(t)) names.add(t); }));
      c.dps.forEach(d => { names.add(d.id); d.mea.forEach(m => m.path.forEach(p => String(p).split('/').forEach(x => names.add(x)))); });
      const ds = []; c.dps.forEach(d => { const r = dpOnRoute(d.id); if (r) ds.push(Object.assign({ d, c }, r)); }); if (!ds.length) return;
      ds.forEach(x => { x.esc = Array.isArray(x.d.esc) ? x.d.esc.map(e => { const pts = e.seq.map(w => Object.assign({}, w, fx(w.id) || {})); const f = pts.find(w => w.pos && w.id !== x.d.id); let side = 'unk';
        if (f) { const p = f.dist != null ? { dist: f.dist } : proj(f.pos); if (p) side = p.dist < x.dist - 2 ? 'back' : p.dist > x.dist + 2 ? 'fwd' : 'unk'; }
        return Object.assign({}, e, { pts, side }); }) : [];
        const m = /between (\w+) and (\w+)/i.exec(c.note || ''); if (m) { const ds2 = [dpOnRoute(m[1]), dpOnRoute(m[2])].filter(Boolean).map(q => q.dist); if (ds2.length) x.turn = { a: Math.min(...ds2) - 30, b: Math.max(...ds2) + 60 }; } });
      RT.push({ c, score: [...names].filter(n => onRoute(n)).length, ds });
    });
    const best = {}; RT.forEach(r => r.ds.forEach(x => { if (!best[x.d.id] || r.score > best[x.d.id].score) best[x.d.id] = r; }));
    RT.forEach(r => { r.ds = r.ds.filter(x => best[x.d.id] === r); }); RT = RT.filter(r => r.ds.length);
  }
  function state(pos) {
    const pr = pos && proj(pos); if (!RT.length || !pr) return null; const x = pr.dist, NEAR = 300;
    const all = [].concat(...RT.map(r => r.ds)).sort((p, q) => p.dist - q.dist), nx = all.find(d => d.dist > x), last = [...all].reverse().find(d => d.dist <= x), c = [];
    if (nx && nx.dist - x <= NEAR && nx.esc.some(e => e.side === 'back')) c.push({ dp: nx, side: 'back', d: nx.dist - x });
    if (last && x - last.dist <= NEAR && last.esc.some(e => e.side === 'fwd')) c.push({ dp: last, side: 'fwd', d: x - last.dist });
    if (!c.length && nx && nx.dist - x <= NEAR / 2) c.push({ dp: nx, side: 'back', d: nx.dist - x });
    c.sort((p, q) => p.d - q.d);
    return { x, pos, nx, last, use: c[0] || null, all };
  }
  // 从飞机位置接入（已经在身后的点跳过），沿航路或直飞到接入点，再沿逃逸航路到机场
  function path(e, st) {
    const fx2 = e.pts.filter(w => w.pos); if (!fx2.length) return null; const p = st.pos; let j = 0;
    while (j < fx2.length - 1 && gc(p, fx2[j + 1].pos) < gc(fx2[j].pos, fx2[j + 1].pos) - 2) j++;
    const rest = fx2.slice(j), f = rest[0], lead = [p];
    if (f.dist != null) { if (f.dist < st.x) { for (let i = P.length - 1; i >= 0; i--) if (P[i].dist < st.x && P[i].dist > f.dist) lead.push(P[i].pos); } else for (let i = 0; i < P.length; i++) if (P[i].dist > st.x && P[i].dist < f.dist) lead.push(P[i].pos); }
    const pts = lead.concat(rest.map(w => w.pos)), fls = lead.map(() => f.fl).concat(rest.map(w => w.fl)), ids = lead.map(() => null).concat(rest.map(w => w.id));
    const ap = e.dest && APT && APT[e.dest]; if (ap && gc(ap, pts[pts.length - 1]) > 3) { pts.push(ap); fls.push(fls[fls.length - 1]); ids.push(e.dest); }
    let nm = 0; for (let k = 1; k < pts.length; k++) nm += gc(pts[k - 1], pts[k]);
    return { pts, fls, ids, nm: Math.round(nm), lead: lead.length, rest, skip: fx2.slice(0, j) };
  }
  function meaMap(d) { const m = {}; (d.mea || []).forEach(r => { if (!r.ft) return; const ps = r.path.map(p => String(p).split('/')); for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) ps[i].forEach(a => ps[j].forEach(b => { m[a + '|' + b] = m[b + '|' + a] = Math.max(m[a + '|' + b] || 0, r.ft); })); }); return m; }

  // ---------- 每次画地图时调用 ----------
  function prep(L, pos) {
    if (!D || !L || L.noOfp) { ST = null; return null; }
    if (RTK !== L.k + '|' + (L.ofpn || '') + '|' + (D.v || D.made || '') + '|' + !!APT) { RTK = L.k + '|' + (L.ofpn || '') + '|' + (D.v || D.made || '') + '|' + !!APT; build(L); }
    ST = state(pos); return ST;
  }
  function mapDraw(g, xy, L, pos, LT) {
    const st = prep(L, pos); if (!st) return;
    const dpLab = (q, t, on) => { g.font = '900 13px sans-serif'; const tw = g.measureText(t).width; g.fillStyle = on ? '#000' : '#fff'; g.fillRect(q[0] + 8, q[1] - 9, tw + 8, 18); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.strokeRect(q[0] + 8, q[1] - 9, tw + 8, 18); g.fillStyle = on ? '#fff' : '#000'; g.fillText(t, q[0] + 12, q[1] + 5); };
    // DP：黑色菱形
    st.all.forEach(x => { const q = xy(x.pos[0], x.pos[1]), on = st.use && st.use.dp === x; g.save(); g.translate(q[0], q[1]); g.rotate(Math.PI / 4); g.fillStyle = on ? '#000' : '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.fillRect(-6, -6, 12, 12); g.strokeRect(-6, -6, 12, 12); g.restore(); dpLab(q, 'DP ' + x.d.id, on); });
    const u = st.use; if (!u) return;
    const M = meaMap(u.dp.d), sets = u.dp.esc.filter(e => e.side === u.side);
    // 另一侧：细虚线
    u.dp.esc.filter(e => e.side !== u.side).forEach(e => { const f = e.pts.filter(w => w.pos); if (!f.length) return; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.setLineDash([4, 6]); g.beginPath(); [u.dp.pos].concat(f.map(w => w.pos)).forEach((p, i) => { const q = xy(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); g.setLineDash([]); });
    const LBL = [];
    sets.forEach(e => { const r = path(e, st); if (!r) return; e._nm = r.nm;
      const Q = r.pts.map(p => xy(p[0], p[1])), mins = Q.map((_, k) => k ? Math.max(((r.ids[k - 1] && r.ids[k] && M[r.ids[k - 1] + '|' + r.ids[k]]) || 0), Math.max(r.fls[k - 1] || 0, r.fls[k] || 0) * 100) : 0);
      // 一万英尺以上的段：粗的深色底带（彩色屏：红）
      for (let k = 1; k < Q.length; k++) if (mins[k] >= 10000) { g.strokeStyle = LT ? 'rgba(0,0,0,.28)' : mins[k] >= 18000 ? 'rgba(150,0,0,.55)' : 'rgba(220,0,0,.40)'; g.lineWidth = 18; g.beginPath(); g.moveTo(Q[k - 1][0], Q[k - 1][1]); g.lineTo(Q[k][0], Q[k][1]); g.stroke(); }
      // 白边粗黑线（估算坐标的段用虚线）
      g.lineCap = 'round'; g.lineJoin = 'round';
      [['#fff', 9], ['#000', 4]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; for (let k = 1; k < Q.length; k++) { const est = k >= r.lead && r.rest[k - r.lead] && r.rest[k - r.lead].q === 'est'; g.setLineDash(est && c === '#000' ? [10, 6] : []); g.beginPath(); g.moveTo(Q[k - 1][0], Q[k - 1][1]); g.lineTo(Q[k][0], Q[k][1]); g.stroke(); } }); g.setLineDash([]);
      // 箭头：每段中间一个，指向要飞的方向
      for (let k = 1; k < Q.length; k++) { const a = Q[k - 1], b = Q[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 30) continue; const n = Math.max(1, Math.floor(len / 90));
        for (let i = 1; i <= n; i++) { const f = i / (n + 1), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = '#000'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -7); g.lineTo(-3, 0); g.lineTo(-6, 7); g.closePath(); g.stroke(); g.fill(); g.restore(); } }
      // 航点：白方块黑边；已经在身后跳过的点：小空心圆
      r.rest.forEach(w => { const q = xy(w.pos[0], w.pos[1]); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.fillRect(q[0] - 4, q[1] - 4, 8, 8); g.strokeRect(q[0] - 4, q[1] - 4, 8, 8); g.font = '800 11px sans-serif'; g.fillStyle = '#000'; g.fillText(w.id, q[0] + 6, q[1] + 13); });
      r.skip.forEach(w => { const q = xy(w.pos[0], w.pos[1]); g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); g.arc(q[0], q[1], 3, 0, 7); g.stroke(); });
      // 每段最低高度：黑底白字（同一高度、离得近的只写一次）
      for (let k = 1; k < Q.length; k++) { const ft = mins[k]; if (!ft) continue; const a = Q[k - 1], b = Q[k]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 40) continue; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (LBL.some(l => l.ft === ft && Math.hypot(l.m[0] - m[0], l.m[1] - m[1]) < 70)) continue; LBL.push({ ft, m });
        const t = '▼' + (ft >= 18000 ? 'FL' + Math.round(ft / 100) : ft); g.font = '900 13px sans-serif'; const tw = g.measureText(t).width; g.fillStyle = '#000'; g.fillRect(m[0] - tw / 2 - 4, m[1] - 18, tw + 8, 17); g.fillStyle = '#fff'; g.fillText(t, m[0] - tw / 2, m[1] - 5); }
      // 备降场：双圈 + 距离（沿逃逸航路）
      const z = Q[Q.length - 1]; g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(z[0], z[1], 9, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(z[0], z[1], 14, 0, 7); g.stroke();
      const t = (e.dest || '') + ' ' + r.nm + 'NM'; g.font = '900 15px sans-serif'; const tw = g.measureText(t).width; g.fillStyle = '#fff'; g.fillRect(z[0] + 16, z[1] - 11, tw + 10, 22); g.strokeStyle = '#000'; g.lineWidth = 2.5; g.strokeRect(z[0] + 16, z[1] - 11, tw + 10, 22); g.fillStyle = '#000'; g.fillText(t, z[0] + 21, z[1] + 5);
    });
  }

  // ---------- 卡片（地图左下，白底黑框，字大） ----------
  function card(cv, show) {
    let el = $('dardp'); if (!el) { el = document.createElement('div'); el.id = 'dardp'; cv.parentNode.appendChild(el); el.onclick = ev => { ev.stopPropagation(); open = !open; card(cv, true); }; }
    const st = ST; if (!show || !st || (!st.use && !(st.nx && st.nx.dist - st.x <= 400))) { el.style.display = 'none'; return; }
    el.style.display = 'block'; el.style.left = (cv.offsetLeft + 8) + 'px'; el.style.top = (cv.offsetTop + 78) + 'px';   // 地图左上（管制区名字下面），不和下面的警告卡片挤
    let h = '';
    if (!st.use) { h = '<b>⛰ DARD</b> ' + XS('下一个决策点 ', 'Next DP ') + '<b>' + esc(st.nx.d.id) + '</b> ' + Math.round(st.nx.dist - st.x) + ' NM'; }
    else { const u = st.use, sets = u.dp.esc.filter(e => e.side === u.side);
      h = '<div class="dh ' + u.side + '">⛰ ' + (u.side === 'back' ? XS('掉头', 'TURN BACK') + ' · ' + XS('未过 ', 'before ') : XS('继续', 'CONTINUE') + ' · ' + XS('已过 ', 'past ')) + 'DP ' + esc(u.dp.d.id) + '</div>';
      const tw = (st.nx && st.nx.turn) || (st.last && st.last.turn); if (tw && st.x >= tw.a && st.x <= tw.b) h += '<div class="dw">⚠ ' + XS('180° 掉头向航迹西侧', '180° turn WEST of track') + '</div>';
      h += sets.map(e => '<div class="de"><b>' + esc(e.code.replace(/\s+/g, '')) + '</b> → ' + esc(e.dest || e.name) + (e._nm != null ? ' <b>' + e._nm + ' NM</b>' : '') + (open ? '<div class="ds">' + e.seq.map(w => esc(w.id) + (w.fl ? ' ≥' + w.fl : '')).join(' › ') + '</div>' : '') + '</div>').join('') || '<div>' + XS('没录入，看图', 'Not stored — see chart') + '</div>';
      h += '<div class="df">' + (open ? XS('距离 = 沿逃逸航路 · 以图表和 FMS 为准', 'NM along escape route · chart & FMS govern') : XS('点开看航点和高度', 'tap for fixes & levels')) + '</div>'; }
    if (el.innerHTML !== h) el.innerHTML = h;
  }
  window.DARDP = { sync, draw: mapDraw, card, _st: () => ST };
})();
