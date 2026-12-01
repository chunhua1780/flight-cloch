(function () {
  'use strict';

  var z2 = function z2(n) {
    return String(n).padStart(2, '0');
  };
  var hm = function hm(m) {
    return m ? Math.floor(m / 60) + ':' + z2(Math.round(m) % 60) : '';
  };
  var hc = function hc(t) {
    return t ? z2(new Date(t).getUTCHours()) + ':' + z2(new Date(t).getUTCMinutes()) : '';
  };
  var ddmmyy = function ddmmyy(t) {
    if (!t) return '';
    var d = new Date(t);
    return z2(d.getUTCDate()) + '/' + z2(d.getUTCMonth() + 1) + '/' + String(d.getUTCFullYear()).slice(2);
  };
  var mmddyy = function mmddyy(t) {
    if (!t) return '';
    var d = new Date(t);
    return z2(d.getUTCMonth() + 1) + '/' + z2(d.getUTCDate()) + '/' + String(d.getUTCFullYear()).slice(2);
  };
  var ymd = function ymd(t) {
    if (!t) return '';
    var d = new Date(t);
    return d.getUTCFullYear() + '-' + z2(d.getUTCMonth() + 1) + '-' + z2(d.getUTCDate());
  };
  var E = function E(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[c];
    });
  };
  var cap = function cap(e, o) {
    return (e.role || o.role) === 'CAPT';
  };
  var picName = function picName(e, o) {
    return cap(e, o) ? 'SELF' : e.pic || '';
  };
  var rmk = function rmk(e) {
    return [e.flt, e.rmk].filter(Boolean).join(' · ');
  };
  var dt = function dt(e, f) {
    return e.offB || e.date;
  };
  var tm = function tm(k) {
    return {
      m: 1,
      t: k
    };
  };
  var ct = function ct(k) {
    return {
      n: 1,
      t: k
    };
  };
  var F = {
    easa: {
      name: 'EASA · UK CAA · UAE GCAA',
      short: 'EASA',
      rule: 'EASA Part-FCL, AMC1 FCL.050 (also UK CAA, UAE GCAA; meets ICAO Annex 1)',
      date: ddmmyy,
      cols: [{
        h: 'DATE',
        s: 'dd/mm/yy',
        v: function v(e) {
          return ddmmyy(dt(e));
        }
      }, {
        g: 'DEPARTURE',
        h: 'PLACE',
        v: function v(e) {
          return e.dep;
        }
      }, {
        g: 'DEPARTURE',
        h: 'TIME',
        tc: 'offB'
      }, {
        g: 'ARRIVAL',
        h: 'PLACE',
        v: function v(e) {
          return e.arr;
        }
      }, {
        g: 'ARRIVAL',
        h: 'TIME',
        tc: 'onB'
      }, {
        g: 'AIRCRAFT',
        h: 'MAKE, MODEL',
        v: function v(e) {
          return e.type;
        }
      }, {
        g: 'AIRCRAFT',
        h: 'REGISTRATION',
        v: function v(e) {
          return e.reg;
        }
      }, {
        g: 'SINGLE PILOT TIME',
        h: 'SE',
        v: function v() {
          return '';
        }
      }, {
        g: 'SINGLE PILOT TIME',
        h: 'ME',
        v: function v() {
          return '';
        }
      }, {
        h: 'MULTI-PILOT TIME',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block')
      }, {
        h: 'TOTAL TIME OF FLIGHT',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block'),
        b: 1
      }, {
        h: 'NAME PIC',
        v: picName
      }, {
        g: 'LANDINGS',
        h: 'DAY',
        v: function v(e, r) {
          return r.ldD || '';
        },
        tot: ct('ldD')
      }, {
        g: 'LANDINGS',
        h: 'NIGHT',
        v: function v(e, r) {
          return r.ldNn || '';
        },
        tot: ct('ldNn')
      }, {
        g: 'OPERATIONAL CONDITION TIME',
        h: 'NIGHT',
        v: function v(e, r) {
          return hm(r.night);
        },
        tot: tm('night')
      }, {
        g: 'OPERATIONAL CONDITION TIME',
        h: 'IFR',
        v: function v(e, r) {
          return hm(r.ifr);
        },
        tot: tm('ifr')
      }, {
        g: 'PILOT FUNCTION TIME',
        h: 'PILOT IN COMMAND',
        v: function v(e, r) {
          return hm(r.pic);
        },
        tot: tm('pic')
      }, {
        g: 'PILOT FUNCTION TIME',
        h: 'CO-PILOT',
        v: function v(e, r) {
          return hm(r.cop);
        },
        tot: tm('cop')
      }, {
        g: 'PILOT FUNCTION TIME',
        h: 'DUAL',
        v: function v() {
          return '';
        }
      }, {
        g: 'PILOT FUNCTION TIME',
        h: 'INSTRUCTOR',
        v: function v() {
          return '';
        }
      }, {
        h: 'REMARKS AND ENDORSEMENTS',
        v: rmk
      }]
    },
    faa: {
      name: 'FAA (USA)',
      short: 'FAA',
      rule: 'FAA 14 CFR 61.51',
      date: mmddyy,
      cols: [{
        h: 'DATE',
        s: 'mm/dd/yy',
        v: function v(e) {
          return mmddyy(dt(e));
        }
      }, {
        g: 'AIRCRAFT',
        h: 'MAKE & MODEL',
        v: function v(e) {
          return e.type;
        }
      }, {
        g: 'AIRCRAFT',
        h: 'IDENT',
        v: function v(e) {
          return e.reg;
        }
      }, {
        g: 'ROUTE OF FLIGHT',
        h: 'FROM',
        v: function v(e) {
          return e.dep;
        }
      }, {
        g: 'ROUTE OF FLIGHT',
        h: 'TO',
        v: function v(e) {
          return e.arr;
        }
      }, {
        g: 'TIMES (UTC)',
        h: 'OUT',
        tc: 'offB'
      }, {
        g: 'TIMES (UTC)',
        h: 'IN',
        tc: 'onB'
      }, {
        h: 'REMARKS',
        v: rmk
      }, {
        h: 'INSTR APP',
        v: function v() {
          return '';
        }
      }, {
        g: 'LANDINGS',
        h: 'DAY',
        v: function v(e, r) {
          return r.ldD || '';
        },
        tot: ct('ldD')
      }, {
        g: 'LANDINGS',
        h: 'NIGHT',
        v: function v(e, r) {
          return r.ldNn || '';
        },
        tot: ct('ldNn')
      }, {
        g: 'CATEGORY & CLASS',
        h: 'AMEL',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block')
      }, {
        g: 'CONDITIONS OF FLIGHT',
        h: 'NIGHT',
        v: function v(e, r) {
          return hm(r.night);
        },
        tot: tm('night')
      }, {
        g: 'CONDITIONS OF FLIGHT',
        h: 'ACTUAL INSTR',
        v: function v() {
          return '';
        }
      }, {
        g: 'CONDITIONS OF FLIGHT',
        h: 'SIM INSTR',
        v: function v() {
          return '';
        }
      }, {
        h: 'CROSS-COUNTRY',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block')
      }, {
        g: 'TYPE OF PILOTING TIME',
        h: 'DUAL RCVD',
        v: function v() {
          return '';
        }
      }, {
        g: 'TYPE OF PILOTING TIME',
        h: 'PIC',
        v: function v(e, r) {
          return hm(r.pic);
        },
        tot: tm('pic')
      }, {
        g: 'TYPE OF PILOTING TIME',
        h: 'SIC',
        v: function v(e, r) {
          return hm(r.cop);
        },
        tot: tm('cop')
      }, {
        h: 'TOTAL DURATION',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block'),
        b: 1
      }]
    },
    casa: {
      name: 'CASA (Australia)',
      short: 'CASA',
      rule: 'CASA CASR Part 61 (61.345)',
      date: ddmmyy,
      cols: [{
        h: 'DATE',
        s: 'dd/mm/yy',
        v: function v(e) {
          return ddmmyy(dt(e));
        }
      }, {
        g: 'AIRCRAFT',
        h: 'TYPE',
        v: function v(e) {
          return e.type;
        }
      }, {
        g: 'AIRCRAFT',
        h: 'REGISTRATION',
        v: function v(e) {
          return e.reg;
        }
      }, {
        h: 'PIC',
        v: picName
      }, {
        g: 'ROUTE',
        h: 'FROM',
        v: function v(e) {
          return e.dep;
        }
      }, {
        g: 'ROUTE',
        h: 'TO',
        v: function v(e) {
          return e.arr;
        }
      }, {
        g: 'TIMES (UTC)',
        h: 'OFF',
        tc: 'offB'
      }, {
        g: 'TIMES (UTC)',
        h: 'ON',
        tc: 'onB'
      }, {
        h: 'DETAILS OF FLIGHT',
        v: rmk
      }, {
        g: 'DAY',
        h: 'P1 (PIC)',
        v: function v(e, r) {
          return hm(r.picD);
        },
        tot: tm('picD')
      }, {
        g: 'DAY',
        h: 'ICUS',
        v: function v() {
          return '';
        }
      }, {
        g: 'DAY',
        h: 'P2',
        v: function v(e, r) {
          return hm(r.copD);
        },
        tot: tm('copD')
      }, {
        g: 'DAY',
        h: 'DUAL',
        v: function v() {
          return '';
        }
      }, {
        g: 'NIGHT',
        h: 'P1 (PIC)',
        v: function v(e, r) {
          return hm(r.picN);
        },
        tot: tm('picN')
      }, {
        g: 'NIGHT',
        h: 'ICUS',
        v: function v() {
          return '';
        }
      }, {
        g: 'NIGHT',
        h: 'P2',
        v: function v(e, r) {
          return hm(r.copN);
        },
        tot: tm('copN')
      }, {
        g: 'NIGHT',
        h: 'DUAL',
        v: function v() {
          return '';
        }
      }, {
        g: 'INSTRUMENT',
        h: 'IN FLIGHT',
        v: function v(e, r) {
          return hm(r.ifr);
        },
        tot: tm('ifr')
      }, {
        g: 'INSTRUMENT',
        h: 'GROUND',
        v: function v() {
          return '';
        }
      }, {
        g: 'LANDINGS',
        h: 'DAY',
        v: function v(e, r) {
          return r.ldD || '';
        },
        tot: ct('ldD')
      }, {
        g: 'LANDINGS',
        h: 'NIGHT',
        v: function v(e, r) {
          return r.ldNn || '';
        },
        tot: ct('ldNn')
      }, {
        h: 'TOTAL',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block'),
        b: 1
      }]
    },
    tc: {
      name: 'Transport Canada',
      short: 'TC',
      rule: 'Transport Canada CARs 401.08',
      date: ymd,
      cols: [{
        h: 'DATE',
        s: 'yyyy-mm-dd',
        v: function v(e) {
          return ymd(dt(e));
        }
      }, {
        g: 'AIRCRAFT',
        h: 'TYPE',
        v: function v(e) {
          return e.type;
        }
      }, {
        g: 'AIRCRAFT',
        h: 'REG',
        v: function v(e) {
          return e.reg;
        }
      }, {
        g: 'CREW',
        h: 'PIC',
        v: picName
      }, {
        g: 'ROUTE',
        h: 'FROM',
        v: function v(e) {
          return e.dep;
        }
      }, {
        g: 'ROUTE',
        h: 'TO',
        v: function v(e) {
          return e.arr;
        }
      }, {
        g: 'TIMES (UTC)',
        h: 'OFF',
        tc: 'offB'
      }, {
        g: 'TIMES (UTC)',
        h: 'ON',
        tc: 'onB'
      }, {
        g: 'DAY',
        h: 'DUAL',
        v: function v() {
          return '';
        }
      }, {
        g: 'DAY',
        h: 'PIC',
        v: function v(e, r) {
          return hm(r.picD);
        },
        tot: tm('picD')
      }, {
        g: 'DAY',
        h: 'CO-PILOT',
        v: function v(e, r) {
          return hm(r.copD);
        },
        tot: tm('copD')
      }, {
        g: 'NIGHT',
        h: 'DUAL',
        v: function v() {
          return '';
        }
      }, {
        g: 'NIGHT',
        h: 'PIC',
        v: function v(e, r) {
          return hm(r.picN);
        },
        tot: tm('picN')
      }, {
        g: 'NIGHT',
        h: 'CO-PILOT',
        v: function v(e, r) {
          return hm(r.copN);
        },
        tot: tm('copN')
      }, {
        h: 'X-COUNTRY',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block')
      }, {
        g: 'INSTRUMENT',
        h: 'ACTUAL',
        v: function v() {
          return '';
        }
      }, {
        g: 'INSTRUMENT',
        h: 'HOOD',
        v: function v() {
          return '';
        }
      }, {
        g: 'T/O & LDG',
        h: 'DAY',
        v: function v(e, r) {
          return r.ldD || '';
        },
        tot: ct('ldD')
      }, {
        g: 'T/O & LDG',
        h: 'NIGHT',
        v: function v(e, r) {
          return r.ldNn || '';
        },
        tot: ct('ldNn')
      }, {
        h: 'TOTAL',
        v: function v(e, r) {
          return hm(r.block);
        },
        tot: tm('block'),
        b: 1
      }, {
        h: 'REMARKS',
        v: rmk
      }]
    }
  };
  var LIST = [['easa', 'EASA · UK · GCAA'], ['faa', 'FAA'], ['casa', 'CASA'], ['tc', 'Transport Canada'], ['caac', '中国民航 CAAC']];
  var norm = function norm(f) {
    return f === 'jepp' || !f ? 'easa' : F[f] || f === 'caac' ? f : 'easa';
  };
  function ext(r, e, o) {
    var blk = r.block || 0,
      n = Math.min(blk, r.night || 0),
      d = blk - n,
      c = cap(e, o);
    r.picD = c ? d : 0;
    r.picN = c ? n : 0;
    r.copD = c ? 0 : d;
    r.copN = c ? 0 : n;
    return r;
  }
  function table(f, R, o) {
    var D = F[norm(f)],
      C = D.cols,
      time = o.time || function (e, k) {
        return '<td>' + hc(e[k]) + '</td>';
      };
    var h1 = '<tr>',
      h2 = '<tr>';
    for (var i = 0; i < C.length;) {
      var c = C[i];
      if (!c.g) {
        h1 += '<th rowspan="2">' + c.h + (c.s ? '<br><small>' + c.s + '</small>' : '') + '</th>';
        i++;
        continue;
      }
      var j = i;
      while (j < C.length && C[j].g === c.g) j++;
      h1 += '<th colspan="' + (j - i) + '">' + c.g + '</th>';
      for (var k = i; k < j; k++) h2 += '<th>' + C[k].h + '</th>';
      i = j;
    }
    h1 += '</tr>';
    h2 += '</tr>';
    var B = R.map(function (_ref) {
      var e = _ref[0],
        r = _ref[1];
      ext(r, e, o);
      return '<tr' + (o.rowAttr ? o.rowAttr(e) : '') + '>' + C.map(function (c) {
        return c.tc ? time(e, c.tc) : '<td' + (c.b ? ' class="b"' : '') + '>' + E(c.v(e, r, o)) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    var first = C.findIndex(function (c) {
      return c.tot;
    });
    var fr = function fr(_ref2) {
      var lab = _ref2[0],
        g = _ref2[1],
        cls = _ref2[2];
      return '<tr class="' + (cls || 'tot') + '"><td colspan="' + first + '">' + E(lab) + '</td>' + C.slice(first).map(function (c) {
        return !c.tot ? '<td></td>' : '<td' + (c.b ? ' class="b"' : '') + '>' + (c.tot.m ? hm(g(c.tot.t)) : g(c.tot.t) || 0) + '</td>';
      }).join('') + '</tr>';
    };
    var tb = '<table class="' + (o.cls || 'lbt') + '">' + h1 + h2 + B + (o.foot || []).map(fr).join('') + '</table>';
    if (o.bare) return tb;
    return '<h1>PILOT LOGBOOK</h1><div class="lmeta">' + E(o.name || '—') + (o.lic ? ' · ' + E(o.lic) : '') + ' · ' + D.rule + ' · times UTC · night: ' + (o.nightCivil === false ? 'sunset to sunrise' : 'end of evening to beginning of morning civil twilight') + '</div>' + '<table class="' + (o.cls || 'lbt') + '">' + h1 + h2 + B + (o.foot || []).map(fr).join('') + '</table>';
  }
  function csv(f, R, o) {
    var C = F[norm(f)].cols,
      head = C.map(function (c) {
        return (c.g ? c.g + ' ' : '') + c.h;
      });
    return [head].concat(R.map(function (_ref3) {
      var e = _ref3[0],
        r = _ref3[1];
      ext(r, e, o);
      return C.map(function (c) {
        return c.tc ? hc(e[c.tc]) : c.v(e, r, o);
      });
    }));
  }
  window.LBFMT = {
    F: F,
    LIST: LIST,
    norm: norm,
    ext: ext,
    table: table,
    csv: csv,
    hm: hm
  };
})();