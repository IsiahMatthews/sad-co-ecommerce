// Product catalog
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

// Local storage key
const CART_STORAGE_KEY = "sad-co-cart";

// Load saved shopping cart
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

// Initialize shopping cart
let cart = loadCart();

// Save shopping cart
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
const productDetail = document.querySelector("#product-detail");

const cartToggle = document.querySelector("#cart-toggle");
const cartDrawer = document.querySelector("#cart-drawer");
const cartOverlay = document.querySelector("#cart-overlay");
const cartClose = document.querySelector("#cart-close");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const continueShopping = document.querySelector("#continue-shopping");

// Generate product size buttons
function generateSizeButtons(product) {
  return product.sizes.map(function (size) {
    return `
      <button class="size-btn" type="button">
        ${size}
      </button>
    `;
  }).join("");
}

// Render homepage products
function renderProducts() {
  if (!productGrid) {
    return;
  }

  productGrid.innerHTML = products.map(function (product) {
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

        <p>$${product.price.toFixed(2)}</p>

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

// Render individual product page
function renderProductDetail() {
  if (!productDetail) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("id"));

  const product = products.find(function (item) {
    return item.id === productId;
  });

  // Handle invalid product
  if (!product) {
    productDetail.innerHTML = `
      <div class="product-not-found">
        <h2>Product Not Found</h2>
        <p>The product you are looking for does not exist.</p>
        <a href="index.html#products">
          Return to Products
        </a>
      </div>
    `;

    return;
  }

  // Update browser tab title
  document.title = `${product.name} | S.A.D. Co.`;

  // Generate product information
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
        $${product.price.toFixed(2)}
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

// Open shopping cart
function openCart() {
  if (!cartDrawer || !cartOverlay) {
    return;
  }

  cartDrawer.classList.add("open");
  cartOverlay.classList.add("active");
  document.body.classList.add("cart-open");

  cartDrawer.setAttribute("aria-hidden", "false");
  cartDrawer.removeAttribute("inert");

  if (cartClose) {
    cartClose.focus();
  }
}

// Close shopping cart
function closeCart() {
  if (!cartDrawer || !cartOverlay) {
    return;
  }

  if (cartToggle) {
    cartToggle.focus();
  }

  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("active");
  document.body.classList.remove("cart-open");

  cartDrawer.setAttribute("aria-hidden", "true");
  cartDrawer.setAttribute("inert", "");
}

// Render shopping cart
function renderCart() {
  if (cartItems) {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <p>Your cart is currently empty.</p>
      `;
    } else {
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
  }

  // Calculate total quantity
  const totalQuantity = cart.reduce(function (total, item) {
    return total + item.quantity;
  }, 0);

  // Calculate subtotal
  const subtotal = cart.reduce(function (total, item) {
    return total + item.price * item.quantity;
  }, 0);

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (cartTotal) {
    cartTotal.textContent = `$${subtotal.toFixed(2)}`;
  }
}

// Reusable Add to Cart function
function addToCart(productId, selectedSize) {
  const product = products.find(function (item) {
    return item.id === productId;
  });

  if (!product || !product.sizes.includes(selectedSize)) {
    return false;
  }

  const existingItem = cart.find(function (item) {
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

// Product interaction event delegation
document.addEventListener("click", function (event) {

  // Product size selection
  const sizeButton = event.target.closest(".size-btn");

  if (sizeButton) {
    const siblingButtons =
      sizeButton.parentElement.querySelectorAll(".size-btn");

    siblingButtons.forEach(function (button) {
      button.classList.remove("selected");
    });

    sizeButton.classList.add("selected");
    return;
  }

  // Add product to cart
  const addButton = event.target.closest(".add-to-cart");

  if (addButton) {
    const productCard = addButton.closest("[data-id]");

    if (!productCard) {
      return;
    }

    const productId = Number(productCard.dataset.id);

    const selectedSize = productCard.querySelector(
      ".size-btn.selected"
    );

    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }

    const added = addToCart(
      productId,
      selectedSize.textContent.trim()
    );

    if (!added) {
      return;
    }

    addButton.textContent = "Added";
    addButton.style.backgroundColor = "#2e7d32";

    setTimeout(function () {
      addButton.textContent = "Add to Cart";
      addButton.style.backgroundColor = "";
    }, 1500);
  }
});

// Cart event listeners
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

// Close cart with Escape key
document.addEventListener("keydown", function (event) {
  if (
    event.key === "Escape" &&
    cartDrawer &&
    cartDrawer.classList.contains("open")
  ) {
    closeCart();
  }
});

// Remove products from cart
if (cartItems) {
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

      saveCart();
      renderCart();
    }
  });
}

// Shop Collection button
const shopButton = document.querySelector("main > section button");
const productsSection = document.querySelector("#products");

if (shopButton && productsSection) {
  shopButton.addEventListener("click", function () {
    productsSection.scrollIntoView({
      behavior: "smooth"
    });
  });
}

// Initialize website
renderProducts();
renderProductDetail();
renderCart();

// Restore cart when returning through browser history
window.addEventListener("pageshow", function () {
  cart = loadCart();
  renderCart();
});