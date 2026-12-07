const products = [
  {
    id: 1,
    name: "Classic Tee",
    price: 28,
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: 2,
    name: "Growth Sweatshirt",
    price: 48,
    sizes: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: 3,
    name: "Discipline Hat",
    price: 22,
    sizes: ["S", "M", "L"]
  }
];

// Day 14: Local storage key
const CART_STORAGE_KEY = "sad-co-cart";

// Day 14: Retrieve saved shopping cart
function loadCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) {
      return [];
    }

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) {
      return [];
    }

    return parsedCart.filter(function (item) {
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

// Day 14: Initialize cart with saved data
let cart = loadCart();

// Day 14: Save shopping cart
function saveCart() {
  try {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(cart)
    );
  } catch (error) {
    console.error("Unable to save shopping cart:", error);
  }
}

// DOM elements
const productGrid = document.querySelector(".product-grid");
const cartToggle = document.querySelector("#cart-toggle");
const cartDrawer = document.querySelector("#cart-drawer");
const cartOverlay = document.querySelector("#cart-overlay");
const cartClose = document.querySelector("#cart-close");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const continueShopping = document.querySelector("#continue-shopping");

// Generate product cards
const cardsHTML = products.map(function (product) {
  const sizeButtonsHTML = product.sizes.map(function (size) {
    return `<button class="size-btn">${size}</button>`;
  }).join("");

  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-image"></div>
      <h3>${product.name}</h3>
      <p>$${product.price}</p>

      <div class="size-selector">
        ${sizeButtonsHTML}
      </div>

      <button class="add-to-cart">
        Add to Cart
      </button>
    </div>
  `;
}).join("");

productGrid.innerHTML = cardsHTML;

// Open shopping cart
function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("active");
  document.body.classList.add("cart-open");

  cartDrawer.setAttribute("aria-hidden", "false");
  cartDrawer.removeAttribute("inert");

  cartClose.focus();
}

// Close shopping cart
function closeCart() {
  cartToggle.focus();

  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("active");
  document.body.classList.remove("cart-open");

  cartDrawer.setAttribute("aria-hidden", "true");
  cartDrawer.setAttribute("inert", "");
}

// Cart event listeners
cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
continueShopping.addEventListener("click", closeCart);

// Close cart with Escape key
document.addEventListener("keydown", function (event) {
  if (
    event.key === "Escape" &&
    cartDrawer.classList.contains("open")
  ) {
    closeCart();
  }
});

// Render shopping cart
function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <p>Your cart is currently empty.</p>
    `;
  } else {
    cartItems.innerHTML = "";

    cart.forEach(function (item, index) {
      const cartItem = document.createElement("div");
      cartItem.className = "cart-item";

      const name = document.createElement("h3");
      name.textContent = item.name;

      const size = document.createElement("p");
      size.textContent = `Size: ${item.size}`;

      const quantity = document.createElement("p");
      quantity.textContent = `Quantity: ${item.quantity}`;

      const price = document.createElement("p");
      price.textContent =
        `$${(item.price * item.quantity).toFixed(2)}`;

      const removeButton = document.createElement("button");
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

  // Calculate total quantity
  const totalQuantity = cart.reduce(function (total, item) {
    return total + item.quantity;
  }, 0);

  // Calculate subtotal
  const subtotal = cart.reduce(function (total, item) {
    return total + item.price * item.quantity;
  }, 0);

  // Update cart display
  cartCount.textContent = totalQuantity;
  cartTotal.textContent = `$${subtotal.toFixed(2)}`;
}

// Add products to cart
const cartButtons = document.querySelectorAll(".add-to-cart");

cartButtons.forEach(function (button) {
  button.addEventListener("click", function () {

    const productCard = button.closest(".product-card");
    const productId = Number(productCard.dataset.id);

    const selectedSize = productCard.querySelector(
      ".size-btn.selected"
    );

    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }

    const product = products.find(function (item) {
      return item.id === productId;
    });

    if (!product) {
      return;
    }

    const existingItem = cart.find(function (item) {
      return (
        item.id === productId &&
        item.size === selectedSize.textContent
      );
    });

    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        size: selectedSize.textContent,
        quantity: 1
      });
    }

    // Day 14: Save updated cart
    saveCart();

    // Update shopping cart
    renderCart();

    // Visual confirmation
    button.textContent = "Added";
    button.style.backgroundColor = "#2e7d32";

    setTimeout(function () {
      button.textContent = "Add to Cart";
      button.style.backgroundColor = "";
    }, 1500);
  });
});

// Remove products from cart
cartItems.addEventListener("click", function (event) {
  const removeButton = event.target.closest(".remove-item");

  if (!removeButton) {
    return;
  }

  const index = Number(removeButton.dataset.index);

  if (
    Number.isInteger(index) &&
    index >= 0 &&
    index < cart.length
  ) {
    cart.splice(index, 1);

    // Day 14: Save updated cart after removal
    saveCart();

    renderCart();
  }
});

// Product size selection
const sizeButtons = document.querySelectorAll(".size-btn");

sizeButtons.forEach(function (button) {
  button.addEventListener("click", function () {

    const siblingButtons = button.parentElement.querySelectorAll(
      ".size-btn"
    );

    siblingButtons.forEach(function (sibling) {
      sibling.classList.remove("selected");
    });

    button.classList.add("selected");
  });
});

// Shop Collection button
const shopButton = document.querySelector("main > section button");

shopButton.addEventListener("click", function () {
  document.querySelector("#products").scrollIntoView({
    behavior: "smooth"
  });
});

// Initialize shopping cart
renderCart();