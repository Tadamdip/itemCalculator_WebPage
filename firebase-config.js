import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBLRPRDEwKbUUEembqzICLCHoIdlotMxT4",
    authDomain: "firsttry-8007d.firebaseapp.com",
    projectId: "firsttry-8007d",
    storageBucket: "firsttry-8007d.firebasestorage.app",
    messagingSenderId: "901823967632",
    appId: "1:901823967632:web:cb5c621cc6d8c33df20315",
    measurementId: "G-QWBF2LEGQN"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, doc, setDoc, getDoc };
