// ========================================
// Mike & Sharmaine Wedding RSVP
// ========================================

const App = {

    party: [],

    editMode: false,frscp

    apiUrl: "https://script.google.com/macros/s/AKfycbyZNzIYT8Vp1zopvc_PANgV5XBeINll9oBiK4FA83tUeutjj6EpvJJhwMxdO6TjH0di/exec"

};

let pendingParty = [];
let searchedGuestName = "";

// Escape values inserted into HTML attributes or text fields.
function escapeHtml(value) {
    return String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
async function searchGuest(name) {

    const response = await fetch(
        `${App.apiUrl}?action=search&name=${encodeURIComponent(name)}`
    );

    if (!response.ok) {
        throw new Error("Unable to connect to RSVP server.");
    }

    return await response.json();

}

// -------------------------------
// Initial Page
// -------------------------------
function renderProgress(step){

    return `

        <div class="progress-wrapper">

            <div class="progress-dots">

                ${[0,1,2,3].map(i=>`

                    <div class="progress-item">

                        <div class="progress-circle ${
                            i <= step ? "active" : ""
                        }"></div>

                        ${
                            i<3
                            ? `<div class="progress-bar ${
                                i < step ? "active" : ""
                              }"></div>`
                            : ""
                        }

                    </div>

                `).join("")}

            </div>

            <div class="progress-text">

                Step ${step+1} of 4

            </div>

        </div>

    `;

}

function renderWelcomePage() {

    App.party = [];
    App.editMode = false;

    document.getElementById("app").innerHTML = `

        ${renderProgress(0)}

        <h1>Mike & Sharmaine</h1>

        <h2>Wedding RSVP</h2>

        <div class="countdown">
            <div id="daysRemaining" class="count-number">...</div>

        <p class="deadline-label">
    ARAW BAGO ANG AMING<br>
    PAG-IISANG DIBDIB
</p>

        </div>

       <p class="name-instruction">
    Pakilagay ang inyong pangalan nang eksakto tulad ng nakalagay sa inyong imbitasyon.
</p>

        <input
            id="guestName"
            type="text"
            placeholder="Ilagay ang inyong pangalan">

        <button onclick="findGuest()">
            Tingnan ang Aking Imbitasyon
        </button>

        <div class="divider"></div>

        <div class="rsvp-footer">

           <p class="rsvp-deadline">
    Mangyaring mag-RSVP bago o sa
    <strong>December 26, 2026.</strong>
</p>


<div class="gift-note">
    <h3>Munting Handog</h3>
    <hr>
    <p>
        Ang inyong presensya sa aming espesyal na araw ay
        higit pa sa sapat. Kung nanaisin po ninyong magbigay
        ng regalo, mas ikagagalak po namin ang isang munting
        handog na salapi sa halip na material na regalo.
    </p>
    <p class="gift-note-thanks">
        Maraming salamat sa inyong kabutihang-loob at
        pagmamahal.
    </p>
</div>

            <div class="divider"></div>
            
<p class="help-text">
    Kung kailangan ninyo ng tulong, maaari pong makipag-ugnayan kay
</p>

<p class="contact-name">
    <strong>Sharmaine Fernandez</strong>
</p>

<p class="contact-number">
    0917 804 5576
</p>

        </div>

    `;

    updateCountdown();
}

// -------------------------------
// Search Button
// -------------------------------

async function findGuest() {
    const btn = document.querySelector("#app button");
    const nameInput = document.getElementById("guestName");
    const name = nameInput ? nameInput.value.trim() : "";
    const defaultButtonText = "Tingnan ang Aking Imbitasyon";

    if (!name) {
        alert("Pakilagay ang inyong pangalan.");
        if (nameInput) nameInput.focus();
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = "⏳ Hinahanap...";
    }

    try {
        const result = await searchGuest(name);

       
if (result && result.ambiguous) {
    alert(
        result.message ||
        "Maraming bisita ang tumutugma sa pangalang ito. Pakilagay ang inyong first name o buong pangalan."
    );
    return;
}

if (!result || !Array.isArray(result.guests) || result.guests.length === 0) {
    alert("Hindi namin mahanap ang inyong pangalan. Pakisuri ang spelling at subukan muli.");
    return;
}


       App.party = result.guests;
pendingParty = result.guests;
searchedGuestName = name;
App.editMode = result.editMode === true;

        if (App.editMode) {
            showUpdateModal();
            return;
        }

        transitionTo(renderInvitationSummary);
    } catch (error) {
        console.error("Guest search failed:", error);
        alert(error && error.message
            ? error.message
            : "Hindi makakonekta sa RSVP server. Pakisubukan muli.");
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = defaultButtonText;
        }
    }
}

