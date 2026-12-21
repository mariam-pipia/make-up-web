(function () {
    const { request, getSession, setSession, logout, loginUrl, escapeHtml, firstName } = window.LumeraAuth;
    const form = window.LumeraForm;

    const CURRENCY = "₾";
    const SECTIONS = ["orders", "profile", "password"];
    const STATUS_CLASSES = ["pending", "processing", "completed", "cancelled"];

    const loadingBox = document.getElementById("account-loading");
    const errorBox = document.getElementById("account-error");
    const errorText = document.getElementById("account-error-text");
    const layout = document.getElementById("account-layout");

    const greetingName = document.getElementById("greeting-name");
    const memberSince = document.getElementById("member-since");

    const ordersListView = document.getElementById("orders-list-view");
    const ordersList = document.getElementById("orders-list");
    const orderDetailView = document.getElementById("order-detail-view");
    const orderDetail = document.getElementById("order-detail");

    const profileForm = document.getElementById("profile-form");
    const profileAlert = document.getElementById("profile-alert");
    const profileButton = document.getElementById("profile-button");
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const profilePasswordField = document.getElementById("profile-password-field");
    const profilePasswordInput = document.getElementById("profileCurrentPassword");

    const passwordForm = document.getElementById("password-form");
    const passwordAlert = document.getElementById("password-alert");
    const passwordButton = document.getElementById("password-button");
    const currentPasswordInput = document.getElementById("currentPassword");
    const newPasswordInput = document.getElementById("newPassword");
    const confirmPasswordInput = document.getElementById("confirmNewPassword");

    let customer = null;
    let ordersLoaded = false;

    function formatPrice(amount) {
        const value = Number(amount) || 0;
        return CURRENCY + (Number.isInteger(value) ? value : value.toFixed(2));
    }

    function formatDate(value, withTime) {
        const options = { day: "numeric", month: "long", year: "numeric" };

        if (withTime) {
            options.hour = "2-digit";
            options.minute = "2-digit";
        }

        return new Date(value).toLocaleString("en-GB", options);
    }

    function statusBadge(status) {
        const name = String(status || "Pending");
        const key = name.toLowerCase();
        const className = STATUS_CLASSES.includes(key) ? key : "pending";

        return `<span class="status status--${className}">${escapeHtml(name)}</span>`;
    }

    function redirectToLogin(expired) {
        const target = loginUrl("account.html");
        window.location.replace(expired ? `${target}&reason=expired` : target);
    }

    function handleUnauthorized(result) {
        if (result.status === 401) {
            setSession(null);
            redirectToLogin(true);
            return true;
        }

        return false;
    }

    function showCustomer() {
        greetingName.textContent = firstName(customer);
        memberSince.textContent = `Member since ${formatDate(customer.createdAt)} · ${customer.email}`;
        nameInput.value = customer.fullName;
        emailInput.value = customer.email;
        profilePasswordInput.value = "";
        profilePasswordField.hidden = true;
    }

    function showSection(name) {
        SECTIONS.forEach(section => {
            document.querySelector(`[data-section="${section}"]`).hidden = section !== name;
        });

        document.querySelectorAll("[data-section-link]").forEach(link => {
            const active = link.dataset.sectionLink === name;
            link.classList.toggle("is-active", active);

            if (active) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function route() {
        const hash = window.location.hash.replace("#", "");
        const orderMatch = /^order-(\d+)$/.exec(hash);

        if (orderMatch) {
            showSection("orders");
            showOrderDetail(Number(orderMatch[1]));
            return;
        }

        const section = SECTIONS.includes(hash) ? hash : "orders";
        showSection(section);

        if (section === "orders") {
            orderDetailView.hidden = true;
            ordersListView.hidden = false;

            if (!ordersLoaded) {
                loadOrders();
            }
        }
    }

    function renderOrders(orders) {
        if (orders.length === 0) {
            ordersList.innerHTML = `
                <div class="empty-orders">
                    <div class="empty-orders__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 8h12l-1 12H7L6 8z"></path>
                            <path d="M9 8V6a3 3 0 0 1 6 0v2"></path>
                        </svg>
                    </div>
                    <h3>No orders yet</h3>
                    <p>When you place an order while logged in, you can follow it here.</p>
                    <a href="index.html" class="auth-button auth-button--inline">Start Shopping</a>
                </div>
            `;
            return;
        }

        ordersList.innerHTML = `
            <ul class="order-list">
                ${orders.map(order => `
                    <li class="order-row">
                        <div class="order-row__main">
                            <p class="order-row__id">Order #${escapeHtml(order.id)}</p>
                            <p class="order-row__meta">
                                ${escapeHtml(formatDate(order.createdAt))}
                                · ${escapeHtml(order.itemCount)} ${order.itemCount === 1 ? "item" : "items"}
                            </p>
                        </div>
                        <div class="order-row__status">${statusBadge(order.status)}</div>
                        <p class="order-row__total">${escapeHtml(formatPrice(order.total))}</p>
                        <a class="order-row__link" href="#order-${encodeURIComponent(order.id)}">View details</a>
                    </li>
                `).join("")}
            </ul>
        `;
    }

    async function loadOrders() {
        ordersList.innerHTML = `<p class="muted">Loading your orders...</p>`;

        const result = await request("/orders/mine");

        if (handleUnauthorized(result)) {
            return;
        }

        if (!result.ok) {
            ordersList.innerHTML = `
                <p class="muted">${escapeHtml(result.data.message)}</p>
                <button type="button" class="text-button" id="retry-orders">Try again</button>
            `;
            document.getElementById("retry-orders").addEventListener("click", loadOrders);
            return;
        }

        ordersLoaded = true;
        renderOrders(Array.isArray(result.data) ? result.data : []);
    }

    async function showOrderDetail(id) {
        ordersListView.hidden = true;
        orderDetailView.hidden = false;
        orderDetail.innerHTML = `<p class="muted">Loading order #${escapeHtml(id)}...</p>`;

        const result = await request(`/orders/mine/${encodeURIComponent(id)}`);

        if (handleUnauthorized(result)) {
            return;
        }

        if (!result.ok) {
            orderDetail.innerHTML = `
                <div class="empty-orders">
                    <h3>${result.status === 404 ? "Order not found" : "Something went wrong"}</h3>
                    <p>${result.status === 404
                        ? "This order doesn't exist or doesn't belong to your account."
                        : escapeHtml(result.data.message)}</p>
                </div>
            `;
            return;
        }

        const order = result.data;
        const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

        orderDetail.innerHTML = `
            <header class="order-detail__head">
                <div>
                    <h2>Order #${escapeHtml(order.id)}</h2>
                    <p class="muted">Placed on ${escapeHtml(formatDate(order.createdAt, true))}</p>
                </div>
                ${statusBadge(order.status)}
            </header>

            <ul class="order-items">
                ${order.items.map(item => `
                    <li class="order-item">
                        <a class="order-item__image" href="product-details.html?id=${encodeURIComponent(item.productId)}">
                            ${item.image
                                ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.productName)}" onerror="this.style.opacity='0'">`
                                : ""}
                        </a>
                        <div class="order-item__info">
                            <a class="order-item__name" href="product-details.html?id=${encodeURIComponent(item.productId)}">${escapeHtml(item.productName)}</a>
                            <p class="muted">${escapeHtml(formatPrice(item.price))} × ${escapeHtml(item.quantity)}</p>
                        </div>
                        <p class="order-item__qty">Qty ${escapeHtml(item.quantity)}</p>
                        <p class="order-item__total">${escapeHtml(formatPrice(item.lineTotal))}</p>
                    </li>
                `).join("")}
            </ul>

            <div class="order-summary">
                <div class="order-summary__block">
                    <h3>Delivery</h3>
                    <p>${escapeHtml(order.customerName)}</p>
                    <p>${escapeHtml(order.address)}</p>
                    <p class="muted">${escapeHtml(order.email)}</p>
                    ${order.paymentMethod ? `<h3 class="order-summary__payment">Payment</h3><p>${escapeHtml(order.paymentMethod)}</p>` : ""}
                </div>
                <dl class="order-summary__totals">
                    <div>
                        <dt>Items</dt>
                        <dd>${escapeHtml(itemCount)}</dd>
                    </div>
                    ${order.hasPriceBreakdown ? `
                        <div>
                            <dt>Subtotal</dt>
                            <dd>${escapeHtml(formatPrice(order.subtotal))}</dd>
                        </div>
                        ${order.discount > 0 ? `
                            <div>
                                <dt>Discount${order.promoCode ? ` (${escapeHtml(order.promoCode)})` : ""}</dt>
                                <dd>−${escapeHtml(formatPrice(order.discount))}</dd>
                            </div>
                        ` : ""}
                        <div>
                            <dt>Shipping</dt>
                            <dd>${order.shippingCost === 0 ? "Free" : escapeHtml(formatPrice(order.shippingCost))}</dd>
                        </div>
                    ` : ""}
                    <div class="order-summary__grand">
                        <dt>Total${order.hasPriceBreakdown ? "" : ' <span class="order-summary__note">excl. shipping</span>'}</dt>
                        <dd>${escapeHtml(formatPrice(order.total))}</dd>
                    </div>
                </dl>
            </div>
        `;
    }

    function updateEmailPasswordField() {
        const changed = emailInput.value.trim().toLowerCase() !== customer.email.toLowerCase();
        profilePasswordField.hidden = !changed;

        if (!changed) {
            profilePasswordInput.value = "";
            form.setFieldError(profileForm, "currentPassword", "");
        }
    }

    const profileValidators = {
        fullName: () => form.validateName(form.cleanName(nameInput.value)),
        email: () => form.validateEmail(emailInput.value.trim()),
        currentPassword: () => (!profilePasswordField.hidden && !profilePasswordInput.value
            ? "Enter your current password to change your email."
            : "")
    };

    const passwordValidators = {
        currentPassword: () => (currentPasswordInput.value ? "" : "Please enter your current password."),
        newPassword: () => {
            const error = form.validatePassword(newPasswordInput.value);

            if (error) {
                return error;
            }

            return newPasswordInput.value === currentPasswordInput.value
                ? "Your new password must be different from the current one."
                : "";
        },
        confirmNewPassword: () => form.validateConfirmation(newPasswordInput.value, confirmPasswordInput.value)
    };

    async function submitProfile(event) {
        event.preventDefault();
        form.showAlert(profileAlert, "");

        if (!form.runValidators(profileForm, profileValidators)) {
            return;
        }

        form.setLoading(profileButton, true, "Saving...");

        const result = await request("/customers/me", {
            method: "PUT",
            body: {
                fullName: form.cleanName(nameInput.value),
                email: emailInput.value.trim(),
                currentPassword: profilePasswordInput.value
            }
        });

        form.setLoading(profileButton, false);

        if (handleUnauthorized(result)) {
            return;
        }

        if (!result.ok) {
            if (form.showServerErrors(profileForm, result.data.errors)) {
                form.focusFirstError(profileForm);
            } else {
                form.showAlert(profileAlert, result.data.message);
            }

            return;
        }

        customer = result.data.customer;
        setSession(customer);
        showCustomer();
        form.clearErrors(profileForm);
        form.showAlert(profileAlert, result.data.message, "success");
    }

    async function submitPassword(event) {
        event.preventDefault();
        form.showAlert(passwordAlert, "");

        if (!form.runValidators(passwordForm, passwordValidators)) {
            return;
        }

        form.setLoading(passwordButton, true, "Updating...");

        const result = await request("/customers/me/password", {
            method: "PUT",
            body: {
                currentPassword: currentPasswordInput.value,
                newPassword: newPasswordInput.value,
                confirmNewPassword: confirmPasswordInput.value
            }
        });

        form.setLoading(passwordButton, false);

        if (handleUnauthorized(result)) {
            return;
        }

        if (!result.ok) {
            if (form.showServerErrors(passwordForm, result.data.errors)) {
                form.focusFirstError(passwordForm);
            } else {
                form.showAlert(passwordAlert, result.data.message);
            }

            return;
        }

        passwordForm.reset();
        newPasswordInput.dispatchEvent(new Event("input"));
        form.clearErrors(passwordForm);
        form.showAlert(passwordAlert, result.data.message, "success");
    }

    async function handleLogout(event) {
        const button = event.currentTarget;
        form.setLoading(button, true, "Logging out...");
        await logout();
        window.location.replace("index.html");
    }

    function bindEvents() {
        window.addEventListener("hashchange", route);

        document.getElementById("back-to-orders").addEventListener("click", () => {
            window.location.hash = "orders";
        });

        document.getElementById("logout-button").addEventListener("click", handleLogout);

        emailInput.addEventListener("input", updateEmailPasswordField);
        profileForm.addEventListener("submit", submitProfile);
        form.liveValidate(profileForm, profileValidators);

        passwordForm.addEventListener("submit", submitPassword);
        form.liveValidate(passwordForm, passwordValidators);
        form.watchPasswordRules(newPasswordInput, document.getElementById("password-rules"));

        newPasswordInput.addEventListener("input", () => {
            if (confirmPasswordInput.value) {
                form.setFieldError(passwordForm, "confirmNewPassword", passwordValidators.confirmNewPassword());
            }
        });
    }

    async function start() {
        loadingBox.hidden = false;
        errorBox.hidden = true;

        const session = await getSession(true);

        if (!session.available) {
            loadingBox.hidden = true;
            errorBox.hidden = false;
            errorText.textContent = "Cannot connect to the server. Please make sure the backend is running.";
            return;
        }

        if (!session.authenticated) {
            redirectToLogin(false);
            return;
        }

        customer = session.customer;
        showCustomer();

        loadingBox.hidden = true;
        layout.hidden = false;

        if (new URLSearchParams(window.location.search).get("welcome") === "1") {
            showWelcome();
            window.history.replaceState(null, "", "account.html" + window.location.hash);
        }

        route();
    }

    function showWelcome() {
        const banner = document.createElement("p");
        banner.className = "form-alert form-alert--success account-welcome";
        banner.setAttribute("role", "status");
        banner.textContent = `Welcome to LUMÉRA, ${firstName(customer)}! Your account is ready.`;
        document.querySelector(".account-hero").appendChild(banner);
    }

    document.getElementById("retry-button").addEventListener("click", start);
    bindEvents();
    start();
})();
