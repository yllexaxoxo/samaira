import { db } from "./firebase.js";
import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
    collection,
    query,
    orderBy,
    limit,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const settings = {
    babyName: "Samaira Kassiel",
    eventDate: "2027-03-28T15:00:00",
    displayDate: "March 28, 2027",
    eventDay: "Sunday",
    eventTime: "3:00 PM",
    venueName: "Hiland Beach Resort",
    venueAddress: "Budiong, Odiongan, Romblon",
    venueMap: "https://www.google.com/maps/search/?api=1&query=Hiland+Beach+Resort+Budiong+Odiongan+Romblon"
};

// event deets
document.getElementById("eventDate").textContent = settings.displayDate;
document.getElementById("eventDay").textContent = `${settings.eventDay} ⬩ ${settings.eventTime}`;
document.getElementById("venueName").textContent = settings.venueName;
document.getElementById("venueAddress").textContent = settings.venueAddress;
document.getElementById("venueMap").href = settings.venueMap;

// main elements
const opening = document.getElementById("opening");
const envelope = document.getElementById("envelope");
const envelopeCard = envelope.querySelector(".envelope");
const envelopeSeal = document.querySelector(".envelope-seal");
const mainInvitation = document.getElementById("mainInvitation");
const openButton = document.getElementById("openButton");

const music = document.getElementById("music");
const topActionButton = document.getElementById("topActionButton");
const musicToggleIcon = document.getElementById("musicToggleIcon");

const floatingNav = document.getElementById("floatingNav");
const floatingCountdown = document.getElementById("floatingCountdown");

// rsvp form elements
const rsvpForm = document.getElementById("rsvpForm");
const guestNameInput = document.getElementById("guestName");
const guestVerificationMessage = document.getElementById("guestVerificationMessage");
const invitationCodeInput = document.getElementById("invitationCode");
const attendanceSelect = document.getElementById("attendance");
const companionSection = document.getElementById("companionSection");
const companionSelect = document.getElementById("companions");
const guestMessageInput = document.getElementById("guestMessage");
const closedMessage = document.getElementById("rsvpClosedMessage");
const rsvpFeedback = document.getElementById("rsvpFeedback");
const submitButton = rsvpForm.querySelector(".submit-button");
const publicMessagesContainer = document.getElementById("publicMessagesContainer");

// popup elements
const successPopup = document.getElementById("rsvpSuccessPopup");
const successPopupTitle = document.getElementById("successPopupTitle");
const popupDescription = document.getElementById("popupDescription");
const successGuestName = document.getElementById("successGuestName");
const closeSuccessPopup = document.getElementById("closeSuccessPopup");

// gallery lightbox elements
const galleryImages = document.querySelectorAll(".gallery-item img");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

const copyDetailsButton = document.getElementById("copyDetailsButton");
const rsvpDeadline = new Date("2027-03-10T00:00:00+08:00");

// state
let invitationOpened = false;
let previousScrollY = window.scrollY;
let scrollButtonReady = false;
let countdownDelayFinished = false;
let countdownDelayTimer;
let currentImageIndex = 0;

// invitation opening animation
async function openInvitation() {
    if (invitationOpened) return;

    invitationOpened = true;
    openButton.style.opacity = "0";
    envelopeCard.classList.add("open");

    setTimeout(() => envelopeCard.classList.add("flap-finished"), 850);
    setTimeout(() => envelopeCard.classList.add("letter-ready"), 2700);

    setTimeout(async () => {
        const letter = envelopeCard.querySelector(".letter");
        const rect = letter.getBoundingClientRect();

        document.body.appendChild(letter);

        Object.assign(letter.style, {
            position: "fixed",
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            bottom: "auto",
            right: "auto",
            margin: "0",
            transform: "none",
            zIndex: "99999"
        });

        mainInvitation.classList.remove("hidden");
        mainInvitation.style.visibility = "hidden";
        mainInvitation.style.animation = "none";

        handleCountdownVisibility();

        const targetBox = document.querySelector(".invitation-container");
        window.scrollTo(0, 0);

        await new Promise((resolve) => requestAnimationFrame(resolve));

        const targetRect = targetBox.getBoundingClientRect();

        letter.style.setProperty("--morph-top", "0px");
        letter.style.setProperty("--morph-left", `${targetRect.left}px`);
        letter.style.setProperty("--morph-width", `${targetRect.width}px`);
        letter.style.setProperty("--morph-height", `${window.innerHeight}px`);
        letter.classList.add("letter-morphing");

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                letter.classList.add("letter-fullscreen");
                opening.classList.add("morphing");
            });
        });

        // finish the invitation transition
        setTimeout(() => {
            opening.classList.add("hidden");
            mainInvitation.style.visibility = "visible";
            mainInvitation.style.animation = "";

            letter.classList.add("letter-dismiss");
            setTimeout(() => letter.remove(), 600);

            document.querySelectorAll(".section-reveal").forEach((section) => {
                revealObserver.observe(section);
            });

            // reveal floating buttons after the invitation settles
            setTimeout(() => {
                if (floatingNav) floatingNav.classList.add("visible");

                if (topActionButton) {
                    topActionButton.classList.add("visible");
                    scrollButtonReady = true;
                    previousScrollY = window.scrollY;
                }
            }, 1000);
        }, 1250);

        // delay the floating countdown
        countdownDelayFinished = false;
        clearTimeout(countdownDelayTimer);
        countdownDelayTimer = setTimeout(() => {
            countdownDelayFinished = true;
            handleCountdownVisibility();
        }, 2200);
    }, 3200);
}

