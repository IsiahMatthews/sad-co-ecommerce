// Product Catalog

const products = [
    {
        id: 1,
        name: "Classic Tee",
        price: 28,
        description:
            "An everyday essential designed around simplicity, comfort, and self-awareness.",
        sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
        id: 2,
        name: "Growth Sweatshirt",
        price: 48,
        description:
            "A versatile sweatshirt representing consistency, personal growth, and becoming better every day.",
        sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
        id: 3,
        name: "Discipline Hat",
        price: 22,
        description:
            "A minimalist everyday hat inspired by discipline, focus, and intentional living.",
        sizes: ["OS"]
    }
];

// Application Constants

const CART_STORAGE_KEY = "sad-co-cart";
const SHIPPING_COST = 5.99;

// Load Cart

function loadCart() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

        if (!savedCart) return [];

        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) return [];

        return parsedCart.filter(function(item) {
            return (
                item &&
                typeof item.id === "number" &&
                typeof item.name === "string" &&
                typeof item.size === "string" &&
                Number.isFinite(item.price) &&
                item.price >= 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        });

    } catch (error) {
        console.error("Unable to load shopping cart:", error);
        return [];
    }
}

let cart = loadCart();
let orderCompleted = false;

// Save Cart

function saveCart() {
    try {
        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

        return true;

    } catch (error) {
        console.error("Unable to save shopping cart:", error);
        return false;
    }
}

// DOM Elements

const productGrid = document.querySelector(".product-grid");
const productDetail = document.querySelector("#product-detail");

const cartToggle = document.querySelector("#cart-toggle");
const cartDrawer = document.querySelector("#cart-drawer");
const cartOverlay = document.querySelector("#cart-overlay");
const cartClose = document.querySelector("#cart-close");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");

const continueShopping =
    document.querySelector("#continue-shopping");

const checkoutContent =
    document.querySelector("#checkout-content");

const checkoutEmpty =
    document.querySelector("#checkout-empty");

const checkoutForm =
    document.querySelector("#checkout-form");

const checkoutItems =
    document.querySelector("#checkout-items");

const checkoutSubtotal =
    document.querySelector("#checkout-subtotal");

const checkoutShipping =
    document.querySelector("#checkout-shipping");

const checkoutTotal =
    document.querySelector("#checkout-total");

const orderConfirmation =
    document.querySelector("#order-confirmation");

const confirmationMessage =
    document.querySelector("#confirmation-message");

// Currency Formatting

function formatCurrency(amount) {
    return amount.toLocaleString("en-US", {
        style: "currency",
        currency: "USD"
    });
}

// Cart Calculations

function calculateSubtotal() {
    return cart.reduce(function(total, item) {
        return total + item.price * item.quantity;
    }, 0);
}

function calculateShipping() {
    return cart.length > 0 ? SHIPPING_COST : 0;
}

function calculateTotal() {
    return calculateSubtotal() + calculateShipping();
}

// Generate Size Buttons

function generateSizeButtons(product) {
    return product.sizes.map(function(size) {
        return `
            <button
                class="size-btn"
                type="button"
                aria-pressed="false"
            >
                ${size}
            </button>
        `;
    }).join("");
}

// Render Homepage Products

function renderProducts() {
    if (!productGrid) return;

    productGrid.innerHTML = products.map(function(product) {
        return `
            <div class="product-card" data-id="${product.id}">

                <a
                    href="product.html?id=${product.id}"
                    class="product-link"
                    aria-label="View ${product.name}"
                >
                    <div class="product-image"></div>
                    <h3>${product.name}</h3>
                </a>

                <p>${formatCurrency(product.price)}</p>

                <div class="size-selector">
                    ${generateSizeButtons(product)}
                </div>

                <button class="add-to-cart" type="button">
                    Add to Cart
                </button>

                <a
                    href="product.html?id=${product.id}"
                    class="view-product"
                >
                    View Details
                </a>

            </div>
        `;
    }).join("");
}

// Render Individual Product

function renderProductDetail() {
    if (!productDetail) return;

    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get("id"));

    const product = products.find(function(item) {
        return item.id === productId;
    });

    if (!product) {
        productDetail.innerHTML = `
            <div class="product-not-found">
                <h2>Product Not Found</h2>

                <p>
                    The product you are looking for does not exist.
                </p>

                <a href="index.html#products">
                    Return to Products
                </a>
            </div>
        `;

        return;
    }

    document.title = `${product.name} | S.A.D. Co.`;

    productDetail.innerHTML = `
        <div
            class="product-detail-image"
            aria-hidden="true"
        ></div>

        <div
            class="product-detail-info product-card"
            data-id="${product.id}"
        >
            <h2>${product.name}</h2>

            <p class="product-detail-price">
                ${formatCurrency(product.price)}
            </p>

            <p class="product-description">
                ${product.description}
            </p>

            <h3>Select Size</h3>

            <div class="size-selector">
                ${generateSizeButtons(product)}
            </div>

            <button class="add-to-cart" type="button">
                Add to Cart
            </button>
        </div>
    `;
}

