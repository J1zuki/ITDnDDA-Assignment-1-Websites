import { auth, database } from "./firebase.js";

import {
    ref,
    push,
    onValue,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// ========================================
// 1. GET HTML ELEMENTS
// ========================================
const notesGrid = document.getElementById("notesGrid");
const categoryEl = document.getElementById("viewerCategory");
const locationEl = document.getElementById("viewerLocation");
const messageEl = document.getElementById("viewerMessage");
const authorEl = document.getElementById("viewerAuthor");

const pinForm = document.getElementById("pinNoteForm");
const pinButton = pinForm.querySelector(".pin-submit-btn");


// ========================================
// 2. FIREBASE DATABASE REFERENCE
// ========================================
// All community notes are stored under "notes"
const notesRef = ref(database, "notes");

const pinColors = ["pin-red", "pin-gold", "pin-blue"];

let currentUser = null;
let unsubscribeNotes = null;
let selectedNoteId = null;
let isSaving = false;

pinButton.disabled = true;


// ========================================
// 3. CHECK USER AUTHENTICATION
// ========================================
onAuthStateChanged(auth, (user) => {

    currentUser = user;

    // Stop the previous database listener
    if (unsubscribeNotes) {
        unsubscribeNotes();
        unsubscribeNotes = null;
    }

    if (user) {

        console.log("User logged in:", user.uid);

        pinButton.disabled = false;
        pinButton.textContent = "Pin Note";

        // Load notes from Firebase
        loadNotes();

    } else {

        console.log("No user logged in.");

        pinButton.disabled = true;
        pinButton.textContent = "Log In to Pin";

        // Remove Firebase notes after logging out
        notesGrid.querySelectorAll(".firebase-note")
            .forEach(note => note.remove());

        const defaultNote = notesGrid.querySelector(".postit-note");

        if (defaultNote) {
            selectNote(defaultNote);
        }
    }
});


// ========================================
// 4. SELECT AND DISPLAY A NOTE
// ========================================
function selectNote(note) {

    // Remove selection from other notes
    notesGrid.querySelectorAll(".postit-note")
        .forEach((item) => {
            item.classList.remove("is-selected");
        });

    // Highlight selected note
    note.classList.add("is-selected");

    selectedNoteId = note.dataset.noteId || null;

    // Update the note viewer
    categoryEl.textContent =
        note.dataset.category || "NOTE";

    locationEl.textContent =
        note.dataset.location || "CampusWall AR";

    messageEl.textContent =
        note.dataset.message || "";

    authorEl.textContent =
        note.dataset.author || "";
}


// ========================================
// 5. CREATE A STICKY NOTE
// ========================================
function createNote(noteData, noteId) {

    const category = noteData.category || "NOTE";
    const location = noteData.location || "Campus";
    const author = noteData.author || "Campus Student";
    const message = noteData.message || "";

    const allowedColors = [
        "note-cream",
        "note-blue",
        "note-coral"
    ];

    const colorClass = allowedColors.includes(noteData.colorClass)
        ? noteData.colorClass
        : "note-cream";

    const pinClass = pinColors.includes(noteData.pinClass)
        ? noteData.pinClass
        : "pin-red";

    // Shorten long messages for the sticky note preview
    const previewText = message.length > 78
        ? `${message.slice(0, 75)}...`
        : message;

    // Create the sticky note button
    const button = document.createElement("button");

    button.type = "button";
    button.className =
        `postit-note firebase-note ${colorClass}`;

    // Store note details
    button.dataset.noteId = noteId;
    button.dataset.category = category;
    button.dataset.location = location;
    button.dataset.author = author;
    button.dataset.message = message;

    // Create the coloured pushpin
    const pinSpan = document.createElement("span");

    pinSpan.className = `pin-head ${pinClass}`;
    pinSpan.setAttribute("aria-hidden", "true");

    // Create the category label
    const tagSpan = document.createElement("span");

    tagSpan.className = "note-tag";
    tagSpan.textContent = category;

    // Create the note message preview
    const previewP = document.createElement("p");

    previewP.className = "note-preview";
    previewP.textContent = previewText;

    // Create the location label
    const metaSmall = document.createElement("small");

    metaSmall.className = "note-meta";
    metaSmall.textContent = `${location} · Click to view`;

    // Combine all sticky note elements
    button.append(
        pinSpan,
        tagSpan,
        previewP,
        metaSmall
    );

    // Add the note to the corkboard
    notesGrid.prepend(button);

    return button;
}


// ========================================
// 6. LOAD NOTES FROM FIREBASE
// ========================================
function loadNotes() {

    unsubscribeNotes = onValue(notesRef, (snapshot) => {

        const previousSelection = selectedNoteId;

        // Remove previously loaded Firebase notes
        // This prevents duplicate notes
        notesGrid.querySelectorAll(".firebase-note")
            .forEach(note => note.remove());

        const notes = [];

        // Retrieve each note from Firebase
        snapshot.forEach((childSnapshot) => {

            notes.push({
                ...childSnapshot.val(),
                id: childSnapshot.key
            });

        });

        // Sort notes from oldest to newest
        notes.sort((a, b) =>
            (a.createdAt || 0) - (b.createdAt || 0)
        );

        let selectedNote = null;

        // Display all notes on the corkboard
        notes.forEach((note) => {

            const newNote = createNote(note, note.id);

            if (note.id === previousSelection) {
                selectedNote = newNote;
            }

        });

        // Restore the selected note or select the latest
        const firstNote = selectedNote ||
            notesGrid.querySelector(".postit-note");

        if (firstNote) {
            selectNote(firstNote);
        }

        console.log("Firebase notes loaded:", notes.length);

    }, (error) => {

        console.error("Unable to load notes:", error);

        alert("Unable to load notes from Firebase. Check your database rules.");

    });
}


// ========================================
// 7. CLICK ON A STICKY NOTE
// ========================================
notesGrid.addEventListener("click", (event) => {

    const note = event.target.closest(".postit-note");

    if (note) {
        selectNote(note);
    }

});


// ========================================
// 8. SAVE NEW NOTE TO FIREBASE
// ========================================
pinForm.addEventListener("submit", async (event) => {

    // Prevent the webpage from refreshing
    event.preventDefault();

    if (isSaving) return;

    // Check whether the student is logged in
    if (!currentUser) {

        alert("Please log in before pinning a note.");
        return;

    }

    // Retrieve form input values
    const category = document
        .getElementById("noteCategory").value.trim();

    const location = document
        .getElementById("noteLocation").value.trim();

    const rawAuthor = document
        .getElementById("noteAuthor").value.trim()
        || "Campus Student";

    const author = rawAuthor.startsWith("—")
        ? rawAuthor
        : `— ${rawAuthor}`;

    const colorClass = document
        .getElementById("noteColor").value;

    const message = document
        .getElementById("noteMessage").value.trim();

    // Check required fields
    if (!location || !message) {

        alert("Please enter a campus spot and your note.");
        return;

    }

    // Randomly choose a pushpin colour
    const pinClass = pinColors[
        Math.floor(Math.random() * pinColors.length)
    ];

    // Create the note object
    const noteData = {

        uid: currentUser.uid,
        category: category,
        location: location,
        author: author,
        colorClass: colorClass,
        message: message,
        pinClass: pinClass,
        createdAt: serverTimestamp()

    };

    try {

        // Prevent multiple submissions
        isSaving = true;
        pinButton.disabled = true;
        pinButton.textContent = "Saving Note...";

        // Save the note to Firebase Realtime Database
        const newNoteRef = await push(notesRef, noteData);

        console.log("Note successfully saved:", newNoteRef.key);

        // Select the newly saved note
        const newNote = Array.from(
            notesGrid.querySelectorAll(".firebase-note")
        ).find(note =>
            note.dataset.noteId === newNoteRef.key
        );

        if (newNote) {
            selectNote(newNote);
        }

        // Clear the form after saving
        pinForm.reset();

        // Scroll to the newest note
        document.querySelector(".corkboard-surface")
            .scrollTop = 0;

    } catch (error) {

        console.error("Error saving note:", error);

        alert("Unable to save your note: " + error.message);

    } finally {

        // Restore the button
        isSaving = false;
        pinButton.disabled = !currentUser;

        pinButton.textContent = currentUser
            ? "Pin Note"
            : "Log In to Pin";

    }

});