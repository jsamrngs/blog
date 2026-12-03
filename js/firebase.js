import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDXpP9ZnkuD_bZRFLLIMX444JvrPcnW--U",
  authDomain: "blogcito-84ce9.firebaseapp.com",
  projectId: "blogcito-84ce9",
  storageBucket: "blogcito-84ce9.firebasestorage.app",
  messagingSenderId: "468687105820",
  appId: "1:468687105820:web:3e6142eb7bd046ba8014d9",
  measurementId: "G-GTS70NCEGW"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);