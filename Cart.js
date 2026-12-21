const STORAGE_KEY = "lumeraCart";
const CURRENCY = "₾";
const SHIPPING_COST = 10;
const FREE_SHIPPING_FROM = 150;
const MAX_QUANTITY = 99;

const API_BASE = window.LumeraAuth
    ? window.LumeraAuth.apiUrl("")
    : (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api";

const API_URL = API_BASE + "/orders";


const cartLayout = document.getElementById("cart-layout");
const emptyCart = document.getElementById("empty-cart");
const cartItemsBox = document.getElementById("cart-items");
const pageSubtitle = document.getElementById("page-subtitle");

const subtotalEl = document.getElementById("subtotal");
const shippingEl = document.getElementById("shipping");
const totalEl = document.getElementById("total");

const shippingMessage = document.getElementById("shipping-message");
const progressFill = document.getElementById("progress-fill");

const checkoutBtn = document.getElementById("checkout-btn");
const clearBtn = document.getElementById("clear-btn");

const cartNotice = document.getElementById("cart-notice");

const modal = document.getElementById("modal");
const modalContent = document.getElementById("modal-content");


function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (!Array.isArray(saved)) return [];

        return saved.filter(item =>
            item &&
            typeof item.id === "number" &&
            Number(item.price) >= 0 &&
            Number(item.quantity) > 0
        );
    } catch (error) {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

let cart = loadCart();


function formatPrice(amount) {
    const text = Number.isInteger(amount)
        ? amount
        : amount.toFixed(2);

    return CURRENCY + text;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function escapeAttribute(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function toTitleCase(text) {
    return String(text || "")
        .toLowerCase()
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

function flash(element) {
    element.classList.remove("flash");
    void element.offsetWidth;
    element.classList.add("flash");
}


function limitFor(item) {
    return window.LumeraStock ? LumeraStock.limitFor(item) : MAX_QUANTITY;
}

function isUnavailable(item) {
    return Boolean(item.unavailable) || Boolean(window.LumeraStock && LumeraStock.isOutOfStock(item));
}

function showCartNotice(messages) {
    if (!cartNotice) return;

    cartNotice.innerHTML = messages.map(text => `<p>${escapeHtml(text)}</p>`).join("");
    cartNotice.hidden = messages.length === 0;
}

async function syncWithCatalog() {
    if (cart.length === 0) return;

    let products;

    try {
        const response = await fetch(API_BASE + "/products", { cache: "no-store" });

        if (!response.ok) return;

        products = await response.json();
    } catch (error) {
        return;
    }

    const byId = new Map(products.map(product => [Number(product.id), product]));
    const messages = [];

    cart = loadCart();

    cart.forEach(item => {
        const product = byId.get(item.id);

        if (!product) {
            item.unavailable = true;
            messages.push(`${item.name} is no longer available. Please remove it from your bag.`);
            return;
        }

        item.unavailable = false;
        item.name = product.name;
        item.image = product.image;
        item.category = String(product.category || "").toUpperCase().trim();
        item.stock = product.stock;

        if (Number(item.price) !== Number(product.price)) {
            messages.push(`The price of ${product.name} has changed to ${formatPrice(Number(product.price))}.`);
            item.price = Number(product.price);
        }

        const limit = limitFor(item);

        if (limit === 0) {
            messages.push(`${product.name} is out of stock. Please remove it from your bag.`);
        } else if (item.quantity > limit) {
            item.quantity = limit;
            messages.push(`Only ${limit} of ${product.name} available, so we updated your bag.`);
        }
    });

    saveCart();
    render();
    showCartNotice(messages);
}

function getSubtotal() {
    return cart.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
    );
}

function getItemCount() {
    return cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );
}

function getShipping(subtotal) {
    if (subtotal === 0) return 0;

    return subtotal >= FREE_SHIPPING_FROM
        ? 0
        : SHIPPING_COST;
}


function updateCartCount() {
    const cartIcon = document.querySelector(".cart-icon");

    if (!cartIcon) return;

    let badge = document.getElementById("cart-count");

    if (!badge) {
        badge = document.createElement("span");
        badge.id = "cart-count";
        cartIcon.appendChild(badge);
    }

    const count = getItemCount();

    if (badge.textContent !== String(count)) {
        badge.classList.remove("bump");
        void badge.offsetWidth;
        badge.classList.add("bump");
    }

    badge.textContent = count;
}


function renderItems() {
    cartItemsBox.innerHTML = cart.map(item => `
        <article class="cart-item" data-id="${item.id}">
            <div class="item-image">
                <img
                    src="${escapeHtml(item.image || "")}"
                    alt="${escapeHtml(item.name)}"
                    onerror="this.style.opacity='0'"
                >
            </div>

            <div class="item-info">
                <h3 class="item-name">
                    ${escapeHtml(item.name)}
                </h3>

                <p class="item-category">
                    ${escapeHtml(toTitleCase(item.category))}
                </p>

                <p class="item-price">
                    ${formatPrice(Number(item.price))}
                </p>

                ${isUnavailable(item)
                    ? `<p class="item-stock is-out">${item.unavailable ? "No longer available" : "Out of stock"}</p>`
                    : (window.LumeraStock && LumeraStock.label(item)
                        ? `<p class="item-stock">${escapeHtml(LumeraStock.label(item))}</p>`
                        : "")}

                <button
                    class="remove-btn"
                    type="button"
                    data-action="remove"
                >
                    Remove
                </button>
            </div>

            <div class="qty" role="group">
                <button
                    type="button"
                    data-action="decrease"
                    ${item.quantity <= 1 ? "disabled" : ""}
                >
                    −
                </button>

                <span aria-live="polite">
                    ${item.quantity}
                </span>

                <button
                    type="button"
                    data-action="increase"
                    ${item.quantity >= limitFor(item) ? "disabled" : ""}
                >
                    +
                </button>
            </div>

            <p class="line-total">
                ${formatPrice(Number(item.price) * item.quantity)}
            </p>
        </article>
    `).join("");
}


function renderSummary() {
    const subtotal = getSubtotal();
    const shipping = getShipping(subtotal);
    const total = subtotal + shipping;

    subtotalEl.textContent = formatPrice(subtotal);

    shippingEl.textContent = shipping === 0
        ? "Free"
        : formatPrice(shipping);

    totalEl.textContent = formatPrice(total);

    flash(totalEl);

    const percent = Math.min(
        100,
        (subtotal / FREE_SHIPPING_FROM) * 100
    );

    progressFill.style.width = percent + "%";

    if (subtotal >= FREE_SHIPPING_FROM) {
        shippingMessage.textContent =
            "You've unlocked free shipping.";
    } else {
        shippingMessage.textContent =
            "Add " +
            formatPrice(FREE_SHIPPING_FROM - subtotal) +
            " more for free shipping.";
    }
}


function render() {
    const hasItems = cart.length > 0;

    cartLayout.hidden = !hasItems;
    emptyCart.hidden = hasItems;

    if (hasItems) {
        const count = getItemCount();

        pageSubtitle.textContent =
            count + (count === 1 ? " item" : " items") +
            " in your bag";

        renderItems();
        renderSummary();

        const blocked = cart.some(isUnavailable);
        checkoutBtn.disabled = blocked;
        checkoutBtn.title = blocked ? "Remove unavailable products to continue" : "";
    } else {
        pageSubtitle.textContent = "";
    }

    updateCartCount();
}


function changeQuantity(id, change) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity = Math.min(
        Math.max(1, limitFor(item)),
        Math.max(1, item.quantity + change)
    );

    saveCart();
    render();
}


function removeItem(id) {
    const row = cartItemsBox.querySelector(
        '.cart-item[data-id="' + id + '"]'
    );

    const finish = () => {
        cart = cart.filter(product => product.id !== id);

        saveCart();
        render();
    };

    if (row) {
        row.classList.add("removing");
        setTimeout(finish, 320);
    } else {
        finish();
    }
}


function clearCart() {
    cart = [];

    saveCart();
    render();
}


cartItemsBox.addEventListener("click", function (event) {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const row = button.closest(".cart-item");
    const id = Number(row.dataset.id);
    const action = button.dataset.action;

    if (action === "increase") {
        changeQuantity(id, 1);
    }

    if (action === "decrease") {
        changeQuantity(id, -1);
    }

    if (action === "remove") {
        removeItem(id);
    }
});


function openModal(html) {
    modalContent.innerHTML = html;

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    const firstButton = modalContent.querySelector(
        "button, a, input"
    );

    if (firstButton) firstButton.focus();
}

function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
}

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeModal();
    }

    if (event.target.closest("[data-close]")) {
        closeModal();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) {
        closeModal();
    }
});


