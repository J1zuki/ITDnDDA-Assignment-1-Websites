import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

// CampusWall AR Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDs5UUo-uC6VkI154tU9mVC1IwCCh8bsnQ",
    authDomain: "itd-and-dda---assignment-1.firebaseapp.com",
    databaseURL: "https://itd-and-dda---assignment-1-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "itd-and-dda---assignment-1",
    storageBucket: "itd-and-dda---assignment-1.firebasestorage.app",
    messagingSenderId: "740278820353",
    appId: "1:740278820353:web:d7f3244e7f3a75d2d5ea00"
};

// Initialise Firebase
const app = initializeApp(firebaseConfig);

// Initialise Firebase Authentication
const auth = getAuth(app);

// Initialise Firebase Realtime Database
const database = getDatabase(app);

// Allow other JavaScript files to access Firebase
export { app, auth, database };