// Open Shopping Cart

function openCart() {
    if (!cartDrawer || !cartOverlay) return;

    cartDrawer.classList.add("open");
    cartOverlay.classList.add("active");

    document.body.classList.add("cart-open");

    cartDrawer.setAttribute("aria-hidden", "false");
    cartDrawer.removeAttribute("inert");

    if (cartClose) {
        cartClose.focus();
    }
}

// Close Shopping Cart

function closeCart() {
    if (!cartDrawer || !cartOverlay) return;

    if (cartToggle) {
        cartToggle.focus();
    }

    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("active");

    document.body.classList.remove("cart-open");

    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.setAttribute("inert", "");
}

// Create Checkout Link

function createCheckoutLink() {
    const cartFooter = document.querySelector(".cart-footer");

    if (!cartFooter) return;

    if (document.querySelector("#checkout-link")) return;

    const checkoutLink = document.createElement("a");

    checkoutLink.id = "checkout-link";
    checkoutLink.className = "checkout-link";
    checkoutLink.href = "checkout.html";
    checkoutLink.textContent = "Proceed to Checkout";

    cartFooter.insertBefore(
        checkoutLink,
        continueShopping
    );
}

// Render Shopping Cart

function renderCart() {
    if (cartItems) {
        cartItems.innerHTML = "";

        if (cart.length === 0) {
            cartItems.innerHTML =
                "<p>Your cart is currently empty.</p>";

        } else {
            cart.forEach(function(item, index) {

                const cartItem = document.createElement("div");
                cartItem.className = "cart-item";

                const name = document.createElement("h3");
                name.textContent = item.name;

                const size = document.createElement("p");
                size.textContent = `Size: ${item.size}`;

                const quantity = document.createElement("p");
                quantity.textContent =
                    `Quantity: ${item.quantity}`;

                const price = document.createElement("p");
                price.textContent = formatCurrency(
                    item.price * item.quantity
                );

                const removeButton =
                    document.createElement("button");

                removeButton.className = "remove-item";
                removeButton.dataset.index = index;
                removeButton.type = "button";
                removeButton.textContent = "Remove";

                cartItem.append(
                    name,
                    size,
                    quantity,
                    price,
                    removeButton
                );

                cartItems.appendChild(cartItem);
            });
        }
    }

    const totalQuantity = cart.reduce(function(total, item) {
        return total + item.quantity;
    }, 0);

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    if (cartTotal) {
        cartTotal.textContent = formatCurrency(
            calculateSubtotal()
        );
    }

    const checkoutLink =
        document.querySelector("#checkout-link");

    if (checkoutLink) {
        checkoutLink.hidden = cart.length === 0;
    }

    renderCheckout();
}

// Add Product to Cart

function addToCart(productId, selectedSize) {
    const product = products.find(function(item) {
        return item.id === productId;
    });

    if (!product || !product.sizes.includes(selectedSize)) {
        return false;
    }

    const existingItem = cart.find(function(item) {
        return (
            item.id === productId &&
            item.size === selectedSize
        );
    });

    if (existingItem) {
        existingItem.quantity++;

    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            size: selectedSize,
            quantity: 1
        });
    }

    saveCart();
    renderCart();

    return true;
}

// Render Checkout Page

function renderCheckout() {
    if (!checkoutContent || !checkoutEmpty) return;

    if (orderCompleted) return;

    if (cart.length === 0) {
        checkoutContent.hidden = true;
        checkoutEmpty.hidden = false;
        return;
    }

    checkoutContent.hidden = false;
    checkoutEmpty.hidden = true;

    checkoutItems.innerHTML = "";

    cart.forEach(function(item) {

        const orderItem = document.createElement("div");
        orderItem.className = "checkout-item";

        const details = document.createElement("div");

        const name = document.createElement("h4");
        name.textContent = item.name;

        const size = document.createElement("p");
        size.textContent = `Size: ${item.size}`;

        const quantity = document.createElement("p");
        quantity.textContent = `Quantity: ${item.quantity}`;

        const price = document.createElement("strong");

        price.textContent = formatCurrency(
            item.price * item.quantity
        );

        details.append(name, size, quantity);
        orderItem.append(details, price);

        checkoutItems.appendChild(orderItem);
    });

    checkoutSubtotal.textContent =
        formatCurrency(calculateSubtotal());

    checkoutShipping.textContent =
        formatCurrency(calculateShipping());

    checkoutTotal.textContent =
        formatCurrency(calculateTotal());
}

