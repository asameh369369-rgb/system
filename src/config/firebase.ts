import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// 🔥 Firebase Configuration
// ⚠️ غيّر القيم دي ببيانات مشروعك من Firebase Console
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDemoKey-Replace-With-Yours",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "fitzone-gym.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "fitzone-gym",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "fitzone-gym.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef123456",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === "failed-precondition") {
    console.warn("Firestore persistence: Multiple tabs open");
  } else if (err.code === "unimplemented") {
    console.warn("Firestore persistence: Browser doesn't support it");
  }
});

// Initialize Auth
export const auth = getAuth(app);

export default app;