function renderInvitationSummary() {

    const party = App.party;

    if (!party || party.length === 0) {
        renderWelcomePage();
        return;
    }

    // --------------------------------
    // Determine if this is a family
    // or a single guest
    // --------------------------------

    const isFamily = party.length >= 2;

    const firstGuest = party[0];

    const guestName = firstGuest.GuestName || firstGuest.FirstName || "";
    const partyName = firstGuest.PartyName || "";

    // --------------------------------
    // Dynamic heading
    // --------------------------------

    let pageTitle;
    let introText;

    if (App.editMode) {

        if (isFamily) {
            pageTitle = `I-update ang Inyong RSVP, ${partyName}`;
            introText = `
                <p>
                    Maaari ninyong baguhin ang inyong mga sagot kung nagbago ang inyong mga plano.
                </p>
            `;
        } else {
            pageTitle = `I-update ang Iyong RSVP, ${guestName}`;
            introText = `
                <p>
                    Maaari mong baguhin ang iyong sagot kung nagbago ang iyong mga plano.
                </p>
            `;
        }

    } else {

        if (isFamily) {
            pageTitle = `Para sa Inyo, ${partyName}`;
            introText = `
                <p>
                    Isang malaking karangalan para sa amin na makasama kayo sa aming espesyal na araw.
                </p>
            `;
        } else {
            pageTitle = `Para sa Iyo, ${guestName}`;
            introText = `
                <p>
                    Isang malaking karangalan para sa amin na makasama ka sa aming espesyal na araw.
                </p>
            `;
        }
    }

    document.getElementById("app").innerHTML = `

        ${renderProgress(1)}

        <h1>${pageTitle}</h1>

        ${introText}

        <p class="guest-instruction">
            ${
                isFamily
                ? "Mangyaring piliin ang tugon ng bawat inaanyayahan."
                : "Mangyaring piliin ang iyong tugon."
            }
        </p>

        <div class="guest-list">

            ${party.map((guest, index) => {

                const attending =
                    guest.RSVP === "Joyfully Attending";

                return `
                    <div
                        class="guest-card"
                        onclick="toggleGuest(${index})"
                    >

                        <div class="guest-details">
                            <h3>${guest.GuestName}</h3>
                        </div>

                        <div class="attendance-toggle">

                            <label
                                class="switch"
                                onclick="event.stopPropagation()"
                            >
                                <input
                                    type="checkbox"
                                    id="guest${index}"
                                    ${attending ? "checked" : ""}
                                    onchange="toggleAttendance(${index})"
                                >

                                <span class="slider"></span>
                            </label>

                            <span
                                class="attendance-text"
                                id="status${index}"
                            >
                                ${
                                    attending
                                    ? "Masayang Makakadalo 💚"
                                    : "Hindi Makakadalo 🤍"
                                }
                            </span>

                        </div>

                    </div>
                `;

            }).join("")}

        </div>

        <div class="submit-area">

            <button onclick="continueToContact()">
                ${App.editMode ? "I-update ang RSVP" : "Magpatuloy"}
            </button>

        </div>

    `;
}
function renderContactPage() {
    const existingGuest = App.party && App.party.length ? App.party[0] : {};
    const mobileValue = escapeHtml(existingGuest.Mobile || "");
    const emailValue = escapeHtml(existingGuest.Email || "");
    const messageValue = escapeHtml(existingGuest.Message || "");
    const buttonText = App.editMode ? "I-update ang RSVP" : "Kumpirmahin ang RSVP";

    document.getElementById("app").innerHTML = `
        ${renderProgress(2)}

        <h1 class="contact-update-title">
            ${App.editMode
                ? "I-update ang Detalye sa Pakikipag-ugnayan"
                : "Detalye sa Pakikipag-ugnayan"}
        </h1>

        <p>
            ${App.editMode
                ? "Pakikumpirma o i-update ang inyong mga detalye sa pakikipag-ugnayan bago i-save ang inyong na-update na RSVP."
                : "Pakibigay ang inyong mga detalye sa pakikipag-ugnayan."}
        </p>

        <input
            id="mobile"
            type="tel"
            inputmode="numeric"
            autocomplete="tel"
            placeholder="Numero ng Mobile"
            value="${mobileValue}">

        <input
            id="email"
            type="email"
            autocomplete="email"
            autocapitalize="off"
            spellcheck="false"
            placeholder="Email Address (Opsyonal)"
            value="${emailValue}">

        <label class="field-label">
            Mag-iwan ng Mensahe
        </label>

        <textarea
            id="message"
            rows="4"
            autocapitalize="sentences"
            placeholder="Ibahagi ang inyong pagbati at mensahe para kina Mike at Sharmaine…">${messageValue}</textarea>

        <button
            id="submitBtn"
            onclick="submitRSVP()">
            ${buttonText}
        </button>
    `;
}

