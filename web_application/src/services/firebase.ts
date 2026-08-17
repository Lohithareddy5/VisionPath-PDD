import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

// TODO: Replace with actual Firebase config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyC6SsUYGd9AFsFhAPdqZ0RHeR_4ni7ybnc",
  authDomain: "visionpath-40638.firebaseapp.com",
  projectId: "visionpath-40638",
  storageBucket: "visionpath-40638.firebasestorage.app",
  messagingSenderId: "1034238411675",
  appId: "1:1034238411675:web:d27df9f770440d1219173e",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
