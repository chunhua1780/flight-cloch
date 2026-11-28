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
      return e && !e.del && (e.offB || e.std);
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
        end: l.on,
        lastArr: l.arr,
        n: 1
      };
      D.push(cur);
    });
    return D;
  }
  function compute(entries, now) {
    now = now || Date.now();
    var L = legs(entries),
      D = duties(L),
      M = {};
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
      for (var k = dayOf(d.start); k <= dayOf(d.end - MIN); k++) mon(ymOf(k * DAY)).days.add(k);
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
    return {
      L: L,
      D: D,
      M: M,
      tot: tot,
      r30: r30,
      t30: t30,
      d30: d30,
      nowYm: nowYm
    };
  }
  var CSS = '<style>.lbs{font-family:inherit;color:#000}.lbs h4{margin:12px 0 6px;font-size:17px}.lbs .tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.lbs .tl div{border:2.5px solid #000;border-radius:12px;padding:6px 10px;background:#fff}.lbs .tl small{display:block;font-size:12px;font-weight:700;color:#444}.lbs .tl b{font-size:26px;font-weight:900;font-variant-numeric:tabular-nums}' + '.lbs table{border-collapse:collapse;width:100%;font-size:15px;font-variant-numeric:tabular-nums}.lbs td,.lbs th{padding:4px 5px;border-bottom:1px solid #bbb;text-align:left;white-space:nowrap}.lbs th{font-size:12px;color:#444}.lbs td.r,.lbs th.r{text-align:right}.lbs .mo td{vertical-align:middle}' + '.lbs .bar{height:12px;background:#000;border-radius:3px;min-width:1px}.lbs .bar.d{background:#888}.lbs .bw{width:38%}.lbs .p{color:#666;font-size:11px}</style>';
  function html(entries, opt) {
    opt = opt || {};
    var en = opt.lang === 'en',
      X = function X(zh, e) {
        return en ? e : zh;
      },
      S = compute(entries, opt.now);
    var h = CSS + '<div class="lbs">';
    h += '<div class="tl"><div><small>' + X('近 30 天 飞行', 'Last 30 d block') + '</small><b>' + hm(S.t30.blk) + '</b></div><div><small>' + X('近 30 天 执勤', 'Last 30 d duty') + '</small><b>' + hm(S.d30) + '</b></div><div><small>' + X('近 30 天 我落地', 'Last 30 d landings') + '</small><b>' + S.t30.ldg + '</b></div>' + '<div><small>' + X('总飞行时间', 'Total block') + '</small><b>' + hm(S.tot.blk + (opt.bfBlk || 0)) + '</b></div><div><small>' + X('总航段', 'Total sectors') + '</small><b>' + S.tot.legs + '</b></div><div><small>' + X('总落地次数', 'Total landings') + '</small><b>' + (S.tot.ldg + (opt.bfLdg || 0)) + '</b></div></div>';
    h += '<h4>✈️ ' + X('最近 30 天的航班', 'Flights, last 30 days') + '</h4>';
    h += S.r30.length ? '<table><tr><th>' + X('日期', 'Date') + '</th><th>' + X('航班', 'Flight') + '</th><th>' + X('航段', 'Route') + '</th><th class="r">' + X('飞行', 'Block') + '</th><th class="r">🛬</th></tr>' + S.r30.slice().reverse().map(function (l) {
      var d = new Date(l.off);
      return '<tr><td>' + z2(d.getUTCDate()) + '/' + z2(d.getUTCMonth() + 1) + '</td><td>' + esc(l.e.flt || l.e.no || '') + '</td><td>' + esc(l.dep) + '→' + esc(l.arr) + '</td><td class="r"><b>' + (l.blk ? hm(l.blk) : '—') + '</b></td><td class="r">' + (l.ldg ? '●' : '') + '</td></tr>';
    }).join('') + '</table>' : '<div class="p">' + X('最近 30 天没有记录', 'No flights in the last 30 days') + '</div>';
    var ms = Object.keys(S.M).map(Number).sort(function (a, b) {
        return b - a;
      }).slice(0, 12),
      mx = Math.max.apply(Math, [1].concat(ms.map(function (k) {
        return Math.max(S.M[k].blk, S.M[k].duty);
      })));
    h += '<h4>📊 ' + X('每月统计（最近 12 个月，迪拜时间）', 'Monthly (last 12 months, Dubai time)') + '</h4>';
    h += '<table class="mo"><tr><th>' + X('月份', 'Month') + '</th><th class="r">' + X('飞行', 'Block') + '</th><th class="r">' + X('执勤', 'Duty') + '</th><th class="bw"></th><th class="r">' + X('执勤天', 'Duty d') + '</th><th class="r">' + X('休息天', 'Off d') + '</th><th class="r">🛬</th></tr>' + ms.map(function (k) {
      var m = S.M[k];
      return '<tr><td>' + ymLab(k, en) + (m.partial ? ' <span class="p">' + X('至今', 'so far') + '</span>' : '') + '</td><td class="r"><b>' + hm(m.blk) + '</b></td><td class="r">' + hm(m.duty) + '</td><td class="bw"><div class="bar" style="width:' + (100 * m.blk / mx).toFixed(1) + '%"></div><div class="bar d" style="margin-top:2px;width:' + (100 * m.duty / mx).toFixed(1) + '%"></div></td><td class="r">' + m.dutyDays + '</td><td class="r">' + m.restDays + '</td><td class="r">' + m.ldg + '</td></tr>';
    }).join('') + '</table>';
    h += '<div class="p" style="margin-top:6px">' + X('黑条 = 飞行时间，灰条 = 执勤时间。执勤：迪拜出发提前 1:25 报到、外站出发提前 1:20，到最后一段挡轮挡；只算记录本里的航班（模拟机、地面课不算）。', 'Black = block, grey = duty. Duty: report 1:25 before STD from Dubai, 1:20 from outstations, to last on-block; logbook flights only (no sim/ground).') + '</div></div>';
    return h;
  }
  root.LBSTATS = {
    compute: compute,
    html: html,
    hm: hm
  };
})(typeof window !== 'undefined' ? window : globalThis);