/* 记录本格式（iPad 飞行助手和手机 Panel 共用，同一份文件放在 assist/ 和 panel/）
   栏目照各国法规要求的内容排（公开规定，谁都可以用）；不用任何出版商的名字或版式。
   · easa ：EASA Part-FCL（AMC1 FCL.050）——英国 CAA、阿联酋 GCAA 用同样的栏目，也满足 ICAO 附件 1 的记录要求
   · faa  ：美国 14 CFR 61.51
   · casa ：澳大利亚 CASR Part 61（61.345）
   · tc   ：加拿大 CARs 401.08
   · caac ：中国民航 CCAR-61（表格在 logbook.js / lb.js 里单独画）
   时间都是 UTC；夜间 = 昏影终到晨光始（太阳 −6°），中国民航 = 日落到日出。 */
(function () {
  'use strict';
  const z2 = n => String(n).padStart(2, '0');
  const hm = m => m ? Math.floor(m / 60) + ':' + z2(Math.round(m) % 60) : '';
  const hc = t => t ? z2(new Date(t).getUTCHours()) + ':' + z2(new Date(t).getUTCMinutes()) : '';
  const ddmmyy = t => { if (!t) return ''; const d = new Date(t); return z2(d.getUTCDate()) + '/' + z2(d.getUTCMonth() + 1) + '/' + String(d.getUTCFullYear()).slice(2); };
  const mmddyy = t => { if (!t) return ''; const d = new Date(t); return z2(d.getUTCMonth() + 1) + '/' + z2(d.getUTCDate()) + '/' + String(d.getUTCFullYear()).slice(2); };
  const ymd = t => { if (!t) return ''; const d = new Date(t); return d.getUTCFullYear() + '-' + z2(d.getUTCMonth() + 1) + '-' + z2(d.getUTCDate()); };
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cap = (e, o) => (e.role || o.role) === 'CAPT';
  const picName = (e, o) => cap(e, o) ? 'SELF' : (e.pic || '');
  const rmk = e => [e.flt, e.rmk].filter(Boolean).join(' · ');
  const dt = (e, f) => e.offB || e.date;
  const tm = (k) => ({ m: 1, t: k });   // 合计：分钟
  const ct = (k) => ({ n: 1, t: k });   // 合计：次数

  // 列：g = 上面一行的分组名（相同的连在一起），h = 栏名，v(e, r, o) = 内容，tot = 合计（tm 分钟 / ct 次数），b = 加粗，tc = 可点改的时刻栏（offB / to / ldg / onB）
  const F = {
    easa: { name: 'EASA · UK CAA · UAE GCAA', short: 'EASA', rule: 'EASA Part-FCL, AMC1 FCL.050 (also UK CAA, UAE GCAA; meets ICAO Annex 1)', date: ddmmyy, cols: [
      { h: 'DATE', s: 'dd/mm/yy', v: e => ddmmyy(dt(e)) },
      { g: 'DEPARTURE', h: 'PLACE', v: e => e.dep }, { g: 'DEPARTURE', h: 'TIME', tc: 'offB' },
      { g: 'ARRIVAL', h: 'PLACE', v: e => e.arr }, { g: 'ARRIVAL', h: 'TIME', tc: 'onB' },
      { g: 'AIRCRAFT', h: 'MAKE, MODEL', v: e => e.type }, { g: 'AIRCRAFT', h: 'REGISTRATION', v: e => e.reg },
      { g: 'SINGLE PILOT TIME', h: 'SE', v: () => '' }, { g: 'SINGLE PILOT TIME', h: 'ME', v: () => '' },
      { h: 'MULTI-PILOT TIME', v: (e, r) => hm(r.block), tot: tm('block') },
      { h: 'TOTAL TIME OF FLIGHT', v: (e, r) => hm(r.block), tot: tm('block'), b: 1 },
      { h: 'NAME PIC', v: picName },
      { g: 'LANDINGS', h: 'DAY', v: (e, r) => r.ldD || '', tot: ct('ldD') }, { g: 'LANDINGS', h: 'NIGHT', v: (e, r) => r.ldNn || '', tot: ct('ldNn') },
      { g: 'OPERATIONAL CONDITION TIME', h: 'NIGHT', v: (e, r) => hm(r.night), tot: tm('night') }, { g: 'OPERATIONAL CONDITION TIME', h: 'IFR', v: (e, r) => hm(r.ifr), tot: tm('ifr') },
      { g: 'PILOT FUNCTION TIME', h: 'PILOT IN COMMAND', v: (e, r) => hm(r.pic), tot: tm('pic') }, { g: 'PILOT FUNCTION TIME', h: 'CO-PILOT', v: (e, r) => hm(r.cop), tot: tm('cop') },
      { g: 'PILOT FUNCTION TIME', h: 'DUAL', v: () => '' }, { g: 'PILOT FUNCTION TIME', h: 'INSTRUCTOR', v: () => '' },
      { h: 'REMARKS AND ENDORSEMENTS', v: rmk }] },
    faa: { name: 'FAA (USA)', short: 'FAA', rule: 'FAA 14 CFR 61.51', date: mmddyy, cols: [
      { h: 'DATE', s: 'mm/dd/yy', v: e => mmddyy(dt(e)) },
      { g: 'AIRCRAFT', h: 'MAKE & MODEL', v: e => e.type }, { g: 'AIRCRAFT', h: 'IDENT', v: e => e.reg },
      { g: 'ROUTE OF FLIGHT', h: 'FROM', v: e => e.dep }, { g: 'ROUTE OF FLIGHT', h: 'TO', v: e => e.arr },
      { g: 'TIMES (UTC)', h: 'OUT', tc: 'offB' }, { g: 'TIMES (UTC)', h: 'IN', tc: 'onB' },
      { h: 'REMARKS', v: rmk },
      { h: 'INSTR APP', v: () => '' },
      { g: 'LANDINGS', h: 'DAY', v: (e, r) => r.ldD || '', tot: ct('ldD') }, { g: 'LANDINGS', h: 'NIGHT', v: (e, r) => r.ldNn || '', tot: ct('ldNn') },
      { g: 'CATEGORY & CLASS', h: 'AMEL', v: (e, r) => hm(r.block), tot: tm('block') },
      { g: 'CONDITIONS OF FLIGHT', h: 'NIGHT', v: (e, r) => hm(r.night), tot: tm('night') },
      { g: 'CONDITIONS OF FLIGHT', h: 'ACTUAL INSTR', v: () => '' }, { g: 'CONDITIONS OF FLIGHT', h: 'SIM INSTR', v: () => '' },
      { h: 'CROSS-COUNTRY', v: (e, r) => hm(r.block), tot: tm('block') },
      { g: 'TYPE OF PILOTING TIME', h: 'DUAL RCVD', v: () => '' },
      { g: 'TYPE OF PILOTING TIME', h: 'PIC', v: (e, r) => hm(r.pic), tot: tm('pic') }, { g: 'TYPE OF PILOTING TIME', h: 'SIC', v: (e, r) => hm(r.cop), tot: tm('cop') },
      { h: 'TOTAL DURATION', v: (e, r) => hm(r.block), tot: tm('block'), b: 1 }] },
    casa: { name: 'CASA (Australia)', short: 'CASA', rule: 'CASA CASR Part 61 (61.345)', date: ddmmyy, cols: [
      { h: 'DATE', s: 'dd/mm/yy', v: e => ddmmyy(dt(e)) },
      { g: 'AIRCRAFT', h: 'TYPE', v: e => e.type }, { g: 'AIRCRAFT', h: 'REGISTRATION', v: e => e.reg },
      { h: 'PIC', v: picName },
      { g: 'ROUTE', h: 'FROM', v: e => e.dep }, { g: 'ROUTE', h: 'TO', v: e => e.arr },
      { g: 'TIMES (UTC)', h: 'OFF', tc: 'offB' }, { g: 'TIMES (UTC)', h: 'ON', tc: 'onB' },
      { h: 'DETAILS OF FLIGHT', v: rmk },
      { g: 'DAY', h: 'P1 (PIC)', v: (e, r) => hm(r.picD), tot: tm('picD') }, { g: 'DAY', h: 'ICUS', v: () => '' }, { g: 'DAY', h: 'P2', v: (e, r) => hm(r.copD), tot: tm('copD') }, { g: 'DAY', h: 'DUAL', v: () => '' },
      { g: 'NIGHT', h: 'P1 (PIC)', v: (e, r) => hm(r.picN), tot: tm('picN') }, { g: 'NIGHT', h: 'ICUS', v: () => '' }, { g: 'NIGHT', h: 'P2', v: (e, r) => hm(r.copN), tot: tm('copN') }, { g: 'NIGHT', h: 'DUAL', v: () => '' },
      { g: 'INSTRUMENT', h: 'IN FLIGHT', v: (e, r) => hm(r.ifr), tot: tm('ifr') }, { g: 'INSTRUMENT', h: 'GROUND', v: () => '' },
      { g: 'LANDINGS', h: 'DAY', v: (e, r) => r.ldD || '', tot: ct('ldD') }, { g: 'LANDINGS', h: 'NIGHT', v: (e, r) => r.ldNn || '', tot: ct('ldNn') },
      { h: 'TOTAL', v: (e, r) => hm(r.block), tot: tm('block'), b: 1 }] },
    tc: { name: 'Transport Canada', short: 'TC', rule: 'Transport Canada CARs 401.08', date: ymd, cols: [
      { h: 'DATE', s: 'yyyy-mm-dd', v: e => ymd(dt(e)) },
      { g: 'AIRCRAFT', h: 'TYPE', v: e => e.type }, { g: 'AIRCRAFT', h: 'REG', v: e => e.reg },
      { g: 'CREW', h: 'PIC', v: picName },
      { g: 'ROUTE', h: 'FROM', v: e => e.dep }, { g: 'ROUTE', h: 'TO', v: e => e.arr },
      { g: 'TIMES (UTC)', h: 'OFF', tc: 'offB' }, { g: 'TIMES (UTC)', h: 'ON', tc: 'onB' },
      { g: 'DAY', h: 'DUAL', v: () => '' }, { g: 'DAY', h: 'PIC', v: (e, r) => hm(r.picD), tot: tm('picD') }, { g: 'DAY', h: 'CO-PILOT', v: (e, r) => hm(r.copD), tot: tm('copD') },
      { g: 'NIGHT', h: 'DUAL', v: () => '' }, { g: 'NIGHT', h: 'PIC', v: (e, r) => hm(r.picN), tot: tm('picN') }, { g: 'NIGHT', h: 'CO-PILOT', v: (e, r) => hm(r.copN), tot: tm('copN') },
      { h: 'X-COUNTRY', v: (e, r) => hm(r.block), tot: tm('block') },
      { g: 'INSTRUMENT', h: 'ACTUAL', v: () => '' }, { g: 'INSTRUMENT', h: 'HOOD', v: () => '' },
      { g: 'T/O & LDG', h: 'DAY', v: (e, r) => r.ldD || '', tot: ct('ldD') }, { g: 'T/O & LDG', h: 'NIGHT', v: (e, r) => r.ldNn || '', tot: ct('ldNn') },
      { h: 'TOTAL', v: (e, r) => hm(r.block), tot: tm('block'), b: 1 },
      { h: 'REMARKS', v: rmk }] }
  };
  const LIST = [['easa', 'EASA · UK · GCAA'], ['faa', 'FAA'], ['casa', 'CASA'], ['tc', 'Transport Canada'], ['caac', '中国民航 CAAC']];

  // 旧设置里的 jepp = 现在的 easa（栏目一样）
  const norm = f => f === 'jepp' || !f ? 'easa' : (F[f] || f === 'caac' ? f : 'easa');
  // 在 calc() 的结果上补：白天 / 夜间分开的机长、副驾驶时间（澳大利亚、加拿大要）
  function ext(r, e, o) {
    const blk = r.block || 0, n = Math.min(blk, r.night || 0), d = blk - n, c = cap(e, o);
    r.picD = c ? d : 0; r.picN = c ? n : 0; r.copD = c ? 0 : d; r.copN = c ? 0 : n; return r;
  }

  // 表格 HTML。R = [[记录, calc 结果], …]；o = { role, name, lic, nightCivil, time(e, f) → 单元格内容（可点改）, rowAttr(e) → '<tr' 后面的属性, foot: [[文字, g(k), class], …], cls }
  function table(f, R, o) {
    const D = F[norm(f)], C = D.cols, time = o.time || ((e, k) => '<td>' + hc(e[k]) + '</td>');
    let h1 = '<tr>', h2 = '<tr>';
    for (let i = 0; i < C.length;) { const c = C[i];
      if (!c.g) { h1 += '<th rowspan="2">' + c.h + (c.s ? '<br><small>' + c.s + '</small>' : '') + '</th>'; i++; continue; }
      let j = i; while (j < C.length && C[j].g === c.g) j++;
      h1 += '<th colspan="' + (j - i) + '">' + c.g + '</th>'; for (let k = i; k < j; k++) h2 += '<th>' + C[k].h + '</th>'; i = j; }
    h1 += '</tr>'; h2 += '</tr>';
    const B = R.map(([e, r]) => { ext(r, e, o); return '<tr' + (o.rowAttr ? o.rowAttr(e) : '') + '>' + C.map(c => c.tc ? time(e, c.tc) : '<td' + (c.b ? ' class="b"' : '') + '>' + E(c.v(e, r, o)) + '</td>').join('') + '</tr>'; }).join('');
    const first = C.findIndex(c => c.tot);
    const fr = ([lab, g, cls]) => '<tr class="' + (cls || 'tot') + '"><td colspan="' + first + '">' + E(lab) + '</td>' + C.slice(first).map(c => !c.tot ? '<td></td>' : '<td' + (c.b ? ' class="b"' : '') + '>' + (c.tot.m ? hm(g(c.tot.t)) : (g(c.tot.t) || 0)) + '</td>').join('') + '</tr>';
    const tb = '<table class="' + (o.cls || 'lbt') + '">' + h1 + h2 + B + (o.foot || []).map(fr).join('') + '</table>';
    if (o.bare) return tb;   // 手机：标题自己画，表格放在可左右滑的框里
    return '<h1>PILOT LOGBOOK</h1><div class="lmeta">' + E(o.name || '—') + (o.lic ? ' · ' + E(o.lic) : '') + ' · ' + D.rule + ' · times UTC · night: ' + (o.nightCivil === false ? 'sunset to sunrise' : 'end of evening to beginning of morning civil twilight') + '</div>'
      + '<table class="' + (o.cls || 'lbt') + '">' + h1 + h2 + B + (o.foot || []).map(fr).join('') + '</table>';
  }
  // CSV：第一行栏名（分组 + 栏名），后面每行一段
  function csv(f, R, o) {
    const C = F[norm(f)].cols, head = C.map(c => (c.g ? c.g + ' ' : '') + c.h);
    return [head].concat(R.map(([e, r]) => { ext(r, e, o); return C.map(c => c.tc ? hc(e[c.tc]) : c.v(e, r, o)); }));
  }
  window.LBFMT = { F, LIST, norm, ext, table, csv, hm };
})();
