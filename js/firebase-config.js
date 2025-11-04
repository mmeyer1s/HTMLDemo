// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBfTj1iCxobKoNcnxqxBbNBbxgQXwLTCUw",
  authDomain: "htcsdemosite.firebaseapp.com",
  projectId: "htcsdemosite",
  storageBucket: "htcsdemosite.firebasestorage.app",
  messagingSenderId: "745298088367",
  appId: "1:745298088367:web:59271f8328e6240df71f5a",
  measurementId: "G-N046PYK7TS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Export for use in other files
export { app, analytics };

