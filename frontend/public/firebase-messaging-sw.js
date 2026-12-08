// Give the service worker access to Firebase Messaging.
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

const configParams = new URL(self.location.href).searchParams;
const firebaseConfig = {
  apiKey: configParams.get('apiKey'),
  authDomain: configParams.get('authDomain'),
  projectId: configParams.get('projectId'),
  storageBucket: configParams.get('storageBucket'),
  messagingSenderId: configParams.get('messagingSenderId'),
  appId: configParams.get('appId')
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received hybrid message ', payload);

  // If the payload has a 'notification' property, the browser/OS will handle it.
  // We MUST NOT call showNotification here, or we will get TWO notifications.
  if (payload.notification) {
    console.log('Notification handled by OS/Browser automatically.');
    return;
  }
  
  // Fallback for data-only messages (if any)
  const notificationTitle = payload.data?.title || 'New Booking Alert';
  const notificationOptions = {
    body: payload.data?.body || 'A new booking has been confirmed.',
    icon: '/Logo1.png',
    badge: '/Logo1.png',
    tag: payload.data?.tag || 'new_booking',
    renotify: true,
    requireInteraction: true,
    data: {
      ...payload.data,
      click_action: payload.data?.click_action || '/bookings'
    }
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.onnotificationclick = function (event) {
  event.notification.close();
  const clickAction = event.notification.data?.click_action || '/bookings';

  // Ensure the URL is absolute or properly handled
  const urlToOpen = new URL(clickAction, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // 1. If a window is already open with the target URL, focus it
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // 2. If no window is open, open a new one
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
};
