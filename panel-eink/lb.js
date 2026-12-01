'use strict';

function _createForOfIteratorHelperLoose(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (t) return (t = t.call(r)).next.bind(t); if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var o = 0; return function () { return o >= r.length ? { done: !0 } : { done: !1, value: r[o++] }; }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _regenerator() { var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
var LBK = [];
try {
  LBK = JSON.parse(localStorage.getItem('pnl.lb') || '[]');
} catch (e) {}
var LBQ = {};
try {
  LBQ = JSON.parse(localStorage.getItem('pnl.lbq') || '{}');
} catch (e) {}
var lbSave = function lbSave() {
  ls('lb', JSON.stringify(LBK));
  ls('lbq', JSON.stringify(LBQ));
};
var LBM = new Date().toISOString().slice(0, 7);
var lbMsg = '',
  LBV = function () {
    try {
      return localStorage.getItem('pnl.lbv') || 'sum';
    } catch (e) {
      return 'sum';
    }
  }();
var LBRK = {
  man: 3,
  adsb: 2,
  est: 1.5,
  fa: 1,
  plan: 0
};
function lbAdsb(_x) {
  return _lbAdsb.apply(this, arguments);
}
function _lbAdsb() {
  _lbAdsb = _asyncToGenerator(_regenerator().m(function _callee(e) {
    var j, st, y, ch, put, ok1, mv, ib, lg, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          if (!(!e || !navigator.onLine)) {
            _context.n = 1;
            break;
          }
          return _context.a(2, false);
        case 1:
          _context.p = 1;
          _context.n = 2;
          return fetch(API + '?action=logtimes&o=' + encodeURIComponent(e.depI || '') + '&d=' + encodeURIComponent(e.arrI || '') + '&t=' + (e.std || e.date) + '&reg=' + encodeURIComponent(e.reg || '') + '&_=' + Date.now(), {
            cache: 'no-store'
          });
        case 2:
          _context.n = 3;
          return _context.v.json();
        case 3:
          j = _context.v;
          if (!(!j || !j.ok || !j.found || !j.status || !(j.status.off || j.status.on))) {
            _context.n = 4;
            break;
          }
          return _context.a(2, false);
        case 4:
          st = j.status, y = JSON.parse(JSON.stringify(e));
          y.src = y.src || {};
          ch = false;
          put = function put(f, v, src) {
            if (v && (LBRK[src] || 0) >= (LBRK[y.src[f]] || 0) && y.src[f] !== 'man' && (y[f] !== v || y.src[f] !== src)) {
              y[f] = v;
              y.src[f] = src;
              ch = true;
            }
          };
          put('to', st.off, 'adsb');
          put('ldg', st.on, 'adsb');
          ok1 = function ok1(v) {
            return v && st.off && st.off - v > 0 && st.off - v < 180 * MIN;
          }, mv = ok1(st.move) ? st.move : ok1(st.taxi) ? st.taxi - 2 * MIN : null;
          if (mv) put('offB', mv, 'adsb');else if (st.off) put('offB', st.off - Math.min(30, e.taxiP || 15) * MIN, 'est');
          ib = st.in && st.on && st.in - st.on > 0 && st.in - st.on < 180 * MIN ? st.in : null, lg = st.lastGnd && st.on && st.lastGnd > st.on && st.lastGnd - st.on < 180 * MIN ? st.lastGnd + MIN : 0;
          if (ib) put('onB', ib, 'adsb');else if (st.on) put('onB', Math.max(st.on + 10 * MIN, lg), 'est');
          if (st.reg && !y.reg) {
            y.reg = st.reg;
            ch = true;
          }
          if (ch) lbPut(y);
          return _context.a(2, ch);
        case 5:
          _context.p = 5;
          _t = _context.v;
          return _context.a(2, false);
      }
    }, _callee, null, [[1, 5]]);
  }));
  return _lbAdsb.apply(this, arguments);
}
function lbAutoAdsb() {
  return _lbAutoAdsb.apply(this, arguments);
}
function _lbAutoAdsb() {
  _lbAutoAdsb = _asyncToGenerator(_regenerator().m(function _callee2() {
    var now, n, _iterator, _step, e;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.n) {
        case 0:
          now = Date.now();
          n = 0;
          _iterator = _createForOfIteratorHelperLoose(LBK.filter(function (x) {
            return !x.sim && x.std > now - 3 * 864e5 && now > (x.ldg || 0) + 20 * MIN && ['to', 'ldg', 'offB', 'onB'].some(function (f) {
              return !x.src || (LBRK[x.src[f]] || 0) < 2;
            });
          }).slice(0, 4));
        case 1:
          if ((_step = _iterator()).done) {
            _context2.n = 4;
            break;
          }
          e = _step.value;
          _context2.n = 2;
          return lbAdsb(e);
        case 2:
          if (!_context2.v) {
            _context2.n = 3;
            break;
          }
          n++;
        case 3:
          _context2.n = 1;
          break;
        case 4:
          return _context2.a(2, n);
      }
    }, _callee2);
  }));
  return _lbAutoAdsb.apply(this, arguments);
}
function acctSync() {
  return _acctSync.apply(this, arguments);
}
function _acctSync() {
  _acctSync = _asyncToGenerator(_regenerator().m(function _callee3() {
    var j, _t2, _t3;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.p = _context3.n) {
        case 0:
          _t2 = !window.GD || !GD.on || !GD.user();
          if (_t2) {
            _context3.n = 2;
            break;
          }
          _context3.n = 1;
          return GD.ensure();
        case 1:
          _t2 = !_context3.v;
        case 2:
          if (!_t2) {
            _context3.n = 3;
            break;
          }
          return _context3.a(2, false);
        case 3:
          _context3.p = 3;
          if (!ls('key')) {
            _context3.n = 5;
            break;
          }
          _context3.n = 4;
          return GD.link({
            url: API,
            key: ls('key')
          });
        case 4:
          return _context3.a(2, false);
        case 5:
          _context3.n = 6;
          return GD.me();
        case 6:
          j = _context3.v;
          if (!(j && j.be && j.be.key)) {
            _context3.n = 7;
            break;
          }
          ls('key', j.be.key);
          ls('api', j.be.url);
          setTimeout(function () {
            return location.reload();
          }, 800);
          return _context3.a(2, true);
        case 7:
          _context3.n = 9;
          break;
        case 8:
          _context3.p = 8;
          _t3 = _context3.v;
        case 9:
          return _context3.a(2, false);
      }
    }, _callee3, null, [[3, 8]]);
  }));
  return _acctSync.apply(this, arguments);
}
setTimeout(acctSync, 3000);
function lbSync() {
  return _lbSync.apply(this, arguments);
}
function _lbSync() {
  _lbSync = _asyncToGenerator(_regenerator().m(function _callee4() {
    var useGD, rr, send, j, _t4, _t5, _t6, _t7;
    return _regenerator().w(function (_context4) {
      while (1) switch (_context4.p = _context4.n) {
        case 0:
          useGD = !ls('key') && window.GD && GD.on && GD.user();
          if (!(!navigator.onLine || !ls('key') && !useGD)) {
            _context4.n = 1;
            break;
          }
          lbMsg = '📵 ' + (navigator.onLine ? X('还没连云端：点「G 登录」用 Google 账户同步', 'Not connected — tap “G Sign in” to sync with Google') : X('离线：显示手机里保存的记录，改动有网时再同步', 'Offline — showing saved records; changes sync when online'));
          return _context4.a(2);
        case 1:
          if (!(useGD && GD.need())) {
            _context4.n = 2;
            break;
          }
          lbMsg = '🔑 ' + X('Google 登录过期了：点「G 登录」重新连接', 'Google sign-in expired — tap “G Sign in” to reconnect');
          return _context4.a(2);
        case 2:
          if (useGD) {
            _context4.n = 6;
            break;
          }
          _context4.p = 3;
          _context4.n = 4;
          return lbAutoAdsb();
        case 4:
          _context4.n = 6;
          break;
        case 5:
          _context4.p = 5;
          _t4 = _context4.v;
        case 6:
          if (useGD) {
            _context4.n = 11;
            break;
          }
          _context4.p = 7;
          if (!(Date.now() - +(ls('rosterT') || 0) > 6 * 36e5)) {
            _context4.n = 9;
            break;
          }
          _context4.n = 8;
          return postK({
            action: 'roster',
            days: 400
          });
        case 8:
          rr = _context4.v;
          if (rr && rr.ok) {
            ls('roster', JSON.stringify(rr.ev));
            ls('rosterT', String(Date.now()));
            LBSTATS.simEntries(rr.ev).forEach(function (x) {
              if (!LBK.some(function (e) {
                return e.k === x.k;
              })) lbPut(x);
            });
          }
        case 9:
          _context4.n = 11;
          break;
        case 10:
          _context4.p = 10;
          _t5 = _context4.v;
        case 11:
          send = Object.keys(LBQ).map(function (k) {
            return LBQ[k];
          });
          _context4.p = 12;
          if (!useGD) {
            _context4.n = 14;
            break;
          }
          _context4.n = 13;
          return GD.lbsync({
            entries: send
          });
        case 13:
          _t6 = _context4.v;
          _context4.n = 16;
          break;
        case 14:
          _context4.n = 15;
          return postK({
            action: 'lbsync',
            entries: send,
            set: null,
            setU: 0,
            table: null
          });
        case 15:
          _t6 = _context4.v;
        case 16:
          j = _t6;
          _context4.n = 18;
          break;
        case 17:
          _context4.p = 17;
          _t7 = _context4.v;
          j = {
            ok: false,
            error: _t7.message
          };
        case 18:
          if (!(!j || !j.ok)) {
            _context4.n = 19;
            break;
          }
          lbMsg = '⚠️ ' + (j && j.error || '?');
          return _context4.a(2);
        case 19:
          LBQ = {};
          LBK = (j.entries || []).filter(function (e) {
            return !e.del;
          }).sort(function (a, b) {
            return (b.offB || b.date) - (a.offB || a.date);
          });
          if (j.set) ls('lbset', JSON.stringify(j.set));
          lbSave();
          lbMsg = '✅ ' + XS('已同步 ' + LBK.length + ' 条', 'Synced ' + LBK.length + ' entries');
        case 20:
          return _context4.a(2);
      }
    }, _callee4, null, [[12, 17], [7, 10], [3, 5]]);
  }));
  return _lbSync.apply(this, arguments);
}
function lbPut(e) {
  e.u = Date.now();
  LBQ[e.k] = e;
  var i = LBK.findIndex(function (x) {
    return x.k === e.k;
  });
  if (i >= 0) LBK[i] = e;else LBK.unshift(e);
  lbSave();
}
var lbHm = function lbHm(m) {
  return m > 0 ? Math.floor(m / 60) + ':' + String(Math.round(m % 60)).padStart(2, '0') : '—';
};
var lbT = function lbT(t) {
  return t ? hmZ(t) : '—';
};
function lbFromLeg(L) {
  var k = String(L.k).replace(/[^\w.-]/g, '');
  var e = LBK.find(function (x) {
    return x.k === k;
  });
  if (e) return e;
  var set = {};
  try {
    set = JSON.parse(ls('lbset') || '{}');
  } catch (x) {}
  var N = (L.n || []).filter(function (w) {
      return w.length >= 4;
    }),
    to = offOf(L),
    tx = Math.min(30, L.tx || 15) * MIN;
  e = {
    k: k,
    flt: L.no,
    cs: csOf(L),
    date: L.std,
    dep: L.dep || L.ai,
    arr: L.arr || L.bi,
    depI: L.ai,
    arrI: L.bi,
    type: typeof OFP !== 'undefined' && OFP.normType ? OFP.normType(L.ty || '') : L.ty || '',
    reg: typeof OFP !== 'undefined' && OFP.normReg ? OFP.normReg(L.reg || '') : L.reg || '',
    role: set.role || 'CAPT',
    pf: false,
    pic: '',
    rmk: '',
    src: {
      offB: 'plan',
      to: 'plan',
      ldg: 'plan',
      onB: 'plan'
    },
    std: L.std,
    taxiP: Math.round(tx / MIN),
    dp: N.length ? [N[0][2], N[0][3]] : null,
    ap: N.length ? [N[N.length - 1][2], N[N.length - 1][3]] : null,
    pts: N.filter(function (w, i) {
      return i === 0 || i === N.length - 1 || i % Math.ceil(N.length / 120) === 0;
    }).map(function (w) {
      return [w[2], w[3], w[1]];
    }),
    to: to,
    offB: to - tx,
    ldg: to + L.tr * MIN,
    onB: to + L.tr * MIN + 8 * MIN
  };
  if (atdOf(L)) Object.keys(e.src).forEach(function (f) {
    return e.src[f] = 'fa';
  });
  lbPut(e);
  return e;
}
var lbSet = function lbSet() {
  var S = {};
  try {
    S = JSON.parse(ls('lbset') || '{}');
  } catch (e) {}
  if (ls('lbfmt')) S.fmt = ls('lbfmt');
  S = Object.assign({
    fmt: 'easa',
    role: 'CAPT',
    name: '',
    lic: '',
    night: 'auto',
    bf: {}
  }, S);
  S.fmt = LBFMT.norm(S.fmt);
  return S;
};
var lbThr = function lbThr(S) {
  return S.night === 'sun' ? -0.833 : S.night === 'civil' ? -6 : S.fmt === 'caac' ? -0.833 : -6;
};
function lbPos(e, t) {
  if (t <= e.to || !e.pts || e.pts.length < 2) return t <= e.to || !e.pts ? e.dp : e.ap;
  if (t >= e.ldg) return e.ap;
  var P = e.pts,
    plan = P[P.length - 1][2] || 1,
    m = (t - e.to) / Math.max(MIN, e.ldg - e.to) * plan;
  for (var i = 1; i < P.length; i++) if (P[i][2] >= m) {
    var a = P[i - 1],
      b = P[i],
      f = (m - a[2]) / Math.max(.01, b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  return e.ap;
}
var lbPf = function lbPf(e) {
  return [e.pfTo != null ? !!e.pfTo : !!e.pf, e.pfLdg != null ? !!e.pfLdg : !!e.pf];
};
function lbCalc(e, S) {
  var ok = e.offB && e.to && e.ldg && e.onB && e.onB > e.offB,
    th = lbThr(S),
    night = function night(p, t) {
      return p && sunEl(t, p[0], p[1]) < th;
    };
  var r = {
    blk: ok ? Math.round((e.onB - e.offB) / MIN) : 0,
    air: e.to && e.ldg && e.ldg > e.to ? Math.round((e.ldg - e.to) / MIN) : 0,
    night: 0
  };
  r.block = S.ftime === 'air' ? r.air : r.blk;
  if (!ok) return r;
  var t0 = S.ftime === 'air' ? e.to : e.offB,
    t1 = S.ftime === 'air' ? e.ldg : e.onB;
  for (var t = t0 + 30e3; t < t1; t += MIN) if (night(lbPos(e, t), t)) r.night++;
  var toN = night(e.dp, e.to),
    ldN = night(e.ap, e.ldg),
    pf = lbPf(e),
    cap = (e.role || S.role) === 'CAPT';
  return Object.assign(r, {
    pic: cap ? r.block : 0,
    cop: cap ? 0 : r.block,
    ifr: r.block,
    toD: pf[0] && !toN ? 1 : 0,
    toNn: pf[0] && toN ? 1 : 0,
    ldD: pf[1] && !ldN ? 1 : 0,
    ldNn: pf[1] && ldN ? 1 : 0
  });
}
var z2 = function z2(n) {
    return String(n).padStart(2, '0');
  },
  lbHC = function lbHC(t) {
    return t ? z2(new Date(t).getUTCHours()) + ':' + z2(new Date(t).getUTCMinutes()) : '';
  },
  lbH = function lbH(m) {
    return m ? Math.floor(m / 60) + ':' + z2(m % 60) : '';
  };
var lbD = function lbD(t) {
    if (!t) return '';
    var d = new Date(t);
    return d.getUTCFullYear() + '-' + z2(d.getUTCMonth() + 1) + '-' + z2(d.getUTCDate());
  },
  lbDs = function lbDs(t) {
    if (!t) return '';
    var d = new Date(t);
    return z2(d.getUTCDate()) + '/' + z2(d.getUTCMonth() + 1) + '/' + String(d.getUTCFullYear()).slice(2);
  };
var LBF = ['block', 'air', 'pic', 'cop', 'night', 'ifr', 'toD', 'toNn', 'ldD', 'ldNn'];
function lbTable(S, mon) {
  var tm = function tm(e) {
      return e.offB || e.date;
    },
    inM = function inM(e) {
      return lbD(tm(e)).slice(0, 7) === mon;
    };
  var ALL = LBK.slice().sort(function (a, b) {
      return tm(a) - tm(b);
    }),
    R = (mon ? ALL.filter(inM) : ALL).map(function (e) {
      return [e, lbCalc(e, S)];
    });
  var P = mon ? ALL.filter(function (e) {
      return lbD(tm(e)).slice(0, 7) < mon;
    }).map(function (e) {
      return lbCalc(e, S);
    }) : [],
    prev = function prev(k) {
      return P.reduce(function (q, r) {
        return q + (r[k] || 0);
      }, 0);
    };
  if (!R.length) return '<div class="ok">' + (mon ? XS(mon + ' 没有记录', 'No records in ' + mon) : XS('还没有记录', 'No records')) + '</div>';
  var tot = function tot(k) {
      return R.reduce(function (s, x) {
        return s + (x[1][k] || 0);
      }, 0);
    },
    bf = function bf(k) {
      return k === 'air' ? 0 : (S.bf || {})[k] || 0;
    },
    hasBf = LBF.some(function (k) {
      return (S.bf || {})[k];
    });
  var tc = function tc(e, f) {
    return '<td class="lbt" data-k="' + esc(e.k) + '" data-f="' + f + '">' + lbHC(e[f]) + (e.src && {
      plan: '<sup>P</sup>',
      est: '<sup>E</sup>',
      adsb: '<sup>A</sup>',
      man: '<sup>✎</sup>'
    }[e.src[f]] || '') + '</td>';
  };
  if (S.fmt === 'caac') {
    var H = '<tr><th rowspan="2">日期</th><th rowspan="2">航班号</th><th rowspan="2">型别</th><th rowspan="2">登记号</th><th colspan="2">航段</th><th colspan="4">时刻（UTC）</th><th colspan="2">飞行时间</th><th colspan="2">资格时间</th><th rowspan="2">夜航</th><th rowspan="2">仪表</th><th colspan="2">起飞</th><th colspan="2">着陆</th><th rowspan="2">备注</th></tr>' + '<tr><th>起飞地点</th><th>着陆地点</th><th>撤轮挡</th><th>起飞</th><th>着陆</th><th>挡轮挡</th><th>总时间</th><th>空中</th><th>机长</th><th>副驾驶</th><th>昼</th><th>夜</th><th>昼</th><th>夜</th></tr>';
    var B = R.map(function (_ref) {
      var e = _ref[0],
        r = _ref[1];
      return '<tr' + (LBQ[e.k] ? ' class="q"' : '') + '><td>' + lbD(e.offB || e.date) + '</td><td>' + esc(e.flt) + '</td><td>' + esc(e.type || '') + '</td><td>' + esc(e.reg || '') + '</td><td>' + esc(e.dep) + '</td><td>' + esc(e.arr) + '</td>' + tc(e, 'offB') + tc(e, 'to') + tc(e, 'ldg') + tc(e, 'onB') + '<td class="b">' + lbH(r.block) + '</td><td>' + lbH(r.air) + '</td><td>' + lbH(r.pic) + '</td><td>' + lbH(r.cop) + '</td><td>' + lbH(r.night) + '</td><td>' + lbH(r.ifr) + '</td><td>' + (r.toD || '') + '</td><td>' + (r.toNn || '') + '</td><td>' + (r.ldD || '') + '</td><td>' + (r.ldNn || '') + '</td><td>' + esc(e.rmk || '') + '</td></tr>';
    }).join('');
    var fr = function fr(lab, g, c) {
      return '<tr class="' + c + '"><td colspan="10">' + lab + '</td><td class="b">' + lbH(g('block')) + '</td><td>' + lbH(g('air')) + '</td><td>' + lbH(g('pic')) + '</td><td>' + lbH(g('cop')) + '</td><td>' + lbH(g('night')) + '</td><td>' + lbH(g('ifr')) + '</td><td>' + g('toD') + '</td><td>' + g('toNn') + '</td><td>' + g('ldD') + '</td><td>' + g('ldNn') + '</td><td></td></tr>';
    };
    return '<div class="lbh">飞行经历记录本</div><div class="tm">驾驶员：' + esc(S.name || '—') + ' · 执照号：' + esc(S.lic || '—') + ' · UTC · 夜间：' + (lbThr(S) < -3 ? '昏影终至晨光始' : '日落至日出') + '</div><div class="lbw"><table class="lbx">' + H + B + (mon ? fr(mon + ' 本月合计（' + R.length + ' 段）', tot, 'tot') + fr('以前累计（承前）', function (k) {
      return bf(k) + prev(k);
    }, 'bf') + fr('总计', function (k) {
      return tot(k) + bf(k) + prev(k);
    }, 'tot') : fr('本册合计（' + R.length + ' 段）', tot, 'tot') + (hasBf ? fr('以前累计（承前）', bf, 'bf') + fr('总计', function (k) {
      return tot(k) + bf(k);
    }, 'tot') : '')) + '</table></div>';
  }
  R.forEach(function (_ref2) {
    var e = _ref2[0],
      r = _ref2[1];
    return LBFMT.ext(r, e, S);
  });
  var foot = mon ? [['TOTAL ' + mon + ' (' + R.length + ')', tot, 'tot'], ['TOTAL FROM PREVIOUS PAGES', function (k) {
    return bf(k) + prev(k);
  }, 'bf'], ['TOTAL TIME', function (k) {
    return tot(k) + bf(k) + prev(k);
  }, 'tot']] : [['TOTAL THIS BOOK (' + R.length + ')', tot, 'tot']].concat(hasBf ? [['TOTAL FROM PREVIOUS PAGES', bf, 'bf'], ['TOTAL TIME', function (k) {
    return tot(k) + bf(k);
  }, 'tot']] : []);
  return '<div class="lbh">PILOT LOGBOOK · ' + LBFMT.F[S.fmt].short + '</div><div class="tm">' + esc(S.name || '—') + ' · ' + esc(S.lic || '') + ' · ' + LBFMT.F[S.fmt].rule + ' · UTC · night: ' + (lbThr(S) < -3 ? 'civil twilight' : 'sunset–sunrise') + '</div><div class="lbw">' + LBFMT.table(S.fmt, R, {
    role: S.role,
    bare: 1,
    cls: 'lbx',
    time: tc,
    rowAttr: function rowAttr(e) {
      return LBQ[e.k] ? ' class="q"' : '';
    },
    foot: foot
  }) + '</div>';
}
function openLog() {
  return _openLog.apply(this, arguments);
}
function _openLog() {
  _openLog = _asyncToGenerator(_regenerator().m(function _callee7() {
    var sh, _paint, _t8;
    return _regenerator().w(function (_context7) {
      while (1) switch (_context7.p = _context7.n) {
        case 0:
          sh = $('sheet');
          sh.style.display = 'block';
          sh.scrollTop = 0;
          _paint = function paint() {
            var L = CUR,
              S = lbSet(),
              have = L && !L.noOfp && LBK.some(function (x) {
                return x.k === String(L.k).replace(/[^\w.-]/g, '');
              });
            sh.innerHTML = '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:17px">📒 ' + XS('飞行记录本', 'Logbook') + '</b><span style="flex:1"></span>' + LBFMT.LIST.map(function (_ref3) {
              var k = _ref3[0],
                n = _ref3[1];
              return '<span class="btn sg' + (S.fmt === k ? ' on' : '') + '" data-fmt="' + k + '">' + (k === 'caac' ? '中国民航' : k === 'tc' ? 'Canada' : n.split(' ')[0]) + '</span>';
            }).join('') + (window.GD && GD.on && !ls('key') ? GD.user() && !GD.need() ? '<span class="btn" id="lb-go" title="' + esc(GD.user().email) + '">G ✓</span>' : '<span class="btn" id="lb-gi"><b>G</b> ' + XS('登录', 'Sign in') + '</span>' : '') + '<span class="btn" id="lb-a">📡 ADS-B</span><span class="btn" id="lb-x">✕</span></div>' + '<div class="ok">' + esc(lbMsg) + (Object.keys(LBQ).length ? ' · ' + Object.keys(LBQ).length + XS(' 条改动等有网同步', ' change(s) waiting') : '') + '</div>' + (L && !L.noOfp && !have ? '<span class="btn" id="lb-add">＋ ' + XS('记下这班 ', 'Log this flight ') + esc(L.no) + ' ' + esc(L.ai) + '→' + esc(L.bi) + '</span>' : '') + '<div style="display:flex;gap:6px;margin:6px 0"><span class="btn sg' + (LBV !== 'tab' ? ' on' : '') + '" data-lbv="sum">📊 ' + XS('最近 + 统计', 'Recent + stats') + '</span><span class="btn sg' + (LBV === 'tab' ? ' on' : '') + '" data-lbv="tab">📒 ' + XS('完整记录本', 'Full logbook') + '</span><span class="btn sg' + (LBV === 'mon' ? ' on' : '') + '" data-lbv="mon">🗓 ' + XS('简短记录本（按月）', 'Short logbook (month)') + '</span></div>' + (LBV === 'mon' ? '<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span class="btn" data-lbm="-1">◀</span><b style="font-size:20px">' + LBM + '</b><span class="btn" data-lbm="1">▶</span></div>' : '') + (LBV === 'mon' ? lbTable(S, LBM) : LBV !== 'tab' ? LBSTATS.html(LBK, {
              roster: function () {
                try {
                  return JSON.parse(ls('roster') || '[]');
                } catch (e) {
                  return [];
                }
              }(),
              lang: LANG === 'en' ? 'en' : 'zh',
              bfBlk: (S.bf || {}).block || 0,
              bfLdg: ((S.bf || {}).ldD || 0) + ((S.bf || {}).ldNn || 0)
            }) : lbTable(S)) + '<div class="ok" style="font-size:12px">' + XS('表格可以左右滑动（手机横过来看更舒服）。点时刻可以改（UTC，4 位）。P = 计划、E = 估算、A = ADS-B、✎ = 手改；等级高的为准（手改 > ADS-B > 估算 > 计划），同一等级用最后改的。导出、承前数据、个人信息在 iPad 记录本里设置，这里自动同步。', 'Tap a time to edit (UTC). P = planned. Export and settings are on the iPad.') + '</div>';
            $('lb-x').onclick = function () {
              sh.style.display = 'none';
              draw();
            };
            if ($('lb-gi')) $('lb-gi').onclick = function () {
              (GD.user() ? GD.reconnect() : GD.signIn()).then(function () {
                return acctSync();
              }).then(function (got) {
                if (got) {
                  lbMsg = '✅ ' + XS('已连上你的后台', 'Connected to your backend');
                  _paint();
                  return;
                }
                lbMsg = '⏳ ' + XS('同步中…', 'Syncing…');
                _paint();
                return lbSync();
              }, function (e) {
                lbMsg = '⚠️ ' + e.message;
              }).then(_paint);
            };
            if ($('lb-go')) $('lb-go').onclick = function () {
              if (confirm(XS('退出 Google？（记录还在手机和你的 Google Drive 里）', 'Sign out of Google? (records stay on the phone and in your Google Drive)') + '\n' + GD.user().email)) {
                GD.signOut();
                _paint();
              }
            };
            $('lb-a').onclick = _asyncToGenerator(_regenerator().m(function _callee5() {
              var n, _iterator2, _step2, e;
              return _regenerator().w(function (_context5) {
                while (1) switch (_context5.n) {
                  case 0:
                    lbMsg = '⏳ ' + XS('取 ADS-B 起降时间…', 'Loading ADS-B times…');
                    _paint();
                    n = 0;
                    _iterator2 = _createForOfIteratorHelperLoose(LBK.filter(function (x) {
                      return !x.sim && x.std > Date.now() - 7 * 864e5;
                    }));
                  case 1:
                    if ((_step2 = _iterator2()).done) {
                      _context5.n = 4;
                      break;
                    }
                    e = _step2.value;
                    _context5.n = 2;
                    return lbAdsb(e);
                  case 2:
                    if (!_context5.v) {
                      _context5.n = 3;
                      break;
                    }
                    n++;
                  case 3:
                    _context5.n = 1;
                    break;
                  case 4:
                    lbMsg = n ? '✅ ' + XS('更新了 ' + n + ' 条（手改的不动）', n + ' updated (edited times kept)') : XS('没有新的 ADS-B 时间', 'No new ADS-B times');
                    _paint();
                    lbSync().then(_paint);
                  case 5:
                    return _context5.a(2);
                }
              }, _callee5);
            }));
            sh.querySelectorAll('[data-lbm]').forEach(function (b) {
              return b.onclick = function () {
                var _LBM$split$map = LBM.split('-').map(Number),
                  y = _LBM$split$map[0],
                  m = _LBM$split$map[1],
                  d = new Date(Date.UTC(y, m - 1 + +b.dataset.lbm, 1));
                LBM = d.toISOString().slice(0, 7);
                _paint();
              };
            });
            sh.querySelectorAll('[data-lbv]').forEach(function (b) {
              return b.onclick = function () {
                LBV = b.dataset.lbv;
                ls('lbv', LBV);
                _paint();
              };
            });
            sh.querySelectorAll('[data-fmt]').forEach(function (b) {
              return b.onclick = function () {
                ls('lbfmt', b.dataset.fmt);
                _paint();
              };
            });
            if ($('lb-add')) $('lb-add').onclick = function () {
              lbFromLeg(CUR);
              lbMsg = '✅ ' + XS('已记下（有网时同步到所有设备）', 'Logged (syncs when online)');
              _paint();
              lbSync().then(_paint);
            };
            sh.querySelectorAll('td.lbt').forEach(function (el) {
              return el.onclick = _asyncToGenerator(_regenerator().m(function _callee6() {
                var k, f, e, v, ref, d0, y;
                return _regenerator().w(function (_context6) {
                  while (1) switch (_context6.n) {
                    case 0:
                      k = el.dataset.k, f = el.dataset.f, e = LBK.find(function (x) {
                        return x.k === k;
                      });
                      if (e) {
                        _context6.n = 1;
                        break;
                      }
                      return _context6.a(2);
                    case 1:
                      _context6.n = 2;
                      return askT(e.flt + ' ' + {
                        offB: XS('撤轮挡', 'OFF'),
                        to: XS('起飞', 'T/O'),
                        ldg: XS('落地', 'LDG'),
                        onB: XS('挡轮挡', 'ON')
                      }[f] + ' (UTC hhmm)', e[f] ? hmZ(e[f]) : '');
                    case 2:
                      v = _context6.v;
                      if (!(v === null || !/^\d{4}$/.test(v.trim()))) {
                        _context6.n = 3;
                        break;
                      }
                      return _context6.a(2);
                    case 3:
                      ref = e[f] || e.std || e.date, d0 = Date.UTC(new Date(ref).getUTCFullYear(), new Date(ref).getUTCMonth(), new Date(ref).getUTCDate()) + (+v.slice(0, 2) * 60 + +v.slice(2)) * MIN;
                      y = JSON.parse(JSON.stringify(e));
                      y[f] = [d0 - 864e5, d0, d0 + 864e5].sort(function (a, b) {
                        return Math.abs(a - ref) - Math.abs(b - ref);
                      })[0];
                      y.src = y.src || {};
                      y.src[f] = 'man';
                      lbPut(y);
                      _paint();
                      lbSync().then(_paint);
                    case 4:
                      return _context6.a(2);
                  }
                }, _callee6);
              }));
            });
          };
          lbMsg = '⏳ ' + XS('同步中…', 'Syncing…');
          _paint();
          _context7.p = 1;
          _context7.n = 2;
          return lbSync();
        case 2:
          _context7.n = 4;
          break;
        case 3:
          _context7.p = 3;
          _t8 = _context7.v;
          lbMsg = '⚠️ ' + _t8.message;
        case 4:
          _paint();
        case 5:
          return _context7.a(2);
      }
    }, _callee7, null, [[1, 3]]);
  }));
  return _openLog.apply(this, arguments);
}