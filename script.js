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
document.getElementById("eventDay").textContent = settings.eventDay;
document.getElementById("eventTime").textContent = settings.eventTime;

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
const tapInstruction = document.getElementById("tapInstruction");

const music = document.getElementById("music");
const topActionButton = document.getElementById("topActionButton");
const musicToggleIcon = document.getElementById("musicToggleIcon");

const floatingNav = document.getElementById("floatingNav");
const floatingCountdown = document.getElementById("floatingCountdown");

let invitationOpened = false;
let previousScrollY = window.scrollY;
let scrollButtonReady = false;

let countdownDelayFinished = false;
let countdownDelayTimer;


// invitation opening animation
async function openInvitation() {
    if (invitationOpened) return;

    invitationOpened = true;

    openButton.style.opacity = "0";

    if (tapInstruction) {
        tapInstruction.style.opacity = "0";
    }

    // open envelope
    envelopeCard.classList.add("open");

    setTimeout(() => {
        envelopeCard.classList.add("flap-finished");
    }, 850);

    setTimeout(() => {
        envelopeCard.classList.add("letter-ready");
    }, 2700);

    // play bg music
    music.play().catch(() => {
        console.log("Music playback requires user interaction.");
    });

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

        await new Promise(resolve => requestAnimationFrame(resolve));

        const targetRect = targetBox.getBoundingClientRect();

        const correctedTop = 0;

        letter.style.setProperty("--morph-top", `${correctedTop}px`);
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

            setTimeout(() => {
                letter.remove();
            }, 600);

            document.querySelectorAll(".section-reveal").forEach(section => {
                revealObserver.observe(section);
            });

            // reveal floating buttons after the invitation settles
            setTimeout(() => {
                if (floatingNav) {
                    floatingNav.classList.add("visible");
                }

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
openButton.addEventListener("click", openInvitation);

envelope.addEventListener("click", openInvitation);

envelopeSeal.addEventListener("click", event => {
    event.stopPropagation();

    if (invitationOpened) return;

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

        topActionButton.setAttribute(
            "aria-label",
            "Unmute background music"
        );

        topActionButton.setAttribute("aria-pressed", "true");

    } else {
        musicToggleIcon.src = "images/music-control/unmute.png";

        topActionButton.setAttribute(
            "aria-label",
            "Mute background music"
        );

        topActionButton.setAttribute("aria-pressed", "false");
    }
});


// countdown
function updateCountdown() {
    const target = new Date(settings.eventDate).getTime();
    const now = Date.now();

    const difference = target - now;

    const ids = ["days", "hours", "minutes", "seconds"];

    const floatIds = [
        "floatDays",
        "floatHours",
        "floatMinutes",
        "floatSeconds"
    ];

    if (difference <= 0) {
        ids.forEach(id => {
            document.getElementById(id).textContent = "00";
        });

        floatIds.forEach(id => {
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
    const invitationIsOpen = invitationOpened;
    const isAtTop = window.scrollY <= 50;

    floatingCountdown.classList.toggle(
        "visible",
        invitationIsOpen && isAtTop && countdownDelayFinished
    );
}

window.addEventListener("scroll", handleCountdownVisibility, {
    passive: true
});


// observe invitation visibility changes
const invitationObserver = new MutationObserver(handleCountdownVisibility);

invitationObserver.observe(mainInvitation, {
    attributes: true,
    attributeFilter: ["class"]
});

handleCountdownVisibility();


// scroll animation reveal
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


// rsvp form not yet finished ToT
document.getElementById("rsvpForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("guestName").value.trim();
    const attendance = document.getElementById("attendance").value;

    if (!name || !attendance) return;

    document.getElementById("rsvpFeedback").textContent =
        `Thank you, ${name}! Your response: ${attendance}. ♡`;

    event.target.reset();
});


// copy invitation details
const copyDetailsButton = document.getElementById("copyDetailsButton");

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

        document.getElementById("copyFeedback").textContent =
            "Invitation details copied! ♡";

    } catch (error) {
        document.getElementById("copyFeedback").textContent =
            "Unable to copy. Please try again.";
    }
});


// gallery lightbox
const galleryImages = document.querySelectorAll(".gallery-item img");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");

const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let currentImageIndex = 0;


// display selected gallery image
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


// open lightbox
function openLightbox(index) {
    showLightboxImage(index);

    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
}


// close lightbox
function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
}


// gallery image click events
galleryImages.forEach((img, index) => {
    img.addEventListener("click", () => {
        openLightbox(index);
    });
});


// lightbox navigation
lightboxPrev.addEventListener("click", () => {
    showLightboxImage(currentImageIndex - 1);
});

lightboxNext.addEventListener("click", () => {
    showLightboxImage(currentImageIndex + 1);
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});


// lightbox keyboard controls
document.addEventListener("keydown", event => {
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

window.addEventListener("scroll", handleScroll, {
    passive: true
});