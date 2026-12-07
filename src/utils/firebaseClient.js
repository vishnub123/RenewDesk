import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const isFirebaseConfigured = () =>
  Object.values(firebaseConfig).every(value => typeof value === 'string' && value.trim());

export const getFirebaseAuth = () => {
  if (!isFirebaseConfigured()) {
    throw new Error('Email authentication needs Firebase configuration. Add the VITE_FIREBASE_* values from your Firebase web app settings.');
  }

  const app = getApps().some(existingApp => existingApp.name === '[DEFAULT]')
    ? getApp()
    : initializeApp(firebaseConfig);
  return getAuth(app);
};
