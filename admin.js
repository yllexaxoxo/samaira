
import { db, auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    collection,
    doc,
    getDocs,
    writeBatch,
    onSnapshot,
    runTransaction,
    serverTimestamp,
    addDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// admin account
const ADMIN_UID = "o5f5GUlhVieiRHFMw9nsVW3rRH72";

// login elements
const loginSection = document.getElementById("loginSection");
const loginForm = document.getElementById("loginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const loginError = document.getElementById("loginError");
const loginButton = document.getElementById("loginButton");

// dashboard elements
const adminDashboard = document.getElementById("adminDashboard");
const logoutButton = document.getElementById("logoutButton");

// invitation code elements
const generateCodesButton = document.getElementById("generateCodesButton");
const availableCodes = document.getElementById("availableCodes");
const assignedCodes = document.getElementById("assignedCodes");
const availableCodeSelect = document.getElementById("availableCodeSelect");
const assignedGuestName = document.getElementById("assignedGuestName");
const assignCodeButton = document.getElementById("assignCodeButton");
const codesContainer = document.getElementById("codesContainer");

// response elements
const totalGuests = document.getElementById("totalGuests");
const acceptedGuests = document.getElementById("acceptedGuests");
const responsesContainer = document.getElementById("responsesContainer");
const messagesContainer = document.getElementById("messagesContainer");
const exportButton = document.getElementById("exportButton");

// dashboard data
let invitationCodes = [];
let guestResponses = [];
let publicMessages = [];
let showAllCodes = false;

let stopCodesListener = null;
let stopResponsesListener = null;
let stopPublicMessagesListener = null;

// show login screen
function showLogin() {
    loginSection.hidden = false;
    adminDashboard.hidden = true;
}

// show admin dashboard
function showDashboard() {
    loginSection.hidden = true;
    adminDashboard.hidden = false;
}

// display login errors
function displayLoginError(message) {
    loginError.textContent = message;
}

// admin login
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = adminEmail.value.trim();
    const password = adminPassword.value;

    loginButton.disabled = true;
    loginButton.textContent = "LOGGING IN...";

    displayLoginError("");

    try {
        const userCredential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        if (userCredential.user.uid !== ADMIN_UID) {
            await signOut(auth);
            displayLoginError("You are not authorized to access this dashboard.");
        }
    } catch (error) {
        console.error("Login error:", error);
        displayLoginError("Incorrect email or password. Please try again.");
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "LOG IN ♡";
    }
});

// logout
logoutButton.addEventListener("click", async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Logout error:", error);
        alert("Unable to log out. Please try again.");
    }
});

// check admin authentication
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        stopDashboardListeners();
        showLogin();
        return;
    }

    if (user.uid !== ADMIN_UID) {
        stopDashboardListeners();
        await signOut(auth);
        showLogin();
        displayLoginError("Unauthorized account.");

        return;
    }

    showDashboard();
    startDashboardListeners();
});

// stop firestore listeners
function stopDashboardListeners() {
    if (stopCodesListener) {
        stopCodesListener();
        stopCodesListener = null;
    }

    if (stopResponsesListener) {
        stopResponsesListener();
        stopResponsesListener = null;
    }

    if (stopPublicMessagesListener) {
        stopPublicMessagesListener();
        stopPublicMessagesListener = null;
    }
}

// start dashboard listeners
function startDashboardListeners() {
    if (stopCodesListener || stopResponsesListener || stopPublicMessagesListener) {
        return;
    }

    listenToInvitationCodes();
    listenToGuestResponses();
    listenToPublicMessages();
}

// generate a random six-digit code
function generateInvitationCode() {
    const randomValues = new Uint32Array(1);
    crypto.getRandomValues(randomValues);
    return String(randomValues[0] % 1000000).padStart(6, "0");
}

