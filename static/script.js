// ==================================================
// CRAVE & CO. - FOOD ORDERING + VOICE CHECKOUT
// ==================================================

// ---------------- APPLICATION STATE ----------------

let menu = [];
let cart = [];
let selectedCategory = "All";
let pending = null;

let recognition = null;
let listening = false;
let voiceModeActive = false;
let isAssistantBusy = false;
let isAssistantSpeaking = false;
let restartTimer = null;
let toastTimer = null;
let finalTranscript = "";

let checkoutFlow = null;
let orderSubmissionInProgress = false;

const PLACEHOLDER_IMAGE =
    "https://placehold.co/600x400/f6e8dc/8b5e43?text=Food";


// ==================================================
// YOUR FOOD IMAGE URLS
// ==================================================

const FOOD_IMAGE_MAP = {
    "burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop",

    "pizza": "https://images.unsplash.com/photo-1513104890138-7c749659a591",

    "sandwich": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=1000&auto=format&fit=crop",

    "pasta": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=1000&auto=format&fit=crop",

    "french fries": "https://media.istockphoto.com/id/1215380759/photo/chips-fries-and-ketchup-on-a-dark-background-unhealthy-food.jpg?s=612x612&w=0&k=20&c=Hsu0cpQD892Len9NfRKXXvcTXx5Wmslss0SleNONmfs=",

    "tacos": "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?q=80&w=1000&auto=format&fit=crop",

    "spaghetti": "https://media.istockphoto.com/id/1175766662/photo/plate-of-delicious-spaghetti-bolognaise-or-bolognese-with-savory-minced-beef-and-tomato-sauce.jpg?s=612x612&w=0&k=20&c=QTj89QWPWMQGiPC9GZSSbOU-mr5GB1dD5zSmGA9Cx4g=",

    "cold drink": "https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=1000&auto=format&fit=crop",

    "chocolate cake": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1000&auto=format&fit=crop",

    "paneer tikka": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?q=80&w=1000&auto=format&fit=crop",

    "chicken wings": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?q=80&w=1000&auto=format&fit=crop",

    "chicken biryani": "https://media.istockphoto.com/id/1345624336/photo/chicken-biriyani.webp?a=1&b=1&s=612x612&w=0&k=20&c=a8j_p9BkWtsSX7WkcqeetigH8PYWXGayIGto9GiehNY=",

    "veg momos": "https://plus.unsplash.com/premium_photo-1671547329182-deaf1c94263e?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

    "momos": "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?q=80&w=1000&auto=format&fit=crop",

    "chicken shawarma": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?q=80&w=1000&auto=format&fit=crop",

    "shawarma": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?q=80&w=1000&auto=format&fit=crop",

    "masala dosa": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=1000&auto=format&fit=crop",

    "chole bhature": "https://media.istockphoto.com/id/1321061416/photo/chickpeas-masala-and-bhatura-or-puri-garnished-with-fresh-green-coriander-and-ingredients.jpg?s=612x612&w=0&k=20&c=CH7Eyy31a2F9BlzkLmvcqLDm6V9qJSdJ37N-gphrx0M=",

    "paneer roll": "https://media.istockphoto.com/id/2126797902/photo/selective-focus-of-indian-food-paneer-roll-or-paneer-kathi-roll.jpg?s=612x612&w=0&k=20&c=E-WiHPt1eTEYZR1AGcLzUF_R2zI1qKSHvMarXJ22KXA=",

    "nachos with cheese": "https://images.unsplash.com/photo-1669624272709-c5b91f66b1b7?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

    "chocolate milkshake": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=1000&auto=format&fit=crop",

    "milkshake": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=1000&auto=format&fit=crop",

    "ice cream sundae": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=1000&auto=format&fit=crop",

    "sundae": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=1000&auto=format&fit=crop",

    "classic burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop",

    "fresh lemon juice": "https://media.istockphoto.com/id/1321113579/photo/summer-fresh-cold-cocktail-with-mint-and-lemon.webp?a=1&b=1&s=612x612&w=0&k=20&c=hr3PlOahxz_9hhIQ3F19xQp_YmtAdc1kT_I6-ap8dhM=",

    "chocolate donut": "https://images.unsplash.com/photo-1631143069453-0aa7bba64862?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

    "black forest pastry": "https://media.istockphoto.com/id/482189450/photo/sweet-cakes-food-isolated-on-white.jpg?s=612x612&w=0&k=20&c=knfRRMhAO8B72EUZZVFZlp_of_TxLScpKDbVPG5NsC0=",

    "veg manchurian": "https://media.istockphoto.com/id/1471677158/photo/delicious-indochinese-food-vegetable-manchurian-made-of-cabbages-and-vegetables.jpg?s=612x612&w=0&k=20&c=x96aZjbsWN1Nm8UvIN7oW-RVVGueYOZb7kjgnYo7yMo="
};


