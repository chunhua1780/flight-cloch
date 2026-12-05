/* ETOPS 区段（OFP「OFP:12/0/1」最后一个数字不是 0 = ETOPS 航线；区段 = ETOPS INFORMATION 里的 ENTRYn / EXITn）
   · 快到一个区段（进入前 20 分钟）到离开后 10 分钟：这一段的两个 ETOPS 机场圈出来，各画一个 420 海里的绿色距离圈
   · 飞机在两个绿圈之外 = 已经在 ETOPS 区域：右上的 ETOPS 标签变成琥珀色闪烁，飞机外面一个绿圈在转，进入 / 离开时提示
   · 只是提示：以 OFP 和公司 ETOPS 程序为准
   用主页面的全局：S, map, L, th, tt, esc, hmZ, dur, atP, apPos, toast, $ */
(function () {
  'use strict';
  const R = 3440.065, rad = x => x * Math.PI / 180, NM = 1852, RING = 420;
  const gc = (a, b) => { const p1 = rad(a[0]), p2 = rad(b[0]), dl = rad(b[1] - a[1]); return 2 * R * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2)); };
  let LY = null, sig = '', spin = null, lastOut = null, lastK = '';

  const isEtops = () => { const o = S.ofp; return !!(o && ((o.flight && o.flight.etops) || (o.etops && o.etops.segs && o.etops.segs.length))); };
  // OFP 号后面的标签：「OFP 12 · ETOPS 180 · RCF」
  function tag(o) { if (!o || !o.flight) return ''; let t = '';
    if (o.flight.etops || (o.etops && o.etops.segs && o.etops.segs.length)) t += ' · ETOPS' + (o.etops && o.etops.mins ? ' ' + o.etops.mins : '');
    if (o.flight.rcf) t += ' · RCF'; return t; }

  // 现在（或拖动预览的时间）在哪个区段：进入前 20 分钟 → 离开后 10 分钟
  function segNow(el) {
    const E = S.ofp.etops || {}, tr = S.ofp.times.trip || 0, segs = E.segs || [];
    for (let i = 0; i < segs.length; i++) { const s = segs[i], a = s.entry ? s.entry.t : 0, b = s.exit ? s.exit.t : (segs[i + 1] && segs[i + 1].entry ? segs[i + 1].entry.t : tr);
      if (el >= a - 20 && el <= b + 10) return { s, a, b }; }
    return null;
  }
  function aps(s) { const out = []; [s.entry && s.entry.ap, s.exit && s.exit.ap].forEach(c => { if (c && out.indexOf(c) < 0) out.push(c); }); return out.map(c => ({ c, p: apPos(c) })).filter(x => x.p); }

  function chip(st) {
    let el = $('etc'); if (!el) { el = document.createElement('div'); el.id = 'etc'; $('map').appendChild(el); ['click', 'mousedown', 'touchstart', 'pointerdown', 'dblclick', 'wheel'].forEach(ev => el.addEventListener(ev, e => e.stopPropagation())); el.onclick = e => { e.stopPropagation(); info(); }; }
    if (!isEtops()) { el.style.display = 'none'; return; }
    el.style.display = 'block'; const wc = $('wpcol'), mr = $('map').getBoundingClientRect(), wr = wc && wc.offsetWidth ? wc.getBoundingClientRect() : null;
    el.style.right = ((wr && wr.left < mr.right && wr.right >= mr.right - 2 ? mr.right - wr.left : 0) + 12) + 'px';   // 航路点栏盖在地图右边：放在它左边
    const E = S.ofp.etops || {}, base = 'ETOPS' + (E.mins ? ' ' + E.mins : '');
    let cls = '', sub = '';
    if (st && st.out) { cls = 'out'; sub = th('在 ETOPS 区域', 'In ETOPS area') + ' · ' + st.near.c + ' ' + Math.round(st.near.d) + ' NM'; }
    else if (st) { cls = 'seg'; sub = st.el < st.a ? th('还有 ', 'in ') + dur(st.a - st.el) + ' · ' + th('进入 ETOPS', 'ETOPS entry') : th('在 420 NM 圈内', 'inside 420 NM') + ' · ' + st.near.c + ' ' + Math.round(st.near.d) + ' NM'; }
    else { const nx = (E.segs || []).find(s => s.entry && s.entry.t > (S.elView || 0)); sub = nx ? th('下一段 ', 'next ') + 'ENTRY' + nx.n + ' ' + hmZ(atP(nx.entry.t)) : (E.segs || []).length ? th('ETOPS 区段已过', 'ETOPS segments passed') : th('航线', 'route'); }
    const h = '<b>' + base + '</b>' + (S.ofp.flight.rcf ? ' <i>RCF</i>' : '') + '<span>' + sub + '</span>';
    el.className = cls; if (el.innerHTML !== h) el.innerHTML = h;
  }
  function info() {
    const E = S.ofp && S.ofp.etops; if (!E) return;
    const rows = (E.segs || []).map(s => '<div>ENTRY' + s.n + ' <b>' + (s.entry ? hmZ(atP(s.entry.t)) : '—') + '</b> ' + esc(s.entry && s.entry.ap || '') + ' → EXIT' + s.n + ' <b>' + (s.exit ? hmZ(atP(s.exit.t)) : '—') + '</b> ' + esc(s.exit && s.exit.ap || '') + '</div>').join('');
    toast('<b>ETOPS' + (E.mins ? ' ' + E.mins + ' min' : '') + '</b>' + (S.ofp.flight.rcf ? ' · RCF ' + th('减少应急油', 'reduced contingency fuel') : '') + rows + '<div style="font-size:11px;opacity:.75">' + th('绿圈 = 机场 420 NM；在圈外 = ETOPS 区域', 'Green = 420 NM from the airport; outside = ETOPS area') + '</div>', 9000);
  }

  function tick() {
    if (typeof map === 'undefined' || !map || !S.ofp || !S.pts || !S.pts.length) return;
    if (!LY) LY = L.layerGroup().addTo(map);
    const k = (S.ofp.flight.no + S.ofp.flight.date + (S.ofp.flight.ofpn || ''));
    if (k !== lastK) { lastK = k; lastOut = null; }
    if (!isEtops()) { if (sig) { LY.clearLayers(); sig = ''; spin = null; } chip(null); return; }
    const el = S.elView || 0, sn = segNow(el), pos = S.cur && S.cur.pos;
    let st = null;
    if (sn && pos) { const A = aps(sn.s).map(a => Object.assign(a, { d: gc(pos, a.p) })); if (A.length) { const near = A.slice().sort((a, b) => a.d - b.d)[0];
      st = { el, a: sn.a, b: sn.b, s: sn.s, A, near, out: A.every(a => a.d > RING) }; } }
    chip(st);
    // 进入 / 离开 ETOPS 区域：提示一次（拖动预览时不提示）
    if (st && S.drag == null && S.atd && !S.demo) { if (lastOut !== null && st.out !== lastOut) toast(st.out ? '🟢 <b>' + th('进入 ETOPS 区域', 'Entering ETOPS area') + '</b> · ' + th('两个机场的 420 NM 圈外', 'outside both 420 NM rings') + ' · ' + st.A.map(a => a.c + ' ' + Math.round(a.d) + ' NM').join(' · ') : '✅ ' + th('回到 420 NM 圈内', 'Back inside 420 NM') + ' · ' + st.near.c, 9000); lastOut = st.out; }
    const sg = st ? st.s.n + '|' + st.A.map(a => a.c).join(',') + '|' + st.out : '';
    if (sg !== sig) { sig = sg; LY.clearLayers(); spin = null;
      if (st) {
        st.A.forEach(a => {
          L.circle(a.p, { radius: RING * NM, color: '#30d158', weight: st.out ? 3 : 2, opacity: .9, fillColor: '#30d158', fillOpacity: st.out ? .04 : .08, dashArray: st.out ? '10 8' : null, interactive: false, className: st.out ? 'etr' : '' }).addTo(LY);
          L.marker(a.p, { interactive: false, zIndexOffset: 850, icon: L.divIcon({ className: '', html: '<div class="eap"><i></i><b>' + esc(a.c) + '</b><span>ETOPS · 420 NM</span></div>', iconSize: [0, 0], iconAnchor: [0, 0] }) }).addTo(LY);
        });
        ['entry', 'exit'].forEach(w => { const q = st.s[w]; if (q && q.pos) L.marker(q.pos, { interactive: false, zIndexOffset: 840, icon: L.divIcon({ className: '', html: '<div class="eep">' + (w === 'entry' ? 'EEP' : 'EXP') + st.s.n + ' ' + hmZ(atP(q.t)) + '</div>', iconSize: [0, 0], iconAnchor: [0, 0] }) }).addTo(LY); });
        if (st.out) { if (!map.getPane('etspin')) { const pn = map.createPane('etspin'); pn.style.zIndex = 660; pn.style.pointerEvents = 'none'; } }
        if (st.out) spin = L.marker(pos, { pane: 'etspin', interactive: false, icon: L.divIcon({ className: '', html: '<div class="espin"></div>', iconSize: [0, 0], iconAnchor: [0, 0] }) }).addTo(LY);
      } }
    if (spin && pos) spin.setLatLng(pos);
  }
  window.ETOPS = { tick, tag, info };
})();