async function getCheckoutCustomer() {
    if (!window.LumeraAuth) return null;

    const session = await window.LumeraAuth.getSession(true);

    return session.authenticated ? session.customer : null;
}

function checkoutAccountNote(customer) {
    if (customer) {
        return `
            <p class="checkout-account">
                Ordering as <strong>${escapeHtml(customer.fullName)}</strong>.
                This order will appear in <a href="account.html#orders">My Orders</a>.
            </p>
        `;
    }

    const loginHref = window.LumeraAuth
        ? window.LumeraAuth.loginUrl("Cart.html")
        : "login.html";

    return `
        <p class="checkout-account">
            <a href="${escapeAttribute(loginHref)}">Log in</a> or
            <a href="register.html?redirect=Cart.html">create an account</a>
            to track this order. You can also continue as a guest.
        </p>
    `;
}

function createIdempotencyKey() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
}

function cartLines() {
    return cart.map(item => ({
        productId: item.id,
        productName: item.name,
        price: Number(item.price),
        quantity: item.quantity
    }));
}

function breakdownHTML(quote) {
    return `
        <div><dt>Subtotal</dt><dd>${formatPrice(quote.subtotal)}</dd></div>
        ${quote.discount > 0
            ? `<div class="is-discount"><dt>Discount${quote.code ? ` (${escapeHtml(quote.code)})` : ""}</dt><dd>−${formatPrice(quote.discount)}</dd></div>`
            : ""}
        <div><dt>Shipping</dt><dd>${quote.shippingCost === 0 ? "Free" : formatPrice(quote.shippingCost)}</dd></div>
        <div class="is-total"><dt>Total</dt><dd>${formatPrice(quote.total)}</dd></div>
    `;
}

