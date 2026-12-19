/* STEAM Playground 📲 offline app — service worker.
   • keeps every file of the app on the device (cache "steam-<version>") → plays without internet
   • updates: files.json lists every file + its hash; a new version downloads ONLY the files whose hash changed
     (the rest is copied from the old cache), then waits as "pending" — the page shows "🆕 New update ready! ⟳".
     It is switched on only when the kid taps ⟳ or the next time the app is opened — never in the middle of a game.
     🔁 sw-3 (2026-12-19): a download stopped half-way (app closed, newer update out) carries on instead of starting over;
     state.loading + META '__loading' = the download in progress; progress goes to every open page (the ⬇️ pill).
   • 📲 sa-1 (2026-11-20): two apps share the origin aowu-hub.github.io (old /steam-playground/ + new /steam-app/), and
     Cache Storage is per ORIGIN. So every cache name starts with this app's own prefix (build.js sets PFX: 'sapp-' for
     steam-app, 'steam-' for the old address) and tidy() deletes ONLY '<PFX>v<digit or ->…' versions — never another app's caches,
     never 'steam-voices' (UiKitPlay vp-4b GeoRead clips). The old SW_REV 2 deleted every 'steam-*' cache.
   • 🔁 sw-1a (2026-11-20): steam-playground is THE offline app again (prefix 'steam-', what the devices have) — this worker
     clears its own old 'steam-v<digit>…' versions, never 'sapp-…' (devices installed at /steam-app/ that night), never
     'steam-voices', never the IndexedDB 'steam-offline' (results + family link live there; this file never opens it).
   • ./?page=gameroom&player=… is answered with gameroom.html straight away (no hop through index.html)
   This file rarely changes; the app's own version lives in files.json. */
'use strict';
const SW_REV = 4;   // 🔁 sw-3: resumable updates
const PFX = "steam-";   // 📲 sa-1: build.js writes the app's own prefix here (🔁 sw-1a: 'steam-' = steam-playground, the normal build)
const META = PFX + 'meta';
const SCOPE = new URL('./', self.location.href).href;
let STATE = null;   // {current, pending, previous}
async function state() {
  if (STATE) return STATE;
  const c = await caches.open(META); const r = await c.match(SCOPE + '__state');
  STATE = r ? await r.json() : { current: '', pending: '', previous: '', loading: '' };
  return STATE;
}
async function saveState(s) { STATE = s; const c = await caches.open(META); await c.put(SCOPE + '__state', new Response(JSON.stringify(s), { headers: { 'Content-Type': 'application/json' } })); }
const cacheName = v => PFX + v;   // versions look like v2026.11.20-3
const VER_RE = new RegExp('^' + PFX + 'v[0-9-]');   // 📲 sa-1: a version cache of THIS app — never 'steam-voices' ('steam-v' + 'oices')
async function listOf(v) { if (!v) return null; const c = await caches.open(cacheName(v)); const r = await c.match(SCOPE + 'files.json'); return r ? r.json() : null; }

