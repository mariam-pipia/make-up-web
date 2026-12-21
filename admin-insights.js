const rangeButtons = document.querySelectorAll("[data-range]");
const salesChart = document.getElementById("salesChart");
const trendCaption = document.getElementById("trendCaption");
const statusBreakdown = document.getElementById("statusBreakdown");
const bestSellers = document.getElementById("bestSellers");
const lowStock = document.getElementById("lowStock");
const lowStockCaption = document.getElementById("lowStockCaption");
const productCount = document.getElementById("productCount");

const customersContainer = document.getElementById("customersContainer");
const customerSearch = document.getElementById("customerSearch");
const customerCount = document.getElementById("customerCount");

const promosContainer = document.getElementById("promosContainer");
const promoFormContainer = document.getElementById("promoFormContainer");
const promoForm = document.getElementById("promoForm");
const promoFormTitle = document.getElementById("promoFormTitle");
const promoError = document.getElementById("promoError");

let selectedRange = "30d";
let analyticsRequest = 0;
let customersData = [];
let promosData = [];
let searchTimer = null;

const RANGE_LABELS = {
    today: "Today, by hour",
    "7d": "Last 7 days, by day",
    "30d": "Last 30 days, by day",
    year: "This year, by month"
};

function money(value) {
    const amount = Number(value) || 0;

    return "₾" + amount.toLocaleString("en-US", {
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
        maximumFractionDigits: 2
    });
}

function shortDate(value) {
    return value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";
}

async function adminFetch(path, options = {}) {
    let response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            credentials: "include",
            ...options,
            headers: options.body ? { "Content-Type": "application/json" } : undefined
        });
    } catch {
        throw new Error("Cannot connect to server.");
    }

    if (response.status === 401 || response.status === 403) {
        window.location.href = "admin-login.html";
        throw new Error("Please log in again.");
    }

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(result?.message || "Something went wrong.");
    }

    return result;
}

async function loadAnalytics() {
    const requestId = ++analyticsRequest;

    try {
        const data = await adminFetch(`/admin/analytics?range=${encodeURIComponent(selectedRange)}`);

        if (requestId !== analyticsRequest) return;

        renderAnalytics(data);
    } catch (error) {
        salesChart.textContent = error.message;
    }
}

function renderAnalytics(data) {
    const totals = data.totals;

    totalRevenue.textContent = money(totals.revenue);
    totalOrders.textContent = totals.orders;
    pendingOrders.textContent = totals.pending;
    document.getElementById("totalCustomers").textContent = totals.customers;
    document.getElementById("averageOrder").textContent = totals.orders
        ? `Average order ${money(totals.averageOrder)}`
        : "No orders in this period";
    document.getElementById("orderStatusLine").textContent =
        `${totals.completed} completed · ${totals.cancelled} cancelled`;
    document.getElementById("newCustomers").textContent =
        `${totals.newCustomers} new in this period`;

    trendCaption.textContent = RANGE_LABELS[data.range];
    renderChart(data.trend);

    const statuses = [
        ["Pending", totals.pending],
        ["Processing", totals.processing],
        ["Completed", totals.completed],
        ["Cancelled", totals.cancelled]
    ];

    statusBreakdown.innerHTML = statuses.map(([name, count]) => {
        const percent = totals.orders ? Math.round((count / totals.orders) * 100) : 0;

        return `
            <li>
                <span class="status-name">${name}</span>
                <span class="status-bar"><span class="status-bar__fill status-bar__fill--${name.toLowerCase()}" style="width:${percent}%"></span></span>
                <strong>${count}</strong>
            </li>
        `;
    }).join("");

    productCount.textContent = `${totals.products} products in the catalog`;

    bestSellers.innerHTML = data.bestSellers.length === 0
        ? '<li class="empty-line">No sales in this period yet.</li>'
        : data.bestSellers.map(item => `
            <li>
                <img src="${escapeHTML(item.image)}" alt="" onerror="this.style.visibility='hidden'">
                <span class="best-name">${escapeHTML(item.name)}</span>
                <span class="best-meta">${item.quantity} sold · ${money(item.revenue)}</span>
            </li>
        `).join("");

    lowStockCaption.textContent = `${data.lowStockThreshold} or fewer`;

    if (data.lowStock.length === 0) {
        lowStock.innerHTML = data.untrackedProducts === data.totals.products
            ? '<li class="empty-line">Stock isn\'t tracked yet. Add a stock quantity to products in the Products section.</li>'
            : '<li class="empty-line">All tracked products are well stocked.</li>';
    } else {
        lowStock.innerHTML = data.lowStock.map(item => `
            <li>
                <span>${escapeHTML(item.name)}</span>
                <span class="stock-tag ${item.stock === 0 ? "stock-tag--out" : "stock-tag--low"}">
                    ${item.stock === 0 ? "Out of stock" : `${item.stock} left`}
                </span>
            </li>
        `).join("");
    }
}

