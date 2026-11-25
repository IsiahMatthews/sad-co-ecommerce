const products = [
    { id: 1, name: "Classic Tee", price: 28, sizes: ["S", "M", "L", "XL", "XXL"] },
    { id: 2, name: "Growth Sweatshirt", price: 48, sizes: ["S", "M", "L", "XL", "XXL"] },
    { id: 3, name: "Discipline Hat", price: 22, sizes: ["S", "M", "L"] },
];

const productGrid = document.querySelector(".product-grid");

const cardsHTML = products.map(function (product) {
    const sizeButtonsHTML = product.sizes.map(function (size) {
        return `<button class="size-btn">${size}</button>`;
    }).join("");

    return `
        <div class="product-card">
            <div class="product-image"></div>
            <h3>${product.name}</h3>
            <p>$${product.price}</p>
            <div class="size-selector">
                ${sizeButtonsHTML}
            </div>
            <button class="add-to-cart">Add to Cart</button>
        </div>
    `;
}).join("");

productGrid.innerHTML = cardsHTML;

const cartButtons = document.querySelectorAll(".add-to-cart");
cartButtons.forEach(function (button) {
    button.addEventListener("click", function(){
        button.textContent = "Added";
        button.style.backgroundColor = "#2e7d32"

        setTimeout(function () {
            button.textContent = "Add to Cart";
            button.style.backgroundColor = "";
        }, 1500);
    });
});

const sizeButtons = document.querySelectorAll(".size-btn");

sizeButtons.forEach(function (button){
    button.addEventListener("click", function () {
        const siblingButtons = button.parentElement.querySelectorAll(".size-btn");
        
        siblingButtons.forEach(function (sibling) {
            sibling.classList.remove("selected");
        });
        
        button.classList.add("selected");
    });
});

const shopButton = document.querySelector("button");
shopButton.addEventListener("click", function () {
    document.querySelector("#products").scrollIntoView({ behavior: "smooth"});
});