// Match your image keys with the food names returned by app.py.

const FOOD_IMAGE_ALIASES = {
    "margherita pizza": "pizza",
    "soft drink": "cold drink",
    "chicken momos": "momos"
};


function normalizeFoodName(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, " ")
        .replace(/\s+/g, " ");
}


// Apply image URLs to menu items.

function applyFoodImages(items) {

    return items.map(item => {

        const name = normalizeFoodName(item.name);

        const imageKey = FOOD_IMAGE_ALIASES[name] || name;

        const mappedImage = FOOD_IMAGE_MAP[imageKey];

        const serverImage = String(item.image || "").trim();

        return {
            ...item,

            image: mappedImage || serverImage || PLACEHOLDER_IMAGE,

            fallbackImage:
                mappedImage && serverImage !== mappedImage
                    ? serverImage
                    : ""
        };
    });
}


// Image error handling.

function handleFoodImageError(img) {

    const fallback = img.dataset.fallback || "";

    if (fallback && !img.dataset.fallbackUsed) {

        img.dataset.fallbackUsed = "true";

        img.src = fallback;

        return;
    }

    img.onerror = null;

    img.src = PLACEHOLDER_IMAGE;
}


// ==================================================
// DOM ELEMENTS
// ==================================================

const menuGrid = document.getElementById("menuGrid");
const menuEmpty = document.getElementById("menuEmpty");
const menuSearch = document.getElementById("menuSearch");

const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartSubtotal = document.getElementById("cartSubtotal");

const checkoutModal = document.getElementById("checkoutModal");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutFeedback = document.getElementById("checkoutFeedback");

const customerNameInput = document.getElementById("customerName");
const customerPhoneInput = document.getElementById("customerPhone");
const customerAddressInput = document.getElementById("customerAddress");

const assistantStatus = document.getElementById("assistantStatus");
const assistantHint = document.getElementById("assistantHint");
const assistantMessage = document.getElementById("assistantMessage");
const assistantOrb = document.getElementById("assistantOrb");

const pendingConfirmation = document.getElementById("pendingConfirmation");
const pendingText = document.getElementById("pendingText");

const micBtn = document.getElementById("micBtn");
const typedCommand = document.getElementById("typedCommand");
const sendCommandBtn = document.getElementById("sendCommandBtn");


// ==================================================
// HELPER FUNCTIONS
// ==================================================

function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


function formatPrice(value) {

    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}


function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


function updateAssistantStatus(status, hint) {

    assistantStatus.textContent = status;

    assistantHint.textContent = hint;
}


function findMenuItem(id) {

    return menu.find(
        item => String(item.id) === String(id)
    );
}


// ==================================================
// LOAD MENU
// ==================================================

async function loadMenu() {

    try {

        const response = await fetch("/api/menu");

        if (!response.ok) {
            throw new Error("Could not load menu.");
        }

        const data = await response.json();

        menu = Array.isArray(data.items)
            ? applyFoodImages(data.items)
            : [];

        renderMenu();

    } catch (error) {

        console.error("Menu loading error:", error);

        menuGrid.innerHTML = `
            <p class="menu-loading">
                Unable to load food items. Please refresh the page.
            </p>
        `;
    }
}


// ==================================================
// DISPLAY MENU
// ==================================================

function renderMenu() {

    const searchText = menuSearch.value.trim().toLowerCase();

    const filteredMenu = menu.filter(item => {

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        const matchesSearch =
            String(item.name || "").toLowerCase().includes(searchText) ||
            String(item.category || "").toLowerCase().includes(searchText) ||
            String(item.description || "").toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    menuGrid.innerHTML = "";

    if (!filteredMenu.length) {

        menuEmpty.hidden = false;

        return;
    }

    menuEmpty.hidden = true;

    filteredMenu.forEach(item => {

        const card = document.createElement("article");

        card.className = "food-card";

        card.innerHTML = `
            <div class="food-image-wrap">

                <img
                    src="${escapeHtml(item.image)}"
                    data-fallback="${escapeHtml(item.fallbackImage || "")}"
                    alt="${escapeHtml(item.name)}"
                    loading="lazy"
                    referrerpolicy="no-referrer"
                    onerror="handleFoodImageError(this)"
                >

            </div>

            <div class="food-card-body">

                <span class="food-category">
                    ${escapeHtml(item.category)}
                </span>

                <h3>${escapeHtml(item.name)}</h3>

                <p class="food-description">
                    ${escapeHtml(
                        item.description ||
                        "Freshly prepared and delicious."
                    )}
                </p>

                <div class="food-card-bottom">

                    <span class="food-price">
                        ${formatPrice(item.price)}
                    </span>

                    <button
                        class="add-cart-btn"
                        data-add="${escapeHtml(item.id)}"
                    >
                        + Add to Cart
                    </button>

                </div>

            </div>
        `;

        menuGrid.appendChild(card);
    });
}


// ==================================================
// CATEGORY FILTER
// ==================================================

function selectCategory(category) {

    selectedCategory = category;

    document.querySelectorAll("[data-category]").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === category
        );
    });

    renderMenu();
}