// Handle Checkout Submission

function handleCheckout(event) {
    event.preventDefault();

    if (orderCompleted) return;

    if (cart.length === 0) {
        renderCheckout();
        return;
    }

    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    const formData = new FormData(checkoutForm);

    const fullName = formData.get("fullName").trim();

    const requiredFields = [
        "fullName",
        "email",
        "address",
        "city",
        "state",
        "zip"
    ];

    const hasEmptyField = requiredFields.some(function(field) {
        return !String(formData.get(field) || "").trim();
    });

    if (hasEmptyField) {
        alert("Please complete all required fields.");
        return;
    }

    const orderTotal = calculateTotal();

    const previousCart = cart;

    cart = [];

    if (!saveCart()) {
        cart = previousCart;

        alert(
            "Unable to complete checkout. Please try again."
        );

        return;
    }

    orderCompleted = true;

    checkoutForm.reset();

    checkoutContent.hidden = true;
    checkoutEmpty.hidden = true;

    confirmationMessage.textContent =
        `Thank you, ${fullName}! Your order total was ` +
        `${formatCurrency(orderTotal)}.`;

    orderConfirmation.hidden = false;

    renderCart();

    if (cartDrawer && cartDrawer.classList.contains("open")) {
        closeCart();
    }

    orderConfirmation.focus();
}

// Product Interaction Events

document.addEventListener("click", function(event) {

    const sizeButton = event.target.closest(".size-btn");

    if (sizeButton) {
        const siblingButtons =
            sizeButton.parentElement.querySelectorAll(".size-btn");

        siblingButtons.forEach(function(button) {
            button.classList.remove("selected");
            button.setAttribute("aria-pressed", "false");
        });

        sizeButton.classList.add("selected");
        sizeButton.setAttribute("aria-pressed", "true");

        return;
    }

    const addButton = event.target.closest(".add-to-cart");

    if (addButton) {
        const productCard = addButton.closest("[data-id]");

        if (!productCard) return;

        const productId = Number(productCard.dataset.id);

        const selectedSize =
            productCard.querySelector(".size-btn.selected");

        if (!selectedSize) {
            alert("Please select a size first.");
            return;
        }

        const added = addToCart(
            productId,
            selectedSize.textContent.trim()
        );

        if (!added) return;

        addButton.textContent = "Added";
        addButton.style.backgroundColor = "#2e7d32";

        setTimeout(function() {
            addButton.textContent = "Add to Cart";
            addButton.style.backgroundColor = "";
        }, 1500);
    }
});

// Cart Event Listeners

if (cartToggle) {
    cartToggle.addEventListener("click", openCart);
}

if (cartClose) {
    cartClose.addEventListener("click", closeCart);
}

if (cartOverlay) {
    cartOverlay.addEventListener("click", closeCart);
}

if (continueShopping) {
    continueShopping.addEventListener("click", closeCart);
}

// Keyboard Controls

document.addEventListener("keydown", function(event) {
    if (
        event.key === "Escape" &&
        cartDrawer &&
        cartDrawer.classList.contains("open")
    ) {
        closeCart();
    }
});

// Remove Cart Items

if (cartItems) {
    cartItems.addEventListener("click", function(event) {

        const removeButton =
            event.target.closest(".remove-item");

        if (!removeButton) return;

        const index = Number(removeButton.dataset.index);

        if (
            Number.isInteger(index) &&
            index >= 0 &&
            index < cart.length
        ) {
            cart.splice(index, 1);

            saveCart();
            renderCart();
        }
    });
}

// Homepage Shop Button

const shopButton =
    document.querySelector("main > section button");

const productsSection =
    document.querySelector("#products");

if (shopButton && productsSection) {
    shopButton.addEventListener("click", function() {
        productsSection.scrollIntoView({
            behavior: "smooth"
        });
    });
}

// Checkout Event Listener

if (checkoutForm) {
    checkoutForm.addEventListener("submit", handleCheckout);
}

// Initialize Application

createCheckoutLink();
renderProducts();
renderProductDetail();
renderCart();

// Restore Cart During Page Navigation

