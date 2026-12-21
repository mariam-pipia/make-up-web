const API_URL = (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api/products";

let products = [];

const containers = {
    "FOUNDATIONS": document.getElementById("foundation-products"),
    "CONCEALERS": document.getElementById("concealer-products"),
    "BLUSHES": document.getElementById("blush-products"),
    "BRONZERS": document.getElementById("bronzer-products"),
    "POWDERS": document.getElementById("powder-products"),
    "HIGHLIGHTERS": document.getElementById("highlighter-products")
};

const searchInput = document.getElementById("searchInput");
const sortPrice = document.getElementById("sortPrice");

let cart = readCart();

function getFilteredProducts() {
    const searchValue = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    let filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchValue) ||
        product.category.toLowerCase().includes(searchValue) ||
        product.id.toString().includes(searchValue)
    );

    if (sortPrice && sortPrice.value === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortPrice && sortPrice.value === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    return filteredProducts;
}

function productDetailsUrl(id) {
    return "product-details.html?id=" + encodeURIComponent(id);
}

function renderProducts(productList) {
    Object.values(containers).forEach(container => {
        if (container) {
            container.innerHTML = "";
        }
    });

    productList.forEach(product => {
        const container = containers[product.category];

        if (!container) return;

        const soldOut = LumeraStock.isOutOfStock(product);
        const name = escapeHtml(product.name);

        container.innerHTML += `
            <div class="product-card${soldOut ? " is-sold-out" : ""}" data-product-id="${product.id}">
                ${typeof LumeraWishlist !== "undefined" ? LumeraWishlist.buttonHTML(product.id) : ""}
                <a class="product-link" href="${productDetailsUrl(product.id)}">
                    <img src="${escapeHtml(product.image)}" alt="${name}" loading="lazy" width="200" height="260">
                </a>
                <h3><a class="product-link" href="${productDetailsUrl(product.id)}">${name}</a></h3>
                <p class="product-price">₾${product.price}</p>
                ${LumeraStock.badgeHTML(product)}

                <button class="add-cart" data-id="${product.id}" ${soldOut ? "disabled" : ""}>
                    <span>${soldOut ? "OUT OF STOCK" : "ADD TO CART"}</span>
                </button>
            </div>
        `;
    });

    Object.values(containers).forEach(container => {
        if (container && container.innerHTML === "") {
            container.innerHTML = "<p>No products found.</p>";
        }
    });
}

function searchProducts() {
    renderProducts(getFilteredProducts());
}

async function loadProducts() {
    Object.values(containers).forEach(container => {
        if (container) {
            container.innerHTML = "<p>Loading products...</p>";
        }
    });

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load products.");
        }

        const data = await response.json();

        products = data.map(product => ({
            ...product,
            id: Number(product.id),
            price: Number(product.price),
            category: product.category.toUpperCase().trim()
        }));

        renderProducts(getFilteredProducts());

    } catch (error) {
        console.error(error);

        Object.values(containers).forEach(container => {
            if (container) {
                container.innerHTML = "<p>Unable to load products. Please try again.</p>";
            }
        });
    }
}

function addToCart(id, button) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    cart = readCart();

    const existingProduct = cart.find(item => item.id === id);
    const limit = LumeraStock.limitFor(product);
    const inBag = existingProduct ? existingProduct.quantity : 0;

    if (inBag >= limit) {
        notifyLimit(product, limit);
        return;
    }

    if (existingProduct) {
        existingProduct.quantity++;
        existingProduct.stock = product.stock;
        existingProduct.price = product.price;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    localStorage.setItem("lumeraCart", JSON.stringify(cart));

    updateCartCount();

    button.classList.add("added");
    button.querySelector("span").textContent = "ADDED TO CART ✓";

    if (typeof Swal !== "undefined") {
        Swal.fire({
            title: "Added to Bag!",
            text: product.name + " has been added to your bag.",
            icon: "success",
            confirmButtonText: "CONTINUE SHOPPING",
            confirmButtonColor: "#c69a9a",
            background: "#fffaf9",
            color: "#5c4545",
            timer: 2500,
            showConfirmButton: false
        });
    }
}

function readCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("lumeraCart"));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function notifyLimit(product, limit) {
    const text = limit === 0
        ? product.name + " is out of stock."
        : "You already have the maximum available quantity of " + product.name + " in your bag.";

    if (typeof Swal !== "undefined") {
        Swal.fire({
            title: limit === 0 ? "Out of Stock" : "Maximum Reached",
            text: text,
            icon: "info",
            confirmButtonColor: "#c69a9a",
            background: "#fffaf9",
            color: "#5c4545"
        });
    } else {
        alert(text);
    }
}

function updateCartCount() {
    const cartIcon = document.querySelector(".cart-icon");

    if (!cartIcon) return;

    const count = cart.reduce((total, product) => {
        return total + product.quantity;
    }, 0);

    let badge = document.getElementById("cart-count");

    if (!badge) {
        badge = document.createElement("span");
        badge.id = "cart-count";
        cartIcon.appendChild(badge);
    }

    badge.textContent = count;
}

document.addEventListener("click", function(event) {
    const card = event.target.closest(".product-card[data-product-id]");

    if (!card || event.target.closest("a, button")) return;

    window.location.href = productDetailsUrl(card.dataset.productId);
});

document.addEventListener("click", function(event) {
    const button = event.target.closest(".add-cart");

    if (button) {
        const id = Number(button.dataset.id);
        addToCart(id, button);
    }
});

document.addEventListener("click", function(event) {
    const heart = event.target.closest(".wishlist-btn");

    if (!heart || typeof LumeraWishlist === "undefined") return;

    const product = products.find(item => item.id === Number(heart.dataset.id));

    if (product) {
        LumeraWishlist.toggle(product, heart);
    }
});

if (searchInput) {
    searchInput.addEventListener("input", searchProducts);
}

if (sortPrice) {
    sortPrice.addEventListener("change", function() {
        renderProducts(getFilteredProducts());
    });
}

const form = document.getElementById("newsletter-form");
const message = document.getElementById("message");

if (form && message) {
    form.addEventListener("submit", function(event) {
        event.preventDefault();
        message.textContent = "Thank you for subscribing!";
        form.reset();
    });
}

loadProducts();
updateCartCount();
