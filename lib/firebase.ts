// lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// DEV ortamında eksik değişkenleri yakala (console kullanmadan)
if (process.env.NODE_ENV !== "production") {
  const missing = Object.entries(firebaseConfig)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length) {
    throw new Error("Missing Firebase env vars: " + missing.join(", "));
  }
}

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/**
 * (Opsiyonel) Sadece LOCAL geliştirme ve "Auth > Phone > Test phone numbers"
 * kullanırken aç. Gerçek telefon numaraları için FALSE olmalı.
 *
 * Not: `settings` alanı tiplerde yer almıyor; bu yüzden ts-expect-error ekliyoruz.
 */
if (typeof window !== "undefined" && window.location.hostname === "localhost") {
  // @ts-expect-error Firebase Auth runtime property
  auth.settings = auth.settings ?? {};
  auth.settings.appVerificationDisabledForTesting = false;
}
