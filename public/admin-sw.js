/* Admin app service worker: the admin app opens quickly and shows a message when there is no internet. Data is never cached. */
var V = 'admin-v3', SHELL = ['/admin', '/admin.js', '/app.css', '/qrlib.js', '/icons/admin-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/api/') === 0 || u.pathname.indexOf('/pay/') === 0 || SHELL.indexOf(u.pathname) === -1) {
    return;
  }
  e.respondWith(caches.match(r).then(function (hit) { return hit || fetch(r).then(function (res) { var c = res.clone(); caches.open(V).then(function (ca) { ca.put(r, c); }); return res; }); }));
});

// استقبال الإشعار جوه تطبيق Admin
// self.addEventListener('push', function (e) {
 // var data = {};
//  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { body: e.data ? e.data.text() : '' }; }
//  var title = data.title || 'اوردر جديد';
//  var options = {
//    body: data.body || 'في اوردر جديد وصل',
//    icon: '/icons/admin-192.png',
//    badge: '/icons/admin-192.png',
//    tag: 'admin-order',
//    renotify: true,
//    data: { url: (data.url || '/admin'), orderId: data.orderId || '' }
//  };
//  e.waitUntil(self.registration.showNotification(title, options));
//  });

// لما تدوس على الإشعار يفتح تطبيق Admin
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var urlToOpen = (e.notification.data && e.notification.data.url) || '/admin';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
    for (var i = 0; i < clientList.length; i++) {
      var client = clientList[i];
      if ('focus' in client) {
        client.navigate(urlToOpen);
        return client.focus();
      }
    }
    if (clients.openWindow) return clients.openWindow(urlToOpen);
  }));
});
