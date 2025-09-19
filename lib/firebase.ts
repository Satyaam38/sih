// Firebase configuration and initialization
import { initializeApp } from "firebase/app"
import { getFirestore, serverTimestamp } from "firebase/firestore"
import { getStorage } from "firebase/storage"

// lib/firebase.js

const firebaseConfig = {
  apiKey: "AIzaSyACX5kCAVSmwSD9jVks8OsQpt6t-5eipgs",
  authDomain: "sihhack-a9b4b.firebaseapp.com",
  projectId: "sihhack-a9b4b",
  // Ensure this line is correct
  storageBucket: "sihhack-a9b4b.firebasestorage.app", // ✅ Correct
  messagingSenderId: "1061268516548",
  appId: "1:1061268516548:web:51b53faa8096ec1d38e391",
  measurementId: "G-CXMZGD28Y6"
};

// ... rest of your file

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const storage = getStorage(app)
export { serverTimestamp }