async function submitRSVP() {
    const btn = document.getElementById("submitBtn");
    if (!btn) return;

    const defaultButtonText = App.editMode ? "I-update ang RSVP" : "Kumpirmahin ang RSVP";
    btn.disabled = true;
    btn.innerHTML = "♡ Sine-save ang inyong RSVP…";

    const mobile = document.getElementById("mobile").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!message) {
        alert("Mag-iwan ng mensahe bago kumpirmahin ang inyong RSVP.");
        btn.disabled = false;
        btn.innerHTML = defaultButtonText;
        document.getElementById("message").focus();
        return;
    }

    if (!App.party || App.party.length === 0 || !App.party[0].InvitationID) {
        alert("Nawawala ang detalye ng inyong imbitasyon. Pakisubukang hanapin muli ang inyong pangalan.");
        btn.disabled = false;
        btn.innerHTML = defaultButtonText;
        return;
    }

    
console.log("RSVP payload before submission:", JSON.stringify({
    invitationId: App.party[0].InvitationID,
    guests: App.party.map(guest => ({
        GuestName: guest.GuestName,
        RSVP: guest.RSVP
    }))
}));

const guests = App.party.map(guest => ({
    GuestName: guest.GuestName,
    RSVP: guest.RSVP
}));


    try {
        const query = new URLSearchParams({
            action: "submit",
            invitationId: App.party[0].InvitationID,
            mobile: mobile,
            email: email,
            message: message,
            guests: JSON.stringify(guests)
        });

        const response = await fetch(`${App.apiUrl}?${query.toString()}`);

        if (!response.ok) {
            throw new Error("Hindi makakonekta sa RSVP server. Pakisubukan muli.");
        }

        const result = await response.json();
        console.log("Submit Result:", result);

        if (!result || result.success !== true) {
            throw new Error(result && result.error
                ? result.error
                : "Hindi na-save ang RSVP. Pakisubukan muli.");
        }

        celebrateRSVP();

        setTimeout(() => {
            transitionTo(renderThankYouPage);
        }, 800);

    } catch (error) {
        console.error("RSVP submission failed:", error);
        alert(error && error.message
            ? error.message
            : "Hindi na-save ang RSVP. Pakisubukan muli.");
        btn.disabled = false;
        btn.innerHTML = defaultButtonText;
    }
}

function continueToContact() {

    App.party.forEach((guest, index) => {

        guest.RSVP = document.getElementById(`guest${index}`).checked
    ? "Joyfully Attending"
    : "Unable to Attend";

    });

transitionTo(renderContactPage);
    
}
function toggleAttendance(index) {

    const checkbox = document.getElementById(`guest${index}`);
    const status = document.getElementById(`status${index}`);
    const card = checkbox.closest(".guest-card");

    // ⭐ IMPORTANT: Update the data
    App.party[index].RSVP = checkbox.checked
        ? "Joyfully Attending"
        : "Unable to Attend";

    if (checkbox.checked) {

        status.textContent = "Masayang Makakadalo 💚";
        status.style.color = "#7E8E65";

        card.classList.remove("declined");
        card.classList.add("selected");

    } else {

        status.textContent = "Hindi Makakadalo 🤍";
        status.style.color = "#999";

        card.classList.remove("selected");
        card.classList.add("declined");

    }

}

