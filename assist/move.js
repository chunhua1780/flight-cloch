/* 搬家：旧地址（chunhua1780.github.io/flight-cloch）→ 新地址（crewdeck.app）
   iPad / 手机「添加到主屏幕」的 App 各有各的存储，网页之间不能直接拷，所以经过 crewdeck.app 服务器中转：
   · 旧地址：顶上一条「搬到 crewdeck.app」→ 点了把本机数据（fa. pnl. gd. lbk. 开头的设置）用「搬家码」加密后上传，显示搬家码
   · 新地址：第一次打开（还没有数据）顶上一条「输入搬家码」→ 下载、解密、写进本机，重新打开
   · 加密在本机做（AES-GCM，密钥由搬家码导出）；服务器只存密文，24 小时后自动删除；同一个码 24 小时内可以用多次（Safari 和主屏幕 App 各导一次）
   Assist 和 Panel 共用这个文件。 */
(function () {
  'use strict';
  const NEW = 'https://crewdeck.app', API = NEW + '/api/move', PFX = ['fa.', 'pnl.', 'gd.', 'lbk.', 'lb.'];
  const isOld = /github\.io$/.test(location.hostname), isNew = location.hostname === 'crewdeck.app';
  if (!isOld && !isNew) return;
  const app = /\/panel/.test(location.pathname) ? 'panel' : 'assist';
  const zh = (() => { try { return (localStorage.getItem('fa.lang') || localStorage.getItem('pnl.lang') || navigator.language || 'zh').indexOf('en') !== 0; } catch (e) { return true; } })();
  const T = (a, b) => zh ? a : b;
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const norm = c => (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  async function keyOf(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('crewdeck-move-1'), iterations: 120000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function idOf(code) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('id:' + code))); return [...h].map(x => x.toString(16).padStart(2, '0')).join(''); }
  async function gz(u, back) {
    if (typeof CompressionStream === 'undefined') return null;
    const s = new Blob([u]).stream().pipeThrough(back ? new DecompressionStream('gzip') : new CompressionStream('gzip'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  function collect(skipBig) {
    const o = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!PFX.some(p => k.indexOf(p) === 0)) continue;
      if (skipBig && (k === 'fa.ofp' || /diag|^fa\.dg|cache/i.test(k))) continue;   // 太大时：解析结果可以从原文重新读
      o[k] = localStorage.getItem(k); }
    return o;
  }
  async function pack(code, skipBig) {
    let raw = enc.encode(JSON.stringify({ v: 1, from: location.href, t: Date.now(), ls: collect(skipBig) })), z = await gz(raw);
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(code), z || raw));
    return JSON.stringify({ v: 1, z: !!z, iv: b64(iv), ct: b64(ct) });
  }
  // ---------- 旧地址：上传 ----------
  async function upload() {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(10)), x => ABC[x % ABC.length]).join('');
    let body = await pack(code, false); if (body.length > 1800000) body = await pack(code, true);
    if (body.length > 1900000) throw new Error(T('数据太大', 'Too much data'));
    const r = await fetch(API + '/' + await idOf(code), { method: 'POST', headers: { 'content-type': 'application/json' }, body });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return code.slice(0, 5) + '-' + code.slice(5);
  }
  // ---------- 新地址：下载 ----------
  async function download(code) {
    code = norm(code); if (code.length !== 10) throw new Error(T('搬家码是 10 位', 'The code has 10 characters'));
    const r = await fetch(API + '/' + await idOf(code), { cache: 'no-store' });
    if (r.status === 404) throw new Error(T('找不到这个码（输错了，或者超过 24 小时）', 'Code not found (typo, or older than 24 h)'));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(); let u;
    try { u = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, await keyOf(code), unb64(j.ct))); } catch (e) { throw new Error(T('搬家码不对', 'Wrong code')); }
    if (j.z) u = await gz(u, true);
    const d = JSON.parse(dec.decode(u)); let n = 0;
    Object.keys(d.ls || {}).forEach(k => { if (PFX.some(p => k.indexOf(p) === 0)) { try { localStorage.setItem(k, d.ls[k]); n++; } catch (e) {} } });
    try { localStorage.setItem('fa.mv.done', String(Date.now())); localStorage.setItem('pnl.mv.done', String(Date.now())); } catch (e) {}
    return n;
  }
  // ---------- 顶上的一条 ----------
  function bar(html, onBuild) {
    const e = document.createElement('div'); e.id = 'mvbar';
    e.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99999;max-width:min(560px,calc(100vw - 16px));box-sizing:border-box;background:#0b5;color:#fff;font:600 14px/1.4 -apple-system,system-ui,sans-serif;border-radius:12px;padding:10px 14px;box-shadow:0 6px 24px rgba(0,0,0,.35);border:2px solid #000';
    e.innerHTML = html + '<span id="mv-x" style="position:absolute;right:8px;top:4px;cursor:pointer;font-size:18px;opacity:.85">✕</span>';
    document.body.appendChild(e); e.querySelector('#mv-x').onclick = () => { e.remove(); try { sessionStorage.setItem('mv.x', '1'); } catch (x) {} };
    onBuild && onBuild(e); return e;
  }
  const btn = 'display:inline-block;margin:6px 6px 0 0;padding:6px 12px;border-radius:8px;background:#fff;color:#063;font-weight:800;cursor:pointer;border:1px solid #000';
  function oldBar() {
    const url = NEW + '/' + app + '/';
    bar('🚚 ' + T('CrewDeck 换新地址了：<b>crewdeck.app</b>。以后在新地址更新。', 'CrewDeck has moved to <b>crewdeck.app</b>. Updates now happen there.') +
      '<br><span id="mv-go" style="' + btn + '">' + T('① 把数据搬过去', '① Move my data') + '</span><a href="' + url + '" target="_blank" rel="noopener" style="' + btn + ';text-decoration:none">' + T('② 打开新地址', '② Open new address') + '</a><div id="mv-st" style="font-size:13px;margin-top:4px"></div>', e => {
      e.querySelector('#mv-go').onclick = async () => { const st = e.querySelector('#mv-st'); st.textContent = T('正在加密上传…', 'Encrypting and uploading…');
        try { const c = await upload();
          st.innerHTML = T('搬家码（24 小时内有效）：', 'Move code (valid 24 h): ') + '<b style="font-size:22px;letter-spacing:2px;background:#fff;color:#000;padding:2px 8px;border-radius:6px;user-select:all">' + c + '</b><br>' +
            T('打开 <b>crewdeck.app/' + app + '/</b>（Safari 里「分享 → 添加到主屏幕」），在顶上输入这个码。', 'Open <b>crewdeck.app/' + app + '/</b> (Safari: Share → Add to Home Screen) and enter this code at the top.');
          e.querySelector('a').href = url + '#move=' + c.replace('-', '');
        } catch (x) { st.textContent = '⚠️ ' + x.message + T('（要有网络）', ' (needs a connection)'); } };
    });
  }
  function newBar(pre) {
    bar('🚚 ' + T('以前在旧地址（github.io）用过？输入搬家码，把设置和数据搬过来：', 'Used the old address (github.io)? Enter your move code to bring your data:') +
      '<br><input id="mv-c" value="' + (pre || '') + '" placeholder="XXXXX-XXXXX" autocapitalize="characters" autocomplete="off" style="font:700 18px ui-monospace,monospace;letter-spacing:2px;width:170px;padding:5px 8px;border-radius:8px;border:1px solid #000;margin-top:6px"> <span id="mv-in" style="' + btn + '">' + T('搬过来', 'Import') + '</span>' +
      '<div id="mv-st" style="font-size:13px;margin-top:4px">' + T('搬家码在旧地址顶上的绿条里点「把数据搬过去」得到。', 'Get the code on the old address: tap “Move my data” in the green bar.') + '</div>', e => {
      const go = async () => { const st = e.querySelector('#mv-st'); st.textContent = T('正在下载…', 'Downloading…');
        try { const n = await download(e.querySelector('#mv-c').value); st.textContent = '✅ ' + T('搬好了 ' + n + ' 项，正在重新打开…', 'Moved ' + n + ' items, reopening…'); try { history.replaceState(null, '', location.pathname); } catch (x) {} setTimeout(() => location.reload(), 1200); }
        catch (x) { st.textContent = '⚠️ ' + x.message; } };
      e.querySelector('#mv-in').onclick = go; if (pre) go();
    });
  }
  function start() {
    let x = false; try { x = sessionStorage.getItem('mv.x') === '1'; } catch (e) {}
    const m = /[#&]move=([A-Za-z0-9-]{10,11})/.exec(location.hash);
    if (isNew) { if (m) return newBar(m[1]);
      let has = false; try { has = !!(localStorage.getItem('fa.mv.done') || localStorage.getItem('pnl.mv.done') || localStorage.getItem('fa.ofp') || localStorage.getItem('fa.key') || localStorage.getItem('pnl.legs') || localStorage.getItem('pnl.key')); } catch (e) {}
      if (!has && !x) newBar(''); return; }
    if (!x) oldBar();
  }
  window.MOVE = { upload, download, open: () => isNew ? newBar('') : oldBar() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 1500)); else setTimeout(start, 1500);
})();
