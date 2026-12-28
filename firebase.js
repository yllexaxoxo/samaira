import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCcQBCL8qbfhVWLZvnUBphcYB1Tnlfosg4",
    authDomain: "samaira-invitation.firebaseapp.com",
    projectId: "samaira-invitation",
    storageBucket: "samaira-invitation.firebasestorage.app",
    messagingSenderId: "627310947626",
    appId: "1:627310947626:web:1348f7a772c87cdde44253"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);

export { app };