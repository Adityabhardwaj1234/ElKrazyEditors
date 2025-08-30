import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFunctions } from "firebase/functions";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyB6PVG-fD3SAZHdXuRR9YzAvKYdMup0zJc",
  authDomain: "thedestroyersshtormpirates.firebaseapp.com",
  databaseURL:
    "https://thedestroyersshtormpirates-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "thedestroyersshtormpirates",
  storageBucket: "thedestroyersshtormpirates.firebasestorage.app",
  messagingSenderId: "375642722173",
  appId: "1:375642722173:web:788059e17a9c9b470a8614",
  measurementId: "G-0W10X3PBDL",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getDatabase(app); // Changed from 'database' to 'db' for consistency
export const functions = getFunctions(app);

// Initialize Analytics (only in browser environment)
let analytics: any = null;
if (typeof window !== "undefined") {
  analytics = getAnalytics(app);
}

export { analytics };

// Export the app instance
export default app;