window.addEventListener("pageshow", function() {
    cart = loadCart();
    renderCart();
});

// Contact Form Elements

const contactForm =
    document.querySelector("#contact-form");

const contactMessage =
    document.querySelector("#contact-message");

const messageCount =
    document.querySelector("#message-count");

const contactSuccess =
    document.querySelector("#contact-success");

const CONTACT_MESSAGE_LIMIT = 500;

// Required Contact Fields

const contactRequiredFields = [
    "contact-name",
    "contact-email",
    "contact-inquiry",
    "contact-subject",
    "contact-message"
];

// Display Contact Form Errors

function showContactError(field, message) {

    const errorElement =
        document.getElementById(`${field.id}-error`);

    field.classList.add("input-error");
    field.setAttribute("aria-invalid", "true");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

// Clear Contact Form Errors

function clearContactError(field) {

    const errorElement =
        document.getElementById(`${field.id}-error`);

    field.classList.remove("input-error");
    field.removeAttribute("aria-invalid");

    if (errorElement) {
        errorElement.textContent = "";
    }
}

// Validate Individual Contact Fields

function validateContactField(field) {

    const value = field.value.trim();

    clearContactError(field);

    // Make sure required fields are not empty

    if (!value) {

        showContactError(
            field,
            "This field is required."
        );

        return false;
    }

    // Validate the customer's email address

    if (
        field.id === "contact-email" &&
        field.validity.typeMismatch
    ) {

        showContactError(
            field,
            "Please enter a valid email address."
        );

        return false;
    }

    // Check the message character limit

    if (
        field.id === "contact-message" &&
        field.value.length > CONTACT_MESSAGE_LIMIT
    ) {

        showContactError(
            field,
            "Your message cannot exceed 500 characters."
        );

        return false;
    }

    return true;
}

// Update Message Character Count

function updateMessageCount() {

    if (!contactMessage || !messageCount) return;

    const currentLength = contactMessage.value.length;

    messageCount.textContent =
        `${currentLength} / ${CONTACT_MESSAGE_LIMIT}`;

    messageCount.classList.toggle(
        "character-limit",
        currentLength >= CONTACT_MESSAGE_LIMIT
    );
}

// Validate the Entire Contact Form

function validateContactForm() {

    let isValid = true;
    let firstInvalidField = null;

    contactRequiredFields.forEach(function(fieldId) {

        const field = document.getElementById(fieldId);

        if (!field) return;

        if (!validateContactField(field)) {

            isValid = false;

            if (!firstInvalidField) {
                firstInvalidField = field;
            }
        }
    });

    // Move focus to the first field that needs correction

    if (firstInvalidField) {
        firstInvalidField.focus();
    }

    return isValid;
}

// Handle Contact Form Submission

function handleContactSubmission(event) {

    event.preventDefault();

    contactSuccess.hidden = true;

    // Stop submission if any fields are invalid

    if (!validateContactForm()) return;

    const formData = new FormData(contactForm);

    // Organize the form information into an object

    const inquiry = {
        fullName: formData.get("fullName").trim(),
        email: formData.get("email").trim(),
        orderNumber: formData.get("orderNumber").trim(),
        inquiryType: formData.get("inquiryType"),
        subject: formData.get("subject").trim(),
        message: formData.get("message").trim(),
        submittedAt: new Date().toISOString()
    };

    // Simulate a successful submission without sending data

    contactSuccess.textContent =
        `Thank you, ${inquiry.fullName}! ` +
        "Your demonstration message was submitted successfully. " +
        "No actual message was sent.";

    contactSuccess.hidden = false;

    // Reset the form and character counter

    contactForm.reset();

    contactRequiredFields.forEach(function(fieldId) {

        const field = document.getElementById(fieldId);

        if (field) {
            clearContactError(field);
        }
    });

    updateMessageCount();
}

// Initialize Contact Form Functionality

if (contactForm) {

    contactForm.addEventListener(
        "submit",
        handleContactSubmission
    );

    // Revalidate fields when the user corrects an error

    contactRequiredFields.forEach(function(fieldId) {

        const field = document.getElementById(fieldId);

        if (!field) return;

        const eventType =
            field.tagName === "SELECT" ? "change" : "input";

        field.addEventListener(eventType, function() {

            if (field.classList.contains("input-error")) {
                validateContactField(field);
            }

            contactSuccess.hidden = true;
        });
    });

    // Update the character counter while typing

    if (contactMessage) {

        contactMessage.addEventListener(
            "input",
            updateMessageCount
        );
    }

    updateMessageCount();
}