// the viewer itself on the phone, so that it opens with no network. The models are not here: they are in the page's own store
const V = 'viewer-6ff23f1c4bcc', SHELL = ['./', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'], INBOX = 'viewer-inbox';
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
  e.respondWith(caches.open(V).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