// generate 50 invitation codes
async function generateCodes() {
    generateCodesButton.disabled = true;
    generateCodesButton.textContent = "GENERATING...";

    try {
        const snapshot = await getDocs(
            collection(db, "invitationCodes")
        );

        const existingCodes = new Set();

        snapshot.forEach((document) => {
            if (/^\d{6}$/.test(document.id)) {
                existingCodes.add(document.id);
            }
        });

        if (existingCodes.size >= 50) {
            alert("The 50 invitation codes have already been generated.");
            return;
        }

        const batch = writeBatch(db);
        const codesToGenerate = 50 - existingCodes.size;
        const newCodes = new Set();

        while (newCodes.size < codesToGenerate) {
            const code = generateInvitationCode();

            if (!existingCodes.has(code)) {
                newCodes.add(code);
            }
        }

        newCodes.forEach((code) => {
            const codeRef = doc(db, "invitationCodes", code);

            batch.set(codeRef, {
                assigned: false,
                guestName: "",
                createdAt: serverTimestamp()
            });
        });

        await batch.commit();

        alert("Your invitation codes have been generated successfully!");

    } catch (error) {
        console.error("Code generation error:", error);

        alert("Unable to generate invitation codes. Please check your Firebase rules.");
    } finally {
        generateCodesButton.disabled = false;
        generateCodesButton.textContent = "Generate 50 Invitation Codes";
    }
}

generateCodesButton.addEventListener("click", generateCodes);

// listen to invitation codes
function listenToInvitationCodes() {
    const codesRef = collection(db, "invitationCodes");

    stopCodesListener = onSnapshot(codesRef, (snapshot) => {
        invitationCodes = [];

        snapshot.forEach((document) => {
            if (!/^\d{6}$/.test(document.id)) {
                return;
            }

            invitationCodes.push({
                code: document.id,
                ...document.data()
            });
        });

        displayInvitationCodes();

    }, (error) => {
        console.error("Invitation code loading error:", error);

        codesContainer.textContent = "Unable to load invitation codes.";
    });
}

// display invitation codes
function displayInvitationCodes() {
    invitationCodes.sort(
        (a, b) => a.code.localeCompare(b.code)
    );

    const available = invitationCodes.filter(
        code => code.assigned === false
    );

    const assigned = invitationCodes.filter(
        code => code.assigned === true
    );

    const visibleCodes = showAllCodes
        ? invitationCodes
        : invitationCodes.slice(0, 4);

    availableCodes.textContent = available.length;
    assignedCodes.textContent = assigned.length;

    availableCodeSelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select a code";

    availableCodeSelect.appendChild(defaultOption);

    available.forEach((code) => {
        const option = document.createElement("option");

        option.value = code.code;
        option.textContent = code.code;

        availableCodeSelect.appendChild(option);
    });

    codesContainer.innerHTML = "";

    if (invitationCodes.length === 0) {
        codesContainer.textContent = "No invitation codes generated yet.";
        return;
    }

    visibleCodes.forEach((code) => {
        const codeCard = document.createElement("div");
        const codeName = document.createElement("h3");
        const codeStatus = document.createElement("p");

        codeName.textContent = code.code;

        if (code.assigned) {
            codeStatus.textContent = `Assigned to: ${code.guestName}`;
            codeStatus.className = "assigned";
        } else {
            codeStatus.textContent = "Available";
            codeStatus.className = "available";
        }

        codeCard.appendChild(codeName);
        codeCard.appendChild(codeStatus);

        codesContainer.appendChild(codeCard);
    });

    if (invitationCodes.length > 4) {
        const showMoreButton = document.createElement("button");

        showMoreButton.type = "button";
        showMoreButton.className = "show-codes-button";
        showMoreButton.textContent = showAllCodes
            ? "Show Less ↑"
            : `Show More ↓ (${invitationCodes.length - 4} more)`;

        showMoreButton.addEventListener("click", () => {
            showAllCodes = !showAllCodes;
            displayInvitationCodes();
        });

        codesContainer.appendChild(showMoreButton);
    }
}