function transitionTo(nextPage) {

    const app = document.getElementById("app");

    app.classList.add("fade-out");

    setTimeout(() => {

        nextPage();

        app.classList.remove("fade-out");
        app.classList.add("fade-in");

        setTimeout(() => {

            app.classList.remove("fade-in");

        },300);

    },250);

}
function celebrateRSVP() {

    // Left burst
    confetti({
        particleCount: 120,
        angle: 60,
        spread: 70,
        origin: { x: 0 },
        colors: [
            "#7E8E65",
            "#C5C69E",
            "#EFC770",
            "#EFDECD",
            "#D58A58"
        ]
    });

    // Right burst
    confetti({
        particleCount: 120,
        angle: 120,
        spread: 70,
        origin: { x: 1 },
        colors: [
            "#7E8E65",
            "#C5C69E",
            "#EFC770",
            "#EFDECD",
            "#D58A58"
        ]
    });

    // Center shower
    setTimeout(() => {

        confetti({
            particleCount: 180,
            spread: 120,
            origin: { y: 0.6 },
            colors: [
                "#7E8E65",
                "#C5C69E",
                "#EFC770",
                "#EFDECD",
                "#D58A58"
            ]
        });

    },300);

}
function createHeart() {

    const heart = document.createElement("div");

    heart.className = "floating-heart";

const icons = ["🤍", "✨", "🌸"];

heart.innerHTML = icons[Math.floor(Math.random() * icons.length)];
    
    heart.style.left = Math.random() * 100 + "vw";

    heart.style.animationDuration =
        (4 + Math.random() * 4) + "s";

    document.body.appendChild(heart);

    setTimeout(() => {

        heart.remove();

    },8000);

}
function renderThankYouPage() {

    const isUpdate = App.editMode;

    const calendarLink =
        "https://calendar.google.com/calendar/render?action=TEMPLATE"
        + "&text=" + encodeURIComponent("Mike & Sharmaine's Wedding")
        + "&dates=20270115T073000Z/20270115T150000Z"
        + "&details=" + encodeURIComponent(
            "We're excited to celebrate with you! See you at Fruella's Events Place."
        )
        + "&location=" + encodeURIComponent(
            "Fruella's Events Place, Tagaytay"
        );

    // --------------------------------
    // Check if at least one guest is attending
    // --------------------------------

    const hasAttendingGuest = App.party.some(
        guest => guest.RSVP === "Joyfully Attending"
    );

    // --------------------------------
    // RSVP Summary
    // --------------------------------

    const rsvpSummary = App.party.map(guest => {

        const status =
            guest.RSVP === "Joyfully Attending"
                ? "Makakadalo 💚"
                : "Hindi Makakadalo 🤍";

        return `
            <div class="summary-row">

                <span class="summary-icon">
                    ${
                        guest.RSVP === "Joyfully Attending"
                            ? "✓"
                            : "✗"
                    }
                </span>

                <span>
                    <strong>${guest.GuestName}</strong>
                    — ${status}
                </span>

            </div>
        `;

    }).join("");

    // --------------------------------
    // Page
    // --------------------------------

    document.getElementById("app").innerHTML = `

        ${renderProgress(3)}

        <div class="thank-you-page">

            <h1>
                ${isUpdate ? "Na-update na!" : "Maraming Salamat!"}
            </h1>

            <p>
    ${
        isUpdate
        ? `Natanggap na namin ang iyong na-update na RSVP,
           <strong>${App.party[0].GuestName}</strong>.`
        : `Natanggap na namin ang inyong RSVP,
           <strong>${escapeHtml(searchedGuestName || App.party[0].GuestName)}</strong>.`
    }
</p>

            <p class="thank-you-message">

                Hindi na kami makapaghintay na makasama kayo sa
                pagdiriwang ng isa sa pinakamahalagang araw ng aming buhay.

                <br><br>

                Nagmamahal,

                <br>

                <strong>Mike & Sharmaine 💚</strong>

            </p>

            <div class="divider"></div>

            <div class="rsvp-summary">

                <h3>
                    Ang Inyong RSVP
                </h3>

                ${rsvpSummary}

                ${
                    isUpdate
                    ? `
                        <p class="update-note">
                            Na-update lamang ang iyong RSVP.
                            <br>
                            Ang mga sagot ng ibang miyembro ng pamilya ay nananatiling pareho.
                        </p>
                    `
                    : ""
                }

            </div>

            <div class="divider"></div>

            <p>
                Magkita-kita tayo sa
            </p>

            <p class="wedding-date">
                Enero 15, 2027
            </p>

            <p>
                <strong>Fruella’s Events Place</strong><br>
                Tagaytay
            </p>

            <button
                type="button"
                id="doneButton"
                class="done-btn">

                Tapos

            </button>

            ${
                hasAttendingGuest
                ? `
                    <a
                        href="${calendarLink}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="calendar-btn">

                        📅 Idagdag sa Google Calendar

                    </a>
                `
                : ""
            }

        </div>

    `;

    // --------------------------------
    // Done Button
    // --------------------------------

    const doneButton = document.getElementById("doneButton");

    doneButton.addEventListener("click", function () {

    App.party = [];
    App.editMode = false;

    returnToWebsite();

});

}
function showLoading(message = "Please wait...") {

    const overlay = document.getElementById("loadingOverlay");

    overlay.style.display = "flex";

    overlay.querySelector("h2").innerText = message;

}