// envelope click events
envelopeSeal.addEventListener("click", (event) => {
    event.stopPropagation();
    if (invitationOpened) return;

    music.play().catch(() => {
        console.log("Music playback requires user interaction.");
    });

    envelopeCard.classList.add("seal-burst");

    setTimeout(() => {
        envelopeCard.classList.remove("seal-burst");
        openInvitation();
    }, 1000);
});

// background music controls
topActionButton.addEventListener("click", () => {
    music.muted = !music.muted;

    if (music.muted) {
        musicToggleIcon.src = "images/music-control/mute.png";
        topActionButton.setAttribute("aria-label", "Unmute background music");
        topActionButton.setAttribute("aria-pressed", "true");
    } else {
        musicToggleIcon.src = "images/music-control/unmute.png";
        topActionButton.setAttribute("aria-label", "Mute background music");
        topActionButton.setAttribute("aria-pressed", "false");
    }
});

// countdown
function updateCountdown() {
    const difference = new Date(settings.eventDate).getTime() - Date.now();
    const ids = ["days", "hours", "minutes", "seconds"];
    const floatIds = ["floatDays", "floatHours", "floatMinutes", "floatSeconds"];

    if (difference <= 0) {
        ids.forEach((id) => {
            document.getElementById(id).textContent = "00";
        });
        floatIds.forEach((id) => {
            document.getElementById(id).textContent = "00";
        });
        return;
    }

    const values = [
        Math.floor(difference / (1000 * 60 * 60 * 24)),
        Math.floor((difference / (1000 * 60 * 60)) % 24),
        Math.floor((difference / (1000 * 60)) % 60),
        Math.floor((difference / 1000) % 60)
    ];

    values.forEach((value, index) => {
        const formatted = String(value).padStart(2, "0");
        document.getElementById(ids[index]).textContent = formatted;
        document.getElementById(floatIds[index]).textContent = formatted;
    });
}

updateCountdown();
setInterval(updateCountdown, 1000);

// floating countdown visibility
function handleCountdownVisibility() {
    const isAtTop = window.scrollY <= 50;
    floatingCountdown.classList.toggle(
        "visible",
        invitationOpened && isAtTop && countdownDelayFinished
    );
}

const invitationObserver = new MutationObserver(handleCountdownVisibility);
invitationObserver.observe(mainInvitation, {
    attributes: true,
    attributeFilter: ["class"]
});

handleCountdownVisibility();

// scroll animation reveal
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.12 }
);

