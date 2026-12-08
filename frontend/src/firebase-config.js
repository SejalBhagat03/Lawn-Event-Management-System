import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const hasFirebaseConfig = import.meta.env.VITE_ENABLE_FIREBASE === 'true'
  && Object.values(firebaseConfig).every(Boolean)
  && Boolean(import.meta.env.VITE_VAPID_KEY);
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
export const messaging = app ? getMessaging(app) : null;

export const requestForToken = async () => {
  if (!messaging || !('Notification' in window) || !('serviceWorker' in navigator)) {
    console.info('Push notifications are unavailable until your Firebase web app is configured.');
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const serviceWorkerUrl = new URL('/firebase-messaging-sw.js', window.location.origin);
      Object.entries(firebaseConfig).forEach(([key, value]) => {
        serviceWorkerUrl.searchParams.set(key, value);
      });
      const serviceWorkerRegistration = await navigator.serviceWorker.register(serviceWorkerUrl);
      const currentToken = await getToken(messaging, { 
        vapidKey: import.meta.env.VITE_VAPID_KEY,
        serviceWorkerRegistration
      });
      if (currentToken) {
        return currentToken;
      } else {
        console.warn('No registration token available. Request permission to generate one.');
      }
    }
  } catch (err) {
    console.error('An error occurred while retrieving token. ', err);
  }
};

export const onMessageListener = () => {
  if (!messaging) return Promise.resolve(null);
  return new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      console.log("Foreground message received:", payload);
      resolve(payload);
    });
  });
};
