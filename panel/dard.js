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
    const drawDP = () => {
    // DP：菱形（正在用的那个：三色屏红色，黑白屏黑色）；画在逃逸航路上面
    st.all.forEach(x => { const q = xy(x.pos[0], x.pos[1]), on = st.use && st.use.dp === x; g.save(); g.translate(q[0], q[1]); g.rotate(Math.PI / 4); g.fillStyle = on ? (LT ? '#000' : '#d00000') : '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.fillRect(-6, -6, 12, 12); g.strokeRect(-6, -6, 12, 12); g.restore(); dpLab(q, 'DP ' + x.d.id, on); });
    };
    const st = prep(L, pos); if (!st) return;
    const dpLab = (q, t, on) => { g.font = '900 13px sans-serif'; const tw = g.measureText(t).width; g.fillStyle = on ? (LT ? '#000' : '#d00000') : '#fff'; g.fillRect(q[0] + 8, q[1] - 9, tw + 8, 18); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.strokeRect(q[0] + 8, q[1] - 9, tw + 8, 18); g.fillStyle = on ? '#fff' : '#000'; g.fillText(t, q[0] + 12, q[1] + 5); };
    const u = st.use; if (!u) { drawDP(); return; }
    const M = meaMap(u.dp.d), sets = u.dp.esc.filter(e => e.side === u.side);
    // 另一侧：细虚线
    u.dp.esc.filter(e => e.side !== u.side).forEach(e => { const f = e.pts.filter(w => w.pos); if (!f.length) return; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.setLineDash([4, 6]); g.beginPath(); [u.dp.pos].concat(f.map(w => w.pos)).forEach((p, i) => { const q = xy(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); g.setLineDash([]); });
    const LBL = [];
    const RED = '#d00000', BLK = '#000', WHT = '#fff', TRI = !LT;   // 三色屏：只用纯黑 / 纯红 / 纯白，不用半透明（三色屏上会变成杂点）
    const hi = ft => ft >= 10000, top = ft => ft >= 18000;
    const seg = (a, b, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); };
    const tag = (m, t, bg, fg, bd) => { g.font = '900 14px sans-serif'; const tw = g.measureText(t).width, x = m[0] - tw / 2 - 5, y = m[1] - 21; g.fillStyle = bg; g.fillRect(x, y, tw + 10, 19); if (bd) { g.strokeStyle = bd; g.lineWidth = 2; g.strokeRect(x, y, tw + 10, 19); } g.fillStyle = fg; g.fillText(t, x + 5, y + 15); };
    sets.forEach(e => { const r = path(e, st); if (!r) return; e._nm = r.nm;
      const Q = r.pts.map(p => xy(p[0], p[1])), mins = Q.map((_, k) => k ? Math.max(((r.ids[k - 1] && r.ids[k] && M[r.ids[k - 1] + '|' + r.ids[k]]) || 0), Math.max(r.fls[k - 1] || 0, r.fls[k] || 0) * 100) : 0);
      const est = k => k >= r.lead && r.rest[k - r.lead] && r.rest[k - r.lead].q === 'est';
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (let k = 1; k < Q.length; k++) { const a = Q[k - 1], b = Q[k], ft = mins[k], lead = k < r.lead;
        if (TRI) {
          // 三色屏：≥10000 ft 红色粗线（黑边），≥18000 ft 再加两条红色细边线；<10000 ft 黑色粗线（白边）；接入段（飞机 → 第一个点）黑色虚线
          if (lead) { seg(a, b, WHT, 9); seg(a, b, BLK, 4, [10, 7]); continue; }
          if (top(ft)) { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), ox = -Math.sin(an) * 9, oy = Math.cos(an) * 9; [1, -1].forEach(sg => { seg([a[0] + ox * sg, a[1] + oy * sg], [b[0] + ox * sg, b[1] + oy * sg], RED, 2.5); }); }
          if (hi(ft)) { seg(a, b, BLK, 10); seg(a, b, RED, 6, est(k) ? [12, 6] : null); }
          else { seg(a, b, WHT, 10); seg(a, b, BLK, 5, est(k) ? [12, 6] : null); }
        } else {
          // 黑白屏：一万英尺以上加深灰底带；白边粗黑线
          if (hi(ft) && !lead) seg(a, b, 'rgba(0,0,0,.28)', 18);
          seg(a, b, WHT, 9); seg(a, b, BLK, 4, lead || est(k) ? [10, 6] : null);
        } }
      // 箭头：飞的方向（白底黑边，三色屏和黑白屏都清楚）
      for (let k = 1; k < Q.length; k++) { const a = Q[k - 1], b = Q[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 34) continue; const n = Math.max(1, Math.floor(len / 100));
        for (let i = 1; i <= n; i++) { const f = i / (n + 1), an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); g.rotate(an); g.fillStyle = WHT; g.strokeStyle = BLK; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -8); g.lineTo(-3, 0); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
      // 航点：白方块黑边 + 名字；跳过的（已在身后）小空心圆
      r.rest.forEach((w, i) => { if (i === r.rest.length - 1 && w.id === e.dest) return; const q = xy(w.pos[0], w.pos[1]); g.fillStyle = WHT; g.strokeStyle = BLK; g.lineWidth = 2; g.fillRect(q[0] - 5, q[1] - 5, 10, 10); g.strokeRect(q[0] - 5, q[1] - 5, 10, 10);
        g.font = '800 12px sans-serif'; const tw = g.measureText(w.id).width; g.fillStyle = WHT; g.fillRect(q[0] + 7, q[1] + 3, tw + 4, 14); g.fillStyle = BLK; g.fillText(w.id, q[0] + 9, q[1] + 14); });
      r.skip.forEach(w => { const q = xy(w.pos[0], w.pos[1]); g.strokeStyle = BLK; g.lineWidth = 1.5; g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.stroke(); });
      // 每段最低高度：≥10000 红底白字，更低黑底白字（同一高度、离得近的只写一次）
      for (let k = Math.max(1, r.lead); k < Q.length; k++) { const ft = mins[k]; if (!ft) continue; const a = Q[k - 1], b = Q[k]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 44) continue; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8];
        if (LBL.some(l => l.ft === ft && Math.hypot(l.m[0] - m[0], l.m[1] - m[1]) < 80)) continue; LBL.push({ ft, m });
        tag(m, '▼' + (ft >= 18000 ? 'FL' + Math.round(ft / 100) : ft.toLocaleString('en-US')), TRI && hi(ft) ? RED : BLK, WHT, TRI ? BLK : null); }
      // 备降场：红色双圈（黑白屏黑色）+ 白底红框的「ICAO 距离」
      const z = Q[Q.length - 1], C = TRI ? RED : BLK; g.fillStyle = WHT; g.strokeStyle = C; g.lineWidth = 4; g.beginPath(); g.arc(z[0], z[1], 9, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(z[0], z[1], 15, 0, 7); g.stroke(); g.fillStyle = C; g.beginPath(); g.arc(z[0], z[1], 3.5, 0, 7); g.fill();
      g.font = '900 16px sans-serif'; const t1 = e.dest || '', t2 = ' ' + r.nm + ' NM', w1 = g.measureText(t1).width, w2 = g.measureText(t2).width, bx = z[0] + 18, by = z[1] - 12;
      g.fillStyle = WHT; g.fillRect(bx, by, w1 + w2 + 12, 24); g.strokeStyle = C; g.lineWidth = 3; g.strokeRect(bx, by, w1 + w2 + 12, 24); g.fillStyle = BLK; g.fillText(t1, bx + 6, by + 18); g.fillStyle = C; g.fillText(t2, bx + 6 + w1, by + 18);
    });
    drawDP();
  }

  // ---------- 卡片（地图左下，白底黑框，字大） ----------
  function card(cv, show) {
    let el = $('dardp'); if (!el) { el = document.createElement('div'); el.id = 'dardp'; cv.parentNode.appendChild(el); el.onclick = ev => { ev.stopPropagation(); open = !open; card(cv, true); }; }
    const st = ST; if (!show || !st || (!st.use && !(st.nx && st.nx.dist - st.x <= 400))) { el.style.display = 'none'; return; }
    el.className = EINK ? '' : 'tri'; el.style.display = 'block'; el.style.left = (cv.offsetLeft + 8) + 'px'; el.style.top = (cv.offsetTop + 78) + 'px';   // 地图左上（管制区名字下面），不和下面的警告卡片挤
    let h = '';
    if (!st.use) { h = '<b>⛰ DARD</b> ' + XS('下一个决策点 ', 'Next DP ') + '<b>' + esc(st.nx.d.id) + '</b> ' + Math.round(st.nx.dist - st.x) + ' NM'; }
    else { const u = st.use, sets = u.dp.esc.filter(e => e.side === u.side);
      h = '<div class="dh ' + u.side + '">⛰ ' + (u.side === 'back' ? XS('掉头', 'TURN BACK') + ' · ' + XS('未过 ', 'before ') : XS('继续', 'CONTINUE') + ' · ' + XS('已过 ', 'past ')) + 'DP ' + esc(u.dp.d.id) + '</div>';
      const tw = (st.nx && st.nx.turn) || (st.last && st.last.turn); if (tw && st.x >= tw.a && st.x <= tw.b) h += '<div class="dw">⚠ ' + XS('180° 掉头向航迹西侧', '180° turn WEST of track') + '</div>';
      h += sets.map(e => '<div class="de"><b>' + esc(e.code.replace(/\s+/g, '')) + '</b> → ' + esc(e.dest || e.name) + (e._nm != null ? ' <b>' + e._nm + ' NM</b>' : '') + (open ? '<div class="ds">' + e.seq.map(w => esc(w.id) + (w.fl ? ' ≥' + w.fl : '')).join(' › ') + '</div>' : '') + '</div>').join('') || '<div>' + XS('没录入，看图', 'Not stored — see chart') + '</div>';
      h += '<div class="dk"><i class="r"></i>≥10000ft <i class="b"></i>' + XS('更低', 'lower') + ' <i class="d"></i>' + XS('接入', 'join') + '</div>';
      h += '<div class="df">' + (open ? XS('距离 = 沿逃逸航路 · 以图表和 FMS 为准', 'NM along escape route · chart & FMS govern') : XS('点开看航点和高度', 'tap for fixes & levels')) + '</div>'; }
    if (el.innerHTML !== h) el.innerHTML = h;
  }
  window.DARDP = { sync, draw: mapDraw, card, _st: () => ST };
})();
