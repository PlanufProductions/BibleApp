// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD2BphkPc8Ho_7QPmOxtnRWVcMSfqLJf7o",
  authDomain: "planufproductions-d1484.firebaseapp.com",
  projectId: "planufproductions-d1484",
  storageBucket: "planufproductions-d1484.firebasestorage.app",
  messagingSenderId: "1064640847372",
  appId: "1:1064640847372:web:291b833757f82b7f9e5829",
  measurementId: "G-CV076XFFKE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
window.planufFirebase = { app, analytics, firebaseConfig };
