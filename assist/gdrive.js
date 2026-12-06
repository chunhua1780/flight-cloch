/* 用自己的 Google 账户登录，记录本存在自己 Google Drive 的「应用专用文件夹」里（appDataFolder：用户的 Drive 里看不到，只有本 App 能读写，别人谁也看不到）
   不用自己部署后台也能跨设备同步。iPad 飞行助手和手机 Panel 共用（同一份文件放在 assist/ 和 panel/）。
   权限只要 openid / email / profile / drive.appdata（谷歌不用审核的权限）。
   GD.lbsync(body) 和后台的 lbsync 一样的进出格式：合并规则也一样（手改 > ADS-B > 估算 > 计划；同一等级新的赢；删掉的记下来）。 */
(function () {
  'use strict';
  const CLIENT_ID = '767128796263-b4ttbmea3a4tmlhha9pg3uaamf01iume.apps.googleusercontent.com';   // Google Cloud → 凭据 → OAuth 客户端 ID（Web 应用）。空 = 不显示「用 Google 登录」
  const SCOPE = 'openid email profile https://www.googleapis.com/auth/drive.appdata';
  const CAL = 'https://www.googleapis.com/auth/calendar.events.readonly https://www.googleapis.com/auth/calendar.calendarlist.readonly';   // 读排班日历（只读）：要用的时候再单独申请
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem('gd.' + k); if (v === null) localStorage.removeItem('gd.' + k); else localStorage.setItem('gd.' + k, v); } catch (e) { return null; } };
  let tok = null, tokExp = 0, client = null, loading = null;
  try { const t = JSON.parse(LS('tok') || 'null'); if (t && t.exp > Date.now() + 60e3) { tok = t.t; tokExp = t.exp; } } catch (e) {}

  function lib() {   // 谷歌的登录程序：用到时才下载
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => ok(); s.onerror = () => { loading = null; no(new Error('Could not load Google sign-in')); }; document.head.appendChild(s); });
    return loading;
  }
  let pend = null;   // 这一次登录的 [成功, 失败]
  function mkClient() {
    if (client || !(window.google && google.accounts && google.accounts.oauth2)) return client;
    const u = user();
    client = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: SCOPE, hint: u ? u.email : undefined,
      callback: r => { const p = pend; pend = null; if (!p) return;
        if (r && r.access_token) { tok = r.access_token; tokExp = Date.now() + (+r.expires_in || 3600) * 1000; LS('tok', JSON.stringify({ t: tok, exp: tokExp }));
          if (r.scope && /calendar/.test(r.scope)) LS('cal', '1'); else if (pendCal) LS('cal', '');   // 记住有没有读日历的权限
          p[0](tok); }
        else p[1](new Error(r && r.error === 'access_denied' ? 'Access was not allowed' : (r && (r.error_description || r.error)) || 'Cancelled')); },
      error_callback: e => { const p = pend; pend = null; if (p) p[1](new Error(e && e.type === 'popup_failed_to_open' ? 'The Google window was blocked — allow pop-ups for this site and try again' : e && e.type === 'popup_closed' ? 'The Google window was closed' : (e && e.type) || 'Cancelled')); } });
    return client;
  }
  function preload() { if (CLIENT_ID) lib().then(mkClient, () => {}); }
  let pendCal = false;
  function ask(prompt, cal) {   // 必须在点按钮的那一刻调用；cal = 同时要读日历的权限
    const sc = SCOPE + (cal || LS('cal') === '1' ? ' ' + CAL : ''); pendCal = !!cal;
    if (mkClient()) return new Promise((ok, no) => { pend = [ok, no]; client.requestAccessToken({ prompt: prompt, scope: sc }); });
    // 登录程序还没准备好（网太慢）：先下载，这次可能会被拦，提示再点一次
    return lib().then(() => { mkClient(); throw new Error('Google sign-in is ready now — please tap the button again'); });
  }
  function user() { try { return JSON.parse(LS('user') || 'null'); } catch (e) { return null; } }
  // 登录（只要一次）：弹出 crewdeck.app 的登录窗口 → 谷歌 → 服务器存长期通行证，发回 CrewDeck 登录凭证。必须在点按钮时调用
  const AUTH = 'https://crewdeck.app/auth/app';
  function took(d) {   // 收到登录结果
    if (!d || d.cdAuth !== 'ok' || !d.sess) return null;
    LS('sess', d.sess); LS('user', JSON.stringify({ email: d.email, name: d.name || '' })); if (d.cal) LS('cal', '1');
    if (d.access_token) { tok = d.access_token; tokExp = Date.now() + Math.min(3300, +d.expires_in || 3300) * 1000; LS('tok', JSON.stringify({ t: tok, exp: tokExp })); }
    return { email: d.email, name: d.name || '' };
  }
  function signIn(cal) {
    if (!CLIENT_ID) return Promise.reject(new Error('Google sign-in is not set up yet'));
    const u = AUTH + '?o=' + encodeURIComponent(location.origin) + '&r=' + encodeURIComponent(location.href.split('#')[0]) + (cal || LS('cal') === '1' ? '&cal=1' : '');
    const w = window.open(u, 'cdauth', 'width=480,height=680');
    if (!w) { location.href = u; return new Promise(() => {}); }   // 弹窗被拦：整页跳过去，登录完会跳回来
    return new Promise((ok, no) => {
      const done = (f, v) => { window.removeEventListener('message', on); clearInterval(iv); f(v); };
      const on = ev => { if (ev.origin !== 'https://crewdeck.app' || !ev.data || !ev.data.cdAuth) return;
        const r = took(ev.data); if (r) done(ok, r); else done(no, new Error(ev.data.cdAuth === 'cancel' ? 'Sign-in was cancelled' : 'Sign-in did not finish — please try again')); };
      window.addEventListener('message', on);
      const iv = setInterval(() => { if (w.closed) { setTimeout(() => { if (!LS('sess') || !token()) done(no, new Error('The sign-in window was closed')); else done(ok, user()); }, 600); clearInterval(iv); } }, 700);
    });
  }
  // 旧的谷歌登录（一小时就失效、没有 CrewDeck 长期登录）：清掉，让 App 重新显示「用 Google 登录」
  if (LS('user') && !LS('sess') && !/[#&]cd=/.test(location.hash)) { ['user', 'tok', 'cal'].forEach(k => LS(k, null)); tok = null; tokExp = 0; }
  // 没有弹窗、整页跳回来的：结果在网址 # 后面
  (function () { const m = /[#&]cd=([^&]+)/.exec(location.hash); if (!m) return; try { took(JSON.parse(decodeURIComponent(m[1]))); } catch (e) {} history.replaceState(null, '', location.pathname + location.search); })();
  // 要用的时候：令牌还有效就用；过期了就向服务器要新的（不用再登录）
  let ensuring = null;
  function ensure() {
    if (token()) return Promise.resolve(tok);
    const s = LS('sess'); if (!s || !navigator.onLine) return Promise.resolve(null);
    if (ensuring) return ensuring;
    ensuring = fetch('https://crewdeck.app/api/session/token', { method: 'POST', headers: { Authorization: 'Bearer ' + s } }).then(r => r.json().then(j => [r.status, j])).then(([st, j]) => {
      ensuring = null;
      if (j && j.ok && j.access_token) { tok = j.access_token; tokExp = Date.now() + Math.min(3300, +j.expires_in || 3300) * 1000; LS('tok', JSON.stringify({ t: tok, exp: tokExp })); if (j.cal) LS('cal', '1'); return tok; }
      if (st === 401) { LS('sess', null); }   // 在谷歌账户里取消了授权：要重新登录
      return null;
    }, () => { ensuring = null; return null; });
    return ensuring;
  }
  function signOut() { const s = LS('sess'); if (s) fetch('https://crewdeck.app/api/session/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + s } }).catch(() => {});
    client = null; LS('cal', null); LS('linked', null); tok = null; tokExp = 0; ['tok', 'user', 'sess', 'fid.logbook.json'].forEach(k => LS(k, null)); }
  // 后台同步时用：令牌一小时过期；过期了不弹窗（会被拦），返回 null，界面上提示「点一下重新连接 Google」
  function token() { return tok && tokExp > Date.now() + 60e3 ? tok : null; }
  const need = () => !!user() && !token() && !LS('sess');   // 有 CrewDeck 登录凭证就不用再登录（会自动续）

  async function api(url, opt) {
    const t = await ensure(); if (!t) { const e = new Error('Google sign-in expired'); e.code = 'reauth'; throw e; }
    opt = opt || {}; opt.headers = Object.assign({ Authorization: 'Bearer ' + t }, opt.headers || {});
    const r = await fetch(url, opt);
    if (r.status === 401) { tok = null; LS('tok', null); const e = new Error('Google sign-in expired'); e.code = 'reauth'; throw e; }
    if (!r.ok) {   // 把谷歌说的原因翻成人话
      let m = ''; try { const j = await r.json(); m = (j.error && (j.error.message || '')) + ' ' + JSON.stringify((j.error && j.error.errors) || ''); } catch (e) {}
      if (/(accessNotConfigured|has not been used|is disabled|SERVICE_DISABLED)/i.test(m) && /calendar/i.test(m + url)) throw new Error('Google Calendar API is not enabled in the CrewDeck Google Cloud project (APIs & Services → Library → Google Calendar API → Enable)');
      if (/insufficient|scope/i.test(m) && /calendar/i.test(url)) { LS('cal', ''); throw new Error('Calendar permission was not given — tap “Connect calendar” and tick the calendar box'); }
      if (/accessNotConfigured|has not been used|is disabled|SERVICE_DISABLED/i.test(m)) throw new Error('Google Drive API is not enabled in the CrewDeck Google Cloud project (APIs & Services → Library → Google Drive API → Enable)');
      if (/insufficient|scope/i.test(m)) throw new Error('Google Drive permission was not given — sign out, sign in again and tick the Google Drive box');
      throw new Error('Google Drive ' + r.status + (m.trim() ? ': ' + m.trim().slice(0, 160) : ''));
    }
    return r;
  }
  async function fileId(name) {
    const c = LS('fid.' + name); if (c) return c;
    const q = encodeURIComponent("name='" + name + "' and trashed=false");
    const j = await (await api('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,name)&q=' + q)).json();
    const id = j.files && j.files[0] && j.files[0].id; if (id) LS('fid.' + name, id); return id || null;
  }
  async function get(name) {
    const id = await fileId(name); if (!id) return null;
    try { return await (await api('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media')).json(); }
    catch (e) { if (/404/.test(e.message)) { LS('fid.' + name, null); return null; } throw e; }
  }
  async function put(name, obj) {
    const body = JSON.stringify(obj), id = await fileId(name);
    if (id) { await api('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); return id; }
    const b = 'cd' + Math.random().toString(36).slice(2), meta = JSON.stringify({ name, parents: ['appDataFolder'], mimeType: 'application/json' });
    const mp = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + b + '\r\nContent-Type: application/json\r\n\r\n' + body + '\r\n--' + b + '--';
    const j = await (await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: mp })).json();
    LS('fid.' + name, j.id); return j.id;
  }

  // 和后台 lbMerge_ 一样：时刻栏按来源等级合并
  function merge(a, ua, b, ub) {
    const RK = { man: 3, adsb: 2, est: 1.5, fa: 1, plan: 0 }, nw = ub >= ua ? b : a, od = ub >= ua ? a : b, out = JSON.parse(JSON.stringify(nw)); out.src = out.src || {};
    ['offB', 'to', 'ldg', 'onB'].forEach(f => { const sn = (nw.src || {})[f], so = (od.src || {})[f]; if (od[f] && (!nw[f] || (RK[so] || 0) > (RK[sn] || 0))) { out[f] = od[f]; out.src[f] = so; } });
    return out;
  }
  // 和后台 lbsync 一样：收到改动 → 合并进 Drive 里的那份 → 传回全部
  async function lbsync(j) {
    const D = (await get('logbook.json')) || { v: 1, rows: {}, set: null, setU: 0 }, R = D.rows || {};
    (j.entries || []).forEach(e => {
      if (!e || !e.k) return; const u = +e.u || Date.now(), o = R[e.k];
      if (!o) { R[e.k] = [u, e.del ? 1 : 0, e.del ? null : e]; return; }
      const m = e.del || o[1] || !o[2] ? (u >= o[0] ? e : null) : merge(o[2], o[0], e, u);
      if (m) R[e.k] = [Math.max(u, o[0]), m.del ? 1 : 0, m.del ? null : m];
    });
    if (j.set && +j.setU > (+D.setU || 0)) { D.set = j.set; D.setU = +j.setU; }
    D.rows = R; D.t = Date.now(); await put('logbook.json', D);
    const out = []; Object.keys(R).forEach(k => { const o = R[k]; if (o[1]) out.push({ k, u: o[0], del: true }); else if (o[2]) { const e = Object.assign({}, o[2]); e.u = o[0]; out.push(e); } });
    return { ok: true, entries: out, set: D.set, setU: +D.setU || 0, url: '', drive: true, t: Date.now() };
  }

  const FLIGHT_TITLE = /^\s*(?:(?:DH|DHD|PAX|POS)\s+)?(?:[A-Z]{2}\s?)?\d{1,5}[A-Z]?\s*[-–—\s]\s*[A-Z]{3}\b/;
  const DUTY_CODE = /\b(SIM|FFS|LOFT|LPC|OPC|SBY|STBY|ASBY|HSBY|RSV|GRD|GND|TRG|CRM|SEP|DGR|OFF|DO|RDO|AL|LV|REST)\b/;
  const DUTY_WORD = /simulator|stand\s?by|reserve|ground|training|course|classroom|leave|vacation|day off|rest day|medical|visa/i;
  const legsOnly = d => String(d || '').split(/\r?\n/).map(l => l.trim()).filter(l => /^(?:(?:DH|DHD|PAX|POS)\s+)?(?:[A-Z]{2}\s?)?\d{1,5}[A-Z]?$/i.test(l) || /^[A-Z]{3}\s*[-–]\s*\d{1,2}\s+[A-Z]{3}/i.test(l) || /^(?:CS|CALLSIGN)\b/i.test(l)).join('\n').slice(0, 3000);
  const calOn = () => LS('cal') === '1';
  async function connectCal() { await signIn(true); if (!calOn()) throw new Error('Calendar permission was not given — tick the calendar box on the Google screen'); return true; }
  // 读所有能看的日历 → 和后台 events_ 一样的格式
  async function events(from, to) {
    const cl = await (await api('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader&fields=items(id,summary,selected,primary)')).json();
    const cals = (cl.items || []).filter(c => c.primary || c.selected !== false), out = [], seen = {};
    for (const c of cals) {
      let pt = '';
      do {
        const u = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(c.id) + '/events?singleEvents=true&orderBy=startTime&maxResults=2500&timeMin=' + encodeURIComponent(new Date(from).toISOString()) + '&timeMax=' + encodeURIComponent(new Date(to).toISOString()) + '&fields=items(summary,description,location,start,end,status),nextPageToken' + (pt ? '&pageToken=' + pt : '');
        const j = await (await api(u)).json(); pt = j.nextPageToken || '';
        (j.items || []).forEach(ev => { if (ev.status === 'cancelled') return;
          const title = String(ev.summary || '').trim(), desc = String(ev.description || ''), allDay = !!(ev.start && ev.start.date);
          const isFlight = !allDay && FLIGHT_TITLE.test(title.toUpperCase()), isDuty = !isFlight && (/crewpulse/i.test(desc) || DUTY_CODE.test(title) || DUTY_WORD.test(title));
          if (!isFlight && !isDuty) return;   // 私人日程：不要
          const st = new Date(ev.start.dateTime || ev.start.date + 'T00:00:00Z').toISOString(), en = new Date(ev.end.dateTime || ev.end.date + 'T00:00:00Z').toISOString(), k = title.toUpperCase() + '|' + st;
          if (seen[k]) return; seen[k] = 1;
          out.push({ title: title.slice(0, 60), start: st, end: en, allDay, kind: isFlight ? 'flight' : 'duty', location: isFlight ? String(ev.location || '') : '', description: isFlight ? legsOnly(desc) : '' }); });
      } while (pt);
    }
    out.sort((a, b) => a.start < b.start ? -1 : 1); return out;
  }
  // 和后台 roster 一样：记录本的执勤统计、模拟机自动记录用
  async function roster(days) { const now = Date.now(); return (await events(now - (days || 400) * 864e5, now + 40 * 864e5)).map(e => ({ t: e.title, s: Date.parse(e.start), e: Date.parse(e.end), a: e.allDay ? 1 : 0, k: e.kind })); }
  // 我的账号（crewdeck.app）：谷歌登录一次，所有设备自动连上自己的后台
  async function me() { const t = await ensure(); if (!t) return null; const r = await fetch('https://crewdeck.app/api/me', { headers: { Authorization: 'Bearer ' + t } }); return r.ok ? r.json() : null; }
  async function link(be) { const t = await ensure(); if (!t || !be || !be.url || !be.key) return false; const sig = (user() || {}).email + '|' + be.url + '|' + be.key;
    if (LS('linked') === sig) return true;
    const r = await fetch('https://crewdeck.app/api/me/link', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ be }) });
    const j = await r.json().catch(() => ({})); if (j.ok) LS('linked', sig); return !!j.ok; }
  window.GD = { on: !!CLIENT_ID, user, signIn, signOut, token, need, get, put, lbsync, preload, ensure, session: () => LS('sess'), reconnect: () => signIn(), calOn, connectCal, events, roster, me, link };
  // 打开 App 就先把谷歌登录程序准备好（没用后台口令的设备才需要）

})();