function hideLoading() {

    document.getElementById("loadingOverlay").style.display = "none";

}
// -------------------------------
// Wedding Countdown
// -------------------------------

function updateCountdown() {

    const weddingDate = new Date(2027, 0, 15); // January = 0

    const today = new Date();

    // Remove the time portion
    today.setHours(0,0,0,0);
    weddingDate.setHours(0,0,0,0);

    const diff = weddingDate - today;

    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    const element = document.getElementById("daysRemaining");

    console.log("Countdown element:", element);
    console.log("Days:", days);

    if (element) {
        element.textContent = days;
    }

}
// -------------------------------
// Floating Watercolor Petals
// -------------------------------

const floatingItems = [
    "images/petal1.png",
    "images/petal1.png",
    "images/petal2.png",
    "images/petal2.png",
    "images/petal3.png",
    "images/petal3.png",
    "images/leaf1.png",
    "images/leaf2.png"
];

function createPetal() {

    const petal = document.createElement("img");

    petal.className = "petal";

    petal.src =
        floatingItems[Math.floor(Math.random() * floatingItems.length)];

    // Start slightly outside the screen
    petal.style.left = (-5 + Math.random() * 110) + "vw";

    // More natural size variation
    petal.style.width =
        (22 + Math.random() * 28) + "px";

    // Slower falling
    petal.style.animationDuration =
        (18 + Math.random() * 12) + "s";

    // Random delay
    petal.style.animationDelay =
        Math.random() * 3 + "s";

    // Slight transparency
    petal.style.opacity =
        0.30 + Math.random() * 0.40;

    // Stronger side drift
    petal.style.setProperty(
        "--drift",
        (Math.random() * 240 - 120) + "px"
    );

    // Less spinning
    petal.style.setProperty(
        "--rotate",
        (Math.random() * 360 - 180) + "deg"
    );

    document.getElementById("petals").appendChild(petal);

    petal.addEventListener("animationend", () => {
        petal.remove();
    });

}

setInterval(() => {

    const count = Math.random() < 0.25 ? 3 :
                  Math.random() < 0.60 ? 2 : 1;

    for (let i = 0; i < count; i++) {
        setTimeout(createPetal, i * 180);
    }

}, 1800);
console.log("Petal script loaded");
function renderAlreadySubmittedPage() {

    document.getElementById("app").innerHTML = `

        <h1>Thank You!</h1>

        <h2>Your RSVP has already been received.</h2>

        <p>
            Our records show that your RSVP has already been submitted.
        </p>

        <div class="divider"></div>

<h3>Your RSVP</h3>

<div class="rsvp-summary">

    ${rsvpSummary}

</div>

<div class="divider"></div>

        <p>
            If you need to make changes, please contact
            <br><br>
            <strong>Sharmaine Fernandez</strong>
            <br>
            0917 804 5576
        </p>

    `;

}
function addToCalendar() {

    const title = encodeURIComponent(
        "Mike & Sharmaine Wedding"
    );

    const location = encodeURIComponent(
        "Fruella's Events Place, Tagaytay"
    );

    const details = encodeURIComponent(
`We're excited to celebrate with you!

Wedding Ceremony

Mike & Sharmaine

See you there ❤️`
    );

    // January 15, 2027
    // 3:30 PM - 10:00 PM

    const start = "20270115T153000";
    const end   = "20270115T220000";

    window.open(

`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`,

"_blank"

    );

}
function showUpdateModal(){

    console.log("showUpdateModal() called");

    const modal = document.getElementById("updateModal");

    console.log("Modal element:", modal);

    modal.classList.add("show");

    console.log("Modal classes:", modal.className);

}

