function _callSpread(a, e, l) { return a.apply(e, l); }
(function (root) {
  'use strict';

  var MIN = 60e3,
    DAY = 864e5,
    DXB = 4 * 36e5,
    HOME = /^(DXB|DWC|OMDB|OMDW)$/;
  var z2 = function z2(n) {
    return String(n).padStart(2, '0');
  };
  var hm = function hm(m) {
    m = Math.round(m || 0);
    return Math.floor(m / 60) + ':' + z2(m % 60);
  };
  var esc = function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[c];
    });
  };
  var dayOf = function dayOf(t) {
    return Math.floor((t + DXB) / DAY);
  };
  var ymOf = function ymOf(t) {
    var d = new Date(t + DXB);
    return d.getUTCFullYear() * 12 + d.getUTCMonth();
  };
  var ymLab = function ymLab(ym, en) {
    var y = Math.floor(ym / 12),
      m = ym % 12;
    return en ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m] + ' ' + String(y).slice(2) : y + '-' + z2(m + 1);
  };
  var MON_DAYS = function MON_DAYS(ym) {
    var y = Math.floor(ym / 12),
      m = ym % 12;
    return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  };
  function legs(entries) {
    return (entries || []).filter(function (e) {
      return e && !e.del && !e.sim && (e.offB || e.std);
    }).map(function (e) {
      var off = e.offB || e.std,
        on = e.onB || (e.offB && e.ldg ? e.ldg + 5 * MIN : null) || null;
      var blk = e.offB && e.onB && e.onB > e.offB ? (e.onB - e.offB) / MIN : 0;
      var pfL = e.pfLdg != null ? !!e.pfLdg : !!e.pf;
      return {
        e: e,
        off: off,
        on: on || off + blk * MIN,
        std: e.std || off,
        blk: blk,
        ldg: pfL ? 1 : 0,
        dep: e.dep || '',
        arr: e.arr || ''
      };
    }).sort(function (a, b) {
      return a.off - b.off;
    });
  }
  function duties(L) {
    var D = [];
    var cur = null;
    L.forEach(function (l) {
      if (cur && l.off - cur.end < 6 * 36e5 && !HOME.test(cur.lastArr)) {
        cur.end = Math.max(cur.end, l.on);
        cur.lastArr = l.arr;
        cur.n++;
        return;
      }
      var rep = l.std - (HOME.test(l.dep) ? 85 : 80) * MIN;
      cur = {
        start: rep,
        dstart: HOME.test(l.dep) ? l.std - 135 * MIN : rep,
        end: l.on,
        lastArr: l.arr,
        n: 1
      };
      D.push(cur);
    });
    return D;
  }
  var kindOf = function kindOf(t) {
    t = String(t || '');
    if (/\b(SIM|FFS|LOFT|LPC|OPC)\b|simulator/i.test(t)) return 'sim';
    if (/\b(SBY|STBY|ASBY|HSBY|RSV|ULR)\b|stand\s?by|reserve/i.test(t)) return 'sby';
    if (/\b(AL|LV)\b|leave|vacation/i.test(t)) return 'leave';
    if (/\b(OFF|DO|RDO)\b|day off|\bREST\b|rest day/i.test(t)) return 'off';
    if (/\b(GRD|GND|TRG|CRM|SEP|DGR)\b|ground|training|course|classroom|medical|visa/i.test(t)) return 'grd';
    return 'duty';
  };
  function simEntries(roster) {
    return (roster || []).filter(function (r) {
      return r.k !== 'flight' && !r.a && kindOf(r.t) === 'sim' && r.s;
    }).map(function (r) {
      var d = new Date(r.s + DXB),
        id = d.getUTCFullYear() + z2(d.getUTCMonth() + 1) + z2(d.getUTCDate());
      return {
        k: 'SIM' + id,
        sim: 1,
        flt: 'FFS SIM',
        no: 'FFS SIM',
        dep: 'SIM',
        arr: 'SIM',
        type: 'B777 FFS',
        reg: '',
        date: r.s,
        std: r.s + 120 * MIN,
        offB: r.s + 120 * MIN,
        onB: r.s + 300 * MIN,
        src: {
          offB: 'plan',
          onB: 'plan'
        },
        note: String(r.t || '').slice(0, 40)
      };
    });
  }
  function compute(entries, now, roster) {
    now = now || Date.now();
    var L = legs(entries),
      D = duties(L),
      M = {};
    var R = (roster || []).filter(function (r) {
      return r.k !== 'flight' && r.s && r.e > r.s;
    }).map(function (r) {
      return {
        kind: kindOf(r.t),
        s: r.s,
        e: r.e,
        a: r.a
      };
    }).filter(function (r) {
      return r.kind !== 'leave' && r.kind !== 'off';
    });
    var sims = (entries || []).filter(function (e) {
      return e && !e.del && e.sim;
    });
    var mon = function mon(ym) {
      return M[ym] || (M[ym] = {
        ym: ym,
        blk: 0,
        duty: 0,
        days: new Set(),
        legs: 0,
        ldg: 0
      });
    };
    L.forEach(function (l) {
      var m = mon(ymOf(l.off));
      m.blk += l.blk;
      m.legs++;
      m.ldg += l.ldg;
    });
    D.forEach(function (d) {
      mon(ymOf(d.start)).duty += (d.end - d.start) / MIN;
      for (var k = dayOf(d.dstart); k <= dayOf(d.end - MIN); k++) mon(ymOf(k * DAY)).days.add(k);
    });
    {
      var ts = null;
      L.forEach(function (l) {
        if (HOME.test(l.dep)) ts = l.std - 135 * MIN;else if (ts == null) ts = l.std - 80 * MIN;
        if (HOME.test(l.arr) && ts != null) {
          if (l.on - ts < 20 * DAY) for (var k = dayOf(ts); k <= dayOf(l.on - MIN); k++) mon(ymOf(k * DAY)).days.add(k);
          ts = null;
        }
      });
    }
    R.forEach(function (r) {
      var m = mon(ymOf(r.s));
      if (r.kind !== 'sby' && !r.a) m.duty += (r.e - r.s) / MIN;
      m[r.kind] = (m[r.kind] || 0) + 1;
      var a = dayOf(r.a ? r.s + 12 * 36e5 - DXB : r.s),
        b = r.a ? a + Math.max(1, Math.round((r.e - r.s) / DAY)) - 1 : dayOf(r.e - MIN);
      for (var k = a; k <= b; k++) mon(ymOf(k * DAY)).days.add(k);
    });
    sims.forEach(function (e) {
      var m = mon(ymOf(e.offB));
      m.simN = (m.simN || 0) + 1;
    });
    var nowYm = ymOf(now),
      todayK = dayOf(now);
    Object.keys(M).forEach(function (k) {
      var m = M[k],
        first = Math.floor(Date.UTC(Math.floor(m.ym / 12), m.ym % 12, 1) / DAY),
        n = m.ym === nowYm ? todayK - first + 1 : MON_DAYS(m.ym);
      m.dutyDays = m.days.size;
      m.restDays = Math.max(0, n - m.days.size);
      m.partial = m.ym === nowYm;
    });
    var tot = L.reduce(function (s, l) {
      s.blk += l.blk;
      s.ldg += l.ldg;
      s.legs++;
      return s;
    }, {
      blk: 0,
      ldg: 0,
      legs: 0
    });
    var r30 = L.filter(function (l) {
      return l.off > now - 30 * DAY && l.off <= now + DAY;
    });
    var t30 = r30.reduce(function (s, l) {
      s.blk += l.blk;
      s.ldg += l.ldg;
      return s;
    }, {
      blk: 0,
      ldg: 0
    });
    var d30 = D.filter(function (d) {
      return d.start > now - 30 * DAY && d.start <= now;
    }).reduce(function (s, d) {
      return s + (d.end - d.start) / MIN;
    }, 0);
    var simTot = sims.length;
    return {
      L: L,
      D: D,
      M: M,
      tot: tot,
      r30: r30,
      t30: t30,
      d30: d30,
      nowYm: nowYm,
      simTot: simTot
    };
  }
  var C = {
    bl: '#2BB3A3',
    du: '#7B8CF0',
    rest: '#F2C39A',
    sim: '#B58CE6'
  };
  var CSS = '<style>.lbs{color:inherit;font-variant-numeric:tabular-nums}.lbs h4{margin:18px 0 8px;font-size:16px;font-weight:700;opacity:.9}' + '.lbs .lb-tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.lbs .lb-tl>div{border-radius:16px;padding:10px 14px;background:rgba(127,140,160,.10);border:1px solid rgba(127,140,160,.22)}' + '.lbs .lb-tl small{display:block;font-size:12px;font-weight:600;opacity:.65;margin-bottom:2px}.lbs .lb-tl b{font-size:26px;font-weight:800;letter-spacing:-.01em}.lbs .lb-tl>div:nth-child(1) b,.lbs .lb-tl>div:nth-child(4) b{color:' + C.bl + '}.lbs .lb-tl>div:nth-child(2) b{color:' + C.du + '}' + '.lbs table{border-collapse:collapse;width:100%;font-size:14.5px}.lbs td,.lbs th{padding:6px 6px;border-bottom:1px solid rgba(127,140,160,.18);text-align:left;white-space:nowrap;background:none;color:inherit}.lbs th{font-size:12px;font-weight:600;opacity:.6}.lbs .lb-r{text-align:right}' + '.lbs tr:hover td{background:rgba(127,140,160,.06)}.lbs .lb-mo td{vertical-align:middle}.lbs .lb-bar{height:9px;border-radius:5px;min-width:2px}.lbs .lb-bl{background:' + C.bl + '}.lbs .lb-du{background:' + C.du + ';opacity:.75}.lbs .lb-bw{width:34%}' + '.lbs .lb-p{opacity:.6;font-size:12px}.lbs .lb-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:' + C.bl + '}.lbs .lb-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 4px 0 10px;vertical-align:-1px}</style>';
  function html(entries, opt) {
    opt = opt || {};
    var en = opt.lang === 'en',
      X = function X(zh, e) {
        return en ? e : zh;
      },
      S = compute(entries, opt.now, opt.roster);
    var h = CSS + '<div class="lbs">';
    h += '<div class="lb-tl"><div><small>' + X('近 30 天 飞行', 'Last 30 d block') + '</small><b>' + hm(S.t30.blk) + '</b></div><div><small>' + X('近 30 天 执勤', 'Last 30 d duty') + '</small><b>' + hm(S.d30) + '</b></div><div><small>' + X('近 30 天 我落地', 'Last 30 d landings') + '</small><b>' + S.t30.ldg + '</b></div>' + '<div><small>' + X('总飞行时间', 'Total block') + '</small><b>' + hm(S.tot.blk + (opt.bfBlk || 0)) + '</b></div><div><small>' + X('总航段', 'Total sectors') + '</small><b>' + S.tot.legs + '</b></div><div><small>' + X('总落地次数', 'Total landings') + '</small><b>' + (S.tot.ldg + (opt.bfLdg || 0)) + '</b></div>' + (S.simTot ? '<div><small>' + X('模拟机 FFS SIM', 'FFS sim') + '</small><b>' + S.simTot + X(' 次 ', ' × ') + hm(S.simTot * 180) + '</b></div>' : '') + '</div>';
    h += '<h4>✈️ ' + X('最近 30 天的航班', 'Flights, last 30 days') + '</h4>';
    h += S.r30.length ? '<table><tr><th>' + X('日期', 'Date') + '</th><th>' + X('航班', 'Flight') + '</th><th>' + X('航段', 'Route') + '</th><th class="lb-r">' + X('飞行', 'Block') + '</th><th class="lb-r">🛬</th></tr>' + S.r30.slice().reverse().map(function (l) {
      var d = new Date(l.off);
      return '<tr><td>' + z2(d.getUTCDate()) + '/' + z2(d.getUTCMonth() + 1) + '</td><td>' + esc(l.e.flt || l.e.no || '') + '</td><td>' + esc(l.dep) + '→' + esc(l.arr) + '</td><td class="lb-r"><b>' + (l.blk ? hm(l.blk) : '—') + '</b></td><td class="lb-r">' + (l.ldg ? '<span class="lb-dot"></span>' : '') + '</td></tr>';
    }).join('') + '</table>' : '<div class="lb-p">' + X('最近 30 天没有记录', 'No flights in the last 30 days') + '</div>';
    var ms = Object.keys(S.M).map(Number).sort(function (a, b) {
        return b - a;
      }).slice(0, 12),
      mx = _callSpread(Math.max, Math, [1].concat(ms.map(function (k) {
        return Math.max(S.M[k].blk, S.M[k].duty);
      })));
    h += '<h4>📊 ' + X('每月统计（最近 12 个月，迪拜时间）', 'Monthly (last 12 months, Dubai time)') + '</h4>';
    h += '<table class="lb-mo"><tr><th>' + X('月份', 'Month') + '</th><th class="lb-r">' + X('飞行', 'Block') + '</th><th class="lb-r">' + X('执勤', 'Duty') + '</th><th class="lb-bw"></th><th class="lb-r">' + X('执勤天', 'Duty d') + '</th><th class="lb-r">' + X('休息天', 'Off d') + '</th><th class="lb-r">🛬</th></tr>' + ms.map(function (k) {
      var m = S.M[k];
      return '<tr><td>' + ymLab(k, en) + (m.partial ? ' <span class="lb-p">' + X('至今', 'so far') + '</span>' : '') + '</td><td class="lb-r"><b>' + hm(m.blk) + '</b></td><td class="lb-r">' + hm(m.duty) + '</td><td class="lb-bw"><div class="lb-bar lb-bl" style="width:' + (100 * m.blk / mx).toFixed(1) + '%"></div><div class="lb-bar lb-du" style="margin-top:2px;width:' + (100 * m.duty / mx).toFixed(1) + '%"></div></td><td class="lb-r">' + m.dutyDays + '</td><td class="lb-r">' + m.restDays + '</td><td class="lb-r">' + m.ldg + '</td></tr>' + (m.simN || m.sby || m.grd ? '<tr><td></td><td colspan="6" class="lb-p">' + [m.simN ? X('模拟机 ', 'Sim ') + m.simN + X(' 次', '') : '', m.sby ? X('备份 ', 'Standby ') + m.sby + X(' 次', '') : '', m.grd ? X('地面 ', 'Ground ') + m.grd + X(' 次', '') : ''].filter(Boolean).join(' · ') + '</td></tr>' : '');
    }).join('') + '</table>';
    var pie = function pie(a, b, lab) {
      var t = a + b || 1,
        ang = 2 * Math.PI * a / t,
        x = 50 + 46 * Math.sin(ang),
        y = 50 - 46 * Math.cos(ang);
      var arc = a <= 0 ? '' : a >= t ? '<circle cx="50" cy="50" r="46" fill="' + C.du + '"/>' : '<path d="M50 50 L50 4 A46 46 0 ' + (ang > Math.PI ? 1 : 0) + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z" fill="' + C.du + '"/>';
      return '<div style="text-align:center;flex:1;min-width:130px"><svg viewBox="0 0 100 100" width="120" height="120"><circle cx="50" cy="50" r="46" fill="' + C.rest + '" stroke="rgba(127,140,160,.35)" stroke-width="1.5"/>' + arc + '</svg><div style="font-weight:800">' + lab + '</div><div style="font-size:13px"><span style="color:' + C.du + '">●</span> ' + X('执勤 ', 'Duty ') + a + X(' 天', ' d') + ' (' + Math.round(100 * a / t) + '%) · <span style="color:' + C.rest + '">●</span> ' + X('休息 ', 'Off ') + b + X(' 天', ' d') + '</div></div>';
    };
    var cm = S.M[S.nowYm] || {
        dutyDays: 0,
        restDays: 0
      },
      yd = ms.reduce(function (q, k) {
        return q + S.M[k].dutyDays;
      }, 0),
      yr = ms.reduce(function (q, k) {
        return q + S.M[k].restDays;
      }, 0);
    h += '<h4>🗓 ' + X('执勤天 / 休息天', 'Duty days / days off') + '</h4><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-around">' + pie(cm.dutyDays, cm.restDays, X('本月（至今）', 'This month (so far)')) + pie(yd, yr, X('最近 12 个月', 'Last 12 months')) + '</div>';
    h += '<table class="lb-mo" style="margin-top:6px">' + ms.map(function (k) {
      var m = S.M[k],
        n = m.dutyDays + m.restDays || 1;
      return '<tr><td style="width:5.5em">' + ymLab(k, en) + '</td><td><div style="display:flex;height:16px;border-radius:6px;overflow:hidden;background:' + C.rest + '"><div style="background:' + C.du + ';width:' + (100 * m.dutyDays / n).toFixed(1) + '%"></div><div style="flex:1"></div></div></td><td class="lb-r" style="width:4.5em">' + m.dutyDays + ' / ' + m.restDays + '</td><td class="lb-r" style="width:4em">' + hm(m.duty) + '</td></tr>';
    }).join('') + '</table>';
    h += '<div class="lb-p">' + X('靛蓝 = 执勤天，杏色 = 休息天；右边：执勤 / 休息 天数、执勤小时', 'Indigo = duty days, apricot = days off; right: duty / off days, duty hours') + '</div>';
    h += '<div class="lb-p" style="margin-top:6px">' + X('青绿 = 飞行时间，靛蓝 = 执勤时间。执勤：迪拜出发提前 1:25 报到、外站出发提前 1:20，到最后一段挡轮挡；模拟机、地面课按排班时间算。执勤天按迪拜日期：迪拜出发从接车（STD 前 2:15）算，过了零点就是新的一天；驻外（不在迪拜）的日子、备份、模拟机、地面课都算执勤天。', 'Teal = block, indigo = duty. Duty: report 1:25 before STD from Dubai, 1:20 from outstations, to last on-block; sim/ground per roster. Duty days by Dubai date from pick-up (STD−2:15); days away from Dubai, standby, sim and ground count as duty days.') + '</div></div>';
    return h;
  }
  root.LBSTATS = {
    compute: compute,
    html: html,
    hm: hm,
    simEntries: simEntries,
    kindOf: kindOf
  };
})(typeof window !== 'undefined' ? window : globalThis);