// public wishes for samaira
function listenToPublicMessages() {
    const messagesQuery = query(
        collection(db, "publicMessages"),
        orderBy("createdAt", "desc"),
        limit(30)
    );

    onSnapshot(
        messagesQuery,
        (snapshot) => {
            publicMessagesContainer.innerHTML = "";

            const wishCount = document.getElementById("wishCount");

            if (wishCount) {
                wishCount.textContent = `${snapshot.size} lovely ${snapshot.size === 1 ? "wish" : "wishes"} shared ♡`;
            }

            if (snapshot.empty) {
                const emptyMessage = document.createElement("p");
                emptyMessage.className = "wishes-empty";
                emptyMessage.textContent = "No wishes have been shared just yet. ♡";
                publicMessagesContainer.appendChild(emptyMessage);
                return;
            }

            snapshot.forEach((docSnapshot) => {
                const guest = docSnapshot.data();

                const messageCard = document.createElement("article");
                const decoration = document.createElement("span");
                const message = document.createElement("p");
                const messageFooter = document.createElement("div");
                const sender = document.createElement("p");
                const status = document.createElement("span");

                messageCard.className = "public-message-card";
                decoration.className = "public-message-decoration";
                message.className = "public-message-text";
                messageFooter.className = "public-message-footer";
                sender.className = "public-message-sender";
                status.className = "public-message-status";

                decoration.textContent = "✧";
                message.textContent = guest.message || "";
                sender.textContent = `— ${guest.name || "A Lovely Guest"}`;
                status.textContent = guest.attendance === "Sorry, can't make it"
                    ? "With Warm Wishes"
                    : "Attending";

                messageCard.appendChild(decoration);
                messageCard.appendChild(message);

                messageFooter.appendChild(sender);
                messageFooter.appendChild(status);

                messageCard.appendChild(messageFooter);

                publicMessagesContainer.appendChild(messageCard);
            });
        },
        (error) => {
            console.error("Public messages loading error:", error);
            publicMessagesContainer.textContent = "Unable to load the lovely wishes right now.";
        }
    );
}

listenToPublicMessages();

// display success popup
function showSuccessPopup(name, description) {
    successPopupTitle.textContent = "♡ RSVP SUCCESSFUL! ♡";
    successGuestName.textContent = `Thank you, ${name}!`;
    popupDescription.textContent = description;
    successPopup.hidden = false;
}

// check rsvp deadline
function checkRSVPDeadline() {
    const isClosed = new Date() >= rsvpDeadline;

    if (isClosed) {
        rsvpForm.hidden = true;
        companionSection.hidden = true;
        closedMessage.hidden = false;
    } else {
        rsvpForm.hidden = false;
        closedMessage.hidden = true;
    }

    return isClosed;
}

// reset guest fields
function resetGuestFields() {
    guestNameInput.value = "";
    guestNameInput.disabled = true;
    guestVerificationMessage.textContent = "";
    guestVerificationMessage.hidden = true;
    guestMessageInput.value = "";
    guestMessageInput.disabled = false;
    attendanceSelect.value = "";
    companionSelect.value = "0";
    companionSection.hidden = true;
}

// load an existing response
async function loadExistingResponse() {
    const invitationCode = invitationCodeInput.value.trim();
    resetGuestFields();

    if (!/^[0-9]{6}$/.test(invitationCode)) return;

    rsvpFeedback.textContent = "Checking your invitation code...";
    let lookupStage = "invitation code lookup";

    try {
        const invitationRef = doc(db, "invitationCodes", invitationCode);
        const invitationSnapshot = await getDoc(invitationRef);

        if (!invitationSnapshot.exists() || invitationSnapshot.data().assigned !== true) {
            rsvpFeedback.textContent = "We couldn't find a valid invitation. Please check your code.";
            return;
        }

        const invitation = invitationSnapshot.data();
        guestNameInput.value = invitation.guestName;
        guestNameInput.disabled = true;
        guestVerificationMessage.textContent = `✧ Welcome, ${invitation.guestName}! Your invitation has been verified. ♡`;
        guestVerificationMessage.hidden = false;

        const responseRef = doc(db, "guestResponses", invitationCode);
        lookupStage = "guest response lookup";
        const responseSnapshot = await getDoc(responseRef);

        if (responseSnapshot.exists()) {
            const response = responseSnapshot.data();
            guestMessageInput.value = response.message;
            guestMessageInput.disabled = true;
            attendanceSelect.value = response.attendance;
            companionSelect.value = String(response.companions);
            companionSection.hidden = response.attendance !== "Yes, I'll be there";
            rsvpFeedback.textContent = "Your previous response was found. You may update your attendance and companions. ♡";
        } else {
            rsvpFeedback.textContent = "Your invitation is verified! You may now send your RSVP. ♡";
        }
    } catch (error) {
        console.error("Invitation lookup stage:", lookupStage);
        console.error("Invitation lookup error:", error);
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);
        rsvpFeedback.textContent = "We couldn't verify this invitation. Please try again.";
    }
}

invitationCodeInput.addEventListener("blur", loadExistingResponse);
invitationCodeInput.addEventListener("input", () => {
    resetGuestFields();
    rsvpFeedback.textContent = "";
});

// show or hide companion selection
attendanceSelect.addEventListener("change", () => {
    if (attendanceSelect.value === "Yes, I'll be there") {
        companionSection.hidden = false;
    } else {
        companionSection.hidden = true;
        companionSelect.value = "0";
    }
});

