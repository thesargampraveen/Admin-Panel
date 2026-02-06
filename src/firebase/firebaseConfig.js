// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore, collection } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD5xWfZ9iVORSaaBWbK3vpPPhLJN7q4GBI",
  authDomain: "admin-panel-176d5.firebaseapp.com",
  projectId: "admin-panel-176d5",
  storageBucket: "admin-panel-176d5.firebasestorage.app",
  messagingSenderId: "1042314744480",
  appId: "1:1042314744480:web:b737d559f8fc2512a3efc5",
  measurementId: "G-T68NHK4YNF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Cloud Firestore
export const db = getFirestore(app);

// Export Firestore collection references
export const productsCollection = collection(db, 'products');
export const categoriesCollection = collection(db, 'categories');

export default app;