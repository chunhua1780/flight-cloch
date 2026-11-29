function _regenerator() { var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
(function (root) {
  'use strict';

  var HZ = {
    TS: ['雷暴', 'Thunderstorm', '#d00000'],
    TSGR: ['雷暴冰雹', 'TS + hail', '#d00000'],
    TURB: ['颠簸', 'Turbulence', '#e07000'],
    ICE: ['积冰', 'Icing', '#1565c0'],
    VA: ['火山灰', 'Volcanic ash', '#6a1b9a'],
    MTW: ['山地波', 'Mountain wave', '#8d6e63'],
    TC: ['热带气旋', 'Tropical cyclone', '#b71c1c'],
    DS: ['沙尘暴', 'Dust storm', '#a1887f'],
    SS: ['沙尘暴', 'Sand storm', '#a1887f'],
    RDOACT: ['放射性', 'Radioactive', '#000']
  };
  var info = function info(h) {
    var k = Object.keys(HZ).find(function (x) {
      return String(h || '').toUpperCase().indexOf(x) === 0;
    }) || '';
    return HZ[k] || [String(h || '?'), String(h || '?'), '#d00000'];
  };
  var R = Math.PI / 180,
    nm = function nm(a, b) {
      return 3440 * Math.acos(Math.min(1, Math.sin(a[0] * R) * Math.sin(b[0] * R) + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.cos((a[1] - b[1]) * R)));
    };
  var inside = function inside(p, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i],
        b = poly[j];
      if (a[0] > p[0] !== b[0] > p[0] && p[1] < (b[1] - a[1]) * (p[0] - a[0]) / (b[0] - a[0]) + a[1]) c = !c;
    }
    return c;
  };
  var DATA = null,
    T = 0,
    busy = null;
  try {
    var c = JSON.parse(localStorage.getItem('sigwx') || 'null');
    if (c && c.s) {
      DATA = c;
      T = c.t || 0;
    }
  } catch (e) {}
  function load(_x, _x2) {
    return _load.apply(this, arguments);
  }
  function _load() {
    _load = _asyncToGenerator(_regenerator().m(function _callee2(api, force) {
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.n) {
          case 0:
            if (!busy) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2, busy);
          case 1:
            if (!(!force && Date.now() - T < 10 * 60e3 && DATA)) {
              _context2.n = 2;
              break;
            }
            return _context2.a(2, DATA);
          case 2:
            if (!(!navigator.onLine || !api)) {
              _context2.n = 3;
              break;
            }
            return _context2.a(2, DATA);
          case 3:
            busy = _asyncToGenerator(_regenerator().m(function _callee() {
              var r, j, _t;
              return _regenerator().w(function (_context) {
                while (1) switch (_context.p = _context.n) {
                  case 0:
                    _context.p = 0;
                    _context.n = 1;
                    return fetch(api + (api.indexOf('?') < 0 ? '?' : '&') + 'action=sigmet&_=' + Date.now(), {
                      cache: 'no-store'
                    });
                  case 1:
                    r = _context.v;
                    _context.n = 2;
                    return r.json();
                  case 2:
                    j = _context.v;
                    if (j && j.ok && j.s) {
                      DATA = j;
                      T = Date.now();
                      try {
                        localStorage.setItem('sigwx', JSON.stringify(j));
                      } catch (e) {}
                    }
                    _context.n = 4;
                    break;
                  case 3:
                    _context.p = 3;
                    _t = _context.v;
                  case 4:
                    busy = null;
                    return _context.a(2, DATA);
                }
              }, _callee, null, [[0, 3]]);
            }))();
            return _context2.a(2, busy);
        }
      }, _callee2);
    }));
    return _load.apply(this, arguments);
  }
  function near(pts, t0, t1, dist) {
    if (!DATA || !pts || pts.length < 2) return [];
    dist = dist || 150;
    t0 = t0 || Date.now();
    t1 = t1 || t0 + 18 * 36e5;
    var P = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i],
        b = pts[i + 1],
        n = Math.max(1, Math.ceil(nm(a, b) / 60));
      for (var k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    P.push(pts[pts.length - 1]);
    return DATA.s.filter(function (s) {
      return s.to > t0 && s.f < t1 && (P.some(function (p) {
        return inside(p, s.c);
      }) || s.c.some(function (c) {
        return P.some(function (p) {
          return nm(p, c) < dist;
        });
      }));
    });
  }
  var label = function label(s, en) {
    var i = info(s.h);
    return (en ? i[1] : i[0]) + (s.b || s.t ? ' ' + (s.b ? 'FL' + Math.round(s.b / 100) : 'SFC') + '–' + (s.t ? 'FL' + Math.round(s.t / 100) : '') : '');
  };
  root.SIGWX = {
    load: load,
    near: near,
    info: info,
    label: label,
    get data() {
      return DATA;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);