function renderChart(points) {
    if (!points.length) {
        salesChart.textContent = "No data for this period.";
        return;
    }

    const width = 720;
    const height = 260;
    const padding = { top: 16, right: 12, bottom: 34, left: 64 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    const maxRevenue = Math.max(...points.map(point => point.revenue), 0);
    const niceMax = maxRevenue === 0 ? 100 : Math.ceil(maxRevenue / 50) * 50;
    const slot = innerWidth / points.length;
    const barWidth = Math.max(3, Math.min(32, slot * 0.62));
    const labelEvery = Math.ceil(points.length / 8);

    const grid = [0, 0.5, 1].map(fraction => {
        const y = padding.top + innerHeight - innerHeight * fraction;

        return `
            <line x1="${padding.left}" x2="${width - padding.right}" y1="${y}" y2="${y}" class="chart-grid"></line>
            <text x="${padding.left - 10}" y="${y + 4}" class="chart-axis" text-anchor="end">${money(niceMax * fraction)}</text>
        `;
    }).join("");

    const bars = points.map((point, index) => {
        const barHeight = niceMax ? (point.revenue / niceMax) * innerHeight : 0;
        const x = padding.left + slot * index + (slot - barWidth) / 2;
        const y = padding.top + innerHeight - barHeight;
        const isLast = index === points.length - 1;
        const showLabel = isLast || (index % labelEvery === 0 && points.length - 1 - index >= labelEvery / 2 + 0.5);
        const label = showLabel
            ? `<text x="${x + barWidth / 2}" y="${height - 12}" class="chart-axis" text-anchor="middle">${escapeHTML(point.label)}</text>`
            : "";

        return `
            <g>
                <title>${escapeHTML(point.label)}: ${money(point.revenue)} from ${point.orders} ${point.orders === 1 ? "order" : "orders"}</title>
                <rect x="${x}" y="${padding.top}" width="${barWidth}" height="${innerHeight}" class="chart-hit"></rect>
                <rect x="${x}" y="${y}" width="${barWidth}" height="${Math.max(barHeight, point.revenue > 0 ? 2 : 0)}" class="chart-bar"></rect>
                ${label}
            </g>
        `;
    }).join("");

    const total = points.reduce((sum, point) => sum + point.revenue, 0);

    salesChart.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Revenue chart, total ${money(total)}">
            ${grid}
            ${bars}
        </svg>
    `;
}

rangeButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedRange = button.dataset.range;
        rangeButtons.forEach(item => item.classList.toggle("active", item === button));
        loadAnalytics();
    });
});

async function loadCustomers() {
    customersContainer.textContent = "Loading customers...";

    try {
        const query = customerSearch.value.trim();
        customersData = await adminFetch(`/admin/customers${query ? `?search=${encodeURIComponent(query)}` : ""}`);
        renderCustomers();
    } catch (error) {
        customersContainer.textContent = error.message;
    }
}

function renderCustomers() {
    customerCount.textContent = `${customersData.length} ${customersData.length === 1 ? "customer" : "customers"}`;

    if (customersData.length === 0) {
        customersContainer.innerHTML = customerSearch.value.trim()
            ? "<p>No customers match your search.</p>"
            : "<p>No registered customers yet.</p>";
        return;
    }

    customersContainer.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Registered</th>
                        <th>Orders</th>
                        <th>Total Spent</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${customersData.map(customer => `
                        <tr>
                            <td>${escapeHTML(customer.fullName)}</td>
                            <td>${escapeHTML(customer.email)}</td>
                            <td>${shortDate(customer.createdAt)}</td>
                            <td>${customer.orderCount}</td>
                            <td>${money(customer.totalSpent)}</td>
                            <td><span class="account-status ${customer.isDisabled ? "is-disabled" : ""}">${customer.isDisabled ? "Disabled" : "Active"}</span></td>
                            <td>
                                <div class="order-actions">
                                    <button class="details-button" data-customer-action="details" data-id="${escapeHTML(customer.id)}">Details</button>
                                    <button class="edit-button" data-customer-action="toggle" data-id="${escapeHTML(customer.id)}">${customer.isDisabled ? "Enable" : "Disable"}</button>
                                </div>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

async function showCustomerDetails(id) {
    detailsBody.innerHTML = "<p>Loading customer...</p>";
    detailsModal.classList.add("active");

    try {
        const customer = await adminFetch(`/admin/customers/${encodeURIComponent(id)}`);

        detailsBody.innerHTML = `
            <h2>${escapeHTML(customer.fullName)}</h2>

            <div class="details-info-grid">
                <div class="details-info">
                    <span>Email Address</span>
                    <strong><a href="mailto:${escapeHTML(customer.email)}">${escapeHTML(customer.email)}</a></strong>
                </div>
                <div class="details-info">
                    <span>Registered</span>
                    <strong>${shortDate(customer.createdAt)}</strong>
                </div>
                <div class="details-info">
                    <span>Account Status</span>
                    <strong>${customer.isDisabled ? "Disabled" : "Active"}</strong>
                </div>
                <div class="details-info">
                    <span>Total Spent</span>
                    <strong>${money(customer.totalSpent)} across ${customer.orderCount} ${customer.orderCount === 1 ? "order" : "orders"}</strong>
                </div>
            </div>

            <h3>Order History</h3>

            ${customer.orders.length === 0
                ? "<p>This customer hasn't ordered yet.</p>"
                : customer.orders.map(order => `
                    <div class="detail-product">
                        <p><strong>Order #${escapeHTML(order.id)}</strong> · ${shortDate(order.createdAt)}</p>
                        <p>${order.itemCount} ${order.itemCount === 1 ? "item" : "items"} · ${money(order.total)} · ${escapeHTML(order.status)}</p>
                        <p>${escapeHTML(order.address)}</p>
                    </div>
                `).join("")}
        `;
    } catch (error) {
        detailsBody.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
    }
}

async function toggleCustomer(id) {
    const customer = customersData.find(item => item.id === id);

    if (!customer) return;

    const disabling = !customer.isDisabled;
    const confirmed = window.confirm(disabling
        ? `Disable ${customer.fullName}'s account? They will be signed out and can't log in until you enable it again.`
        : `Enable ${customer.fullName}'s account again?`);

    if (!confirmed) return;

    try {
        const result = await adminFetch(`/admin/customers/${encodeURIComponent(id)}/status`, {
            method: "PUT",
            body: JSON.stringify({ isDisabled: disabling })
        });

        showToast(result.message, "success");
        await loadCustomers();
    } catch (error) {
        showToast(error.message, "error");
    }
}

customerSearch.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadCustomers, 250);
});

customersContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-customer-action]");

    if (!button) return;

    if (button.dataset.customerAction === "details") {
        showCustomerDetails(button.dataset.id);
    } else {
        toggleCustomer(button.dataset.id);
    }
});

function describePromo(promo) {
    return promo.discountType === "Percentage"
        ? `${Number(promo.value)}% off`
        : `${money(promo.value)} off`;
}

function promoState(promo) {
    if (!promo.isActive) return ["Inactive", "is-disabled"];
    if (promo.expiresAt && new Date(promo.expiresAt) <= new Date()) return ["Expired", "is-disabled"];
    if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) return ["Used up", "is-disabled"];

    return ["Active", ""];
}

async function loadPromos() {
    promosContainer.textContent = "Loading promo codes...";

    try {
        promosData = await adminFetch("/promo-codes");
        renderPromos();
    } catch (error) {
        promosContainer.textContent = error.message;
    }
}

function renderPromos() {
    if (promosData.length === 0) {
        promosContainer.innerHTML = "<p>No promo codes yet. Create one to offer a discount at checkout.</p>";
        return;
    }

    promosContainer.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Discount</th>
                        <th>Minimum</th>
                        <th>Expires</th>
                        <th>Used</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${promosData.map(promo => {
                        const [state, className] = promoState(promo);

                        return `
                            <tr>
                                <td><strong>${escapeHTML(promo.code)}</strong></td>
                                <td>${describePromo(promo)}</td>
                                <td>${promo.minimumOrderAmount > 0 ? money(promo.minimumOrderAmount) : "-"}</td>
                                <td>${promo.expiresAt ? shortDate(promo.expiresAt) : "Never"}</td>
                                <td>${promo.usedCount}${promo.usageLimit !== null ? ` / ${promo.usageLimit}` : ""}</td>
                                <td><span class="account-status ${className}">${state}</span></td>
                                <td>
                                    <div class="order-actions">
                                        <button class="edit-button" data-promo-action="edit" data-id="${promo.id}">Edit</button>
                                        <button class="details-button" data-promo-action="delete" data-id="${promo.id}">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function openPromoForm(promo) {
    promoForm.reset();
    promoError.hidden = true;
    document.getElementById("promoId").value = promo ? promo.id : "";
    promoFormTitle.textContent = promo ? `Edit ${promo.code}` : "New Promo Code";

    if (promo) {
        document.getElementById("promoCode").value = promo.code;
        document.getElementById("promoType").value = promo.discountType;
        document.getElementById("promoValue").value = promo.value;
        document.getElementById("promoMinimum").value = promo.minimumOrderAmount || "";
        document.getElementById("promoExpires").value = promo.expiresAt ? promo.expiresAt.slice(0, 10) : "";
        document.getElementById("promoLimit").value = promo.usageLimit ?? "";
        document.getElementById("promoActive").checked = promo.isActive;
    }

    promoFormContainer.hidden = false;
    document.getElementById("promoCode").focus();
}

function closePromoForm() {
    promoForm.reset();
    promoFormContainer.hidden = true;
}

promoForm.addEventListener("submit", async event => {
    event.preventDefault();

    const id = document.getElementById("promoId").value;
    const expires = document.getElementById("promoExpires").value;
    const limit = document.getElementById("promoLimit").value.trim();
    const button = document.getElementById("savePromoButton");

    const promo = {
        code: document.getElementById("promoCode").value.trim().toUpperCase(),
        discountType: document.getElementById("promoType").value,
        value: Number(document.getElementById("promoValue").value),
        minimumOrderAmount: Number(document.getElementById("promoMinimum").value || 0),
        expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : null,
        usageLimit: limit ? Number(limit) : null,
        isActive: document.getElementById("promoActive").checked
    };

    promoError.hidden = true;
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        await adminFetch(id ? `/promo-codes/${id}` : "/promo-codes", {
            method: id ? "PUT" : "POST",
            body: JSON.stringify(promo)
        });

        closePromoForm();
        showToast(id ? "Promo code updated." : "Promo code created.", "success");
        await loadPromos();
    } catch (error) {
        promoError.textContent = error.message;
        promoError.hidden = false;
    } finally {
        button.disabled = false;
        button.textContent = "Save Promo Code";
    }
});

promosContainer.addEventListener("click", async event => {
    const button = event.target.closest("[data-promo-action]");

    if (!button) return;

    const promo = promosData.find(item => item.id === Number(button.dataset.id));

    if (!promo) return;

    if (button.dataset.promoAction === "edit") {
        openPromoForm(promo);
        promoFormContainer.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
    }

    if (!window.confirm(`Delete the promo code ${promo.code}? Customers won't be able to use it anymore.`)) return;

    try {
        await adminFetch(`/promo-codes/${promo.id}`, { method: "DELETE" });
        showToast("Promo code deleted.", "success");
        await loadPromos();
    } catch (error) {
        showToast(error.message, "error");
    }
});

document.getElementById("addPromoButton").addEventListener("click", () => openPromoForm(null));
document.getElementById("cancelPromoButton").addEventListener("click", closePromoForm);

sectionLoaders.dashboard = () => {
    loadAnalytics();
    loadOrders();
};
sectionLoaders.customers = () => loadCustomers();
sectionLoaders.promos = () => {
    closePromoForm();
    loadPromos();
};
