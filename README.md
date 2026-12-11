# ITDnDDA-Assignment-1-Websites
Assignment for ITD and DDA Assignment 1 ,,  Year 2 Sem 2


# Github Link
- https://github.com/J1zuki/ITDnDDA-Assignment-1-Websites

---

# Github Websites Link
- https://j1zuki.github.io/ITDnDDA-Assignment-1-Websites/html/login.html

---

# Firebase Hosting Websites
- https://itd-and-dda---assignment-1.web.app

---

# CampusWallAR
**CampusWallAR** is an interactive mobile Augmented Reality (AR) campus exploration app paired with a live companion web dashboard. Built across **ITD (Immersive Technology & Design)** and **DDA (Database & Data Analytics / Web)** at Ngee Ann Polytechnic, the system lets students scan physical campus posters to spawn 3D landmarks, interact with a static 3D mascot guide, and share virtual sticky notes in real time.

---

## Table of Contents
1. [Core Concept & Gameplay Loop](#core-concept--gameplay-loop)
2. [System Architecture & Tech Stack](#system-architecture--tech-stack)
3. [Project Structure & Key Scripts](#project-structure--key-scripts)
4. [Setup & Installation](#setup--installation)
5. [Firebase Realtime Database Structure](#firebase-realtime-database-structure)
6. [Team Workload Split](#team-workload-split)
7. [GenAI Declaration](#genai-declaration)

---

## 1. Core Concept & Gameplay Loop

### 1. Start (`LoginScene` → `MainMenuScene`)
* Users register or log in with email and password (`LoginScene`).
* Authenticated users enter `MainMenuScene` to read instructions and launch the AR experience.

### 2. Explore (2 Optional Locations in AR)
Users open the AR camera and can scan **up to 2 physical poster markers** around campus. Finding both locations is **optional**—users can explore freely at their own pace without being forced to complete both before finishing:

* **Location 1 — Library:** Scanning the poster spawns the 3D poster/corkboard interaction (`OpenCorkboard.cs` / `CorkboardManager.cs`), allowing users to view and post virtual sticky notes.

* **Location 2 — Block 27 Atrium:** Scanning the poster spawns the static **3D Mascot Character** (`PosterToCharacterPopup.cs`) as a pop-up virtual campus guide.

### 3. End (`ThankYou` / Completion Screen)
* After exploring either or both locations, users can wrap up their session and view the completion screen (`ThankYou.cs`).

### Role of the 3D Mascot (Static Virtual Campus Guide)
* The 3D mascot serves as a **static 3D pop-up guide** modeled and textured in **Autodesk Maya** (no skeletal animations).

* When triggered by a marker scan or poster interaction, the mascot pops up on screen to greet and guide users around the campus locations.

---

## 2. System Architecture & Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Mobile AR App** | Unity (C#), AR Foundation (`ARTrackedImageManager`), ARCore, TextMeshPro | Camera image tracking, static 3D model pop-ups, corkboard sticky note UI, and user login |
| **Backend & Sync** | Firebase Authentication, Firebase Realtime Database | User account management and real-time syncing of sticky notes across mobile and web |
| **Web Dashboard** | HTML5, CSS3, JavaScript (Firebase Web SDK) | Companion website where students/admins can view, edit, or delete sticky notes live |
| **3D Assets & Print** | Autodesk Maya (`.fbx`), Canva | Static 3D Mascot, printable physical marker posters and 3D of the posters |

---

## 3. Project Structure & Key Scripts (`Assets/Scripts/`)

* `FirebaseManager.cs` — Initializes Firebase dependencies and database connections.
* `MyAuthScript.cs` — Handles user registration, login, and authentication state.
* `MainMenuManager.cs` — Controls Main Menu UI navigation and instructions.
* `ARSceneLoader.cs` — Handles scene transitions into the AR camera environment.
* `ImageTracker.cs` — Manages AR image target detection for the 2 campus location posters.
* `PosterToCharacterPopup.cs` — Handles player interaction with scanned posters to pop up the static 3D Mascot character.
* `OpenCorkboard.cs` — Triggers opening and closing of the interactive AR corkboard view.
* `CorkboardManager.cs` — Manages virtual sticky notes (creating, displaying, and syncing notes on the corkboard).
* `ThankYou.cs` — Manages the end-of-session thank you / completion screen.

---

## 4. Setup & Installation

### 1. Unity Mobile App (`CampusWallAR`)
1. Open the project in **Unity** with **Android Build Support**, **AR Foundation**, and **ARCore XR Plugin** installed.

2. Import the **Firebase Authentication** and **Firebase Realtime Database** Unity SDK packages.

3. Place your `google-services.json` configuration file inside the `Assets/` folder.

4. Import your `.fbx` models exported from **Autodesk Maya** into Unity and assign them to the image tracking / pop-up prefabs.

5. Print the 2 physical location posters and ensure they are registered in your `XRReferenceImageLibrary`.

6. Build and deploy to an ARCore-supported Android device (`.apk`).

### 2. Companion Web Dashboard
1. Open the web dashboard folder (`index.html`, `styles.css`, `app.js`).

2. Add your Firebase project's web configuration keys (`apiKey`, `authDomain`, `databaseURL`, `projectId`) inside the JavaScript config file.

3. Run via a local server (e.g., VS Code Live Server) or host via Firebase Hosting / GitHub Pages.

---

## 5. Firebase Realtime Database Rules Structure
![alt text](./images/image.png)

---

## 5. Firebase Realtime Database Rules Structure
![alt text](./images/image-1.png)

---

## 6. Team Workload Split
Cylina
1. AR image tracker set up 
2. UI Overall Design concept
3. App Logo design
4. Website - About page, Location page, Community Wall page
5. Publish firebase realtime database

Joyce - Leader
1. Firebase Set Up - Both Web and Andriod
2. Firebase Hosting Websites
3. Unity Set Up
4. Unity UI Panels ,, Layout
5. Coding for buttons ,, InputField
6. Set Up Github
7. Create Websites - Login ,, Sign Up ,, Home and Profile Page
8. Submissions


## 7. Gen AI Declaration 
Generative AI (Gemini) was used as a supporting development and documentation tool for this assignment under team supervision:

- **Code Commenting & Readability:** Assisted in drafting clear comments and organizing code explanations across scripts/pages.

- **Firebase Hosting & Configuration Fixes:** Helped troubleshoot deployment, hosting setup, and configuration issues for the companion web dashboard.

- **Documentation & Proofreading:** Assisted in structuring this `README.md`, checking for typos/casing inconsistencies, and formatting project sections.

-

Cylina 
1. Fixing my AR tracking (for two images) - https://share.gemini.google/SU2v6mx6OM8i
2. AI Logo reference - https://share.gemini.google/IQl15EIUJUF7 
3. AI poster design reference - https://share.gemini.google/nPSgi4UbyUS5
4. Slow unity loading - https://share.gemini.google/CI9OrCrOCCBQ
5. Fix AR Corkboard - https://share.gemini.google/9Shar1zlWzOq

-

Joyce
1. About Us Page ,, Color Text Change
- https://chatgpt.com/g/g-p-68934afd0d0c8191a8c7000a7d4218ec-jizuki/shared/c/6b1a0d59-4b44-83ec-a581-b60ef3767b86?owner_user_id=user-CsRev4Dge7Z7l7QZl7iW9XHC

2. Community Notes Page ,, Makes Note Stay without disappearing
- https://chatgpt.com/g/g-p-68934afd0d0c8191a8c7000a7d4218ec-jizuki/shared/c/6b191cff-c24c-83ec-ad47-4965367b5d43?owner_user_id=user-CsRev4Dge7Z7l7QZl7iW9XHC

3. Firebase Hosting Websites ,, Fix Error For Deploy
- https://chatgpt.com/g/g-p-68934afd0d0c8191a8c7000a7d4218ec-jizuki/shared/c/6b192999-7d60-83ec-9f88-cfd3ffa3638b?owner_user_id=user-CsRev4Dge7Z7l7QZl7iW9XHC

4. Convert Readme to a PDF
- https://chatgpt.com/g/g-p-68934afd0d0c8191a8c7000a7d4218ec-jizuki/shared/c/6b1a3de4-2e28-83ec-8832-fa4d7f77113d?owner_user_id=user-CsRev4Dge7Z7l7QZl7iW9XHC