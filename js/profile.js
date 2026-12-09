import {
    auth, database,
    onAuthStateChanged, updateProfile,
    signOut, sendPasswordResetEmail,
    ref, get, update, remove,
    onValue, query, orderByChild,
    equalTo, serverTimestamp
} from "./firebase.js";

// Database paths
const NOTES_PATH = "notes";
const USERS_PATH = "users";

// Shortcut for retrieving HTML elements
const $ = id => document.getElementById(id);

// Global variables
let currentUser = null;
let savedProfile = {};
let userNotes = [];
let selectedNoteId = null;
let unsubscribeNotes = null;


// ========================================
// HELPER FUNCTIONS
// ========================================
// Display success or error messages
function showMessage(id, message, type = "success") {
    $(id).textContent = message;
    $(id).className = `status-message ${type}`;
}

// Create HTML elements safely
function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

// Retrieve profile database reference
function userRef() {
    return ref(database, `${USERS_PATH}/${currentUser.uid}`);
}

// Retrieve note database reference
function noteRef(id) {
    return ref(database, `${NOTES_PATH}/${id}`);
}

// Check if the note belongs to the logged-in user
function getMyNote(id) {
    return userNotes.find(note =>
        note.id === id &&
        note.uid === currentUser?.uid
    );
}

// Prevent repeated button clicks during Firebase operations
async function runAction(id, loadingText, action) {
    const button = $(id);
    const originalText = button.innerHTML;

    button.disabled = true;
    button.textContent = loadingText;

    try {
        await action();
    } finally {
        button.disabled = false;
        button.innerHTML = originalText;
    }
}