function localQuote() {
    const subtotal = getSubtotal();
    const shippingCost = getShipping(subtotal);

    return { subtotal, discount: 0, shippingCost, total: subtotal + shippingCost, code: "" };
}

checkoutBtn.addEventListener("click", async function () {
    if (cart.length === 0 || cart.some(isUnavailable)) return;

    checkoutBtn.disabled = true;
    const customer = await getCheckoutCustomer();
    checkoutBtn.disabled = false;

    const idempotencyKey = createIdempotencyKey();
    let appliedCode = "";
    let quote = localQuote();
    let submitting = false;

    openModal(`
        <h3 id="modal-title">Complete Your Order</h3>

        <p>
            ${getItemCount()}
            ${getItemCount() === 1 ? "item" : "items"}
            in your bag
        </p>

        <p class="modal-total" id="modal-total">
            ${formatPrice(quote.total)}
        </p>

        ${checkoutAccountNote(customer)}

        <form id="checkout-form" novalidate>

            <input
                type="text"
                id="customer-name"
                placeholder="Full Name"
                aria-label="Full name"
                autocomplete="name"
                maxlength="80"
                value="${customer ? escapeAttribute(customer.fullName) : ""}"
                required
            >

            <input
                type="email"
                id="customer-email"
                placeholder="Email Address"
                aria-label="Email address"
                autocomplete="email"
                maxlength="254"
                value="${customer ? escapeAttribute(customer.email) : ""}"
                ${customer ? "readonly" : ""}
                required
            >

            <input
                type="text"
                id="customer-address"
                placeholder="Delivery Address"
                aria-label="Delivery address"
                autocomplete="street-address"
                maxlength="300"
                required
            >

            <div class="promo-box">
                <label for="promo-code">Promo code</label>
                <div class="promo-row">
                    <input type="text" id="promo-code" placeholder="Enter code" autocomplete="off" maxlength="30">
                    <button type="button" class="promo-apply" id="apply-promo">Apply</button>
                </div>
                <p class="promo-message" id="promo-message" aria-live="polite"></p>
            </div>

            <dl class="checkout-breakdown" id="checkout-breakdown">
                ${breakdownHTML(quote)}
            </dl>

            <p class="checkout-payment">Payment: on delivery</p>

            <p class="checkout-error" id="checkout-error" role="alert" hidden></p>

            <button
                class="btn btn-primary"
                type="submit"
                id="confirm-order"
            >
                Place Order
            </button>

            <button
                class="btn btn-ghost"
                type="button"
                data-close
            >
                Keep Browsing
            </button>

        </form>
    `);

    const checkoutForm = document.getElementById("checkout-form");
    const promoInput = document.getElementById("promo-code");
    const promoButton = document.getElementById("apply-promo");
    const promoMessage = document.getElementById("promo-message");
    const breakdown = document.getElementById("checkout-breakdown");
    const modalTotal = document.getElementById("modal-total");
    const errorBox = document.getElementById("checkout-error");

    function showQuote(nextQuote) {
        quote = nextQuote;
        breakdown.innerHTML = breakdownHTML(quote);
        modalTotal.textContent = formatPrice(quote.total);
    }

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = !message;
    }

    function removePromo() {
        appliedCode = "";
        promoInput.value = "";
        promoInput.readOnly = false;
        promoButton.textContent = "Apply";
        promoMessage.textContent = "";
        promoMessage.className = "promo-message";
        showQuote(localQuote());
    }

    async function applyPromo() {
        if (appliedCode) {
            removePromo();
            return;
        }

        const code = promoInput.value.trim();

        if (!code) {
            promoMessage.textContent = "Please enter a promo code.";
            promoMessage.className = "promo-message is-error";
            promoInput.focus();
            return;
        }

        promoButton.disabled = true;
        promoButton.textContent = "Checking...";

        try {
            const response = await fetch(API_BASE + "/promo-codes/validate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, items: cartLines() })
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || "This promo code could not be applied.");
            }

            appliedCode = result.code;
            promoInput.value = result.code;
            promoInput.readOnly = true;
            promoMessage.textContent = `${result.code} applied: ${result.description}.`;
            promoMessage.className = "promo-message is-success";
            showQuote({ ...result, code: result.code });
            promoButton.textContent = "Remove";
        } catch (error) {
            promoMessage.textContent = error.message === "Failed to fetch"
                ? "Could not connect to the server."
                : error.message;
            promoMessage.className = "promo-message is-error";
            promoButton.textContent = "Apply";
        } finally {
            promoButton.disabled = false;
        }
    }

    promoButton.addEventListener("click", applyPromo);

    promoInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            applyPromo();
        }
    });

    checkoutForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (submitting) return;

        const button = document.getElementById("confirm-order");
        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const address = document.getElementById("customer-address").value.trim();

        showError("");

        if (name.length < 2) {
            showError("Please enter your full name.");
            document.getElementById("customer-name").focus();
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            showError("Please enter a valid email address.");
            document.getElementById("customer-email").focus();
            return;
        }

        if (address.length < 5) {
            showError("Please enter your full delivery address.");
            document.getElementById("customer-address").focus();
            return;
        }

        const order = {
            customerName: name,
            email: email,
            address: address,
            items: cartLines(),
            promoCode: appliedCode || null,
            idempotencyKey: idempotencyKey
        };

        submitting = true;
        button.disabled = true;
        button.textContent = "Processing...";

        try {
            const response = await fetch(API_URL, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "include",

                body: JSON.stringify(order)
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                const error = new Error(result.message || "Something went wrong. Please try again.");
                error.field = result.field;
                throw error;
            }

            clearCart();

            openModal(`
                <div class="check" aria-hidden="true">
                    ✓
                </div>

                <h3 id="modal-title">
                    Thank You!
                </h3>

                <p>
                    Your order has been received successfully.
                </p>

                <p>
                    Order ID: #${escapeHtml(result.orderId)}
                </p>

                <p>
                    Total: ${formatPrice(Number(result.total))} · Payment on delivery
                </p>

                <p>
                    A confirmation will be sent to ${escapeHtml(email)}.
                </p>

                <div style="height:24px"></div>

                ${customer
                    ? `<a class="btn btn-primary" href="account.html#order-${encodeURIComponent(result.orderId)}">View My Order</a>
                       <a class="btn btn-ghost" href="index.html">Back to Shop</a>`
                    : `<a class="btn btn-primary" href="index.html">Back to Shop</a>`}
            `);

        } catch (error) {
            const offline = error.message === "Failed to fetch";

            showError(offline
                ? "Could not connect to the server. Please check your connection and try again."
                : error.message);

            if (error.field === "promoCode") {
                removePromo();
            }

            if (error.field === "items") {
                syncWithCatalog();
            }

            submitting = false;
            button.disabled = false;
            button.textContent = "Place Order";
        }
    });
});

clearBtn.addEventListener("click", function () {
    openModal(`
        <h3 id="modal-title">
            Empty your beauty bag?
        </h3>

        <p>
            All products will be removed from your bag.
        </p>

        <div style="height:24px"></div>

        <button
            class="btn btn-primary"
            type="button"
            id="confirm-clear"
        >
            Yes, Empty It
        </button>

        <button
            class="btn btn-ghost"
            type="button"
            data-close
        >
            Keep My Bag
        </button>
    `);

    document
        .getElementById("confirm-clear")
        .addEventListener("click", function () {
            clearCart();
            closeModal();
        });
});


window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) {
        cart = loadCart();
        render();
    }
});


render();
syncWithCatalog();