// ==================================================
// CART FUNCTIONS
// ==================================================

function addToCart(id, quantity = 1) {

    const item = findMenuItem(id);

    if (!item) {

        showToast("Food item not found.");

        return;
    }

    quantity = Math.max(1, Number(quantity) || 1);

    const existingItem = cart.find(
        cartItem => String(cartItem.id) === String(id)
    );

    if (existingItem) {

        if (existingItem.quantity + quantity > 20) {

            showToast("Maximum quantity is 20.");

            return;
        }

        existingItem.quantity += quantity;

    } else {

        cart.push({
            id: item.id,
            quantity: Math.min(quantity, 20)
        });
    }

    renderCart();

    showToast(`${item.name} added to cart.`);
}


function changeQuantity(id, change) {

    const item = cart.find(
        cartItem => String(cartItem.id) === String(id)
    );

    if (!item) return;

    item.quantity += Number(change);

    if (item.quantity <= 0) {

        cart = cart.filter(
            cartItem => String(cartItem.id) !== String(id)
        );

    } else if (item.quantity > 20) {

        item.quantity = 20;

        showToast("Maximum quantity is 20.");
    }

    renderCart();
}


function getCartTotal() {

    return cart.reduce((total, cartItem) => {

        const item = findMenuItem(cartItem.id);

        return total + (
            item
                ? Number(item.price) * cartItem.quantity
                : 0
        );

    }, 0);
}


function getCartCount() {

    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
}


function renderCart() {

    cartItems.innerHTML = "";

    if (!cart.length) {

        cartItems.innerHTML = `
            <div class="empty-cart">

                <span>🛒</span>

                <h3>Your cart is empty</h3>

                <p>Add something delicious from our menu.</p>

            </div>
        `;

    } else {

        cart.forEach(cartItem => {

            const item = findMenuItem(cartItem.id);

            if (!item) return;

            const row = document.createElement("div");

            row.className = "cart-item";

            row.innerHTML = `
                <img
                    src="${escapeHtml(item.image)}"
                    data-fallback="${escapeHtml(item.fallbackImage || "")}"
                    alt="${escapeHtml(item.name)}"
                    referrerpolicy="no-referrer"
                    onerror="handleFoodImageError(this)"
                >

                <div class="cart-item-info">

                    <h4>${escapeHtml(item.name)}</h4>

                    <p>${formatPrice(item.price)}</p>

                    <div class="cart-quantity">

                        <button
                            data-qty="${escapeHtml(item.id)}"
                            data-change="-1"
                            aria-label="Decrease quantity"
                        >−</button>

                        <span>${cartItem.quantity}</span>

                        <button
                            data-qty="${escapeHtml(item.id)}"
                            data-change="1"
                            aria-label="Increase quantity"
                        >+</button>

                    </div>

                </div>
            `;

            cartItems.appendChild(row);
        });
    }

    cartCount.textContent = getCartCount();

    cartSubtotal.textContent = formatPrice(getCartTotal());

    checkoutTotal.textContent = formatPrice(getCartTotal());
}


// ==================================================
// CART DRAWER
// ==================================================

function openCart() {

    cartDrawer.classList.add("open");

    drawerBackdrop.classList.add("show");

    document.body.style.overflow = "hidden";
}


function closeCart() {

    cartDrawer.classList.remove("open");

    drawerBackdrop.classList.remove("show");

    document.body.style.overflow = "";
}


// ==================================================
// CHECKOUT MODAL
// ==================================================

function openCheckout() {

    if (!cart.length) {

        showToast("Your cart is empty.");

        return;
    }

    closeCart();

    checkoutTotal.textContent = formatPrice(getCartTotal());

    checkoutFeedback.textContent = "";

    checkoutModal.hidden = false;

    document.body.style.overflow = "hidden";
}


function closeCheckout() {

    checkoutModal.hidden = true;

    document.body.style.overflow = "";

    checkoutFlow = null;
}


function isCheckoutCommand(message) {

    return /\b(check\s*out|proceed\s+to\s+checkout|go\s+to\s+checkout|place\s+(my\s+|this\s+|the\s+)?order|finish\s+(my\s+|this\s+|the\s+)?order|confirm\s+(my\s+|this\s+|the\s+)?order|order\s+now)\b/i
        .test(String(message || ""));
}


