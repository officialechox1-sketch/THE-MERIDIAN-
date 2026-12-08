/* =========================================
   THE MERIDIAN — SCRIPT.JS
   ECHOX DEMO 06
========================================= */

"use strict";

/* =========================================
   ELEMENT REFERENCES
========================================= */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const header = document.getElementById("header");

const hotelGrid = document.getElementById("hotelGrid");
const hotelCards = [...document.querySelectorAll(".hotel-card")];

const filterButtons = document.querySelectorAll(".filter-btn");
const hotelSort = document.getElementById("hotelSort");
const resetFilters = document.getElementById("resetFilters");
const noResults = document.getElementById("noResults");

const hotelSearchForm = document.getElementById("hotelSearchForm");

const hotelModal = document.getElementById("hotelModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");

const bookingModal = document.getElementById("bookingModal");
const bookingBackdrop = document.getElementById("bookingBackdrop");
const bookingClose = document.getElementById("bookingClose");

const modalHotelImage = document.getElementById("modalHotelImage");
const modalHotelName = document.getElementById("modalHotelName");
const modalHotelLocation = document.getElementById("modalHotelLocation");
const modalHotelDescription = document.getElementById("modalHotelDescription");
const modalHotelPrice = document.getElementById("modalHotelPrice");

const modalBookBtn = document.getElementById("modalBookBtn");

const bookingSummary = document.getElementById("bookingSummary");
const bookingForm = document.getElementById("bookingForm");

const newsletterForm = document.getElementById("newsletterForm");
const toast = document.getElementById("toast");
const backToTop = document.getElementById("backToTop");

const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const destinationInput = document.getElementById("destination");
const guestsInput = document.getElementById("guests");
const roomsInput = document.getElementById("rooms");

/* =========================================
   APPLICATION STATE
========================================= */

let selectedHotel = null;
let activeCategory = "all";
let searchDestination = "all";
let searchCriteria = null;
let toastTimeout = null;

const STORAGE_KEYS = {
    wishlist: "meridian_wishlist",
    bookings: "meridian_bookings",
    newsletter: "meridian_newsletter"
};

/* =========================================
   SAFE LOCAL STORAGE
========================================= */

function readStorage(key, fallback = []) {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : fallback;
    } catch (error) {
        console.warn("Could not read local storage:", error);
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.warn("Could not save local storage:", error);
        showToast("Unable to save data on this device.");
        return false;
    }
}

/* =========================================
   TOAST NOTIFICATION
========================================= */

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* =========================================
   DATE INITIALIZATION
========================================= */

function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function initializeDates() {
    if (!checkInInput || !checkOutInput) return;

    const today = new Date();

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);

    const todayString = getLocalDateString(today);

    checkInInput.min = todayString;
    checkOutInput.min = getLocalDateString(tomorrow);

    if (!checkInInput.value) {
        checkInInput.value = getLocalDateString(tomorrow);
    }

    if (!checkOutInput.value) {
        checkOutInput.value = getLocalDateString(dayAfter);
    }

    checkInInput.addEventListener("change", () => {
        const selectedDate = new Date(checkInInput.value + "T00:00:00");

        const nextDate = new Date(selectedDate);
        nextDate.setDate(nextDate.getDate() + 1);

        checkOutInput.min = getLocalDateString(nextDate);

        if (
            !checkOutInput.value ||
            new Date(checkOutInput.value + "T00:00:00") <= selectedDate
        ) {
            checkOutInput.value = getLocalDateString(nextDate);
        }
    });
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

function closeNavigation() {
    navMenu?.classList.remove("open");
    menuToggle?.classList.remove("active");
    menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");

    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-menu a").forEach(link => {
    link.addEventListener("click", closeNavigation);
});

document.addEventListener("click", event => {
    if (
        navMenu?.classList.contains("open") &&
        !navMenu.contains(event.target) &&
        !menuToggle?.contains(event.target)
    ) {
        closeNavigation();
    }
});

/* =========================================
   HEADER SCROLL EFFECT
========================================= */

