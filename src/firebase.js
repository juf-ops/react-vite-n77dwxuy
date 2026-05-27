import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB5n8HsIz_eGlWdA4bJvNWOAwrfT_4S0MQ",
  authDomain: "la-estacional.firebaseapp.com",
  projectId: "la-estacional",
  storageBucket: "la-estacional.firebasestorage.app",
  messagingSenderId: "1018676282556",
  appId: "1:1018676282556:web:6b1b72e1edf3a9f4e9fcb9"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);