function cancelUpdate(){

    hideUpdateModal();

    App.party = [];

    pendingParty = [];

    App.editMode = false;

    transitionTo(renderWelcomePage);

}

function confirmUpdate(){

    // Hide the modal
    hideUpdateModal();

    // Keep the guests that were found
    App.party = pendingParty;

    // Tell the app this is an RSVP update
    App.editMode = true;

    // Clear the old Step 1 screen immediately
    document.getElementById("app").innerHTML = "";

    // Go directly to Step 2
    transitionTo(renderInvitationSummary);

}
function hideUpdateModal(){

    document
        .getElementById("updateModal")
        .classList.remove("show");

}
function toggleGuest(index) {

    const checkbox = document.getElementById(`guest${index}`);

    if (!checkbox) return;

    checkbox.checked = !checkbox.checked;

    toggleAttendance(index);
}
/* =========================================================
   WEDDING WEBSITE
   ========================================================= */


/* ==============================
   WEBSITE HOME
============================== */

function renderWebsiteHome() {

    const website = document.getElementById("website");
    const rsvpApp = document.getElementById("rsvpApp");

    if (website) {
        website.style.display = "block";
    }

    if (rsvpApp) {
        rsvpApp.classList.remove("rsvp-visible");
        rsvpApp.classList.add("rsvp-hidden");
    }

}


/* ==============================
   OPEN RSVP
============================== */

function openRSVP(event) {

    if (event) {
        event.preventDefault();
    }

    const website = document.getElementById("website");
    const rsvpApp = document.getElementById("rsvpApp");

    if (website) {
        website.style.display = "none";
    }

    if (rsvpApp) {

        rsvpApp.classList.remove("rsvp-hidden");

        rsvpApp.classList.add("rsvp-visible");

    }

    renderWelcomePage();

    window.scrollTo({
        top:0,
        behavior:"instant"
    });

}


/* ==============================
   RETURN TO WEBSITE
============================== */

function returnToWebsite() {

    const website = document.getElementById("website");
    const rsvpApp = document.getElementById("rsvpApp");

    if (rsvpApp) {

        rsvpApp.classList.remove("rsvp-visible");

        rsvpApp.classList.add("rsvp-hidden");

    }

    if (website) {
        website.style.display = "block";
    }

    window.scrollTo({
        top:0,
        behavior:"smooth"
    });

}
/* =========================================================
   WEDDING SIDEBAR NAVIGATION
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const menuToggle =
        document.getElementById("menuToggle");

    const sidebar =
        document.getElementById("weddingSidebar");

    const overlay =
        document.getElementById("sidebarOverlay");

    const sidebarLinks =
        document.querySelectorAll(".sidebar-link");


    if (
        !menuToggle ||
        !sidebar ||
        !overlay
    ) {
        return;
    }


    function openSidebar() {

        sidebar.classList.add("is-open");

        overlay.classList.add("is-open");

        menuToggle.classList.add("is-open");

        document.body.classList.add("sidebar-open");

        menuToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Close navigation menu"
        );

        sidebar.setAttribute(
            "aria-hidden",
            "false"
        );

        overlay.setAttribute(
            "aria-hidden",
            "false"
        );
    }


    function closeSidebar() {

        sidebar.classList.remove("is-open");

        overlay.classList.remove("is-open");

        menuToggle.classList.remove("is-open");

        document.body.classList.remove("sidebar-open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

        sidebar.setAttribute(
            "aria-hidden",
            "true"
        );

        overlay.setAttribute(
            "aria-hidden",
            "true"
        );
    }


    function toggleSidebar() {

        if (
            sidebar.classList.contains("is-open")
        ) {

            closeSidebar();

        } else {

            openSidebar();

        }

    }


    /* Hamburger */

    menuToggle.addEventListener(
        "click",
        toggleSidebar
    );


    /* Click outside */

    overlay.addEventListener(
        "click",
        closeSidebar
    );


    /* Close after selecting a page */

    sidebarLinks.forEach(function (link) {

        link.addEventListener(
            "click",
            closeSidebar
        );

    });


    /* ESC closes sidebar */

    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape" &&
                sidebar.classList.contains("is-open")
            ) {

                closeSidebar();

            }

        }
    );

});