// ==================================================
// SPEECH OUTPUT
// ==================================================

function updateMicButton() {

    if (voiceModeActive) {

        micBtn.innerHTML = "⏹ Stop Voice Assistant";

        micBtn.classList.add("voice-active");

    } else {

        micBtn.innerHTML =
            "<span>🎤</span> Enable Voice Assistant";

        micBtn.classList.remove("voice-active");
    }
}


function displayAssistantMessage(message, speak = false, onEnd = null) {

    assistantMessage.textContent = message;

    if (!speak || !("speechSynthesis" in window)) {

        isAssistantSpeaking = false;

        if (typeof onEnd === "function") {
            onEnd();
        } else {
            scheduleListening();
        }

        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-IN";

    speech.rate = 0.95;

    speech.pitch = 1;

    speech.onstart = () => {

        isAssistantSpeaking = true;

        updateAssistantStatus(
            "Speaking...",
            "I am replying. You can speak again when I finish."
        );
    };

    const finishSpeech = () => {

        isAssistantSpeaking = false;

        if (typeof onEnd === "function") {
            onEnd();
        } else {
            scheduleListening();
        }
    };

    speech.onend = finishSpeech;

    speech.onerror = finishSpeech;

    window.speechSynthesis.speak(speech);
}


function scheduleListening() {

    clearTimeout(restartTimer);

    if (!voiceModeActive) return;

    if (
        isAssistantBusy ||
        isAssistantSpeaking ||
        listening ||
        (
            "speechSynthesis" in window &&
            window.speechSynthesis.speaking
        )
    ) return;

    restartTimer = setTimeout(startListening, 700);
}


function askCheckoutQuestion(message) {

    isAssistantBusy = true;

    displayAssistantMessage(message, true, () => {

        isAssistantBusy = false;

        if (voiceModeActive) {

            updateAssistantStatus(
                "Listening...",
                "Please answer the checkout question."
            );

            scheduleListening();
        }
    });
}


// ==================================================
// VOICE CHECKOUT FLOW
// ==================================================

function startVoiceCheckout() {

    if (!cart.length) {

        showToast("Your cart is empty. Please add food items first.");

        displayAssistantMessage(
            "Your cart is empty. Please add a food item before checkout.",
            true
        );

        return;
    }

    pending = null;

    hidePendingConfirmation();

    checkoutFlow = {
        active: true,
        step: "name",
        customerName: "",
        phoneNumber: "",
        address: ""
    };

    checkoutForm.reset();

    openCheckout();

    if (setupVoiceRecognition()) {

        voiceModeActive = true;

        updateMicButton();

    } else {

        voiceModeActive = false;

        updateMicButton();
    }

    isAssistantBusy = true;

    if (recognition && listening) {

        try {
            recognition.stop();
        } catch (error) {
            console.debug("Recognition stop:", error.message);
        }
    }

    askCheckoutQuestion(
        "Let's complete your order. First, please tell me your full name."
    );
}


function cleanSpokenName(text) {

    return String(text || "")
        .trim()
        .replace(
            /^(my\s+name\s+is|name\s+is|i\s+am|i'm|this\s+is)\s+/i,
            ""
        )
        .replace(/[.?!]+$/g, "")
        .trim();
}


function cleanSpokenAddress(text) {

    return String(text || "")
        .trim()
        .replace(
            /^(my\s+delivery\s+address\s+is|my\s+address\s+is|address\s+is)\s+/i,
            ""
        )
        .replace(/[.?!]+$/g, "")
        .trim();
}


// ==================================================
// PHONE NUMBER RECOGNITION
// ==================================================

function digitsFromSpokenPhone(text) {

    const numberWords = {

        zero: "0",
        oh: "0",
        o: "0",

        one: "1",
        won: "1",

        two: "2",
        to: "2",
        too: "2",

        three: "3",

        four: "4",
        for: "4",

        five: "5",

        six: "6",

        seven: "7",

        eight: "8",
        ate: "8",

        nine: "9"
    };

    const tokens = String(text || "")
        .toLowerCase()
        .match(/[a-z]+|\d+/g) || [];

    let digits = "";

    tokens.forEach(token => {

        if (/^\d+$/.test(token)) {

            digits += token;

        } else if (
            Object.prototype.hasOwnProperty.call(numberWords, token)
        ) {

            digits += numberWords[token];
        }
    });

    if (digits.length === 12 && digits.startsWith("91")) {

        digits = digits.slice(2);

    } else if (digits.length === 11 && digits.startsWith("0")) {

        digits = digits.slice(1);
    }

    return digits;
}


// ==================================================
// ORDER SUMMARY
// ==================================================

function getOrderSummaryForVoice() {

    return cart.map(cartItem => {

        const item = findMenuItem(cartItem.id);

        return item
            ? `${item.name}, quantity ${cartItem.quantity}`
            : "";

    }).filter(Boolean).join("; ");
}


function askForCheckoutConfirmation() {

    checkoutFlow.step = "confirmation";

    const summary = getOrderSummaryForVoice();

    const lastFour = checkoutFlow.phoneNumber.slice(-4);

    askCheckoutQuestion(

        `Please review your order. ${summary}. ` +

        `Your total is ${formatPrice(getCartTotal())}. ` +

        `Your name is ${checkoutFlow.customerName}. ` +

        `Your mobile number ends in ${lastFour}. ` +

        `Your delivery address is ${checkoutFlow.address}. ` +

        "Should I place this order? Say yes to confirm, " +

        "or say change name, change phone number, or change address."
    );
}


// ==================================================
// HANDLE VOICE CHECKOUT ANSWERS
// ==================================================

async function handleCheckoutVoiceAnswer(message) {

    if (!checkoutFlow || !checkoutFlow.active) return;

    const answer = String(message || "").trim();

    const lower = answer.toLowerCase();

    if (!answer) {

        askCheckoutQuestion(
            "Sorry, I did not catch that. Please say your answer again."
        );

        return;
    }


    // Cancel checkout.

    if (
        /\b(cancel|stop checkout|never mind|don't place|do not place)\b/i.test(lower)
    ) {

        checkoutFlow = null;

        closeCheckout();

        displayAssistantMessage(
            "Okay. I have cancelled checkout. Your food items are still in your cart.",
            true
        );

        return;
    }


    // STEP 1: CUSTOMER NAME.

    if (checkoutFlow.step === "name") {

        const name = cleanSpokenName(answer);

        if (
            name.length < 2 ||
            /\d/.test(name) ||
            /^(yes|no|okay|ok|checkout)$/i.test(name)
        ) {

            askCheckoutQuestion(
                "Please tell me your full name clearly."
            );

            return;
        }

        checkoutFlow.customerName = name;

        customerNameInput.value = name;

        checkoutFlow.step = "phone";

        askCheckoutQuestion(
            "Thank you. Now please say your ten digit mobile number, digit by digit."
        );

        return;
    }


    // STEP 2: MOBILE NUMBER.

    if (checkoutFlow.step === "phone") {

        const phone = digitsFromSpokenPhone(answer);

        if (!/^\d{10}$/.test(phone)) {

            askCheckoutQuestion(
                "I could not recognize a valid ten digit mobile number. Please say all ten digits one by one."
            );

            return;
        }

        checkoutFlow.phoneNumber = phone;

        customerPhoneInput.value = phone;

        checkoutFlow.step = "address";

        askCheckoutQuestion(
            "Great. Please tell me your complete delivery address, including house number, street, area and city."
        );

        return;
    }


    // STEP 3: DELIVERY ADDRESS.

    if (checkoutFlow.step === "address") {

        const address = cleanSpokenAddress(answer);

        if (address.length < 8) {

            askCheckoutQuestion(
                "That address seems incomplete. Please tell me your complete delivery address, including your area and city."
            );

            return;
        }

        checkoutFlow.address = address;

        customerAddressInput.value = address;

        askForCheckoutConfirmation();

        return;
    }


    // STEP 4: FINAL CONFIRMATION.

    if (checkoutFlow.step === "confirmation") {

        if (
            /\b(change|edit|correct|update)\s+(my\s+)?name\b/i.test(lower)
        ) {

            checkoutFlow.step = "name";

            askCheckoutQuestion(
                "Please tell me your correct full name."
            );

            return;
        }


        if (
            /\b(change|edit|correct|update)\s+(my\s+)?(phone|mobile|number)\b/i.test(lower)
        ) {

            checkoutFlow.step = "phone";

            askCheckoutQuestion(
                "Please say your correct ten digit mobile number, digit by digit."
            );

            return;
        }


        if (
            /\b(change|edit|correct|update)\s+(my\s+)?(address|location)\b/i.test(lower)
        ) {

            checkoutFlow.step = "address";

            askCheckoutQuestion(
                "Please tell me your correct complete delivery address."
            );

            return;
        }


        if (
            /\b(yes|yeah|yep|ok|okay|confirm|confirmed|correct|place it|place my order|proceed)\b/i.test(lower)
        ) {

            await submitVoiceCheckoutOrder();

            return;
        }


        if (
            /\b(no|nope|not correct|wrong)\b/i.test(lower)
        ) {

            askCheckoutQuestion(
                "Which detail should I change: your name, phone number or delivery address?"
            );

            return;
        }


        askCheckoutQuestion(
            "Please say yes to place your order, or tell me which detail you want to change."
        );
    }
}


// ==================================================
// ORDER SUBMISSION
// ==================================================

async function placeOrderRequest(
    orderData,
    submitButton = null,
    fromVoice = false
) {

    if (orderSubmissionInProgress) return;

    orderSubmissionInProgress = true;

    if (submitButton) {

        submitButton.disabled = true;

        submitButton.textContent = "Placing your order...";
    }

    checkoutFeedback.textContent = "";

    try {

        const response = await fetch("/place_order", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.error ||
                result.message ||
                "Unable to place your order."
            );
        }

        const orderId = result.order_id || result.id || "";

        const total =
            result.total ??
            result.total_amount ??
            getCartTotal();

        const successMessage =

            `Your order has been placed successfully. ` +

            `Your order ID is ${orderId}. ` +

            `Your total amount is ${formatPrice(total)}. ` +

            "Thank you for ordering with Crave and Co.";

        checkoutFeedback.textContent = successMessage;

        showToast("Your order has been placed!");

        // Clear cart only after successful order submission.

        cart = [];

        pending = null;

        checkoutFlow = null;

        renderCart();

        checkoutForm.reset();

        if (fromVoice) {

            askCheckoutSuccess(successMessage);
        }

        setTimeout(() => {

            closeCheckout();

            checkoutFeedback.textContent = "";

        }, 4500);

    } catch (error) {

        console.error("Order error:", error);

        checkoutFeedback.textContent = error.message;

        if (fromVoice) {

            askCheckoutQuestion(
                `I could not place your order. ${error.message} Please say yes to try again, or cancel checkout.`
            );
        }

    } finally {

        orderSubmissionInProgress = false;

        if (submitButton) {

            submitButton.disabled = false;

            submitButton.textContent = "Place My Order →";
        }
    }
}


function askCheckoutSuccess(message) {

    isAssistantBusy = true;

    displayAssistantMessage(message, true, () => {

        isAssistantBusy = false;

        if (voiceModeActive) {

            updateAssistantStatus(
                "Order placed successfully",
                "Your order has been saved."
            );
        }
    });
}


async function submitVoiceCheckoutOrder() {

    if (!checkoutFlow || orderSubmissionInProgress) return;

    const orderData = {

        customer_name: checkoutFlow.customerName,

        phone_number: checkoutFlow.phoneNumber,

        address: checkoutFlow.address,

        items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity
        }))
    };

    await placeOrderRequest(orderData, null, true);
}


