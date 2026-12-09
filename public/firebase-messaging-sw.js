importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDq9B1nSUxcekFvpjWPjDBowKgRanlsnLc",
  authDomain: "my-pharmacy-app-52bc0.firebaseapp.com",
  projectId: "my-pharmacy-app-52bc0",
  storageBucket: "my-pharmacy-app-52bc0.firebasestorage.app",
  messagingSenderId: "39307299662",
  appId: "1:39307299662:web:176172da551dfdc407ac1f",
  measurementId: "G-5KQ5P9B7Q1"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  var url = (payload.data && payload.data.url) || '/';
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: '/icon.png',
    data: { url: url }
  });
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (let i = 0; i < clientList.length; i++) {
        let client = clientList[i];
        if (client.url.includes(url) && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