function handleScroll() {
    const scrollPosition = window.scrollY;

    header?.classList.toggle("scrolled", scrollPosition > 40);
    backToTop?.classList.toggle("visible", scrollPosition > 500);
}

window.addEventListener("scroll", handleScroll, { passive: true });

handleScroll();

/* =========================================
   ACTIVE NAVIGATION
========================================= */

const sections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const id = entry.target.id;

            document.querySelectorAll(".nav-link").forEach(link => {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === `#${id}`
                );
            });
        });
    }, {
        rootMargin: "-30% 0px -60% 0px"
    });

    sections.forEach(section => navObserver.observe(section));
}

/* =========================================
   SCROLL REVEAL
========================================= */

function initializeReveal() {
    const revealElements = document.querySelectorAll(
        ".section-heading, .destination-card, .hotel-card, .intro-content, .experience-content, .room-card, .newsletter-content"
    );

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach(element => {
            element.classList.add("visible");
        });
        return;
    }

    revealElements.forEach(element => {
        element.classList.add("reveal");
    });

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

/* =========================================
   HOTEL DATA
========================================= */

function getHotelData(card) {
    return {
        id: card.dataset.id,
        name: card.dataset.name,
        location: card.dataset.location,
        category: card.dataset.category,
        price: Number(card.dataset.price),
        rating: Number(card.dataset.rating),
        image: card.dataset.image
    };
}

function getAllHotels() {
    return hotelCards.map(getHotelData);
}

/* =========================================
   PRICE FORMATTING
========================================= */

function formatPrice(price) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);
}

/* =========================================
   HOTEL FILTERS
========================================= */

function applyHotelFilters() {
    let visibleCount = 0;

    const filteredCards = hotelCards.filter(card => {
        const categoryMatch =
            activeCategory === "all" ||
            card.dataset.category === activeCategory;

        const destinationMatch =
            searchDestination === "all" ||
            card.dataset.location.toLowerCase() === searchDestination;

        const visible = categoryMatch && destinationMatch;

        if (visible) visibleCount++;

        return visible;
    });

    const sortValue = hotelSort?.value || "recommended";

    if (sortValue === "low") {
        filteredCards.sort((a, b) => {
            return Number(a.dataset.price) - Number(b.dataset.price);
        });
    }

    if (sortValue === "high") {
        filteredCards.sort((a, b) => {
            return Number(b.dataset.price) - Number(a.dataset.price);
        });
    }

    filteredCards.forEach(card => {
        card.hidden = false;
        hotelGrid.appendChild(card);
    });

    hotelCards.forEach(card => {
        if (!filteredCards.includes(card)) {
            card.hidden = true;
        }
    });

    if (noResults) {
        noResults.hidden = visibleCount !== 0;
    }
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.filter;

        filterButtons.forEach(item => {
            item.classList.toggle("active", item === button);
        });

        applyHotelFilters();
    });
});

hotelSort?.addEventListener("change", applyHotelFilters);

/* =========================================
   DESTINATION CARDS
========================================= */

document.querySelectorAll(".destination-card").forEach(card => {
    card.addEventListener("click", () => {
        const destination = card.dataset.destination;

        if (!destination) return;

        searchDestination = destination;

        if (destinationInput) {
            destinationInput.value = destination;
        }

        activeCategory = "all";

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === "all"
            );
        });

        applyHotelFilters();
    });
});

/* =========================================
   RESET FILTERS
========================================= */

function clearFilters() {
    activeCategory = "all";
    searchDestination = "all";
    searchCriteria = null;

    if (destinationInput) destinationInput.value = "all";
    if (hotelSort) hotelSort.value = "recommended";

    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );
    });

    applyHotelFilters();
}

resetFilters?.addEventListener("click", () => {
    clearFilters();
    showToast("Showing all available demo hotels.");
});

/* =========================================
   HOTEL SEARCH FORM
========================================= */