// ==================================================
// MANUAL CHECKOUT FORM
// ==================================================

checkoutForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (!cart.length) {

        showToast("Your cart is empty.");

        closeCheckout();

        return;
    }

    const customerName =
        customerNameInput.value.trim();

    const customerPhone =
        customerPhoneInput.value.replace(/\D/g, "");

    const customerAddress =
        customerAddressInput.value.trim();

    if (
        !customerName ||
        !/^\d{10}$/.test(customerPhone) ||
        !customerAddress
    ) {

        checkoutFeedback.textContent =
            "Please enter your name, valid 10 digit mobile number and delivery address.";

        return;
    }

    const orderData = {

        customer_name: customerName,

        phone_number: customerPhone,

        address: customerAddress,

        items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity
        }))
    };

    const submitButton =
        checkoutForm.querySelector('button[type="submit"]');

    await placeOrderRequest(
        orderData,
        submitButton,
        false
    );
});


// ==================================================
// PENDING CONFIRMATION UI
// ==================================================

function showPendingConfirmation(message) {

    pendingConfirmation.hidden = false;

    pendingText.textContent = message;
}


function hidePendingConfirmation() {

    pendingConfirmation.hidden = true;
}


function getReturnedItemId(data) {

    const returnedItem = data.item;

    if (
        returnedItem &&
        typeof returnedItem === "object"
    ) {

        return returnedItem.id ||
            returnedItem.item_id ||
            null;
    }

    return returnedItem || data.item_id || null;
}


