
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBYyaJJ088e4_LsoZ7zIXsQ5U9x2bez8do",
  authDomain: "califno.firebaseapp.com",
  projectId: "califno",
  storageBucket: "califno.firebasestorage.app",
  messagingSenderId: "197800769302",
  appId: "1:197800769302:web:80c2b302077a4d97c88237"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export default app;