// ========================================
// DISPLAY PROFILE INFORMATION
// ========================================
function renderProfile() {
    const name = savedProfile.fullName ||
        currentUser.displayName ||
        currentUser.email?.split("@")[0] ||
        "Campus Explorer";

    const email = currentUser.email || "";
    const bio = savedProfile.bio || "";

    // Display sidebar information
    $("displayName").textContent = name;
    $("displayEmail").textContent = email;

    $("displayBio").textContent = bio ||
        "Connecting with campus, one note at a time.";

    // Generate avatar initials
    $("profileAvatar").textContent = name.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("") || "CW";

    // Display profile form
    $("fullName").value = name;
    $("email").value = email;
    $("studentId").value = savedProfile.studentId || "";
    $("bio").value = bio;

    // Display account settings
    $("settingsEmail").textContent = email || "No email available";

    $("memberSince").textContent =
        currentUser.metadata.creationTime
            ? new Date(currentUser.metadata.creationTime)
                .toLocaleDateString("en-SG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                })
            : "—";
}


// ========================================
// LOAD PROFILE FROM FIREBASE
// ========================================
async function loadProfile(user) {
    const profileRef = ref(database, `${USERS_PATH}/${user.uid}`);
    const snapshot = await get(profileRef);

    // Stop if the logged-in account has changed
    if (auth.currentUser?.uid !== user.uid) return;

    // Retrieve existing profile
    if (snapshot.exists()) {
        savedProfile = snapshot.val();
    } else {
        // Create profile for new users
        savedProfile = {
            fullName: user.displayName ||
                user.email?.split("@")[0] ||
                "Campus Explorer",

            email: user.email || "",
            studentId: "",
            bio: "",
            createdAt: serverTimestamp()
        };

        await update(profileRef, savedProfile);
    }

    if (auth.currentUser?.uid === user.uid) {
        renderProfile();
    }
}


// ========================================
// EDIT PROFILE
// ========================================
function setEditing(editing) {
    ["fullName", "studentId", "bio"].forEach(id => {
        $(id).disabled = !editing;
    });

    $("profileActions").hidden = !editing;
    $("editProfileButton").hidden = editing;
    $("profileMessage").textContent = "";

    if (editing) $("fullName").focus();
}

// Enable editing
$("editProfileButton").onclick = () => setEditing(true);

// Cancel editing
$("cancelProfileButton").onclick = () => {
    renderProfile();
    setEditing(false);
};

// Save profile changes
$("profileForm").onsubmit = async event => {
    event.preventDefault();

    if (!currentUser) return;

    const user = currentUser;

    const profile = {
        fullName: $("fullName").value.trim(),
        email: user.email || "",
        studentId: $("studentId").value.trim(),
        bio: $("bio").value.trim(),
        updatedAt: serverTimestamp()
    };

    // Validate name
    if (!profile.fullName) {
        return showMessage(
            "profileMessage",
            "Please enter your full name.",
            "error"
        );
    }

    await runAction("saveProfileButton", "Saving...", async () => {
        try {
            // Save profile to Realtime Database
            await update(userRef(), profile);

            if (auth.currentUser?.uid !== user.uid) return;

            savedProfile = { ...savedProfile, ...profile };

            renderProfile();
            setEditing(false);

            // Update Firebase Authentication name
            try {
                await updateProfile(user, {
                    displayName: profile.fullName
                });
            } catch (error) {
                console.error(error);

                return showMessage(
                    "profileMessage",
                    "Profile saved, but authentication name could not be updated.",
                    "error"
                );
            }

            showMessage(
                "profileMessage",
                "Profile updated successfully!"
            );

        } catch (error) {
            console.error(error);

            showMessage(
                "profileMessage",
                "Unable to save your profile.",
                "error"
            );
        }
    });
};


// ========================================
// NOTE COLOURS
// ========================================
function getNoteColour(note, index) {
    const colours = {
        pink: "note-pink",
        coral: "note-pink",
        blue: "note-blue",
        cream: "note-cream",
        yellow: "note-yellow"
    };

    const defaults = [
        "note-pink",
        "note-cream",
        "note-blue",
        "note-yellow"
    ];

    const colour = String(
        note.color || note.colour || ""
    ).toLowerCase();

    return colours[colour] ||
        defaults[index % defaults.length];
}


// ========================================
// DISPLAY PERSONAL NOTES
// ========================================
function renderNotes() {
    $("myNotes").replaceChildren();
    $("totalNotes").textContent = userNotes.length;
    $("emptyNotes").hidden = userNotes.length > 0;

    userNotes.forEach((note, index) => {
        const card = createElement(
            "article",
            `note-card ${getNoteColour(note, index)}`
        );

        // Create sticky note content
        const pin = createElement("div", "push-pin");
        pin.setAttribute("aria-hidden", "true");

        const category = createElement(
            "p", "note-category", note.category || "GENERAL"
        );

        const message = createElement(
            "p", "note-message", note.message || ""
        );

        const location = createElement("p", "note-location");

        location.append(
            createElement("i", "fa-solid fa-location-dot"),
            createElement("span", "", note.location || "Campus")
        );

        // Create edit and delete buttons
        const actions = createElement("div", "note-actions");

        const editButton = createElement("button", "note-action");
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i> Edit';
        editButton.onclick = () => openEditNote(note.id);

        const deleteButton = createElement(
            "button", "note-action delete-note"
        );

        deleteButton.innerHTML =
            '<i class="fa-regular fa-trash-can"></i> Delete';

        deleteButton.onclick = () => deleteNote(note.id);

        actions.append(editButton, deleteButton);

        // Add everything to the sticky note
        card.append(pin, category, message, location, actions);

        $("myNotes").appendChild(card);
    });
}


// ========================================
// DISPLAY CAMPUS LOCATIONS
// ========================================
function renderLocations() {
    $("myLocations").replaceChildren();

    const locations = new Map();

    // Group notes by campus location
    userNotes.forEach(note => {
        const name = String(note.location || "").trim();

        if (!name) return;

        const key = name.toLowerCase();

        if (locations.has(key)) {
            locations.get(key).count++;
        } else {
            locations.set(key, { name, count: 1 });
        }
    });

    // Update location statistics
    $("totalLocations").textContent = locations.size;
    $("emptyLocations").hidden = locations.size > 0;

    // Display location cards
    locations.forEach(({ name, count }) => {
        const card = createElement("div", "location-card");

        const icon = createElement("i", "fa-solid fa-location-dot");
        const details = createElement("div");

        details.append(
            createElement("h3", "", name),
            createElement(
                "p", "",
                `${count} ${count === 1 ? "note" : "notes"} contributed`
            )
        );

        card.append(icon, details);
        $("myLocations").appendChild(card);
    });
}


// ========================================
// LOAD PERSONAL NOTES IN REAL TIME
// ========================================
function loadMyNotes(userId) {
    // Stop the previous Firebase listener
    if (unsubscribeNotes) {
        unsubscribeNotes();
    }

    // Retrieve notes from Firebase
    const notesRef = ref(database, NOTES_PATH);
    unsubscribeNotes = onValue(notesRef, snapshot => {
        if (auth.currentUser?.uid !== userId) return;

        userNotes = [];

        snapshot.forEach(child => {
            const note = child.val();
            // Only retrieve notes belonging to this user
            if (note.uid === userId) {

                userNotes.push({
                    ...note,
                    id: child.key
                });
            }
        });

        // Sort newest notes first
        userNotes.sort((a, b) =>
            (Number(b.createdAt) || 0) -
            (Number(a.createdAt) || 0)
        );

        // Debugging information
        console.log("Current User UID:", userId);
        console.log("My Pinned Notes:", userNotes);

        // Update profile page
        renderNotes();
        renderLocations();

        $("notesMessage").textContent = "";

    }, error => {
        console.error("Firebase Notes Error:", error);

        showMessage(
            "notesMessage",
            "Unable to retrieve your pinned notes.",
            "error"
        );
    });
}


// ========================================
// EDIT NOTE POPUP
// ========================================
function openEditNote(id) {
    const note = getMyNote(id);

    if (!note) return;

    selectedNoteId = id;

    // Add custom category if it does not exist
    const category = note.category || "GENERAL";
    const select = $("editCategory");

    if (![...select.options].some(option => option.value === category)) {
        select.add(new Option(category, category));
    }

    // Display existing note information
    select.value = category;
    $("editLocation").value = note.location || "";
    $("editMessage").value = note.message || "";
    $("editNoteStatus").textContent = "";

    $("editNoteModal").showModal();
}

// Close note popup
function closeEditNote() {
    $("editNoteModal").close();
    selectedNoteId = null;
}

$("closeModalButton").onclick = closeEditNote;
$("cancelNoteButton").onclick = closeEditNote;

$("editNoteModal").onclose = () => {
    selectedNoteId = null;
};


// ========================================
// SAVE EDITED NOTE
// ========================================
$("editNoteForm").onsubmit = async event => {
    event.preventDefault();

    const note = getMyNote(selectedNoteId);

    if (!note) return;

    const updatedNote = {
        category: $("editCategory").value.trim(),
        location: $("editLocation").value.trim(),
        message: $("editMessage").value.trim(),
        updatedAt: serverTimestamp()
    };

    // Validate note information
    if (!updatedNote.category ||
        !updatedNote.location ||
        !updatedNote.message) {

        return showMessage(
            "editNoteStatus",
            "Please complete all the fields.",
            "error"
        );
    }

    await runAction("saveNoteButton", "Saving...", async () => {
        try {
            // Update note in Firebase
            await update(noteRef(note.id), updatedNote);

            closeEditNote();

            showMessage(
                "notesMessage",
                "Note updated successfully!"
            );

        } catch (error) {
            console.error(error);

            showMessage(
                "editNoteStatus",
                "Unable to update your note.",
                "error"
            );
        }
    });
};


// ========================================
// DELETE PERSONAL NOTE
// ========================================
async function deleteNote(id) {
    if (!getMyNote(id)) {
        return showMessage(
            "notesMessage",
            "You can only delete your own notes.",
            "error"
        );
    }

    if (!confirm(
        "Delete this note? It will also be removed from the Community Wall."
    )) return;

    try {
        await remove(noteRef(id));

        showMessage(
            "notesMessage",
            "Note deleted successfully!"
        );

    } catch (error) {
        console.error(error);

        showMessage(
            "notesMessage",
            "Unable to delete your note.",
            "error"
        );
    }
}


// ========================================
// SIDEBAR NAVIGATION
// ========================================
const menuButtons = document.querySelectorAll(
    ".menu-button[data-section]"
);

menuButtons.forEach(button => {
    button.onclick = () => {
        menuButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        // Scroll to selected section
        $(button.dataset.section)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };
});


// ========================================
// RESET PASSWORD
// ========================================
$("resetPasswordButton").onclick = async () => {
    if (!currentUser?.email) {
        return showMessage(
            "settingsMessage",
            "No email address is associated with this account.",
            "error"
        );
    }

    await runAction("resetPasswordButton", "Sending...", async () => {
        try {
            await sendPasswordResetEmail(auth, currentUser.email);

            showMessage(
                "settingsMessage",
                "Password reset email sent. Please check your inbox."
            );

        } catch (error) {
            console.error(error);

            showMessage(
                "settingsMessage",
                "Unable to send password reset email.",
                "error"
            );
        }
    });
};


// ========================================
// LOG OUT
// ========================================
async function logoutUser() {
    if (!confirm("Are you sure you want to log out?")) return;

    try {
        await signOut(auth);

        window.location.replace("login.html");

    } catch (error) {
        console.error(error);
        alert("Unable to log out. Please try again.");
    }
}

$("logoutButton").onclick = logoutUser;
$("settingsLogoutButton").onclick = logoutUser;


// ========================================
// FIREBASE AUTHENTICATION
// ========================================
onAuthStateChanged(auth, async user => {
    // Stop previous database listener
    if (unsubscribeNotes) {
        unsubscribeNotes();
        unsubscribeNotes = null;
    }

    currentUser = user;
    userNotes = [];
    savedProfile = {};

    $("profileContent").hidden = true;

    if ($("editNoteModal").open) {
        closeEditNote();
    }

    // Redirect if user is not logged in
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    $("loadingMessage").hidden = false;
    $("loadingMessage").textContent = "Loading your profile...";

    try {
        // Load user profile
        await loadProfile(user);

        if (auth.currentUser?.uid !== user.uid) return;

        setEditing(false);
        renderNotes();
        renderLocations();

        // Display profile page
        $("loadingMessage").hidden = true;
        $("profileContent").hidden = false;

        // Load personal notes
        loadMyNotes(user.uid);

    } catch (error) {
        console.error(error);

        $("loadingMessage").textContent =
            "Unable to load profile. Check your Firebase connection and rules.";
    }
});