hotelSearchForm?.addEventListener("submit", event => {
    event.preventDefault();

    const destination = destinationInput.value;
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;

    if (!destination || !checkIn || !checkOut) {
        showToast("Please complete all required search fields.");
        return;
    }

    const start = new Date(checkIn + "T00:00:00");
    const end = new Date(checkOut + "T00:00:00");

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start
    ) {
        showToast("Check-out must be after check-in.");
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
        showToast("Check-in date cannot be in the past.");
        return;
    }

    searchDestination = destination;

    searchCriteria = {
        destination,
        checkIn,
        checkOut,
        guests: Number(guestsInput.value),
        rooms: Number(roomsInput.value)
    };

    activeCategory = "all";

    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );
    });

    applyHotelFilters();

    document.getElementById("hotels")?.scrollIntoView({
        behavior: "smooth"
    });

    if (destination === "all") {
        showToast("Showing all demo hotels.");
    } else {
        showToast(`Showing hotels in ${destinationInput.options[destinationInput.selectedIndex].text}.`);
    }
});

/* =========================================
   WISHLIST
========================================= */

function initializeWishlist() {
    const wishlist = readStorage(STORAGE_KEYS.wishlist, []);

    document.querySelectorAll(".hotel-card").forEach(card => {
        const button = card.querySelector(".wishlist-btn");

        if (!button) return;

        const hotelId = card.dataset.id;
        const saved = wishlist.includes(hotelId);

        button.classList.toggle("active", saved);
        button.textContent = saved ? "♥" : "♡";
        button.setAttribute("aria-pressed", String(saved));
    });
}

document.querySelectorAll(".wishlist-btn").forEach(button => {
    button.addEventListener("click", () => {
        const card = button.closest(".hotel-card");

        if (!card) return;

        const hotelId = card.dataset.id;
        let wishlist = readStorage(STORAGE_KEYS.wishlist, []);

        if (wishlist.includes(hotelId)) {
            wishlist = wishlist.filter(id => id !== hotelId);
            showToast("Removed from your wishlist.");
        } else {
            wishlist.push(hotelId);
            showToast("Added to your wishlist.");
        }

        if (writeStorage(STORAGE_KEYS.wishlist, wishlist)) {
            initializeWishlist();
        }
    });
});

/* =========================================
   MODAL MANAGEMENT
========================================= */

function openModal(modal) {
    if (!modal) return;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
}

function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".modal.open")) {
        document.body.classList.remove("modal-open");
    }
}

function closeAllModals() {
    closeModal(hotelModal);
    closeModal(bookingModal);
}

modalClose?.addEventListener("click", () => {
    closeModal(hotelModal);
});

modalBackdrop?.addEventListener("click", () => {
    closeModal(hotelModal);
});

bookingClose?.addEventListener("click", () => {
    closeModal(bookingModal);
});

bookingBackdrop?.addEventListener("click", () => {
    closeModal(bookingModal);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeAllModals();
    }
});

/* =========================================
   HOTEL DETAILS
========================================= */

function openHotelDetails(card) {
    selectedHotel = getHotelData(card);

    modalHotelImage.src = selectedHotel.image;
    modalHotelImage.alt = selectedHotel.name;

    modalHotelName.textContent = selectedHotel.name;
    modalHotelLocation.textContent = selectedHotel.location.toUpperCase();

    modalHotelPrice.textContent = formatPrice(selectedHotel.price);

    modalHotelDescription.textContent =
        `${selectedHotel.name} is a premium ${selectedHotel.category} stay in ${selectedHotel.location}. Enjoy thoughtfully designed spaces, comfortable accommodation and exceptional hospitality.`;

    openModal(hotelModal);
}

document.querySelectorAll(".view-hotel-btn").forEach(button => {
    button.addEventListener("click", () => {
        const card = button.closest(".hotel-card");

        if (card) {
            openHotelDetails(card);
        }
    });
});

/* =========================================
   BOOKING PREPARATION
========================================= */

function calculateNights() {
    if (!checkInInput.value || !checkOutInput.value) {
        return 1;
    }

    const start = new Date(checkInInput.value + "T00:00:00");
    const end = new Date(checkOutInput.value + "T00:00:00");

    const difference = end - start;

    const nights = Math.round(difference / 86400000);

    return nights > 0 ? nights : 1;
}

