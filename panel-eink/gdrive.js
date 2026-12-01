function _createForOfIteratorHelperLoose(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (t) return (t = t.call(r)).next.bind(t); if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var o = 0; return function () { return o >= r.length ? { done: !0 } : { done: !1, value: r[o++] }; }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _regenerator() { var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
(function () {
  'use strict';

  var CLIENT_ID = '767128796263-b4ttbmea3a4tmlhha9pg3uaamf01iume.apps.googleusercontent.com';
  var SCOPE = 'openid email profile https://www.googleapis.com/auth/drive.appdata';
  var CAL = 'https://www.googleapis.com/auth/calendar.readonly';
  var LS = function LS(k, v) {
    try {
      if (v === undefined) return localStorage.getItem('gd.' + k);
      if (v === null) localStorage.removeItem('gd.' + k);else localStorage.setItem('gd.' + k, v);
    } catch (e) {
      return null;
    }
  };
  var tok = null,
    tokExp = 0,
    client = null,
    loading = null;
  try {
    var t = JSON.parse(LS('tok') || 'null');
    if (t && t.exp > Date.now() + 60e3) {
      tok = t.t;
      tokExp = t.exp;
    }
  } catch (e) {}
  function lib() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = function () {
        return ok();
      };
      s.onerror = function () {
        loading = null;
        no(new Error('Could not load Google sign-in'));
      };
      document.head.appendChild(s);
    });
    return loading;
  }
  var pend = null;
  function mkClient() {
    if (client || !(window.google && google.accounts && google.accounts.oauth2)) return client;
    var u = user();
    client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      hint: u ? u.email : undefined,
      callback: function callback(r) {
        var p = pend;
        pend = null;
        if (!p) return;
        if (r && r.access_token) {
          tok = r.access_token;
          tokExp = Date.now() + (+r.expires_in || 3600) * 1000;
          LS('tok', JSON.stringify({
            t: tok,
            exp: tokExp
          }));
          if (r.scope && /calendar/.test(r.scope)) LS('cal', '1');else if (pendCal) LS('cal', '');
          p[0](tok);
        } else p[1](new Error(r && r.error === 'access_denied' ? 'Access was not allowed' : r && (r.error_description || r.error) || 'Cancelled'));
      },
      error_callback: function error_callback(e) {
        var p = pend;
        pend = null;
        if (p) p[1](new Error(e && e.type === 'popup_failed_to_open' ? 'The Google window was blocked — allow pop-ups for this site and try again' : e && e.type === 'popup_closed' ? 'The Google window was closed' : e && e.type || 'Cancelled'));
      }
    });
    return client;
  }
  function preload() {
    if (CLIENT_ID) lib().then(mkClient, function () {});
  }
  var pendCal = false;
  function ask(prompt, cal) {
    var sc = SCOPE + (cal || LS('cal') === '1' ? ' ' + CAL : '');
    pendCal = !!cal;
    if (mkClient()) return new Promise(function (ok, no) {
      pend = [ok, no];
      client.requestAccessToken({
        prompt: prompt,
        scope: sc
      });
    });
    return lib().then(function () {
      mkClient();
      throw new Error('Google sign-in is ready now — please tap the button again');
    });
  }
  function user() {
    try {
      return JSON.parse(LS('user') || 'null');
    } catch (e) {
      return null;
    }
  }
  function signIn() {
    return _signIn.apply(this, arguments);
  }
  function _signIn() {
    _signIn = _asyncToGenerator(_regenerator().m(function _callee() {
      var r, j, u;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.n) {
          case 0:
            if (CLIENT_ID) {
              _context.n = 1;
              break;
            }
            throw new Error('Google sign-in is not set up yet');
          case 1:
            _context.n = 2;
            return ask(user() ? '' : 'select_account');
          case 2:
            _context.n = 3;
            return fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: {
                Authorization: 'Bearer ' + tok
              }
            });
          case 3:
            r = _context.v;
            _context.n = 4;
            return r.json();
          case 4:
            j = _context.v;
            if (j.email) {
              _context.n = 5;
              break;
            }
            throw new Error('No Google account');
          case 5:
            u = {
              email: j.email,
              name: j.name || '',
              pic: j.picture || ''
            };
            LS('user', JSON.stringify(u));
            return _context.a(2, u);
        }
      }, _callee);
    }));
    return _signIn.apply(this, arguments);
  }
  function signOut() {
    client = null;
    LS('cal', null);
    LS('linked', null);
    try {
      if (tok && window.google && google.accounts) google.accounts.oauth2.revoke(tok, function () {});
    } catch (e) {}
    tok = null;
    tokExp = 0;
    ['tok', 'user', 'fid.logbook.json'].forEach(function (k) {
      return LS(k, null);
    });
  }
  function token() {
    return tok && tokExp > Date.now() + 60e3 ? tok : null;
  }
  var need = function need() {
    return !!user() && !token();
  };
  function api(_x, _x2) {
    return _api.apply(this, arguments);
  }
  function _api() {
    _api = _asyncToGenerator(_regenerator().m(function _callee2(url, opt) {
      var t, e, r, _e, m, j, _t;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            t = token();
            if (t) {
              _context2.n = 1;
              break;
            }
            e = new Error('Google sign-in expired');
            e.code = 'reauth';
            throw e;
          case 1:
            opt = opt || {};
            opt.headers = Object.assign({
              Authorization: 'Bearer ' + t
            }, opt.headers || {});
            _context2.n = 2;
            return fetch(url, opt);
          case 2:
            r = _context2.v;
            if (!(r.status === 401)) {
              _context2.n = 3;
              break;
            }
            tok = null;
            LS('tok', null);
            _e = new Error('Google sign-in expired');
            _e.code = 'reauth';
            throw _e;
          case 3:
            if (r.ok) {
              _context2.n = 12;
              break;
            }
            m = '';
            _context2.p = 4;
            _context2.n = 5;
            return r.json();
          case 5:
            j = _context2.v;
            m = (j.error && (j.error.message || '')) + ' ' + JSON.stringify(j.error && j.error.errors || '');
            _context2.n = 7;
            break;
          case 6:
            _context2.p = 6;
            _t = _context2.v;
          case 7:
            if (!(/(accessNotConfigured|has not been used|is disabled|SERVICE_DISABLED)/i.test(m) && /calendar/i.test(m + url))) {
              _context2.n = 8;
              break;
            }
            throw new Error('Google Calendar API is not enabled in the CrewDeck Google Cloud project (APIs & Services → Library → Google Calendar API → Enable)');
          case 8:
            if (!(/insufficient|scope/i.test(m) && /calendar/i.test(url))) {
              _context2.n = 9;
              break;
            }
            LS('cal', '');
            throw new Error('Calendar permission was not given — tap “Connect calendar” and tick the calendar box');
          case 9:
            if (!/accessNotConfigured|has not been used|is disabled|SERVICE_DISABLED/i.test(m)) {
              _context2.n = 10;
              break;
            }
            throw new Error('Google Drive API is not enabled in the CrewDeck Google Cloud project (APIs & Services → Library → Google Drive API → Enable)');
          case 10:
            if (!/insufficient|scope/i.test(m)) {
              _context2.n = 11;
              break;
            }
            throw new Error('Google Drive permission was not given — sign out, sign in again and tick the Google Drive box');
          case 11:
            throw new Error('Google Drive ' + r.status + (m.trim() ? ': ' + m.trim().slice(0, 160) : ''));
          case 12:
            return _context2.a(2, r);
        }
      }, _callee2, null, [[4, 6]]);
    }));
    return _api.apply(this, arguments);
  }
  function fileId(_x3) {
    return _fileId.apply(this, arguments);
  }
  function _fileId() {
    _fileId = _asyncToGenerator(_regenerator().m(function _callee3(name) {
      var c, q, j, id;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.n) {
          case 0:
            c = LS('fid.' + name);
            if (!c) {
              _context3.n = 1;
              break;
            }
            return _context3.a(2, c);
          case 1:
            q = encodeURIComponent("name='" + name + "' and trashed=false");
            _context3.n = 2;
            return api('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,name)&q=' + q);
          case 2:
            _context3.n = 3;
            return _context3.v.json();
          case 3:
            j = _context3.v;
            id = j.files && j.files[0] && j.files[0].id;
            if (id) LS('fid.' + name, id);
            return _context3.a(2, id || null);
        }
      }, _callee3);
    }));
    return _fileId.apply(this, arguments);
  }
  function get(_x4) {
    return _get.apply(this, arguments);
  }
  function _get() {
    _get = _asyncToGenerator(_regenerator().m(function _callee4(name) {
      var id, _t2;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            _context4.n = 1;
            return fileId(name);
          case 1:
            id = _context4.v;
            if (id) {
              _context4.n = 2;
              break;
            }
            return _context4.a(2, null);
          case 2:
            _context4.p = 2;
            _context4.n = 3;
            return api('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media');
          case 3:
            _context4.n = 4;
            return _context4.v.json();
          case 4:
            return _context4.a(2, _context4.v);
          case 5:
            _context4.p = 5;
            _t2 = _context4.v;
            if (!/404/.test(_t2.message)) {
              _context4.n = 6;
              break;
            }
            LS('fid.' + name, null);
            return _context4.a(2, null);
          case 6:
            throw _t2;
          case 7:
            return _context4.a(2);
        }
      }, _callee4, null, [[2, 5]]);
    }));
    return _get.apply(this, arguments);
  }
  function put(_x5, _x6) {
    return _put.apply(this, arguments);
  }
  function _put() {
    _put = _asyncToGenerator(_regenerator().m(function _callee5(name, obj) {
      var body, id, b, meta, mp, j;
      return _regenerator().w(function (_context5) {
        while (1) switch (_context5.n) {
          case 0:
            body = JSON.stringify(obj);
            _context5.n = 1;
            return fileId(name);
          case 1:
            id = _context5.v;
            if (!id) {
              _context5.n = 3;
              break;
            }
            _context5.n = 2;
            return api('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json'
              },
              body: body
            });
          case 2:
            return _context5.a(2, id);
          case 3:
            b = 'cd' + Math.random().toString(36).slice(2), meta = JSON.stringify({
              name: name,
              parents: ['appDataFolder'],
              mimeType: 'application/json'
            });
            mp = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + b + '\r\nContent-Type: application/json\r\n\r\n' + body + '\r\n--' + b + '--';
            _context5.n = 4;
            return api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
              method: 'POST',
              headers: {
                'Content-Type': 'multipart/related; boundary=' + b
              },
              body: mp
            });
          case 4:
            _context5.n = 5;
            return _context5.v.json();
          case 5:
            j = _context5.v;
            LS('fid.' + name, j.id);
            return _context5.a(2, j.id);
        }
      }, _callee5);
    }));
    return _put.apply(this, arguments);
  }
  function merge(a, ua, b, ub) {
    var RK = {
        man: 3,
        adsb: 2,
        est: 1.5,
        fa: 1,
        plan: 0
      },
      nw = ub >= ua ? b : a,
      od = ub >= ua ? a : b,
      out = JSON.parse(JSON.stringify(nw));
    out.src = out.src || {};
    ['offB', 'to', 'ldg', 'onB'].forEach(function (f) {
      var sn = (nw.src || {})[f],
        so = (od.src || {})[f];
      if (od[f] && (!nw[f] || (RK[so] || 0) > (RK[sn] || 0))) {
        out[f] = od[f];
        out.src[f] = so;
      }
    });
    return out;
  }
  function lbsync(_x7) {
    return _lbsync.apply(this, arguments);
  }
  function _lbsync() {
    _lbsync = _asyncToGenerator(_regenerator().m(function _callee6(j) {
      var D, R, out, _t3;
      return _regenerator().w(function (_context6) {
        while (1) switch (_context6.n) {
          case 0:
            _context6.n = 1;
            return get('logbook.json');
          case 1:
            _t3 = _context6.v;
            if (_t3) {
              _context6.n = 2;
              break;
            }
            _t3 = {
              v: 1,
              rows: {},
              set: null,
              setU: 0
            };
          case 2:
            D = _t3;
            R = D.rows || {};
            (j.entries || []).forEach(function (e) {
              if (!e || !e.k) return;
              var u = +e.u || Date.now(),
                o = R[e.k];
              if (!o) {
                R[e.k] = [u, e.del ? 1 : 0, e.del ? null : e];
                return;
              }
              var m = e.del || o[1] || !o[2] ? u >= o[0] ? e : null : merge(o[2], o[0], e, u);
              if (m) R[e.k] = [Math.max(u, o[0]), m.del ? 1 : 0, m.del ? null : m];
            });
            if (j.set && +j.setU > (+D.setU || 0)) {
              D.set = j.set;
              D.setU = +j.setU;
            }
            D.rows = R;
            D.t = Date.now();
            _context6.n = 3;
            return put('logbook.json', D);
          case 3:
            out = [];
            Object.keys(R).forEach(function (k) {
              var o = R[k];
              if (o[1]) out.push({
                k: k,
                u: o[0],
                del: true
              });else if (o[2]) {
                var e = Object.assign({}, o[2]);
                e.u = o[0];
                out.push(e);
              }
            });
            return _context6.a(2, {
              ok: true,
              entries: out,
              set: D.set,
              setU: +D.setU || 0,
              url: '',
              drive: true,
              t: Date.now()
            });
        }
      }, _callee6);
    }));
    return _lbsync.apply(this, arguments);
  }
  var FLIGHT_TITLE = /^\s*(?:(?:DH|DHD|PAX|POS)\s+)?(?:[A-Z]{2}\s?)?\d{1,5}[A-Z]?\s*[-–—\s]\s*[A-Z]{3}\b/;
  var DUTY_CODE = /\b(SIM|FFS|LOFT|LPC|OPC|SBY|STBY|ASBY|HSBY|RSV|GRD|GND|TRG|CRM|SEP|DGR|OFF|DO|RDO|AL|LV|REST)\b/;
  var DUTY_WORD = /simulator|stand\s?by|reserve|ground|training|course|classroom|leave|vacation|day off|rest day|medical|visa/i;
  var legsOnly = function legsOnly(d) {
    return String(d || '').split(/\r?\n/).map(function (l) {
      return l.trim();
    }).filter(function (l) {
      return /^(?:(?:DH|DHD|PAX|POS)\s+)?(?:[A-Z]{2}\s?)?\d{1,5}[A-Z]?$/i.test(l) || /^[A-Z]{3}\s*[-–]\s*\d{1,2}\s+[A-Z]{3}/i.test(l) || /^(?:CS|CALLSIGN)\b/i.test(l);
    }).join('\n').slice(0, 3000);
  };
  var calOn = function calOn() {
    return LS('cal') === '1';
  };
  function connectCal() {
    return _connectCal.apply(this, arguments);
  }
  function _connectCal() {
    _connectCal = _asyncToGenerator(_regenerator().m(function _callee7() {
      return _regenerator().w(function (_context7) {
        while (1) switch (_context7.n) {
          case 0:
            _context7.n = 1;
            return ask('', true);
          case 1:
            if (calOn()) {
              _context7.n = 2;
              break;
            }
            throw new Error('Calendar permission was not given — tick the calendar box on the Google screen');
          case 2:
            return _context7.a(2, true);
        }
      }, _callee7);
    }));
    return _connectCal.apply(this, arguments);
  }
  function events(_x8, _x9) {
    return _events.apply(this, arguments);
  }
  function _events() {
    _events = _asyncToGenerator(_regenerator().m(function _callee8(from, to) {
      var cl, cals, out, seen, _iterator, _step, c, pt, u, j;
      return _regenerator().w(function (_context8) {
        while (1) switch (_context8.n) {
          case 0:
            _context8.n = 1;
            return api('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader&fields=items(id,summary,selected,primary)');
          case 1:
            _context8.n = 2;
            return _context8.v.json();
          case 2:
            cl = _context8.v;
            cals = (cl.items || []).filter(function (c) {
              return c.primary || c.selected !== false;
            }), out = [], seen = {};
            _iterator = _createForOfIteratorHelperLoose(cals);
          case 3:
            if ((_step = _iterator()).done) {
              _context8.n = 9;
              break;
            }
            c = _step.value;
            pt = '';
          case 4:
            u = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(c.id) + '/events?singleEvents=true&orderBy=startTime&maxResults=2500&timeMin=' + encodeURIComponent(new Date(from).toISOString()) + '&timeMax=' + encodeURIComponent(new Date(to).toISOString()) + '&fields=items(summary,description,location,start,end,status),nextPageToken' + (pt ? '&pageToken=' + pt : '');
            _context8.n = 5;
            return api(u);
          case 5:
            _context8.n = 6;
            return _context8.v.json();
          case 6:
            j = _context8.v;
            pt = j.nextPageToken || '';
            (j.items || []).forEach(function (ev) {
              if (ev.status === 'cancelled') return;
              var title = String(ev.summary || '').trim(),
                desc = String(ev.description || ''),
                allDay = !!(ev.start && ev.start.date);
              var isFlight = !allDay && FLIGHT_TITLE.test(title.toUpperCase()),
                isDuty = !isFlight && (/crewpulse/i.test(desc) || DUTY_CODE.test(title) || DUTY_WORD.test(title));
              if (!isFlight && !isDuty) return;
              var st = new Date(ev.start.dateTime || ev.start.date + 'T00:00:00Z').toISOString(),
                en = new Date(ev.end.dateTime || ev.end.date + 'T00:00:00Z').toISOString(),
                k = title.toUpperCase() + '|' + st;
              if (seen[k]) return;
              seen[k] = 1;
              out.push({
                title: title.slice(0, 60),
                start: st,
                end: en,
                allDay: allDay,
                kind: isFlight ? 'flight' : 'duty',
                location: isFlight ? String(ev.location || '') : '',
                description: isFlight ? legsOnly(desc) : ''
              });
            });
          case 7:
            if (pt) {
              _context8.n = 4;
              break;
            }
          case 8:
            _context8.n = 3;
            break;
          case 9:
            out.sort(function (a, b) {
              return a.start < b.start ? -1 : 1;
            });
            return _context8.a(2, out);
        }
      }, _callee8);
    }));
    return _events.apply(this, arguments);
  }
  function roster(_x0) {
    return _roster.apply(this, arguments);
  }
  function _roster() {
    _roster = _asyncToGenerator(_regenerator().m(function _callee9(days) {
      var now;
      return _regenerator().w(function (_context9) {
        while (1) switch (_context9.n) {
          case 0:
            now = Date.now();
            _context9.n = 1;
            return events(now - (days || 400) * 864e5, now + 40 * 864e5);
          case 1:
            return _context9.a(2, _context9.v.map(function (e) {
              return {
                t: e.title,
                s: Date.parse(e.start),
                e: Date.parse(e.end),
                a: e.allDay ? 1 : 0,
                k: e.kind
              };
            }));
        }
      }, _callee9);
    }));
    return _roster.apply(this, arguments);
  }
  function me() {
    return _me.apply(this, arguments);
  }
  function _me() {
    _me = _asyncToGenerator(_regenerator().m(function _callee0() {
      var t, r;
      return _regenerator().w(function (_context0) {
        while (1) switch (_context0.n) {
          case 0:
            t = token();
            if (t) {
              _context0.n = 1;
              break;
            }
            return _context0.a(2, null);
          case 1:
            _context0.n = 2;
            return fetch('https://crewdeck.app/api/me', {
              headers: {
                Authorization: 'Bearer ' + t
              }
            });
          case 2:
            r = _context0.v;
            return _context0.a(2, r.ok ? r.json() : null);
        }
      }, _callee0);
    }));
    return _me.apply(this, arguments);
  }
  function link(_x1) {
    return _link.apply(this, arguments);
  }
  function _link() {
    _link = _asyncToGenerator(_regenerator().m(function _callee1(be) {
      var t, sig, r, j;
      return _regenerator().w(function (_context1) {
        while (1) switch (_context1.n) {
          case 0:
            t = token();
            if (!(!t || !be || !be.url || !be.key)) {
              _context1.n = 1;
              break;
            }
            return _context1.a(2, false);
          case 1:
            sig = (user() || {}).email + '|' + be.url + '|' + be.key;
            if (!(LS('linked') === sig)) {
              _context1.n = 2;
              break;
            }
            return _context1.a(2, true);
          case 2:
            _context1.n = 3;
            return fetch('https://crewdeck.app/api/me/link', {
              method: 'POST',
              headers: {
                Authorization: 'Bearer ' + t,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                be: be
              })
            });
          case 3:
            r = _context1.v;
            _context1.n = 4;
            return r.json().catch(function () {
              return {};
            });
          case 4:
            j = _context1.v;
            if (j.ok) LS('linked', sig);
            return _context1.a(2, !!j.ok);
        }
      }, _callee1);
    }));
    return _link.apply(this, arguments);
  }
  window.GD = {
    on: !!CLIENT_ID,
    user: user,
    signIn: signIn,
    signOut: signOut,
    token: token,
    need: need,
    get: get,
    put: put,
    lbsync: lbsync,
    preload: preload,
    reconnect: function reconnect() {
      return ask('');
    },
    calOn: calOn,
    connectCal: connectCal,
    events: events,
    roster: roster,
    me: me,
    link: link
  };
  if (CLIENT_ID) {
    if (document.readyState === 'complete') setTimeout(preload, 500);else window.addEventListener('load', function () {
      return setTimeout(preload, 500);
    });
  }
})();