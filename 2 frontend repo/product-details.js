(function () {
    "use strict";

    const API_URL = (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api/products";
    const CART_KEY = "lumeraCart";
    const CURRENCY = "₾";
    const MAX_QUANTITY = 99;
    const SHIPPING_COST = 10;
    const FREE_SHIPPING_FROM = 150;
    const RELATED_COUNT = 4;

    const CATEGORY_PAGES = {
        "MOISTURIZERS": "skin.html",
        "SUN PROTECTION": "skin.html",
        "TONERS": "skin.html",
        "SERUMS": "skin.html",
        "PRIMERS": "skin.html",
        "FACE MASKS": "skin.html",

        "FOUNDATIONS": "makeup.html",
        "CONCEALERS": "makeup.html",
        "BLUSHES": "makeup.html",
        "BRONZERS": "makeup.html",
        "POWDERS": "makeup.html",
        "HIGHLIGHTERS": "makeup.html",

        "MASCARAS": "eyes.html",
        "EYELINERS": "eyes.html",
        "LIGHT PALETTES": "eyes.html",
        "DARK PALETTES": "eyes.html",
        "FALSE LASHES": "eyes.html",

        "LIP GLOSSES": "lip.html",
        "LIPSTICKS": "lip.html",
        "LIP LINERS": "lip.html",
        "LIP BALMS": "lip.html"
    };

    const PAGE_LABELS = {
        "skin.html": "Skin Care",
        "makeup.html": "Makeup",
        "eyes.html": "Eyes",
        "lip.html": "Lips"
    };

    const CATEGORY_COPY = {
        "MOISTURIZERS": {
            intro: "Everyday hydration for skin that feels soft, smooth and comfortable.",
            about: "{name} is a moisturizer made to keep your skin feeling hydrated and cushioned throughout the day. Its comforting texture glides on easily and sits beautifully under makeup, making it an effortless step in both your morning and evening routine.",
            highlights: ["Hydrating, comfortable feel", "A smooth base for makeup", "Layers easily with serums and sunscreen", "Made for daily use"],
            howTo: "After cleansing and toning, warm a small amount between your fingertips and press it gently over your face and neck. Use morning and night."
        },
        "SUN PROTECTION": {
            intro: "Your daily shield, so your glow stays protected.",
            about: "{name} is part of our sun protection collection, designed to be the last step of your skincare routine and a smart habit for every day. It is made to feel light on the skin and to sit comfortably under makeup.",
            highlights: ["Daily sun protection step", "Light, comfortable wear", "Works under makeup", "Easy to reapply"],
            howTo: "Apply generously to face and neck as the final step of your skincare routine, about 15 minutes before sun exposure. Reapply at least every two hours when outdoors."
        },
        "TONERS": {
            intro: "Refresh, balance and prepare your skin for what comes next.",
            about: "{name} is a toner created to leave skin feeling fresh and prepped after cleansing. It helps your following skincare steps feel more comfortable and gives your routine a refreshing, polished finish.",
            highlights: ["Refreshing after cleansing", "Prepares skin for serum and moisturizer", "Lightweight, quick-absorbing feel", "Easy to use morning and night"],
            howTo: "After cleansing, apply to a cotton pad and sweep over face and neck, or press into skin with clean hands. Follow with serum and moisturizer."
        },
        "SERUMS": {
            intro: "A little care, a lot of glow.",
            about: "{name} is a serum designed to bring concentrated care to your routine. Its lightweight texture absorbs quickly, leaving skin feeling fresh and ready for moisturizer, sunscreen or makeup.",
            highlights: ["Concentrated, targeted care", "Lightweight, fast-absorbing texture", "Layers well under moisturizer", "A little goes a long way"],
            howTo: "After toning, apply a few drops to clean skin and press gently into face and neck. Follow with moisturizer, and sunscreen in the morning."
        },
        "PRIMERS": {
            intro: "The smooth, prepared canvas your makeup deserves.",
            about: "{name} is a primer made to create a smooth base before makeup. It helps foundation and concealer glide on evenly and gives your look a polished starting point from morning to evening.",
            highlights: ["Smooth, even base for makeup", "Helps makeup glide on", "Quick and easy to apply", "Pairs with any foundation"],
            howTo: "After moisturizer, apply a small amount to face, focusing on the T-zone and areas where makeup tends to fade. Let it settle for a minute, then apply your makeup."
        },
        "FACE MASKS": {
            intro: "A little pause for your skin, a lot of self-care.",
            about: "{name} is a face mask designed to turn an ordinary evening into a small ritual. Use it when your skin needs extra attention, or simply when you want a quiet moment for yourself.",
            highlights: ["A relaxing weekly ritual", "Easy to apply and remove", "Leaves skin feeling fresh", "Great before a special occasion"],
            howTo: "Apply to clean skin, avoiding the eye and lip areas. Leave on for the time recommended on the packaging, then rinse or remove as directed."
        },

        "FOUNDATIONS": {
            intro: "A flawless base that feels like your skin, only better.",
            about: "{name} is a foundation made to even out the look of your complexion with a comfortable, natural feel. Build it lightly for everyday glow or layer it up for a more polished finish.",
            highlights: ["Evens out the look of skin", "Comfortable, buildable coverage", "Blends smoothly", "Perfect for day or evening"],
            howTo: "Apply to moisturized skin with a brush, sponge or fingertips, starting at the center of the face and blending outwards. Add more where you want extra coverage."
        },
        "CONCEALERS": {
            intro: "Brighten, refine and perfect, with a light touch.",
            about: "{name} is a concealer created to refresh the look of your complexion. Use it to brighten the under-eye area or to cover small blemishes, and blend for a seamless, natural finish.",
            highlights: ["Brightens and refines", "Blends seamlessly", "Precise, targeted application", "Ideal for touch-ups"],
            howTo: "Dot onto the areas you want to brighten or cover, then gently pat with a sponge or fingertip until blended. Set with powder if you like."
        },
        "BLUSHES": {
            intro: "A soft flush of color for a fresh, healthy look.",
            about: "{name} is a blush designed to bring a natural-looking flush to your cheeks. Blend it softly for a delicate wash of color, or build it up for a more defined look.",
            highlights: ["Natural-looking color", "Easy to blend and build", "Brightens the whole face", "Suits every makeup look"],
            howTo: "Smile and apply to the apples of your cheeks, blending upwards towards your temples. Start with a little and build to your preferred intensity."
        },
        "BRONZERS": {
            intro: "Warmth and dimension, like a little time in the sun.",
            about: "{name} is a bronzer that adds a sun-kissed warmth and soft definition to your face. Sweep it where the sun naturally hits for a healthy, radiant glow.",
            highlights: ["Adds warmth and dimension", "Soft, blendable finish", "Easy to build", "Perfect for a sun-kissed look"],
            howTo: "Apply with a large fluffy brush to the forehead, cheekbones and jawline in a light '3' shape. Blend well, and build gradually."
        },
        "POWDERS": {
            intro: "A soft finish that keeps your look in place.",
            about: "{name} is a powder created to set your makeup and refine the finish of your complexion. Its fine texture helps your look stay fresh and smooth throughout the day.",
            highlights: ["Sets makeup for longer wear", "Soft, refined finish", "Fine, lightweight texture", "Handy for touch-ups"],
            howTo: "After applying your base, lightly press or dust powder over your face with a soft brush or puff, focusing on areas that tend to shine."
        },
        "HIGHLIGHTERS": {
            intro: "The glow you were born with, beautifully amplified.",
            about: "{name} is a highlighter made to catch the light and give your skin a radiant, luminous finish. Place it on the high points of your face for a soft, glowing effect.",
            highlights: ["Luminous, radiant finish", "Blends softly into skin", "Buildable from subtle to bold", "Perfect for day or night"],
            howTo: "Apply to the high points of your face: cheekbones, brow bone, bridge of the nose and cupid's bow. Start with a little and build to your liking."
        },

        "MASCARAS": {
            intro: "Lashes that look longer, fuller and endlessly captivating.",
            about: "{name} is a mascara designed to define and frame your eyes. Wear it for a soft everyday look or layer it for a more dramatic effect that opens up your whole face.",
            highlights: ["Defines and frames the eyes", "Buildable, from natural to dramatic", "Easy, even application", "Perfect for every eye look"],
            howTo: "Starting at the root, wiggle the wand upwards through your lashes. Add a second coat for more drama, and apply to the lower lashes with the tip of the wand."
        },
        "EYELINERS": {
            intro: "From a whisper of definition to a bold, graphic line.",
            about: "{name} is an eyeliner created to add definition and depth to your eyes. Draw a fine line close to the lashes for subtle impact or build a bolder wing for evening.",
            highlights: ["Defines and shapes the eyes", "Precise, controlled application", "Easy to create wings and lines", "From soft to dramatic"],
            howTo: "Rest your elbow on a surface for stability, then draw a line along your upper lash line from the inner to the outer corner. Extend outwards for a wing."
        },
        "LIGHT PALETTES": {
            intro: "Soft, luminous shades for an effortless, radiant eye.",
            about: "{name} is an eyeshadow palette of light, soft shades made for fresh, everyday looks. Mix and layer the colors to create anything from a subtle wash to a glowing, brightened eye.",
            highlights: ["Soft, wearable shades", "Easy to mix and layer", "Brightens the eye area", "Ideal for day looks"],
            howTo: "Sweep a base shade across the lid with a flat brush, then add depth in the crease with a fluffy brush. Blend the edges until the colors melt together."
        },
        "DARK PALETTES": {
            intro: "Deep, rich shades for eyes with real drama.",
            about: "{name} is an eyeshadow palette of deep, rich shades made for statement looks. Smoke them out for the evening or use them sparingly to add depth and intensity to your eyes.",
            highlights: ["Deep, dramatic shades", "Easy to blend and smoke out", "Great for evening looks", "Mixes with lighter shades for depth"],
            howTo: "Apply a neutral base first, then build the darker shades gradually from the outer corner inwards, blending as you go for a smooth, smoky effect."
        },
        "FALSE LASHES": {
            intro: "Instant volume and length for your most glamorous looks.",
            about: "{name} is a pair of false lashes designed to elevate your eye makeup. They add instant volume and drama, perfect for special occasions or whenever you want to feel extra glamorous.",
            highlights: ["Instant length and volume", "Lightweight and comfortable", "Perfect for special occasions", "Reusable with care"],
            howTo: "Measure the lashes against your lash line and trim if needed. Apply a thin line of lash adhesive, wait a few seconds until tacky, then place along your lash line and press gently."
        },

        "LIP GLOSSES": {
            intro: "Glossy, juicy, irresistible shine.",
            about: "{name} is a lip gloss made to give your lips a smooth, luminous shine. Wear it alone for a fresh, glossy look, or layer it over lipstick for extra dimension.",
            highlights: ["High-shine, glossy finish", "Comfortable on the lips", "Wear alone or over lipstick", "Easy to reapply"],
            howTo: "Apply directly to the center of your lips and press them together to spread. Layer over lipstick or liner for extra dimension."
        },
        "LIPSTICKS": {
            intro: "The finishing touch that makes every look unforgettable.",
            about: "{name} is a lipstick made to bring color and confidence to your look. Its smooth application glides over the lips for a comfortable, polished finish from morning to night.",
            highlights: ["Rich, expressive color", "Smooth, comfortable application", "Polished finish", "Pairs beautifully with a liner"],
            howTo: "Define your lips with a liner if you like, then apply lipstick from the center outwards. Blot gently and reapply for extra intensity."
        },
        "LIP LINERS": {
            intro: "Define, shape and perfect your pout.",
            about: "{name} is a lip liner designed to define and shape your lips. Use it to outline for a precise finish, or fill in your lips as a base to help your lip color look fuller and last longer.",
            highlights: ["Defines and shapes the lips", "Precise, easy-to-control tip", "Helps lip color stay put", "Pairs with lipstick and gloss"],
            howTo: "Outline your lips starting at the cupid's bow, then follow your natural lip line. Fill in if you like, then apply lipstick or gloss over the top."
        },
        "LIP BALMS": {
            intro: "Soft, nourished lips, every single day.",
            about: "{name} is a lip balm made to keep your lips feeling soft, smooth and comfortable. Slip it into your bag and reapply whenever your lips need a little extra care.",
            highlights: ["Soft, comfortable feel", "Perfect for daily use", "Great under lipstick", "Small enough for any bag"],
            howTo: "Apply to bare lips whenever they need comfort, or as a smooth base before lipstick. Reapply throughout the day as needed."
        }
    };

    const DEFAULT_COPY = {
        intro: "A beautiful addition to your LUMÉRA BEAUTY routine.",
        about: "{name} is part of the LUMÉRA BEAUTY collection, created to enhance your natural beauty one touch at a time. Designed with everyday elegance in mind, it is a lovely addition to your routine.",
        highlights: ["Part of the LUMÉRA BEAUTY collection", "Designed for everyday elegance", "Easy to use", "A lovely gift idea"],
        howTo: "Please follow the directions on the product packaging for the best results."
    };

    const HEART_PATH =
        "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

    let allProducts = [];
    let product = null;
    let quantity = 1;

    const timers = new WeakMap();

    function $(id) { return document.getElementById(id); }

    function escapeHtml(text) {
        return String(text == null ? "" : text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function toTitleCase(text) {
        return String(text || "")
            .toLowerCase()
            .replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
    }

    function formatPrice(amount) {
        const value = Number(amount) || 0;
        const text = Number.isInteger(value) ? value : value.toFixed(2);
        return CURRENCY + text;
    }

    function detailsUrl(id) {
        return "product-details.html?id=" + encodeURIComponent(id);
    }

    function limitFor(item) {
        return typeof LumeraStock !== "undefined" ? LumeraStock.limitFor(item) : MAX_QUANTITY;
    }

    function currentLimit() {
        return product ? Math.max(1, limitFor(product)) : MAX_QUANTITY;
    }

    function clampQuantity(value) {
        const number = Math.floor(Number(value));

        if (!Number.isFinite(number)) return 1;

        return Math.min(currentLimit(), Math.max(1, number));
    }

    function normalize(raw) {
        return Object.assign({}, raw, {
            id: Number(raw.id),
            name: String(raw.name == null ? "" : raw.name),
            price: Number(raw.price),
            category: String(raw.category == null ? "" : raw.category).toUpperCase().trim()
        });
    }

    function getPage(category) {
        return CATEGORY_PAGES[category] || "";
    }

    function getCopy(category) {
        return CATEGORY_COPY[category] || DEFAULT_COPY;
    }

    function fillName(text, name) {
        return String(text).replace(/\{name\}/g, name);
    }

    function show(element, visible) {
        if (element) element.hidden = !visible;
    }

    function readCart() {
        try {
            const saved = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            return [];
        }
    }

    function addToCart(item, qty) {
        const cart = readCart();
        const id = Number(item.id);
        const existing = cart.find(function (row) {
            return row && Number(row.id) === id;
        });

        const limit = limitFor(item);
        let before = 0;
        let after;

        if (existing) {
            before = Math.min(limit, Number(existing.quantity) || 0);
            after = Math.min(limit, before + qty);
            existing.quantity = after;
            existing.price = item.price;
            existing.stock = item.stock;
        } else {
            after = Math.min(limit, qty);

            if (after > 0) {
                cart.push(Object.assign({}, item, { quantity: after }));
            }
        }

        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (error) {
            return { ok: false, added: 0, total: before };
        }

        return { ok: true, added: after - before, total: after };
    }

    function updateCartBadge() {
        const cartIcon = document.querySelector(".cart-icon");

        if (!cartIcon) return;

        const count = readCart().reduce(function (sum, row) {
            return sum + (Number(row && row.quantity) || 0);
        }, 0);

        let badge = $("cart-count");

        if (!badge) {
            badge = document.createElement("span");
            badge.id = "cart-count";
            cartIcon.appendChild(badge);
        }

        if (badge.textContent !== String(count)) {
            badge.classList.remove("bump");
            void badge.offsetWidth;
            badge.classList.add("bump");
        }

        badge.textContent = count;
    }

    function showLoading() {
        show($("pd-loading"), true);
        show($("pd-message"), false);
        show($("pd-product"), false);
        show($("pd-related"), false);
        show($("pd-recent"), false);
        show($("pd-topbar"), false);
    }

    function showMessage(title, text, buttonHTML) {
        const box = $("pd-message");

        box.innerHTML =
            '<div class="empty-icon" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' +
                    '<circle cx="12" cy="12" r="9"></circle>' +
                    '<path d="M12 7.5v5.5"></path>' +
                    '<path d="M12 16.5h.01"></path>' +
                '</svg>' +
            '</div>' +
            '<h2>' + escapeHtml(title) + '</h2>' +
            '<p>' + escapeHtml(text) + '</p>' +
            buttonHTML;

        show($("pd-loading"), false);
        show($("pd-product"), false);
        show($("pd-related"), false);
        show($("pd-recent"), false);
        show($("pd-topbar"), false);
        show(box, true);
    }

    function showNotFound() {
        document.title = "Product not found | LUMÉRA BEAUTY";

        showMessage(
            "We couldn't find that product",
            "It may have been removed or the link may be incorrect. Let's find you something beautiful instead.",
            '<a href="index.html" class="btn btn-primary">Continue Shopping</a>'
        );
    }

    function showError() {
        showMessage(
            "We couldn't load this product",
            "Please check your connection and try again.",
            '<button type="button" class="btn btn-primary" data-action="retry">Try Again</button>'
        );
    }

    function renderTopbar() {
        const page = getPage(product.category);
        const pageLabel = PAGE_LABELS[page] || "";
        const backUrl = page || "index.html";
        const backLabel = pageLabel ? "Back to " + pageLabel : "Back to shop";

        let crumbs = '<a href="index.html">Home</a>';

        if (page) {
            crumbs += '<span class="pd-sep" aria-hidden="true">/</span>' +
                '<a href="' + escapeHtml(page) + '">' + escapeHtml(pageLabel) + '</a>';
        }

        crumbs += '<span class="pd-sep" aria-hidden="true">/</span>' +
            '<span aria-current="page">' + escapeHtml(product.name) + '</span>';

        $("pd-breadcrumb").innerHTML = crumbs;

        const back = $("pd-back");

        back.href = backUrl;
        back.innerHTML = "&larr; " + escapeHtml(backLabel);
        back.dataset.page = page;

        show($("pd-topbar"), true);
    }

    function descriptionHTML(copy) {
        const own = product.description ? String(product.description).trim() : "";

        const paragraphs = own
            ? own.split(/\r?\n+/).filter(Boolean)
            : [fillName(copy.about, product.name)];

        return paragraphs.map(function (paragraph) {
            return "<p>" + escapeHtml(paragraph) + "</p>";
        }).join("");
    }

    function renderProduct() {
        const copy = getCopy(product.category);
        const page = getPage(product.category);
        const categoryName = toTitleCase(product.category);

        const categoryHTML = page
            ? '<a href="' + escapeHtml(page) + '">' + escapeHtml(categoryName) + '</a>'
            : escapeHtml(categoryName);

        const intro = product.description
            ? ""
            : '<p class="pd-intro">' + escapeHtml(copy.intro) + '</p>';

        const highlights = copy.highlights.map(function (line) {
            return "<li>" + escapeHtml(line) + "</li>";
        }).join("");

        const soldOut = typeof LumeraStock !== "undefined" && LumeraStock.isOutOfStock(product);
        const stockText = typeof LumeraStock !== "undefined" ? LumeraStock.label(product) : "";

        const shipping =
            "<p>Free shipping on orders of " + formatPrice(FREE_SHIPPING_FROM) + " or more. " +
            "Orders under " + formatPrice(FREE_SHIPPING_FROM) + " have a flat " + formatPrice(SHIPPING_COST) + " shipping fee.</p>";

        $("pd-product").innerHTML =
            '<div class="pd-gallery">' +
                '<div class="pd-image-frame">' +
                    '<img id="pd-image" src="' + escapeHtml(product.image || "") + '" alt="' + escapeHtml(product.name) + '"' +
                    ' onerror="this.style.opacity=\'0\'">' +
                '</div>' +
            '</div>' +

            '<div class="pd-info">' +
                '<p class="pd-eyebrow">' + categoryHTML + '</p>' +
                '<h1 class="pd-title">' + escapeHtml(product.name) + '</h1>' +
                '<a class="pd-rating-summary" id="pd-rating-summary" href="#pd-reviews" hidden></a>' +
                '<p class="pd-price">' + formatPrice(product.price) + '</p>' +
                (stockText
                    ? '<p class="pd-stock' + (soldOut ? ' is-out' : '') + '">' + escapeHtml(stockText) + '</p>'
                    : '') +
                intro +

                '<hr class="pd-divider">' +

                '<div class="pd-buy-row">' +
                    '<div>' +
                        '<span class="pd-field-label" id="pd-qty-label">Quantity</span>' +
                        '<div class="pd-qty" role="group" aria-labelledby="pd-qty-label">' +
                            '<button type="button" id="pd-minus" data-qty="-1" aria-label="Decrease quantity">&minus;</button>' +
                            '<input type="text" id="pd-qty" inputmode="numeric" autocomplete="off" maxlength="2" value="1" aria-label="Quantity">' +
                            '<button type="button" id="pd-plus" data-qty="1" aria-label="Increase quantity">+</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="pd-total-box">' +
                        '<span class="pd-field-label">Total</span>' +
                        '<span class="pd-total" id="pd-total" aria-live="polite">' + formatPrice(product.price) + '</span>' +
                    '</div>' +
                '</div>' +

                '<div class="pd-actions">' +
                    '<button type="button" class="btn btn-primary pd-add" id="pd-add"' + (soldOut ? ' disabled' : '') + '>' +
                        (soldOut ? 'Out of Stock' : 'Add to Cart') +
                    '</button>' +
                    (typeof LumeraWishlist !== "undefined"
                        ? '<button type="button" class="pd-wishlist wishlist-btn" data-id="' + product.id + '" aria-pressed="false">' +
                              '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + HEART_PATH + '"/></svg>' +
                              '<span class="pd-wishlist__off">Add to Wishlist</span>' +
                              '<span class="pd-wishlist__on">Saved to Wishlist</span>' +
                          '</button>'
                        : '') +
                '</div>' +

                '<p class="pd-status" id="pd-status" role="status" aria-live="polite"></p>' +
                '<p class="pd-ship-note">Free shipping on orders over ' + formatPrice(FREE_SHIPPING_FROM) + '.</p>' +

                '<div class="pd-details">' +
                    '<details class="pd-acc" open>' +
                        '<summary>Description</summary>' +
                        '<div class="pd-acc__body">' + descriptionHTML(copy) + '</div>' +
                    '</details>' +
                    '<details class="pd-acc">' +
                        '<summary>Highlights</summary>' +
                        '<div class="pd-acc__body"><ul class="pd-list">' + highlights + '</ul></div>' +
                    '</details>' +
                    '<details class="pd-acc">' +
                        '<summary>How to Use</summary>' +
                        '<div class="pd-acc__body"><p>' + escapeHtml(copy.howTo) + '</p></div>' +
                    '</details>' +
                    '<details class="pd-acc">' +
                        '<summary>Shipping</summary>' +
                        '<div class="pd-acc__body">' + shipping + '</div>' +
                    '</details>' +
                '</div>' +
            '</div>';

        document.title = product.name + " | LUMÉRA BEAUTY";

        quantity = 1;
        updateQuantityUI();

        if (soldOut) {
            $("pd-qty").disabled = true;
            $("pd-minus").disabled = true;
            $("pd-plus").disabled = true;
        }

        show($("pd-loading"), false);
        show($("pd-message"), false);
        show($("pd-product"), true);
    }

    function rotateAfter(list, id) {
        const sorted = list.slice().sort(function (a, b) { return a.id - b.id; });
        const after = sorted.filter(function (item) { return item.id > id; });
        const before = sorted.filter(function (item) { return item.id < id; });

        return after.concat(before);
    }

    function pickRelated() {
        const page = getPage(product.category);
        const others = allProducts.filter(function (item) { return item.id !== product.id; });

        const sameCategory = others
            .filter(function (item) { return item.category === product.category; })
            .sort(function (a, b) {
                const stockDifference = Number(LumeraStock.isOutOfStock(a)) - Number(LumeraStock.isOutOfStock(b));

                return stockDifference || Math.abs(a.price - product.price) - Math.abs(b.price - product.price) || a.id - b.id;
            });
        const sameSection = others.filter(function (item) {
            return item.category !== product.category && page && getPage(item.category) === page;
        });
        const rest = others.filter(function (item) {
            return item.category !== product.category && (!page || getPage(item.category) !== page);
        });

        const picked = [];
        const seen = new Set([product.id]);

        [sameCategory, rotateAfter(sameSection, product.id), rotateAfter(rest, product.id)].forEach(function (group) {
            group.forEach(function (item) {
                if (picked.length < RELATED_COUNT && !seen.has(item.id)) {
                    seen.add(item.id);
                    picked.push(item);
                }
            });
        });

        return picked;
    }

    function relatedCardHTML(item) {
        const url = escapeHtml(detailsUrl(item.id));
        const heart = typeof LumeraWishlist !== "undefined" ? LumeraWishlist.buttonHTML(item.id) : "";

        return '' +
            '<article class="product-card" data-product-id="' + item.id + '">' +
                heart +
                '<a class="pd-rel__image" href="' + url + '">' +
                    '<img src="' + escapeHtml(item.image || "") + '" alt="' + escapeHtml(item.name) + '"' +
                    ' loading="lazy" onerror="this.style.opacity=\'0\'">' +
                '</a>' +
                '<div class="pd-rel__body">' +
                    '<p class="pd-rel__category">' + escapeHtml(toTitleCase(item.category)) + '</p>' +
                    '<h3 class="pd-rel__name"><a href="' + url + '">' + escapeHtml(item.name) + '</a></h3>' +
                    '<p class="pd-rel__price">' + formatPrice(item.price) + '</p>' +
                    (LumeraStock.isOutOfStock(item)
                        ? '<button type="button" class="btn btn-primary pd-rel__add" disabled>Out of Stock</button>'
                        : '<button type="button" class="btn btn-primary pd-rel__add" data-related-add="' + item.id + '">Add to Cart</button>') +
                '</div>' +
            '</article>';
    }

    function renderRecent() {
        const section = $("pd-recent");

        if (!section || typeof LumeraRecent === "undefined") return;

        const recent = LumeraRecent.pick(allProducts, { exclude: product.id, limit: RELATED_COUNT });

        if (recent.length === 0) {
            show(section, false);
            return;
        }

        $("pd-recent-grid").innerHTML = recent.map(relatedCardHTML).join("");
        show(section, true);
    }

    function renderRelated() {
        const related = pickRelated();

        if (related.length === 0) {
            show($("pd-related"), false);
            return;
        }

        $("pd-related-grid").innerHTML = related.map(relatedCardHTML).join("");
        show($("pd-related"), true);
    }

    function updateQuantityUI() {
        const input = $("pd-qty");
        const minus = $("pd-minus");
        const plus = $("pd-plus");
        const total = $("pd-total");

        if (!input) return;

        input.value = quantity;
        minus.disabled = quantity <= 1;
        plus.disabled = quantity >= currentLimit();

        if (total && product) total.textContent = formatPrice(product.price * quantity);
    }

    function setQuantity(value) {
        quantity = clampQuantity(value);
        updateQuantityUI();
    }

    function onQuantityTyping(input) {
        const digits = input.value.replace(/\D/g, "");

        if (digits === "") {
            input.value = "";
            return;
        }

        const number = parseInt(digits, 10);

        if (number < 1) {
            input.value = digits;
            return;
        }

        quantity = clampQuantity(number);
        input.value = quantity;
        $("pd-minus").disabled = quantity <= 1;
        $("pd-plus").disabled = quantity >= currentLimit();
        $("pd-total").textContent = formatPrice(product.price * quantity);
    }

    function setStatus(html, isError) {
        const status = $("pd-status");

        if (!status) return;

        status.classList.toggle("is-error", Boolean(isError));
        status.innerHTML = html;
    }

    function flashButton(button, text) {
        if (!button) return;

        if (!timers.has(button)) button.dataset.label = button.textContent;

        clearTimeout(timers.get(button));

        button.disabled = true;
        button.textContent = text;

        timers.set(button, setTimeout(function () {
            button.disabled = false;
            button.textContent = button.dataset.label;
            timers.delete(button);
        }, 1600));
    }

    function handleAddToCart(button) {
        const input = $("pd-qty");
        const qty = clampQuantity(parseInt(input ? input.value : quantity, 10));

        setQuantity(qty);

        const result = addToCart(product, qty);

        if (!result.ok) {
            setStatus("Sorry, we couldn't add this to your bag. Please try again.", true);
            return;
        }

        updateCartBadge();

        if (result.added === 0) {
            setStatus("You already have the maximum available quantity of this product in your bag. " +
                '<a href="Cart.html">View bag</a>', true);
            return;
        }

        const limited = result.added < qty;

        setStatus(
            "&#10003; " + (result.added === 1 ? "1 item" : result.added + " items") + " added to your bag" +
            (limited ? " (that's the maximum available)" : "") +
            ". <a href=\"Cart.html\">View bag</a>",
            false
        );

        flashButton(button, "Added to Bag ✓");
    }

    function handleRelatedAdd(button) {
        const id = Number(button.dataset.relatedAdd);
        const item = allProducts.find(function (entry) { return entry.id === id; });

        if (!item) return;

        const result = addToCart(item, 1);

        if (!result.ok) {
            flashButton(button, "Try again");
            return;
        }

        updateCartBadge();
        flashButton(button, result.added === 0 ? "Already at max" : "Added ✓");
    }

    function handleHeart(heart) {
        if (typeof LumeraWishlist === "undefined") return;

        const id = Number(heart.dataset.id);
        const item = allProducts.find(function (entry) { return entry.id === id; });

        if (item) LumeraWishlist.toggle(item, heart);
    }

    function handleBack(event) {
        const link = event.currentTarget;
        const page = link.dataset.page;

        if (!page || !document.referrer) return;

        try {
            const from = new URL(document.referrer);
            const file = from.pathname.split("/").pop().toLowerCase();

            if (from.origin === location.origin && file === page && history.length > 1) {
                event.preventDefault();
                history.back();
            }
        } catch (error) {
        }
    }

    async function fetchProducts() {
        const response = await fetch(API_URL);

        if (!response.ok) throw new Error("Failed to load products.");

        const data = await response.json();

        if (!Array.isArray(data)) throw new Error("Unexpected response.");

        return data
            .filter(function (item) { return item && Number.isFinite(Number(item.id)); })
            .map(normalize);
    }

    function getRequestedId() {
        const raw = new URLSearchParams(window.location.search).get("id");

        return raw !== null && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : null;
    }

    async function init() {
        const id = getRequestedId();

        if (id === null) {
            showNotFound();
            return;
        }

        showLoading();

        try {
            allProducts = await fetchProducts();
        } catch (error) {
            console.error(error);
            showError();
            return;
        }

        product = allProducts.find(function (item) { return item.id === id; }) || null;

        if (!product) {
            showNotFound();
            return;
        }

        renderTopbar();
        renderProduct();
        renderRelated();
        renderRecent();

        if (typeof LumeraRecent !== "undefined") LumeraRecent.track(product.id);

        document.dispatchEvent(new CustomEvent("lumera:product-ready", { detail: { product: product } }));

        if (typeof LumeraWishlist !== "undefined") LumeraWishlist.syncButtons();
    }

    document.addEventListener("click", function (event) {
        const target = event.target;

        const qtyButton = target.closest("[data-qty]");
        if (qtyButton) {
            if (product && !qtyButton.disabled) setQuantity(quantity + Number(qtyButton.dataset.qty));
            return;
        }

        const heart = target.closest(".wishlist-btn");
        if (heart) {
            handleHeart(heart);
            return;
        }

        const addButton = target.closest("#pd-add");
        if (addButton) {
            if (product && !addButton.disabled) handleAddToCart(addButton);
            return;
        }

        const relatedAdd = target.closest("[data-related-add]");
        if (relatedAdd) {
            if (!relatedAdd.disabled) handleRelatedAdd(relatedAdd);
            return;
        }

        if (target.closest("[data-action='retry']")) {
            init();
            return;
        }

        const card = target.closest("#pd-related-grid .product-card, #pd-recent-grid .product-card");
        if (card && !target.closest("a, button")) {
            window.location.href = detailsUrl(card.dataset.productId);
        }
    });

    document.addEventListener("input", function (event) {
        if (event.target.id === "pd-qty" && product) onQuantityTyping(event.target);
    });

    document.addEventListener("focusout", function (event) {
        if (event.target.id === "pd-qty" && product) {
            setQuantity(parseInt(event.target.value, 10));
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.target.id !== "pd-qty") return;

        if (event.key === "Enter") {
            event.preventDefault();
            event.target.blur();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setQuantity(quantity + 1);
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            setQuantity(quantity - 1);
        }
    });

    $("pd-back").addEventListener("click", handleBack);

    window.addEventListener("storage", function (event) {
        if (event.key === CART_KEY || event.key === null) updateCartBadge();
    });

    updateCartBadge();
    init();
})();