// ==================================================
// HANDLE FLASK ASSISTANT RESPONSE
// ==================================================

function handleAssistantResponse(data) {

    const reply =
        data.reply ||
        data.message ||
        "Sorry, I could not understand your request.";

    if (data.pending !== undefined) {

        pending = data.pending;
    }

    // Checkout gets priority over old item confirmations.

    if (
        data.action === "open_checkout" ||
        data.action === "confirm_checkout"
    ) {

        startVoiceCheckout();

        return;
    }

    displayAssistantMessage(reply, true);

    const itemId = getReturnedItemId(data);

    switch (data.action) {

        case "greeting":

        case "clarify":

            hidePendingConfirmation();

            break;


        case "show_category":

            selectCategory(data.category || "All");

            document.getElementById("menu").scrollIntoView({
                behavior: "smooth"
            });

            break;


        case "show_cart":

            renderCart();

            openCart();

            break;


        case "show_total":

            renderCart();

            break;


        case "recommend":

            document.getElementById("menu").scrollIntoView({
                behavior: "smooth"
            });

            break;


        case "confirm_add":

        case "confirm_remove":

            showPendingConfirmation(reply);

            break;


        case "add_item":

            if (itemId) {

                addToCart(
                    itemId,
                    Number(data.quantity || 1)
                );

            } else {

                console.warn(
                    "Add item response has no item ID:",
                    data
                );
            }

            pending = null;

            hidePendingConfirmation();

            break;


        case "remove_item":

            if (itemId) {

                cart = cart.filter(
                    item => String(item.id) !== String(itemId)
                );

                renderCart();

                showToast("Item removed from cart.");
            }

            pending = null;

            hidePendingConfirmation();

            break;


        case "cancel_pending":

            pending = null;

            hidePendingConfirmation();

            break;


        default:

            console.log("Assistant action:", data.action);
    }
}


