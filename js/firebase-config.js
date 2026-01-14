// firebase-config.js - Configuração do Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDYnSbyWyk1uHoxIETIYz9WKNBUsu-JR9c",
  authDomain: "angela-6ae20.firebaseapp.com",
  projectId: "angela-6ae20",
  storageBucket: "angela-6ae20.firebasestorage.app",
  messagingSenderId: "612261980888",
  appId: "1:612261980888:web:b2846b3d200e74af3985ad"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
