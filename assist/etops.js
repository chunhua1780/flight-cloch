/* ETOPS 区段（OFP「OFP:12/0/1」最后一个数字不是 0 = ETOPS 航线；区段 = ETOPS INFORMATION 里的 ENTRYn / EXITn）
   · 快到一个区段（进入前 20 分钟）到离开后 10 分钟：这一段的两个 ETOPS 机场圈出来，各画一个 420 海里的绿色距离圈
   · 飞机在两个绿圈之外 = 已经在 ETOPS 区域：标题里的「ETOPS 180」变成琥珀色闪烁（点一下看各区段时间）
   · 只是提示：以 OFP 和公司 ETOPS 程序为准
   用主页面的全局：S, map, L, th, tt, esc, hmZ, dur, atP, apPos, toast, $ */
(function () {
  'use strict';
  const R = 3440.065, rad = x => x * Math.PI / 180, NM = 1852, RING = 420;
  const gc = (a, b) => { const p1 = rad(a[0]), p2 = rad(b[0]), dl = rad(b[1] - a[1]); return 2 * R * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2)); };
  let LY = null, sig = '', prevU = 0;   // prevU：点了 ETOPS 标签后预览绿圈到这个时间

  const isEtops = () => { const o = S.ofp; return !!(o && ((o.flight && o.flight.etops) || (o.etops && o.etops.segs && o.etops.segs.length))); };
  // OFP 号后面的标签：「OFP 12 · ETOPS 180 · RCF」
  function tag(o) { if (!o || !o.flight) return ''; let t = '';
    if (o.flight.etops || (o.etops && o.etops.segs && o.etops.segs.length)) t += ' · <span class="etag" onclick="event.stopPropagation();ETOPS.info()">ETOPS' + (o.etops && o.etops.mins ? ' ' + o.etops.mins : '') + '</span>';
    if (o.flight.rcf) t += ' · RCF'; return t; }

  // 现在（或拖动预览的时间）在哪个区段：进入前 20 分钟 → 离开后 10 分钟
  function segNow(el) {
    const E = S.ofp.etops || {}, tr = S.ofp.times.trip || 0, segs = E.segs || [];
    for (let i = 0; i < segs.length; i++) { const s = segs[i], a = s.entry ? s.entry.t : 0, b = s.exit ? s.exit.t : (segs[i + 1] && segs[i + 1].entry ? segs[i + 1].entry.t : tr);
      if (el >= a - 20 && el <= b + 10) return { s, a, b }; }
    if (Date.now() < prevU && segs.length) { const s = segs.find(x => (x.entry ? x.entry.t : 0) > el) || segs[segs.length - 1]; return { s, a: 0, b: 0, prev: true }; }
    return null;
  }
  function aps(s) { const out = []; [s.entry && s.entry.ap, s.exit && s.exit.ap].forEach(c => { if (c && out.indexOf(c) < 0) out.push(c); }); return out.map(c => ({ c, p: apPos(c) })).filter(x => x.p); }

  // 标题里的「ETOPS 180」：进入 ETOPS 区（两个机场的 420 NM 圈外）就变颜色闪烁，其它时候不变
  function mark(st) { document.querySelectorAll('.etag').forEach(e => e.classList.toggle('on', !!(st && st.out))); }
  function info() {
    const E = S.ofp && S.ofp.etops; if (!E) return;
    if ((E.segs || []).length) { prevU = Date.now() + 60000; sig = '-'; tick(); }   // 不在区段也让绿圈显示 1 分钟看看
    const rows = (E.segs || []).map(s => '<div>ENTRY' + s.n + ' <b>' + (s.entry ? hmZ(atP(s.entry.t)) : '—') + '</b> ' + esc(s.entry && s.entry.ap || '') + ' → EXIT' + s.n + ' <b>' + (s.exit ? hmZ(atP(s.exit.t)) : '—') + '</b> ' + esc(s.exit && s.exit.ap || '') + '</div>').join('');
    toast('<b>ETOPS' + (E.mins ? ' ' + E.mins + ' min' : '') + '</b>' + (!(E.segs || []).length ? '<div>' + th('OFP 里没读到 ETOPS INFORMATION 的 ENTRY / EXIT 点，画不了距离圈', 'No ENTRY/EXIT points found in the OFP') + '</div>' : '') + (S.ofp.flight.rcf ? ' · RCF ' + th('减少应急油', 'reduced contingency fuel') : '') + rows + '<div style="font-size:11px;opacity:.75">' + th('绿圈 = 机场 420 NM；在圈外 = ETOPS 区域', 'Green = 420 NM from the airport; outside = ETOPS area') + '</div>', 9000);
  }

  function tick() {
    if (typeof map === 'undefined' || !map || !S.ofp || !S.pts || !S.pts.length) return;
    if (!LY) LY = L.layerGroup().addTo(map);
    if (!isEtops()) { if (sig) { LY.clearLayers(); sig = ''; } mark(null); return; }
    const el = S.elView || 0, sn = segNow(el), pos = S.cur && S.cur.pos;
    let st = null;
    if (sn && pos) { const A = aps(sn.s).map(a => Object.assign(a, { d: gc(pos, a.p) })); if (A.length) st = { s: sn.s, A, out: !sn.prev && A.every(a => a.d > RING) }; }
    mark(st);
    // 快到 / 在 ETOPS 区段：两个 ETOPS 机场圈出来 + 420 NM 绿圈
    const sg = st ? st.s.n + '|' + st.A.map(a => a.c).join(',') + '|' + st.out : '';
    if (sg !== sig) { sig = sg; LY.clearLayers();
      if (st) st.A.forEach(a => {
        L.circle(a.p, { radius: RING * NM, color: '#30d158', weight: 2, opacity: .85, fillColor: '#30d158', fillOpacity: .05, dashArray: st.out ? '10 8' : null, interactive: false }).addTo(LY);
        L.marker(a.p, { interactive: false, zIndexOffset: 850, icon: L.divIcon({ className: '', html: '<div class="eap"><i></i><b>' + esc(a.c) + '</b></div>', iconSize: [0, 0], iconAnchor: [0, 0] }) }).addTo(LY);
      }); }
  }
  window.ETOPS = { tick, tag, info };
})();
