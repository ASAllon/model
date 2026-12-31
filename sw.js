// the viewer itself on the phone, so that it opens with no network. The models are not here: they are in the page's own store
const V = 'viewer-057ff0f84b86', SHELL = ['./', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'], INBOX = 'viewer-inbox';
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('viewer-') && n !== V && n !== INBOX).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), root = new URL('./', self.location).pathname;
  if (u.origin !== self.location.origin || !u.pathname.startsWith(root)) return;
  if (e.request.method === 'POST' && u.pathname === root + 'share') {
    e.respondWith((async () => {
      const f = (await e.request.formData()).get('file');
      if (f && f.size) await (await caches.open(INBOX)).put('file', new Response(f, { headers: { 'X-Name': encodeURIComponent(f.name || '') } }));
      return Response.redirect('./?shared=1', 303);
    })().catch(() => Response.redirect('./?shared=1', 303)));
    return;
  }
  if (e.request.method !== 'GET') return;
  const go = e.request.mode === 'navigate';
  e.respondWith(caches.open(V).then((c) => c.match(go ? './' : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)).then((r) => {
    // a page that shows models is cut off from whoever opened it; the one that takes a file from its opener is not, and shows none (`LOBBY` in app.ts)
    if (!go || !r.ok || r.redirected || u.searchParams.get('from') === 'file') return r;
    const h = new Headers(r.headers);
    h.set('Cross-Origin-Opener-Policy', 'same-origin');
    return new Response(r.body, { status: 200, headers: h });
  }));
});