// ==================================================
// SEND MESSAGE TO FLASK
// ==================================================

async function sendAssistantMessage(message) {

    message = String(message || "").trim();

    if (!message) return;

    // During checkout, process the answer as checkout details.

    if (checkoutFlow && checkoutFlow.active) {

        if (orderSubmissionInProgress) {

            showToast("Your order is being submitted. Please wait.");

            return;
        }

        typedCommand.value = "";

        await handleCheckoutVoiceAnswer(message);

        return;
    }

    // Checkout command has priority over old item confirmation.

    if (isCheckoutCommand(message)) {

        startVoiceCheckout();

        return;
    }

    if (isAssistantBusy) {

        showToast("Please wait for the assistant's response.");

        return;
    }

    isAssistantBusy = true;

    displayAssistantMessage(message, false);

    updateAssistantStatus(
        "Understanding your request...",
        "Please wait while I process your command."
    );

    sendCommandBtn.disabled = true;

    try {

        const response = await fetch("/api/assistant", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: message,

                cart: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity
                })),

                pending: pending
            })
        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error ||
                data.message ||
                "Assistant request failed."
            );
        }

        handleAssistantResponse(data);

    } catch (error) {

        console.error("Assistant error:", error);

        displayAssistantMessage(
            "Sorry, something went wrong. Please try again.",
            true
        );

        updateAssistantStatus(
            "Something went wrong",
            "Please try your command again."
        );

    } finally {

        isAssistantBusy = false;

        sendCommandBtn.disabled = false;

        scheduleListening();
    }
}


// ==================================================
// SPEECH RECOGNITION
// ==================================================

function setupVoiceRecognition() {

    const SpeechRecognitionAPI =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {

        updateAssistantStatus(
            "Voice not supported",
            "Please use Google Chrome or Microsoft Edge. You can also type your answers."
        );

        showToast("Voice recognition requires Chrome or Edge.");

        return false;
    }

    if (recognition) return true;

    recognition = new SpeechRecognitionAPI();

    recognition.lang = "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.maxAlternatives = 1;


    recognition.onstart = () => {

        listening = true;

        finalTranscript = "";

        updateAssistantStatus(
            checkoutFlow
                ? "Listening for checkout details..."
                : "Listening...",

            "Speak naturally. I am listening to you."
        );

        assistantOrb.classList.add("listening");
    };


    recognition.onresult = event => {

        const result =
            event.results[event.results.length - 1];

        if (result && result.isFinal) {

            finalTranscript =
                result[0].transcript.trim();

            typedCommand.value = finalTranscript;
        }
    };


    recognition.onerror = event => {

        console.error(
            "Speech recognition error:",
            event.error
        );

        if (
            event.error === "not-allowed" ||
            event.error === "service-not-allowed"
        ) {

            voiceModeActive = false;

            updateMicButton();

            updateAssistantStatus(
                "Microphone permission needed",
                "Allow microphone access in Chrome and enable the voice assistant again."
            );

            showToast("Please allow microphone access.");

            return;
        }

        if (event.error === "audio-capture") {

            voiceModeActive = false;

            updateMicButton();

            updateAssistantStatus(
                "Microphone not found",
                "Check that your microphone is connected."
            );

            return;
        }

        if (event.error === "network") {

            updateAssistantStatus(
                "Connection problem",
                "Check your internet connection. I will try listening again."
            );
        }
    };


    recognition.onend = () => {

        listening = false;

        assistantOrb.classList.remove("listening");

        const recognizedText = finalTranscript.trim();

        finalTranscript = "";

        if (recognizedText && voiceModeActive) {

            typedCommand.value = "";

            sendAssistantMessage(recognizedText);

            return;
        }

        if (
            voiceModeActive &&
            !isAssistantBusy &&
            !isAssistantSpeaking
        ) {

            scheduleListening();
        }
    };

    return true;
}


