// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "recipe-remixer-kdvyi",
  appId: "1:131586924581:web:33bd31ee9aa3837615dfcc",
  storageBucket: "recipe-remixer-kdvyi.firebasestorage.app",
  apiKey: "AIzaSyB-wl_O0bvU-vJoylqNAjo9NPoupZEoBws",
  authDomain: "recipe-remixer-kdvyi.firebaseapp.com",
  messagingSenderId: "131586924581",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