// assign invitation code
async function assignInvitationCode() {
    const code = availableCodeSelect.value;
    const guestName = assignedGuestName.value.trim();

    if (!code) {
        alert("Please select an available invitation code.");
        return;
    }

    if (!guestName) {
        alert("Please enter the guest's full name.");
        return;
    }

    assignCodeButton.disabled = true;

    try {
        if (!auth.currentUser) {
            throw new Error("Please log in again.");
        }

        const codeRef = doc(db, "invitationCodes", code);

        await runTransaction(db, async (transaction) => {
            const codeDocument = await transaction.get(codeRef);

            if (!codeDocument.exists()) {
                throw new Error("Invitation code does not exist.");
            }

            if (codeDocument.data().assigned === true) {
                throw new Error("This invitation code has already been assigned.");
            }

            transaction.update(codeRef, {
                assigned: true,
                guestName: guestName,
                assignedAt: serverTimestamp()
            });
        });

        assignedGuestName.value = "";
        availableCodeSelect.value = "";

        alert("Invitation code assigned successfully!");

    } catch (error) {
        console.error("Code assignment error:", error);
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);

        alert(error.message || "Unable to assign invitation code.");

    } finally {
        assignCodeButton.disabled = false;
    }
}

assignCodeButton.addEventListener("click", assignInvitationCode);

// listen to guest responses
function listenToGuestResponses() {
    const responsesRef = collection(db, "guestResponses");

    stopResponsesListener = onSnapshot(responsesRef, (snapshot) => {
        guestResponses = [];

        snapshot.forEach((document) => {
            guestResponses.push({
                id: document.id,
                ...document.data()
            });
        });

        updateOverview();
        displayResponses();
        displayMessages();

    }, (error) => {
        console.error("Guest response loading error:", error);

        responsesContainer.textContent = "Unable to load guest responses.";
    });
}

// listen to published messages
function listenToPublicMessages() {
    const messagesRef = collection(db, "publicMessages");

    stopPublicMessagesListener = onSnapshot(messagesRef, (snapshot) => {
        publicMessages = [];

        snapshot.forEach((document) => {
            publicMessages.push({
                id: document.id,
                ...document.data()
            });
        });

        displayMessages();

    }, (error) => {
        console.error("Public message loading error:", error);

        messagesContainer.textContent = "Unable to load published messages.";
    });
}

// check whether a guest accepted
function guestAccepted(guest) {
    return (
        guest.attendance === "Yes, I'll be there" ||
        guest.attendance === "Accepted"
    );
}

// update rsvp overview
function updateOverview() {
    const accepted = guestResponses.filter(guestAccepted);

    const total = accepted.reduce(
        (sum, guest) => sum + 1 + (Number(guest.companions) || 0),
        0
    );

    totalGuests.textContent = total;
    acceptedGuests.textContent = accepted.length;
}

// display guest responses
function displayResponses() {
    responsesContainer.innerHTML = "";

    if (guestResponses.length === 0) {
        responsesContainer.textContent = "No responses yet.";
        return;
    }

    guestResponses.forEach((guest) => {
        const guestCard = document.createElement("div");

        const name = document.createElement("h3");
        const attendance = document.createElement("p");
        const companions = document.createElement("p");
        const message = document.createElement("p");

        name.textContent = guest.name || "Unnamed guest";
        attendance.textContent = `Attendance: ${guest.attendance || "Not specified"}`;
        companions.textContent = `Companions: ${guest.companions || 0}`;
        message.textContent = `Message: ${guest.message || "No messages provided."}`;

        guestCard.appendChild(name);
        guestCard.appendChild(attendance);
        guestCard.appendChild(companions);
        guestCard.appendChild(message);

        responsesContainer.appendChild(guestCard);
    });
}

