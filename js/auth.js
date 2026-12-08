
// Import Firebase Authentication
import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// =========================
// GET HTML ELEMENTS
// =========================

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginMessage = document.getElementById("loginMessage");
const signupMessage = document.getElementById("signupMessage");


// =========================
// SWITCH BETWEEN FORMS
// =========================

// Display sign-up form
document.getElementById("showSignup")
    .addEventListener("click", () => {

        loginForm.hidden = true;
        signupForm.hidden = false;

        loginMessage.textContent = "";
        signupMessage.textContent = "";
    });


// Display login form
document.getElementById("showLogin")
    .addEventListener("click", () => {

        signupForm.hidden = true;
        loginForm.hidden = false;

        signupMessage.textContent = "";
        loginMessage.textContent = "";
    });


// =========================
// DISPLAY MESSAGES
// =========================

function showMessage(element, message, success = false) {

    element.textContent = message;

    element.classList.toggle("success", success);
}


// =========================
// FIREBASE ERROR HANDLING
// =========================

function getErrorMessage(error) {

    switch (error.code) {

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "Incorrect email or password.";

        case "auth/email-already-in-use":
            return "This email is already registered.";

        case "auth/weak-password":
            return "Please enter a stronger password.";

        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";

        case "auth/network-request-failed":
            return "Please check your internet connection.";

        case "auth/operation-not-allowed":
            return "Email/Password authentication is not enabled.";

        default:
            return "Something went wrong. Please try again.";
    }
}


// =========================
// LOGIN FUNCTION
// =========================

loginForm.addEventListener("submit", async (event) => {

    // Prevent the page from refreshing
    event.preventDefault();

    const email = document
        .getElementById("loginEmail").value.trim();

    const password = document
        .getElementById("loginPassword").value;

    const loginButton = loginForm
        .querySelector('button[type="submit"]');

    showMessage(loginMessage, "");

    // Prevent repeated clicks
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {

        // Sign in with Firebase
        const userCredential =
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

        console.log("Login successful:", userCredential.user.uid);

        // Redirect to home page
        window.location.replace("home.html");

    } catch (error) {

        console.error(error);

        showMessage(
            loginMessage,
            getErrorMessage(error)
        );

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Log in";
    }
});


// =========================
// SIGN-UP FUNCTION
// =========================

signupForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = document
        .getElementById("signupName").value.trim();

    const email = document
        .getElementById("signupEmail").value.trim();

    const password = document
        .getElementById("signupPassword").value;

    const confirmPassword = document
        .getElementById("confirmPassword").value;

    const signupButton = signupForm
        .querySelector('button[type="submit"]');

    showMessage(signupMessage, "");

    // Validate display name
    if (name.length === 0) {

        showMessage(
            signupMessage,
            "Please enter your display name."
        );

        return;
    }

    // Validate password length
    if (password.length < 8) {

        showMessage(
            signupMessage,
            "Password must be at least 8 characters long."
        );

        return;
    }

    // Check if both passwords match
    if (password !== confirmPassword) {

        showMessage(
            signupMessage,
            "Passwords do not match."
        );

        return;
    }

    signupButton.disabled = true;
    signupButton.textContent = "Creating account...";

    let accountCreated = false;

    try {

        // Create a new Firebase account
        const userCredential =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

        accountCreated = true;

        // Save display name in Firebase Authentication
        await updateProfile(userCredential.user, {
            displayName: name
        });

        console.log(
            "Account created:",
            userCredential.user.uid
        );

        // Firebase automatically signs in new users
        window.location.replace("home.html");

    } catch (error) {

        console.error(error);

        if (accountCreated) {

            showMessage(
                signupMessage,
                "Your account was created, but your display name could not be saved. Please log in."
            );

        } else {

            showMessage(
                signupMessage,
                getErrorMessage(error)
            );
        }

    } finally {

        signupButton.disabled = false;
        signupButton.textContent = "Create account";
    }
});


// =========================
// FORGOT PASSWORD FUNCTION
// =========================

document.getElementById("forgotPassword")
    .addEventListener("click", async () => {

        const emailInput =
            document.getElementById("loginEmail");

        const email = emailInput.value.trim();

        if (email === "" || !emailInput.checkValidity()) {

            showMessage(
                loginMessage,
                "Please enter a valid email address first."
            );

            return;
        }

        try {

            // Send password reset email
            await sendPasswordResetEmail(auth, email);

            showMessage(
                loginMessage,
                "If an account exists, a password reset email will be sent.",
                true
            );

        } catch (error) {

            if (error.code === "auth/user-not-found") {

                showMessage(
                    loginMessage,
                    "If an account exists, a password reset email will be sent.",
                    true
                );

            } else {

                showMessage(
                    loginMessage,
                    getErrorMessage(error)
                );
            }
        }
    });
