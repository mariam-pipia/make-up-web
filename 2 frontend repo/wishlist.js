(function () {
    "use strict";

    const STORAGE_KEY = "lumeraWishlist";
    const CART_KEY = "lumeraCart";
    const API_URL = (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api/products";
    const CURRENCY = "₾";
    const MAX_QUANTITY = 99;

    let fallbackList = [];

    function sanitize(list) {
        const seen = new Set();
        const clean = [];

        list.forEach(function (item) {
            if (!item) return;

            const id = Number(item.id);
            const price = Number(item.price);

            if (!Number.isFinite(id) || seen.has(id)) return;
            if (!item.name || !Number.isFinite(price) || price < 0) return;

            seen.add(id);
            clean.push(Object.assign({}, item, { id: id, price: price }));
        });

        return clean;
    }

    function getAll() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(saved) ? sanitize(saved) : [];
        } catch (error) {
            return fallbackList.slice();
        }
    }

    function save(list) {
        fallbackList = list.slice();

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (error) {
            console.warn("Wishlist could not be saved to localStorage.", error);
        }
    }

    function has(id) {
        id = Number(id);
        return getAll().some(function (item) { return item.id === id; });
    }

    function add(product) {
        if (!product) return false;

        const list = getAll();
        const id = Number(product.id);

        if (list.some(function (item) { return item.id === id; })) return false;

        list.push(Object.assign({}, product, { id: id, price: Number(product.price) }));
        save(sanitize(list));
        return true;
    }

    function remove(id) {
        id = Number(id);
        save(getAll().filter(function (item) { return item.id !== id; }));
    }

    function count() {
        return getAll().length;
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text == null ? "" : text;
        return div.innerHTML;
    }

    function toTitleCase(text) {
        return String(text || "")
            .toLowerCase()
            .replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
    }

    function formatPrice(amount) {
        const text = Number.isInteger(amount) ? amount : amount.toFixed(2);
        return CURRENCY + text;
    }

    let toastEl = null;
    let toastTimer = null;

    function ensureToast() {
        if (toastEl) return toastEl;

        toastEl = document.createElement("div");
        toastEl.className = "wl-toast";
        toastEl.setAttribute("role", "status");
        toastEl.setAttribute("aria-live", "polite");
        document.body.appendChild(toastEl);

        return toastEl;
    }

    function showToast(message) {
        const el = ensureToast();

        el.textContent = message;
        void el.offsetWidth;
        el.classList.add("show");

        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            el.classList.remove("show");
        }, 2200);
    }

    const HEART_PATH =
        "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

    function setButtonState(button, active) {
        const label = active ? "Remove from wishlist" : "Add to wishlist";

        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
        button.setAttribute("aria-label", label);
        button.setAttribute("title", label);
    }

    function buttonHTML(id) {
        const active = has(id);
        const label = active ? "Remove from wishlist" : "Add to wishlist";

        return '<button type="button" class="wishlist-btn' + (active ? " is-active" : "") + '"' +
            ' data-id="' + Number(id) + '"' +
            ' aria-pressed="' + (active ? "true" : "false") + '"' +
            ' aria-label="' + label + '" title="' + label + '">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
            '<path d="' + HEART_PATH + '"/></svg></button>';
    }

    function syncButtons() {
        const list = getAll();
        const ids = new Set(list.map(function (item) { return item.id; }));

        document.querySelectorAll(".wishlist-btn").forEach(function (button) {
            setButtonState(button, ids.has(Number(button.dataset.id)));
        });
    }

    function toggle(product, button) {
        const id = Number(product.id);
        let added;

        if (has(id)) {
            remove(id);
            added = false;
        } else {
            added = add(product);
        }

        syncButtons();
        updateCount();

        if (button) {
            button.classList.remove("pop");
            void button.offsetWidth;
            if (added) button.classList.add("pop");
        }

        showToast(added
            ? product.name + " saved to your wishlist"
            : product.name + " removed from your wishlist");

        return added;
    }

    let countReady = false;

    function updateCount() {
        const total = count();

        document.querySelectorAll(".wishlist-count").forEach(function (badge) {
            const changed = badge.textContent !== String(total);

            badge.textContent = total;
            badge.classList.toggle("is-empty", total === 0);

            if (changed && countReady) {
                badge.classList.remove("bump");
                void badge.offsetWidth;
                badge.classList.add("bump");
            }
        });

        countReady = true;
    }

    let renderPage = null;

    function addToCart(product) {
        let cart = [];

        try {
            const saved = JSON.parse(localStorage.getItem(CART_KEY));
            if (Array.isArray(saved)) cart = saved;
        } catch (error) {
            cart = [];
        }

        const existing = cart.find(function (item) {
            return item && Number(item.id) === product.id;
        });

        const limit = typeof LumeraStock !== "undefined" ? LumeraStock.limitFor(product) : MAX_QUANTITY;
        const inBag = existing ? Number(existing.quantity) || 0 : 0;

        if (inBag >= limit) {
            return "limit";
        }

        if (existing) {
            existing.quantity = Math.min(limit, inBag + 1);
            existing.price = product.price;
            existing.stock = product.stock;
        } else {
            cart.push(Object.assign({}, product, { quantity: 1 }));
        }

        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            return true;
        } catch (error) {
            return false;
        }
    }

    function updateCartBadge() {
        const cartIcon = document.querySelector(".cart-icon");

        if (!cartIcon) return;

        let total = 0;

        try {
            const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];
            saved.forEach(function (item) {
                total += Number(item && item.quantity) || 0;
            });
        } catch (error) {
            total = 0;
        }

        let badge = document.getElementById("cart-count");

        if (!badge) {
            badge = document.createElement("span");
            badge.id = "cart-count";
            cartIcon.appendChild(badge);
        }

        badge.textContent = total;
    }

    function initWishlistPage() {
        const grid = document.getElementById("wishlist-grid");
        const emptyBox = document.getElementById("wishlist-empty");
        const subtitle = document.getElementById("wishlist-subtitle");

        function cardHTML(item) {
            return '' +
                '<article class="wishlist-card" data-id="' + item.id + '">' +
                    '<div class="wishlist-card__image">' +
                        '<a href="product-details.html?id=' + item.id + '">' +
                            '<img src="' + escapeHtml(item.image || "") + '"' +
                            ' alt="' + escapeHtml(item.name) + '"' +
                            ' loading="lazy" onerror="this.style.opacity=\'0\'">' +
                        '</a>' +
                    '</div>' +
                    '<div class="wishlist-card__body">' +
                        '<p class="wishlist-card__category">' + escapeHtml(toTitleCase(item.category)) + '</p>' +
                        '<h3 class="wishlist-card__name">' +
                            '<a href="product-details.html?id=' + item.id + '">' + escapeHtml(item.name) + '</a>' +
                        '</h3>' +
                        '<p class="wishlist-card__price">' + formatPrice(Number(item.price)) + '</p>' +
                        '<div class="wishlist-card__actions">' +
                            (typeof LumeraStock !== "undefined" && LumeraStock.isOutOfStock(item)
                                ? '<button type="button" class="btn btn-primary" data-action="add-to-cart" disabled>Out of Stock</button>'
                                : '<button type="button" class="btn btn-primary" data-action="add-to-cart">Add to Cart</button>') +
                            '<button type="button" class="btn btn-ghost" data-action="remove">Remove</button>' +
                        '</div>' +
                    '</div>' +
                '</article>';
        }

        renderPage = function () {
            const items = getAll().reverse();
            const hasItems = items.length > 0;

            grid.hidden = !hasItems;
            emptyBox.hidden = hasItems;

            subtitle.textContent = hasItems
                ? items.length + (items.length === 1 ? " saved item" : " saved items")
                : "";

            grid.innerHTML = items.map(cardHTML).join("");
        };

        grid.addEventListener("click", function (event) {
            const button = event.target.closest("[data-action]");

            if (!button) return;

            const card = button.closest(".wishlist-card");
            const id = Number(card.dataset.id);
            const product = getAll().find(function (item) { return item.id === id; });

            if (!product) return;

            if (button.dataset.action === "remove") {
                if (card.classList.contains("removing")) return;

                card.classList.add("removing");

                setTimeout(function () {
                    remove(id);
                    renderPage();
                    updateCount();
                    showToast(product.name + " removed from your wishlist");
                }, 320);
            }

            if (button.dataset.action === "add-to-cart") {
                if (button.disabled) return;

                const added = addToCart(product);

                if (added === "limit") {
                    showToast(typeof LumeraStock !== "undefined" && LumeraStock.isOutOfStock(product)
                        ? product.name + " is out of stock"
                        : "You already have the maximum available quantity in your bag");
                } else if (added) {
                    updateCartBadge();
                    showToast(product.name + " added to your bag");

                    button.disabled = true;
                    button.textContent = "Added to Bag ✓";

                    setTimeout(function () {
                        button.disabled = false;
                        button.textContent = "Add to Cart";
                    }, 1600);
                } else {
                    showToast("Sorry, we could not add this to your bag.");
                }
            }
        });

        async function refreshFromApi() {
            try {
                const response = await fetch(API_URL);

                if (!response.ok) return;

                const data = await response.json();

                if (!Array.isArray(data) || data.length === 0) return;

                const latest = new Map();

                data.forEach(function (product) {
                    latest.set(Number(product.id), Object.assign({}, product, {
                        id: Number(product.id),
                        price: Number(product.price),
                        category: String(product.category || "").toUpperCase().trim()
                    }));
                });

                const current = getAll();
                const next = [];
                let changed = false;
                let unavailable = 0;

                current.forEach(function (item) {
                    const fresh = latest.get(item.id);

                    if (!fresh) {
                        unavailable++;
                        changed = true;
                        return;
                    }

                    if (JSON.stringify(fresh) !== JSON.stringify(item)) changed = true;
                    next.push(fresh);
                });

                if (!changed) return;

                save(next);
                renderPage();
                updateCount();

                if (unavailable > 0) {
                    showToast(unavailable === 1
                        ? "1 product is no longer available and was removed."
                        : unavailable + " products are no longer available and were removed.");
                }
            } catch (error) {
            }
        }

        renderPage();
        updateCartBadge();
        refreshFromApi();
    }

    function init() {
        ensureToast();
        syncButtons();
        updateCount();

        if (document.getElementById("wishlist-grid")) {
            initWishlistPage();
        }
    }

    window.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY || event.key === null) {
            syncButtons();
            updateCount();
            if (renderPage) renderPage();
        }

        if ((event.key === CART_KEY || event.key === null) && renderPage) {
            updateCartBadge();
        }
    });

    window.addEventListener("pageshow", function (event) {
        if (event.persisted) location.reload();
    });

    window.LumeraWishlist = {
        getAll: getAll,
        has: has,
        add: add,
        remove: remove,
        toggle: toggle,
        count: count,
        buttonHTML: buttonHTML,
        syncButtons: syncButtons,
        updateCount: updateCount
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();