// ==================================================
// START LISTENING
// ==================================================

function startListening() {

    if (
        !voiceModeActive ||
        listening ||
        isAssistantBusy ||
        isAssistantSpeaking
    ) return;

    if (!recognition && !setupVoiceRecognition()) {

        return;
    }

    try {

        recognition.start();

    } catch (error) {

        console.debug(
            "Recognition start:",
            error.message
        );

        scheduleListening();
    }
}


// ==================================================
// START / STOP VOICE MODE
// ==================================================

function startVoiceMode() {

    if (!setupVoiceRecognition()) return;

    voiceModeActive = true;

    updateMicButton();

    updateAssistantStatus(
        "Starting voice assistant...",
        "Please speak after the microphone becomes active."
    );

    startListening();
}


function stopVoiceMode() {

    voiceModeActive = false;

    clearTimeout(restartTimer);

    if (recognition && listening) {

        try {
            recognition.stop();
        } catch (error) {
            console.debug("Recognition stop:", error.message);
        }
    }

    if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();
    }

    listening = false;

    isAssistantSpeaking = false;

    isAssistantBusy = false;

    assistantOrb.classList.remove("listening");

    updateMicButton();

    updateAssistantStatus(
        "Voice assistant stopped",
        "Click Enable Voice Assistant once to start a continuous conversation."
    );
}


function toggleVoiceMode() {

    if (voiceModeActive) {

        stopVoiceMode();

    } else {

        startVoiceMode();
    }
}


// ==================================================
// EVENT LISTENERS
// ==================================================

// Add food to cart.

menuGrid.addEventListener("click", event => {

    const button = event.target.closest("[data-add]");

    if (!button) return;

    addToCart(button.dataset.add);
});


// Change cart quantity.

cartItems.addEventListener("click", event => {

    const button = event.target.closest("[data-qty]");

    if (!button) return;

    changeQuantity(
        button.dataset.qty,
        Number(button.dataset.change)
    );
});


// Category buttons.

document.getElementById("categoryTabs").addEventListener(
    "click",
    event => {

        const button = event.target.closest("[data-category]");

        if (!button) return;

        selectCategory(button.dataset.category);
    }
);


// Search food.

menuSearch.addEventListener("input", renderMenu);


// Open and close cart.

document.getElementById("cartOpenBtn").addEventListener(
    "click",
    openCart
);

document.getElementById("cartCloseBtn").addEventListener(
    "click",
    closeCart
);

drawerBackdrop.addEventListener(
    "click",
    closeCart
);


// Checkout button.

document.getElementById("checkoutBtn").addEventListener(
    "click",
    startVoiceCheckout
);

document.getElementById("checkoutCloseBtn").addEventListener(
    "click",
    closeCheckout
);


// Microphone button.

micBtn.addEventListener(
    "click",
    toggleVoiceMode
);


// Hero voice button.

document.getElementById("heroVoiceBtn").addEventListener(
    "click",
    () => {

        document.getElementById("how-it-works").scrollIntoView({
            behavior: "smooth"
        });

        micBtn.focus();
    }
);


// Bottom voice button.

document.getElementById("bottomVoiceBtn").addEventListener(
    "click",
    () => {

        document.getElementById("how-it-works").scrollIntoView({
            behavior: "smooth"
        });

        micBtn.focus();
    }
);


// Send typed command.

sendCommandBtn.addEventListener("click", () => {

    const message = typedCommand.value.trim();

    if (!message) {

        showToast("Please enter your command.");

        return;
    }

    typedCommand.value = "";

    sendAssistantMessage(message);
});


// Enter key sends command.

typedCommand.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        event.preventDefault();

        sendCommandBtn.click();
    }
});


// Quick prompts.

document.querySelectorAll("[data-prompt]").forEach(button => {

    button.addEventListener("click", () => {

        sendAssistantMessage(button.dataset.prompt);
    });
});


// Confirm assistant action.

document.getElementById("confirmActionBtn").addEventListener(
    "click",
    () => {

        if (!pending) {

            hidePendingConfirmation();

            return;
        }

        sendAssistantMessage("yes");
    }
);


// Cancel assistant action.

document.getElementById("cancelActionBtn").addEventListener(
    "click",
    () => {

        sendAssistantMessage("no");

        hidePendingConfirmation();
    }
);


// Escape key closes overlays.

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeCart();

        closeCheckout();
    }
});


// ==================================================
// INITIALIZE APPLICATION
// ==================================================

loadMenu();

renderCart();

updateAssistantStatus(
    "Voice assistant is OFF",
    "Click Enable Voice Assistant once to start talking."
);

updateMicButton();