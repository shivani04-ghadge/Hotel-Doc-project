import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAFZSZUz8suCWR5sebHKv_CHppD7_00tTc",
  authDomain: "hotel-management-c1cce.firebaseapp.com",
  projectId: "hotel-management-c1cce",
  storageBucket: "hotel-management-c1cce.firebasestorage.app",
  messagingSenderId: "1058219560065",
  appId: "1:1058219560065:web:2e5e1336fbd9a90c47d180",
  measurementId: "G-G5VY8LBVWL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