function prepareBooking() {
    if (!selectedHotel) {
        showToast("Please select a hotel first.");
        return;
    }

    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;

    const guests = Number(guestsInput.value);
    const rooms = Number(roomsInput.value);

    const nights = calculateNights();
    const total = selectedHotel.price * nights * rooms;

    bookingSummary.innerHTML = `
        <strong>${selectedHotel.name}</strong><br>
        Location: ${selectedHotel.location}<br>
        Check-in: ${checkIn}<br>
        Check-out: ${checkOut}<br>
        Guests: ${guests}<br>
        Rooms: ${rooms}<br>
        Nights: ${nights}<br>
        Price per night: ${formatPrice(selectedHotel.price)}<br>
        <strong>Total demo amount: ${formatPrice(total)}</strong>
    `;

    closeModal(hotelModal);
    openModal(bookingModal);
}

/* =========================================
   CONTINUE TO BOOKING
========================================= */

modalBookBtn?.addEventListener("click", () => {
    prepareBooking();
});

/* =========================================
   HOTEL BOOKING FORM
========================================= */

bookingForm?.addEventListener("submit", event => {
    event.preventDefault();

    if (!selectedHotel) {
        showToast("Please select a hotel first.");
        return;
    }

    const guestName = document.getElementById("guestName").value.trim();
    const guestEmail = document.getElementById("guestEmail").value.trim();
    const guestPhone = document.getElementById("guestPhone").value.trim();

    if (!guestName || !guestEmail || !guestPhone) {
        showToast("Please complete all guest details.");
        return;
    }

    const phoneDigits = guestPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        showToast("Please enter a valid phone number.");
        return;
    }

    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;

    const nights = calculateNights();
    const rooms = Number(roomsInput.value);
    const guests = Number(guestsInput.value);

    const total = selectedHotel.price * nights * rooms;

    const booking = {
        bookingId: "MER-" + Date.now().toString(36).toUpperCase(),
        hotelId: selectedHotel.id,
        hotelName: selectedHotel.name,
        location: selectedHotel.location,
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        guests,
        rooms,
        nights,
        pricePerNight: selectedHotel.price,
        total,
        status: "Demo Booking",
        createdAt: new Date().toISOString()
    };

    const bookings = readStorage(STORAGE_KEYS.bookings, []);

    bookings.push(booking);

    if (!writeStorage(STORAGE_KEYS.bookings, bookings)) {
        return;
    }

    closeModal(bookingModal);

    bookingForm.reset();

    selectedHotel = null;

    showToast(`Demo booking confirmed! ID: ${booking.bookingId}`);

    console.log("THE MERIDIAN DEMO BOOKING:", booking);
});

/* =========================================
   NEWSLETTER
========================================= */

newsletterForm?.addEventListener("submit", event => {
    event.preventDefault();

    const emailInput = document.getElementById("newsletterEmail");
    const email = emailInput.value.trim().toLowerCase();

    if (!email) {
        showToast("Please enter your email address.");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showToast("Please enter a valid email address.");
        return;
    }

    const subscribers = readStorage(STORAGE_KEYS.newsletter, []);

    if (subscribers.includes(email)) {
        showToast("You are already subscribed.");
        return;
    }

    subscribers.push(email);

    if (writeStorage(STORAGE_KEYS.newsletter, subscribers)) {
        newsletterForm.reset();
        showToast("Thank you for subscribing!");
    }
});

/* =========================================
   BACK TO TOP
========================================= */

backToTop?.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

/* =========================================
   CURRENT YEAR
========================================= */

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

/* =========================================
   INITIALIZE APPLICATION
========================================= */

function initializeMeridian() {
    initializeDates();
    initializeWishlist();
    initializeReveal();
    applyHotelFilters();

    console.log("THE MERIDIAN website initialized successfully.");
}

initializeMeridian();

/* =========================================
   END OF SCRIPT
========================================= */