importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDq9B1nSUxcekFvpjWPjDBowKgRan1snLc",
  authDomain: "my-pharmacy-app-52bc0.firebaseapp.com",
  projectId: "my-pharmacy-app-52bc0",
  storageBucket: "my-pharmacy-app-52bc0.firebasestorage.app",
  messagingSenderId: "39307299662",
  appId: "1:39307299662:web:176172da551dfdc407ac1f",
  measurementId: "G-5KQ5P9B7Q1"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: '/icon.png'
  });
});