// display messages for maimai
// display messages for maimai
function displayMessages() {
    messagesContainer.innerHTML = "";

    const guestsWithMessages = guestResponses.filter(
        guest => guest.message && guest.message.trim() !== ""
    );

    if (guestsWithMessages.length === 0) {
        messagesContainer.textContent = "No messages yet.";
        return;
    }

    guestsWithMessages.forEach((guest) => {
        const messageCard = document.createElement("div");

        const sender = document.createElement("h3");
        const message = document.createElement("p");
        const publishButton = document.createElement("button");

        sender.textContent = `From: ${guest.name || "Unnamed guest"}`;
        message.textContent = guest.message;

        const publishedMessage = publicMessages.find(
            item => item.name === guest.name && item.message === guest.message
        );

        if (publishedMessage) {
            publishButton.textContent = "Unpublish Message";
            publishButton.className = "unpublish-message-button";

            publishButton.addEventListener("click", async () => {
                publishButton.disabled = true;

                try {
                    await deleteDoc(
                        doc(db, "publicMessages", publishedMessage.id)
                    );

                } catch (error) {
                    console.error("Message unpublishing error:", error);
                    alert("Unable to unpublish this message. Please try again.");
                } finally {
                    publishButton.disabled = false;
                }
            });

        } else {
            publishButton.textContent = "Publish Message";
            publishButton.className = "publish-message-button";

            publishButton.addEventListener("click", async () => {
                publishButton.disabled = true;

                try {
                    await addDoc(collection(db, "publicMessages"), {
                        name: guest.name || "Guest",
                        message: guest.message,
                        createdAt: serverTimestamp()
                    });

                } catch (error) {
                    console.error("Message publishing error:", error);
                    alert("Unable to publish this message. Please try again.");
                } finally {
                    publishButton.disabled = false;
                }
            });
        }

        messageCard.appendChild(sender);
        messageCard.appendChild(message);
        messageCard.appendChild(publishButton);

        messagesContainer.appendChild(messageCard);
    });
}

// export guest list to excel
async function exportGuestList() {
    exportButton.disabled = true;
    exportButton.textContent = "PREPARING FILE...";

    try {
        const XLSX = await import(
            "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm"
        );

        const responseMap = new Map(
            guestResponses.map(guest => [guest.id, guest])
        );

        const assignedGuests = invitationCodes.filter(
            code => code.assigned === true
        );

        const rows = assignedGuests
            .map((code) => {
                const response = responseMap.get(code.code);
                const accepted = response && guestAccepted(response);
                const companions = response
                    ? Number(response.companions) || 0
                    : 0;

                let updatedAt = "";

                if (response?.updatedAt?.toDate) {
                    updatedAt = response.updatedAt.toDate().toLocaleString("en-PH");
                }

                return {
                    "Invitation Code": code.code,
                    "Guest Name": code.guestName || "",
                    "RSVP Status": response?.attendance || "No response",
                    "Companions": response ? companions : "",
                    "Total Attending": accepted ? 1 + companions : 0,
                    "Message": response?.message || "",
                    "Last Updated": updatedAt
                };
            })
            .sort((a, b) => a["Guest Name"].localeCompare(b["Guest Name"]));

        const worksheet = XLSX.utils.json_to_sheet(rows);

        worksheet["!cols"] = [
            { wch: 18 },
            { wch: 30 },
            { wch: 25 },
            { wch: 15 },
            { wch: 18 },
            { wch: 50 },
            { wch: 22 }
        ];

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Guest List"
        );

        const date = new Date().toISOString().slice(0, 10);

        XLSX.writeFile(
            workbook,
            `Samaira_Guest_List_${date}.xlsx`
        );

    } catch (error) {
        console.error("Guest list export error:", error);

        alert("Unable to export the guest list. Please try again.");
    } finally {
        exportButton.disabled = false;
        exportButton.textContent = "Download Excel File";
    }
}

exportButton.addEventListener("click", exportGuestList);