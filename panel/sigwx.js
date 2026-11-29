/* 航路重要天气（SIGMET）：飞行助手和 Panel 共用
 * 数据：aviationweather.gov 国际 SIGMET，经自己的后台读（?action=sigmet，10 分钟缓存）
 * 只留航路附近（航路点 150 nm 以内，或航路穿过）的，按种类分颜色
 */
(function (root) {
  'use strict';
  const HZ = { TS: ['雷暴', 'Thunderstorm', '#d00000'], TSGR: ['雷暴冰雹', 'TS + hail', '#d00000'], TURB: ['颠簸', 'Turbulence', '#e07000'], ICE: ['积冰', 'Icing', '#1565c0'],
    VA: ['火山灰', 'Volcanic ash', '#6a1b9a'], MTW: ['山地波', 'Mountain wave', '#8d6e63'], TC: ['热带气旋', 'Tropical cyclone', '#b71c1c'], DS: ['沙尘暴', 'Dust storm', '#a1887f'], SS: ['沙尘暴', 'Sand storm', '#a1887f'], RDOACT: ['放射性', 'Radioactive', '#000'] };
  const info = h => { const k = Object.keys(HZ).find(x => String(h || '').toUpperCase().indexOf(x) === 0) || ''; return HZ[k] || [String(h || '?'), String(h || '?'), '#d00000']; };
  const R = Math.PI / 180, nm = (a, b) => 3440 * Math.acos(Math.min(1, Math.sin(a[0] * R) * Math.sin(b[0] * R) + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.cos((a[1] - b[1]) * R)));
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[0] > p[0]) !== (b[0] > p[0]) && p[1] < (b[1] - a[1]) * (p[0] - a[0]) / (b[0] - a[0]) + a[1]) c = !c; } return c; };
  let DATA = null, T = 0, busy = null;
  try { const c = JSON.parse(localStorage.getItem('sigwx') || 'null'); if (c && c.s) { DATA = c; T = c.t || 0; } } catch (e) {}
  async function load(api, force) {
    if (busy) return busy; if (!force && Date.now() - T < 10 * 60e3 && DATA) return DATA; if (!navigator.onLine || !api) return DATA;
    busy = (async () => { try { const r = await fetch(api + (api.indexOf('?') < 0 ? '?' : '&') + 'action=sigmet&_=' + Date.now(), { cache: 'no-store' }), j = await r.json();
      if (j && j.ok && j.s) { DATA = j; T = Date.now(); try { localStorage.setItem('sigwx', JSON.stringify(j)); } catch (e) {} } } catch (e) {} busy = null; return DATA; })();
    return busy;
  }
  // 航路附近、飞行时段内（t0–t1）有效的
  function near(pts, t0, t1, dist) {
    if (!DATA || !pts || pts.length < 2) return []; dist = dist || 150; t0 = t0 || Date.now(); t1 = t1 || t0 + 18 * 36e5;
    const P = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(nm(a, b) / 60)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } P.push(pts[pts.length - 1]);
    return DATA.s.filter(s => s.to > t0 && s.f < t1 && (P.some(p => inside(p, s.c)) || s.c.some(c => P.some(p => nm(p, c) < dist))));
  }
  const label = (s, en) => { const i = info(s.h); return (en ? i[1] : i[0]) + (s.b || s.t ? ' ' + (s.b ? 'FL' + Math.round(s.b / 100) : 'SFC') + '–' + (s.t ? 'FL' + Math.round(s.t / 100) : '') : ''); };
  root.SIGWX = { load, near, info, label, get data() { return DATA; } };
})(typeof window !== 'undefined' ? window : globalThis);