// submit rsvp
rsvpForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (checkRSVPDeadline()) return;

    const invitationCode = invitationCodeInput.value.trim();
    const name = guestNameInput.value.trim();
    const attendance = attendanceSelect.value;
    const companions = attendance === "Yes, I'll be there" ? Number(companionSelect.value) : 0;
    const message = guestMessageInput.value.trim();

    if (!/^[0-9]{6}$/.test(invitationCode)) {
        rsvpFeedback.textContent = "Please enter a valid six-digit invitation code.";
        return;
    }

    if (!name || !attendance) {
        rsvpFeedback.textContent = "Please complete all required fields.";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "SENDING YOUR RESPONSE...";
    rsvpFeedback.textContent = "";

    try {
        const responseRef = doc(db, "guestResponses", invitationCode);
        const responseSnapshot = await getDoc(responseRef);

        if (responseSnapshot.exists()) {
            const response = responseSnapshot.data();
            if (name !== response.name) {
                throw new Error("name-mismatch");
            }

            await updateDoc(responseRef, {
                attendance,
                companions,
                updatedAt: serverTimestamp()
            });
        } else {
            await setDoc(responseRef, {
                name,
                attendance,
                companions,
                message,
                updatedAt: serverTimestamp()
            });
        }

        showSuccessPopup(name, "Your response has been successfully saved!");
        rsvpFeedback.textContent = `Thank you, ${name}! Your response has been saved. ♡`;
        rsvpForm.reset();
        resetGuestFields();
    } catch (error) {
        console.error("RSVP submission error:", error);

        if (error.code === "permission-denied" || error.message === "name-mismatch") {
            rsvpFeedback.textContent = "Your invitation code or assigned name is incorrect. Please check your details.";
        } else {
            rsvpFeedback.textContent = "Something went wrong while saving your response. Please try again.";
        }
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "SEND MY RESPONSE ♡";
    }
});

// close confirmation popup
closeSuccessPopup.addEventListener("click", () => {
    successPopup.hidden = true;
});

checkRSVPDeadline();

// copy invitation details
copyDetailsButton.addEventListener("click", async () => {
    const details = `
SAMAIRA KASSIEL
CHRISTENING & FIRST BIRTHDAY CELEBRATION

Date: March 28, 2027 (Sunday)
Time: 3:00 PM

Venue: Hiland Beach Resort
Address: Budiong, Odiongan, Romblon

We hope to see you there!
    `.trim();

    try {
        await navigator.clipboard.writeText(details);
        document.getElementById("copyFeedback").textContent = "Invitation details copied! ♡";
    } catch {
        document.getElementById("copyFeedback").textContent = "Unable to copy. Please try again.";
    }
});

// gallery lightbox
function showLightboxImage(index) {
    currentImageIndex = (index + galleryImages.length) % galleryImages.length;
    const selectedImage = galleryImages[currentImageIndex];

    lightboxImage.src = selectedImage.src;
    lightboxImage.alt = selectedImage.alt;
    lightboxCaption.textContent = selectedImage.parentElement.querySelector("p").textContent;
    lightboxCounter.textContent = `${currentImageIndex + 1} / ${galleryImages.length}`;
}

function openLightbox(index) {
    showLightboxImage(index);
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
}

galleryImages.forEach((img, index) => {
    img.addEventListener("click", () => openLightbox(index));
});

lightboxPrev.addEventListener("click", () => showLightboxImage(currentImageIndex - 1));
lightboxNext.addEventListener("click", () => showLightboxImage(currentImageIndex + 1));
lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showLightboxImage(currentImageIndex - 1);
    if (event.key === "ArrowRight") showLightboxImage(currentImageIndex + 1);
});

// floating music button scroll behavior
function handleScroll() {
    if (!scrollButtonReady) return;

    const currentScrollY = window.scrollY;
    const difference = currentScrollY - previousScrollY;

    if (currentScrollY < 40) {
        topActionButton.classList.remove("scroll-hidden");
        previousScrollY = currentScrollY;
        return;
    }

    if (Math.abs(difference) < 10) return;

    if (difference > 0) {
        topActionButton.classList.add("scroll-hidden");
    } else {
        topActionButton.classList.remove("scroll-hidden");
    }

    previousScrollY = currentScrollY;
}

window.addEventListener("scroll", handleCountdownVisibility, { passive: true });
window.addEventListener("scroll", handleScroll, { passive: true });