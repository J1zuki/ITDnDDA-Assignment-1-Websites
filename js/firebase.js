// Import Firebase App
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";


// Import Firebase Authentication
import {
    getAuth,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// Import Firebase Realtime Database
import {
    getDatabase,
    ref,
    set,
    get,
    push,
    update,
    remove,
    onValue,
    query,
    orderByChild,
    equalTo,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


// CampusWall AR Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDs5UUo-uC6VkI154tU9mVC1IwCCh8bsnQ",
    authDomain: "itd-and-dda---assignment-1.firebaseapp.com",
    databaseURL: "https://itd-and-dda---assignment-1-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "itd-and-dda---assignment-1",
    storageBucket: "itd-and-dda---assignment-1.firebasestorage.app",
    messagingSenderId: "740278820353",
    appId: "1:740278820353:web:d7f3244e7f3a75d2d5ea00"
};


// Initialise Firebase App
const app = initializeApp(firebaseConfig);


// Initialise Firebase Authentication
const auth = getAuth(app);


// Initialise Firebase Realtime Database
const database = getDatabase(app);


// ========================================
// EXPORT FIREBASE SERVICES AND FUNCTIONS
// ========================================
export {
    // Firebase services
    app,
    auth,
    database,

    // Authentication functions
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    sendPasswordResetEmail,

    // Realtime Database functions
    ref,
    set,
    get,
    push,
    update,
    remove,
    onValue,
    query,
    orderByChild,
    equalTo,
    serverTimestamp
};
