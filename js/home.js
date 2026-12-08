
// ==========================================
// CAMPUSWALL AR - HOME PAGE SCRIPT
// ==========================================


// =========================
// 01. IMPORT FIREBASE
// =========================

// Import Firebase Authentication from firebase.js
import { auth } from "./firebase.js";

// Import authentication state function
import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// =========================
// 02. GET HTML ELEMENTS
// =========================

// Main website content
const mainContent =
    document.getElementById("mainContent");

// Loading message
const loadingMessage =
    document.getElementById("loadingMessage");

// User's display name
const userName =
    document.getElementById("userName");

// User's email address
const userEmail =
    document.getElementById("userEmail");


// =========================
// 03. CHECK AUTHENTICATION
// =========================

// Detect whether the user is logged in
onAuthStateChanged(auth, (user) => {

    // Check if a Firebase user exists
    if (user) {

        // Display the user's registered name
        // If there is no display name, use "Explorer"
        userName.textContent =
            user.displayName || "Explorer";

        // Display the user's email address
        userEmail.textContent =
            user.email || "";

        // Hide the loading message
        loadingMessage.hidden = true;

        // Display the website content
        mainContent.hidden = false;

        // Display successful authentication in console
        console.log("Firebase authentication successful.");

        console.log("Logged-in user:", user.uid);

    } else {

        // Hide website content
        mainContent.hidden = true;

        // Redirect unauthenticated users to login page
        window.location.replace("login.html");

    }

});
