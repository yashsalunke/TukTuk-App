import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { firebaseApp } from "./firebase";

export async function enableNotifications() {
  if (!firebaseApp || !import.meta.env.VITE_FIREBASE_VAPID_KEY)
    throw new Error(
      "Firebase Messaging and VITE_FIREBASE_VAPID_KEY are required.",
    );
  if (!(await isSupported()))
    throw new Error("Notifications are not supported by this browser.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted")
    throw new Error("Notification permission was not granted.");
  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  return getToken(getMessaging(firebaseApp), {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration,
  });
}
