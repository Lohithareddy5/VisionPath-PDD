import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC6SsUYGd9AFsFhAPdqZ0RHeR_4ni7ybnc",
  authDomain: "visionpath-115f8.firebaseapp.com",
  projectId: "visionpath-115f8",
  storageBucket: "visionpath-115f8.firebasestorage.app",
  messagingSenderId: "810582811251",
  appId: "1:810582811251:web:placeholder", // Might need update
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