// Download version `list` into its own cache. 🔁 sw-3 (Aowu 2026-12-19 "sometimes I wait for the update, it just doesn't show"):
// a file whose hash is already on the device is copied from ANY of this app's caches — the version in use, a finished
// pending one, or a half-done download (an app closed mid-download, or a newer update that came out meanwhile, no longer
// starts again from zero). 4 files at a time, each tried 3 times, so one slow / failed file doesn't sink the whole update.
async function sourcesOf(vers, skip) {   // [{files, c}] of the caches a file may be copied from (read BEFORE __loading is replaced)
  const src = [];
  for (const v of vers) { if (!v || v === skip) continue; const l = await listOf(v) || (await loadingList(v)); if (l) src.push({ files: l.files, c: await caches.open(cacheName(v)) }); }
  return src;
}
async function download(list, src, report) {
  const c = await caches.open(cacheName(list.version));
  const paths = Object.keys(list.files); let fetched = 0, copied = 0, done = 0, next = 0;
  async function one(p) {
    const url = SCOPE + p, h = list.files[p];
    if (await c.match(url)) return;
    for (const o of src) if (o.files[p] === h) { const r = await o.c.match(url); if (r) { await c.put(url, r); copied++; return; } }
    for (let t = 0; ; t++) {
      try { const r = await fetch(url + '?h=' + h, { cache: 'no-store' }); if (!r.ok) throw new Error('download ' + p + ' ' + r.status); await c.put(url, r); fetched++; return; }
      catch (err) { if (t >= 2) throw err; await new Promise(ok => setTimeout(ok, 1500 * (t + 1))); }
    }
  }
  async function worker() { while (next < paths.length) { const p = paths[next++]; await one(p); done++; if (report && (done % 10 === 0 || done === paths.length)) report(done, paths.length); } }
  await Promise.all([worker(), worker(), worker(), worker()]);
  await c.put(SCOPE + 'files.json', new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } }));
  return { fetched, copied };
}
// 🔁 sw-3: the list of a download that is not finished yet (its cache has no files.json until the end) — kept in META
async function loadingList(v) { const m = await caches.open(META); const r = await m.match(SCOPE + '__loading'); const l = r ? await r.json() : null; return l && l.version === v ? l : null; }
async function setLoading(list) { const m = await caches.open(META); if (list) await m.put(SCOPE + '__loading', new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } })); else await m.delete(SCOPE + '__loading'); }
async function freshList() { const r = await fetch(SCOPE + 'files.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('files.json ' + r.status); return r.json(); }
async function tidy() { const s = await state(); const keep = new Set([META, cacheName(s.current), cacheName(s.pending), cacheName(s.previous), cacheName(s.loading || '')]); for (const k of await caches.keys()) if (VER_RE.test(k) && !keep.has(k)) await caches.delete(k); }   // 📲 sa-1: only this app's own versions

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const s = await state();
    if (!s.current) { const list = await freshList(); await download(list, []); await saveState({ current: list.version, pending: '', previous: '' }); }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => { e.waitUntil((async () => { await tidy(); await self.clients.claim(); })()); });

let CHECKING = null;
async function tell(m) { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m); }   // 🔁 sw-3: every open page sees the progress
async function check() {
  const s = await state(); const list = await freshList();
  if (list.version === s.current || list.version === s.pending) return { current: s.current, pending: s.pending, latest: list.version };
  // 🔁 sw-3: a half-done download of THIS version is picked up where it stopped; any other cache with its name is not trusted
  if (s.loading !== list.version) await caches.delete(cacheName(list.version));
  const src = await sourcesOf([s.current, s.pending, s.loading], list.version);
  await setLoading(list); await saveState(Object.assign({}, s, { loading: list.version }));
  tell({ t: 'sw-progress', i: 0, n: Object.keys(list.files).length, ver: list.version });
  const r = await download(list, src, (i, n) => tell({ t: 'sw-progress', i, n, ver: list.version }));
  const now = await state();
  for (const v of [now.pending, now.loading, s.pending, s.loading]) if (v && v !== list.version && v !== now.current) await caches.delete(cacheName(v));   // the older update is not needed any more
  await saveState({ current: now.current, pending: list.version, previous: now.previous, loading: '' }); await setLoading(null);
  tell({ t: 'sw-ready', ver: list.version });
  return { current: now.current, pending: list.version, latest: list.version, fetched: r.fetched, copied: r.copied };
}
async function apply() {
  const s = await state(); if (!s.pending) return { current: s.current, applied: false };
  const prev = s.current; await saveState({ current: s.pending, pending: '', previous: prev, loading: s.loading || '' }); await tidy();
  return { current: s.pending, previous: prev, applied: true };
}
self.addEventListener('message', e => {
  const m = e.data || {}, src = e.source;
  const reply = (x) => { if (src) src.postMessage(Object.assign({ t: 'sw-' + m.t, id: m.id }, x)); };
  if (m.t === 'check') { CHECKING = CHECKING || check().finally(() => { CHECKING = null; }); e.waitUntil(CHECKING.then(r => reply(r), err => reply({ error: String(err.message || err) }))); }
  else if (m.t === 'apply') e.waitUntil(apply().then(r => reply(r)));
  else if (m.t === 'state') e.waitUntil(state().then(s => reply(Object.assign({ rev: SW_REV }, s))));
});

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin || req.url.indexOf(SCOPE) !== 0) return;
  let rel = decodeURIComponent(url.pathname.slice(new URL(SCOPE).pathname.length));
  if (rel === 'files.json' || rel === 'sw.js') return;   // always from the network
  e.respondWith((async () => {
    const s = await state();
    const c = s.current ? await caches.open(cacheName(s.current)) : null;
    if (rel === '' || rel === 'index.html') {
      const page = url.searchParams.get('page');
      if (page && page !== 'home' && c) { const list = await listOf(s.current); const f = list && list.routes && list.routes[page]; if (f) rel = f; else rel = 'index.html'; }
      else rel = 'index.html';
    }
    if (rel === 'link.json') {   // the family link: newest from the internet (a key set up after install works at once), else the stored copy
      try { const r = await fetch(SCOPE + 'link.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) return r; } catch (err) { }
    }
    if (c) { const hit = await c.match(SCOPE + rel); if (hit) return hit; }
    try { return await fetch(req); }
    catch (err) {
      if (req.mode === 'navigate' && c) { const home = await c.match(SCOPE + 'index.html'); if (home) return home; }
      return new Response('📴 offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
