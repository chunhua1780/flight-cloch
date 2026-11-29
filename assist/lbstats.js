/* 飞行记录本 · 统计（飞行助手和 Panel 共用）
 * 最近 30 天的航班 + 总计；每月：飞行时间、执勤时间、执勤天数、休息天数（柱状图）
 * 执勤：从迪拜（DXB/DWC）出发 = 计划撤轮挡前 1:25 报到；外站出发 = 前 1:20；到这一串航段最后一段挡轮挡结束
 * 执勤天：按迪拜日期；不在迪拜的日子（驻外）都算；迪拜出发从接车时间（STD 前 2:15）算起；排班里的模拟机、备份（含 ULR 备份）、地面课也算执勤天
 * 模拟机（FFS SIM）：排班开始后 2 小时开始，记 3 小时（不算飞行时间）
 *       两段之间地面不到 6 小时算同一个执勤（当天往返）；天数按迪拜时间（UTC+4）算
 */
(function (root) {
  'use strict';
  const MIN = 60e3, DAY = 864e5, DXB = 4 * 36e5, HOME = /^(DXB|DWC|OMDB|OMDW)$/;
  const z2 = n => String(n).padStart(2, '0');
  const hm = m => { m = Math.round(m || 0); return Math.floor(m / 60) + ':' + z2(m % 60); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const dayOf = t => Math.floor((t + DXB) / DAY);                    // 迪拜日期编号
  const ymOf = t => { const d = new Date(t + DXB); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
  const ymLab = (ym, en) => { const y = Math.floor(ym / 12), m = ym % 12; return en ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m] + ' ' + String(y).slice(2) : y + '-' + z2(m + 1); };
  const MON_DAYS = ym => { const y = Math.floor(ym / 12), m = ym % 12; return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); };

  function legs(entries) {
    return (entries || []).filter(e => e && !e.del && !e.sim && (e.offB || e.std)).map(e => {
      const off = e.offB || e.std, on = e.onB || (e.offB && e.ldg ? e.ldg + 5 * MIN : null) || null;
      const blk = e.offB && e.onB && e.onB > e.offB ? (e.onB - e.offB) / MIN : 0;
      const pfL = e.pfLdg != null ? !!e.pfLdg : !!e.pf;
      return { e, off, on: on || off + blk * MIN, std: e.std || off, blk, ldg: pfL ? 1 : 0, dep: e.dep || '', arr: e.arr || '' };
    }).sort((a, b) => a.off - b.off);
  }
  function duties(L) {
    const D = []; let cur = null;
    L.forEach(l => {
      if (cur && l.off - cur.end < 6 * 36e5 && !HOME.test(cur.lastArr)) { cur.end = Math.max(cur.end, l.on); cur.lastArr = l.arr; cur.n++; return; }
      const rep = l.std - (HOME.test(l.dep) ? 85 : 80) * MIN;
      cur = { start: rep, dstart: HOME.test(l.dep) ? l.std - 135 * MIN : rep, end: l.on, lastArr: l.arr, n: 1 }; D.push(cur);
    });
    return D;
  }
  // 排班事件分类（和时钟一样的规则）
  const kindOf = t => { t = String(t || ''); if (/\b(SIM|FFS|LOFT|LPC|OPC)\b|simulator/i.test(t)) return 'sim'; if (/\b(SBY|STBY|ASBY|HSBY|RSV|ULR)\b|stand\s?by|reserve/i.test(t)) return 'sby';
    if (/\b(AL|LV)\b|leave|vacation/i.test(t)) return 'leave'; if (/\b(OFF|DO|RDO)\b|day off|\bREST\b|rest day/i.test(t)) return 'off';
    if (/\b(GRD|GND|TRG|CRM|SEP|DGR)\b|ground|training|course|classroom|medical|visa/i.test(t)) return 'grd'; return 'duty'; };
  // 排班里的模拟机 → 记录本条目（开始后 2 小时起，3 小时）
  function simEntries(roster) {
    return (roster || []).filter(r => r.k !== 'flight' && !r.a && kindOf(r.t) === 'sim' && r.s).map(r => { const d = new Date(r.s + DXB), id = d.getUTCFullYear() + z2(d.getUTCMonth() + 1) + z2(d.getUTCDate());
      return { k: 'SIM' + id, sim: 1, flt: 'FFS SIM', no: 'FFS SIM', dep: 'SIM', arr: 'SIM', type: 'B777 FFS', reg: '', date: r.s, std: r.s + 120 * MIN, offB: r.s + 120 * MIN, onB: r.s + 300 * MIN, src: { offB: 'plan', onB: 'plan' }, note: String(r.t || '').slice(0, 40) }; });
  }
  function compute(entries, now, roster) {
    now = now || Date.now();
    const L = legs(entries), D = duties(L), M = {};
    // 排班里不是航班的执勤：模拟机、地面课按排班时长算执勤小时；备份只算执勤天
    const R = (roster || []).filter(r => r.k !== 'flight' && r.s && r.e > r.s).map(r => ({ kind: kindOf(r.t), s: r.s, e: r.e, a: r.a })).filter(r => r.kind !== 'leave' && r.kind !== 'off');
    const sims = (entries || []).filter(e => e && !e.del && e.sim);
    const mon = ym => M[ym] || (M[ym] = { ym, blk: 0, duty: 0, days: new Set(), legs: 0, ldg: 0 });
    L.forEach(l => { const m = mon(ymOf(l.off)); m.blk += l.blk; m.legs++; m.ldg += l.ldg; });
    D.forEach(d => { mon(ymOf(d.start)).duty += (d.end - d.start) / MIN; for (let k = dayOf(d.dstart); k <= dayOf(d.end - MIN); k++) mon(ymOf(k * DAY)).days.add(k); });
    // 驻外：从迪拜出发（接车）到回到迪拜挡轮挡，中间所有迪拜日期都算执勤天
    { let ts = null; L.forEach(l => { if (HOME.test(l.dep)) ts = l.std - 135 * MIN; else if (ts == null) ts = l.std - 80 * MIN;
        if (HOME.test(l.arr) && ts != null) { if (l.on - ts < 20 * DAY) for (let k = dayOf(ts); k <= dayOf(l.on - MIN); k++) mon(ymOf(k * DAY)).days.add(k); ts = null; } }); }
    R.forEach(r => { const m = mon(ymOf(r.s)); if (r.kind !== 'sby' && !r.a) m.duty += (r.e - r.s) / MIN; m[r.kind] = (m[r.kind] || 0) + 1;
      const a = dayOf(r.a ? r.s + 12 * 36e5 - DXB : r.s), b = r.a ? a + Math.max(1, Math.round((r.e - r.s) / DAY)) - 1 : dayOf(r.e - MIN);   // 全天事件：按日历日期
      for (let k = a; k <= b; k++) mon(ymOf(k * DAY)).days.add(k); });
    sims.forEach(e => { const m = mon(ymOf(e.offB)); m.simN = (m.simN || 0) + 1; });
    const nowYm = ymOf(now), todayK = dayOf(now);
    Object.keys(M).forEach(k => { const m = M[k], first = Math.floor(Date.UTC(Math.floor(m.ym / 12), m.ym % 12, 1) / DAY), n = m.ym === nowYm ? todayK - first + 1 : MON_DAYS(m.ym);
      m.dutyDays = m.days.size; m.restDays = Math.max(0, n - m.days.size); m.partial = m.ym === nowYm; });
    const tot = L.reduce((s, l) => { s.blk += l.blk; s.ldg += l.ldg; s.legs++; return s; }, { blk: 0, ldg: 0, legs: 0 });
    const r30 = L.filter(l => l.off > now - 30 * DAY && l.off <= now + DAY);
    const t30 = r30.reduce((s, l) => { s.blk += l.blk; s.ldg += l.ldg; return s; }, { blk: 0, ldg: 0 });
    const d30 = D.filter(d => d.start > now - 30 * DAY && d.start <= now).reduce((s, d) => s + (d.end - d.start) / MIN, 0);
    const simTot = sims.length;
    return { L, D, M, tot, r30, t30, d30, nowYm, simTot };
  }
  const CSS = '<style>.lbs{font-family:inherit;color:#000}.lbs h4{margin:12px 0 6px;font-size:17px}.lbs .tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.lbs .tl div{border:2.5px solid #000;border-radius:12px;padding:6px 10px;background:#fff}.lbs .tl small{display:block;font-size:12px;font-weight:700;color:#444}.lbs .tl b{font-size:26px;font-weight:900;font-variant-numeric:tabular-nums}'
    + '.lbs table{border-collapse:collapse;width:100%;font-size:15px;font-variant-numeric:tabular-nums}.lbs td,.lbs th{padding:4px 5px;border-bottom:1px solid #bbb;text-align:left;white-space:nowrap}.lbs th{font-size:12px;color:#444}.lbs td.r,.lbs th.r{text-align:right}.lbs .mo td{vertical-align:middle}'
    + '.lbs .bar{height:12px;background:#000;border-radius:3px;min-width:1px}.lbs .bar.d{background:#888}.lbs .bw{width:38%}.lbs .p{color:#666;font-size:11px}</style>';
  function html(entries, opt) {
    opt = opt || {}; const en = opt.lang === 'en', X = (zh, e) => en ? e : zh, S = compute(entries, opt.now, opt.roster);
    let h = CSS + '<div class="lbs">';
    h += '<div class="tl"><div><small>' + X('近 30 天 飞行', 'Last 30 d block') + '</small><b>' + hm(S.t30.blk) + '</b></div><div><small>' + X('近 30 天 执勤', 'Last 30 d duty') + '</small><b>' + hm(S.d30) + '</b></div><div><small>' + X('近 30 天 我落地', 'Last 30 d landings') + '</small><b>' + S.t30.ldg + '</b></div>'
      + '<div><small>' + X('总飞行时间', 'Total block') + '</small><b>' + hm(S.tot.blk + (opt.bfBlk || 0)) + '</b></div><div><small>' + X('总航段', 'Total sectors') + '</small><b>' + S.tot.legs + '</b></div><div><small>' + X('总落地次数', 'Total landings') + '</small><b>' + (S.tot.ldg + (opt.bfLdg || 0)) + '</b></div>' + (S.simTot ? '<div><small>' + X('模拟机 FFS SIM', 'FFS sim') + '</small><b>' + S.simTot + X(' 次 ', ' × ') + hm(S.simTot * 180) + '</b></div>' : '') + '</div>';
    h += '<h4>✈️ ' + X('最近 30 天的航班', 'Flights, last 30 days') + '</h4>';
    h += S.r30.length ? '<table><tr><th>' + X('日期', 'Date') + '</th><th>' + X('航班', 'Flight') + '</th><th>' + X('航段', 'Route') + '</th><th class="r">' + X('飞行', 'Block') + '</th><th class="r">🛬</th></tr>'
      + S.r30.slice().reverse().map(l => { const d = new Date(l.off); return '<tr><td>' + z2(d.getUTCDate()) + '/' + z2(d.getUTCMonth() + 1) + '</td><td>' + esc(l.e.flt || l.e.no || '') + '</td><td>' + esc(l.dep) + '→' + esc(l.arr) + '</td><td class="r"><b>' + (l.blk ? hm(l.blk) : '—') + '</b></td><td class="r">' + (l.ldg ? '●' : '') + '</td></tr>'; }).join('') + '</table>'
      : '<div class="p">' + X('最近 30 天没有记录', 'No flights in the last 30 days') + '</div>';
    const ms = Object.keys(S.M).map(Number).sort((a, b) => b - a).slice(0, 12), mx = Math.max(1, ...ms.map(k => Math.max(S.M[k].blk, S.M[k].duty)));
    h += '<h4>📊 ' + X('每月统计（最近 12 个月，迪拜时间）', 'Monthly (last 12 months, Dubai time)') + '</h4>';
    h += '<table class="mo"><tr><th>' + X('月份', 'Month') + '</th><th class="r">' + X('飞行', 'Block') + '</th><th class="r">' + X('执勤', 'Duty') + '</th><th class="bw"></th><th class="r">' + X('执勤天', 'Duty d') + '</th><th class="r">' + X('休息天', 'Off d') + '</th><th class="r">🛬</th></tr>'
      + ms.map(k => { const m = S.M[k]; return '<tr><td>' + ymLab(k, en) + (m.partial ? ' <span class="p">' + X('至今', 'so far') + '</span>' : '') + '</td><td class="r"><b>' + hm(m.blk) + '</b></td><td class="r">' + hm(m.duty) + '</td><td class="bw"><div class="bar" style="width:' + (100 * m.blk / mx).toFixed(1) + '%"></div><div class="bar d" style="margin-top:2px;width:' + (100 * m.duty / mx).toFixed(1) + '%"></div></td><td class="r">' + m.dutyDays + '</td><td class="r">' + m.restDays + '</td><td class="r">' + m.ldg + '</td></tr>' + (m.simN || m.sby || m.grd ? '<tr><td></td><td colspan="6" class="p">' + [m.simN ? X('模拟机 ', 'Sim ') + m.simN + X(' 次', '') : '', m.sby ? X('备份 ', 'Standby ') + m.sby + X(' 次', '') : '', m.grd ? X('地面 ', 'Ground ') + m.grd + X(' 次', '') : ''].filter(Boolean).join(' · ') + '</td></tr>' : ''); }).join('') + '</table>';
    // 执勤 / 休息：每月堆叠柱 + 饼图（本月、最近 12 个月）
    const pie = (a, b, lab) => { const t = a + b || 1, ang = 2 * Math.PI * a / t, x = 50 + 46 * Math.sin(ang), y = 50 - 46 * Math.cos(ang);
      const arc = a <= 0 ? '' : a >= t ? '<circle cx="50" cy="50" r="46" fill="#000"/>' : '<path d="M50 50 L50 4 A46 46 0 ' + (ang > Math.PI ? 1 : 0) + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z" fill="#000"/>';
      return '<div style="text-align:center;flex:1;min-width:130px"><svg viewBox="0 0 100 100" width="120" height="120"><circle cx="50" cy="50" r="46" fill="#ccc" stroke="#000" stroke-width="2"/>' + arc + '</svg><div style="font-weight:800">' + lab + '</div><div style="font-size:13px">■ ' + X('执勤 ', 'Duty ') + a + X(' 天', ' d') + ' (' + Math.round(100 * a / t) + '%) · <span style="color:#888">■</span> ' + X('休息 ', 'Off ') + b + X(' 天', ' d') + '</div></div>'; };
    const cm = S.M[S.nowYm] || { dutyDays: 0, restDays: 0 }, yd = ms.reduce((q, k) => q + S.M[k].dutyDays, 0), yr = ms.reduce((q, k) => q + S.M[k].restDays, 0);
    h += '<h4>🗓 ' + X('执勤天 / 休息天', 'Duty days / days off') + '</h4><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-around">' + pie(cm.dutyDays, cm.restDays, X('本月（至今）', 'This month (so far)')) + pie(yd, yr, X('最近 12 个月', 'Last 12 months')) + '</div>';
    h += '<table class="mo" style="margin-top:6px">' + ms.map(k => { const m = S.M[k], n = m.dutyDays + m.restDays || 1; return '<tr><td style="width:5.5em">' + ymLab(k, en) + '</td><td><div style="display:flex;height:16px;border:1.5px solid #000;border-radius:3px;overflow:hidden"><div style="background:#000;width:' + (100 * m.dutyDays / n).toFixed(1) + '%"></div><div style="background:#ccc;flex:1"></div></div></td><td class="r" style="width:4.5em">' + m.dutyDays + ' / ' + m.restDays + '</td><td class="r" style="width:4em">' + hm(m.duty) + '</td></tr>'; }).join('') + '</table>';
    h += '<div class="p">' + X('黑 = 执勤天，灰 = 休息天；右边：执勤 / 休息 天数、执勤小时', 'Black = duty days, grey = days off; right: duty / off days, duty hours') + '</div>';
    h += '<div class="p" style="margin-top:6px">' + X('黑条 = 飞行时间，灰条 = 执勤时间。执勤：迪拜出发提前 1:25 报到、外站出发提前 1:20，到最后一段挡轮挡；模拟机、地面课按排班时间算。执勤天按迪拜日期：迪拜出发从接车（STD 前 2:15）算，过了零点就是新的一天；驻外（不在迪拜）的日子、备份、模拟机、地面课都算执勤天。', 'Black = block, grey = duty. Duty: report 1:25 before STD from Dubai, 1:20 from outstations, to last on-block; sim/ground per roster. Duty days by Dubai date from pick-up (STD−2:15); days away from Dubai, standby, sim and ground count as duty days.') + '</div></div>';
    return h;
  }
  root.LBSTATS = { compute, html, hm, simEntries, kindOf };
})(typeof window !== 'undefined' ? window : globalThis);
