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

/* EVENT DETAILS */

document.getElementById("eventDate").textContent = settings.displayDate;
document.getElementById("eventDay").textContent = settings.eventDay;
document.getElementById("eventTime").textContent = settings.eventTime;

document.getElementById("venueName").textContent = settings.venueName;
document.getElementById("venueAddress").textContent = settings.venueAddress;
document.getElementById("venueMap").href = settings.venueMap;

/* OPENING CARD ANIMATION */

const opening = document.getElementById("opening");
const envelope = document.getElementById("envelope");
const envelopeCard = envelope.querySelector(".envelope");
const mainInvitation = document.getElementById("mainInvitation");
const openButton = document.getElementById("openButton");
const tapInstruction = document.getElementById("tapInstruction");
const music = document.getElementById("music");

let invitationOpened = false;

async function openInvitation() {
    if (invitationOpened) return;

    invitationOpened = true;

    openButton.style.opacity = "0";

    if (tapInstruction) {
        tapInstruction.style.opacity = "0";
    }

    // OPEN THE ENVELOPE
    envelopeCard.classList.add("open");

    // Wait for flap + letter slide animation
    setTimeout(() => {
    envelopeCard.classList.add("letter-ready");
    }, 2200);

    music.play().catch(() => {
        console.log("Music playback requires user interaction.");
    });

// WAIT FOR THE LETTER TO SLIDE OUT
setTimeout(async () => {
    const letter = envelopeCard.querySelector(".letter");
    const rect = letter.getBoundingClientRect();
    console.log("Letter found:", letter, "Position:", rect);
    // MOVE THE LETTER OUTSIDE THE ENVELOPE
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

    // PREPARE THE MAIN INVITATION WITHOUT SHOWING IT
    mainInvitation.classList.remove("hidden");
    mainInvitation.style.visibility = "hidden";
    mainInvitation.style.animation = "none";

    // FORCE THE BROWSER TO CALCULATE ITS POSITION
    const targetBox = document.querySelector(".invitation-container");

    // RESET THE PAGE POSITION
    window.scrollTo(0, 0);

    // WAIT FOR THE LAYOUT TO SETTLE
    await new Promise(resolve => requestAnimationFrame(resolve));

    const targetRect = targetBox.getBoundingClientRect();
    console.log("SCREEN:", window.innerWidth, window.innerHeight);
    console.log("OPENING:", opening.getBoundingClientRect());
    console.log("LETTER:", letter.getBoundingClientRect());
    console.log("INVITATION:", targetRect);

    const correctedTop = 0;

    letter.style.setProperty("--morph-top", `${correctedTop}px`);
    letter.style.setProperty("--morph-left", `${targetRect.left}px`);
    letter.style.setProperty("--morph-width", `${targetRect.width}px`);
    letter.style.setProperty("--morph-height", `${window.innerHeight}px`);

    // ENABLE THE MORPH TRANSITION
    letter.classList.add("letter-morphing");

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {

            letter.classList.add("letter-fullscreen");
            opening.classList.add("morphing");

        });
    });

    // FINISH THE TRANSITION
    setTimeout(() => {

        opening.classList.add("hidden");

        // SHOW THE MAIN INVITATION
        mainInvitation.style.visibility = "visible";
        mainInvitation.style.animation = "";

        // FADE AWAY THE TRANSITION PAPER
        letter.classList.add("letter-dismiss");

        setTimeout(() => {
            letter.remove();
        }, 600);

        // START SCROLL REVEALS
        document.querySelectorAll(".section-reveal").forEach(section => {
            revealObserver.observe(section);
        });

    }, 1250);

}, 1900);
}

openButton.addEventListener("click", openInvitation);
const envelopeSeal = document.querySelector(".envelope-seal");

envelopeSeal.addEventListener("click", (event) => {
    event.stopPropagation();

    if (invitationOpened) return;

    envelopeCard.classList.add("seal-burst");

    setTimeout(() => {
        envelopeCard.classList.remove("seal-burst");
        openInvitation();
    }, 1000);
});

envelope.addEventListener("click", openInvitation);

/* COUNTDOWN */

function updateCountdown() {
    const target = new Date(settings.eventDate).getTime();
    const now = Date.now();

    const difference = target - now;

    if (difference <= 0) {
        ["days", "hours", "minutes", "seconds"].forEach(id => {
            document.getElementById(id).textContent = "00";
        });
        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (difference / 1000) % 60
    );

    document.getElementById("days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* SCROLL REVEAL ANIMATIONS */

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});


/* RSVP DEMONSTRATION */

// This is a local demonstration.
// Responses are not sent to the website owner.

document.getElementById("rsvpForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const attendance = document.getElementById("attendance").value;
    if (!name || !attendance) return;
    document.getElementById("rsvpFeedback").textContent =
        `Thank you, ${name}! Your response: ${attendance}. ♡`;
    event.target.reset();
});

/* PHOTO LIGHTBOX */

const galleryImages = document.querySelectorAll(".gallery-item img");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");

const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let currentImageIndex = 0;

function showLightboxImage(index) {

    currentImageIndex =
        (index + galleryImages.length) % galleryImages.length;

    const selectedImage = galleryImages[currentImageIndex];

    lightboxImage.src = selectedImage.src;
    lightboxImage.alt = selectedImage.alt;

    lightboxCaption.textContent =
        selectedImage.parentElement.querySelector("p").textContent;

    lightboxCounter.textContent =
        `${currentImageIndex + 1} / ${galleryImages.length}`;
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
    img.addEventListener("click", () => {
        openLightbox(index);
    });
});

lightboxPrev.addEventListener("click", () => {
    showLightboxImage(currentImageIndex - 1);
});

lightboxNext.addEventListener("click", () => {
    showLightboxImage(currentImageIndex + 1);
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});

document.addEventListener("keydown", (event) => {

    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") {
        closeLightbox();
    }

    if (event.key === "ArrowLeft") {
        showLightboxImage(currentImageIndex - 1);
    }

    if (event.key === "ArrowRight") {
        showLightboxImage(currentImageIndex + 1);
    }

});