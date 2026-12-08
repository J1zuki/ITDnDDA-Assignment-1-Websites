
import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// Get HTML elements
const mainContent = document.getElementById("mainContent");

const loadingMessage = document.getElementById("loadingMessage");


// =========================
// CHECK AUTHENTICATION
// =========================

onAuthStateChanged(auth, (user) => {

    if (user) {

        // User is logged in
        document.getElementById("userName").textContent =
            user.displayName || "Explorer";

        document.getElementById("userEmail").textContent =
            user.email;

        // Display home page
        loadingMessage.hidden = true;
        mainContent.hidden = false;

        console.log("Logged-in user:", user.uid);

    } else {

        // Redirect unauthenticated users
        window.location.replace("login.html");
    }
});


// =========================
// LOGOUT FUNCTION
// =========================

document.getElementById("logoutButton")
    .addEventListener("click", async () => {

        try {

            // Sign out from Firebase
            await signOut(auth);

            window.location.replace("login.html");

        } catch (error) {

            console.error("Logout failed:", error);

            document.getElementById("homeMessage").textContent =
                "Unable to log out. Please try again.";
        }
    });
