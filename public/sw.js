/* Service worker: the app opens without internet and shows the last loaded products. */
var V = 'shop-v2', SHELL = ['./', 'index.html', 'app.js', 'app.css', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('shop-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/pay/') === 0 || u.pathname.indexOf('/admin') === 0 || u.pathname === '/admin.js' || u.pathname === '/admin.html' || u.pathname === '/admin-sw.js' || u.pathname.indexOf('/install') === 0 || u.pathname === '/qrlib.js' || /\.webmanifest$/.test(u.pathname) || u.pathname.indexOf('/icons/app-') === 0 || u.pathname.indexOf('/icons/admin-') === 0) return;
  if (u.pathname.indexOf('/api/') === 0) {
    if (u.pathname !== '/api/products' && u.pathname !== '/api/config') return;
    e.respondWith(fetch(r).then(function (res) { var c = res.clone(); caches.open(V).then(function (ca) { ca.put(r, c); }); return res; }).catch(function () { return caches.match(r); }));
    return;
  }
  e.respondWith(caches.open(V).then(function (c) { return c.match(r, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(r).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(function () { return hit || (r.mode === 'navigate' ? c.match('index.html') : Response.error()); });
    return hit || net; }); }));
});
