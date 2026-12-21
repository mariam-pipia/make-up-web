
const API_URL = (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api";

const totalOrders = document.getElementById("totalOrders");
const pendingOrders = document.getElementById("pendingOrders");
const totalRevenue = document.getElementById("totalRevenue");
const ordersContainer = document.getElementById("ordersContainer");
const allOrdersContainer = document.getElementById("allOrdersContainer");
const logoutButton = document.getElementById("logoutButton");

const dashboardLink = document.getElementById("dashboardLink");
const ordersLink = document.getElementById("ordersLink");
const productsLink = document.getElementById("productsLink");
const customersLink = document.getElementById("customersLink");
const promosLink = document.getElementById("promosLink");

const dashboardSection = document.getElementById("dashboardSection");
const ordersSection = document.getElementById("ordersSection");
const productsSection = document.getElementById("productsSection");
const customersSection = document.getElementById("customersSection");
const promosSection = document.getElementById("promosSection");
const pageTitle = document.getElementById("pageTitle");

const productsContainer = document.getElementById("productsContainer");
const productForm = document.getElementById("productForm");
const productFormContainer = document.getElementById("productFormContainer");
const productFormTitle = document.getElementById("productFormTitle");

const addProductButton = document.getElementById("addProductButton");
const cancelProductButton = document.getElementById("cancelProductButton");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productCategory = document.getElementById("productCategory");
const productImage = document.getElementById("productImage");
const productStock = document.getElementById("productStock");

let ordersData = [];
let productsData = [];
let selectedOrderId = null;
let selectedImageFile = null;

const statuses = [
    "Pending",
    "Processing",
    "Completed",
    "Cancelled"
];

const style = document.createElement("style");

style.textContent = `
    [hidden] {
        display: none !important;
    }

    .table-wrapper {
        width: 100%;
        overflow-x: auto;
    }

    .order-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: nowrap;
        white-space: nowrap;
    }

    .order-actions button {
        padding: 9px 13px;
        border: none;
        border-radius: 7px;
        color: white;
        cursor: pointer;
        font-size: 12px;
        transition: 0.2s;
    }

    .details-button {
        background: #bd6878;
    }

    .details-button:hover {
        background: #a95164;
    }

    .edit-button {
        background: #30272a;
    }

    .edit-button:hover {
        background: #514047;
    }

    .order-actions button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .details-modal,
    .status-modal {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(35, 24, 28, 0.55);
        backdrop-filter: blur(4px);
        z-index: 9999;
        align-items: center;
        justify-content: center;
        padding: 20px;
    }

    .details-modal.active,
    .status-modal.active {
        display: flex;
    }

    .details-content {
        background: white;
        width: 100%;
        max-width: 650px;
        max-height: 85vh;
        overflow-y: auto;
        padding: 35px;
        border-radius: 18px;
        position: relative;
        box-shadow: 0 15px 50px rgba(0,0,0,0.15);
        animation: modalIn 0.25s ease;
    }

    @keyframes modalIn {
        from {
            opacity: 0;
            transform: translateY(15px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .details-content h2 {
        font-size: 25px;
        color: #292326;
        margin: 0 40px 25px 0;
        padding-bottom: 15px;
        border-bottom: 1px solid #f1dce1;
    }

    .details-content h3 {
        color: #bd6878;
        font-size: 18px;
        margin: 28px 0 15px;
    }

    .details-info-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
    }

    .details-info {
        background: #fff5f7;
        border: 1px solid #f5e2e7;
        border-radius: 12px;
        padding: 16px;
        min-width: 0;
    }

    .details-info.full {
        grid-column: 1 / -1;
    }

    .details-info span {
        display: block;
        font-size: 11px;
        color: #a47b84;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 9px;
    }

    .details-info strong {
        display: block;
        color: #30272a;
        font-size: 14px;
        overflow-wrap: anywhere;
    }

    .detail-product {
        padding: 17px;
        background: #fff7f8;
        border: 1px solid #f2e1e5;
        border-radius: 12px;
        margin-bottom: 12px;
    }

    .detail-product p {
        margin: 8px 0;
        font-size: 13px;
        color: #66565b;
    }

    .detail-product p:first-child {
        font-size: 15px;
        color: #30272a;
        margin-bottom: 13px;
    }

    .details-total {
        margin-top: 20px;
        padding: 20px;
        background: #bd6878;
        color: white;
        border-radius: 12px;
        text-align: right;
        font-size: 21px;
        font-weight: bold;
    }

    .details-close {
        position: absolute;
        right: 22px;
        top: 20px;
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 50%;
        background: #fff0f3;
        color: #bd6878;
        font-size: 24px;
        cursor: pointer;
        transition: 0.2s;
    }

    .details-close:hover {
        background: #f5dce2;
    }

    .status-modal-content {
        background: white;
        width: 100%;
        max-width: 400px;
        padding: 30px;
        border-radius: 16px;
        box-shadow: 0 15px 50px rgba(0,0,0,0.15);
        animation: modalIn 0.25s ease;
    }

    .status-modal-content h2 {
        color: #30272a;
        margin-bottom: 10px;
        font-size: 23px;
    }

    .status-modal-content p {
        color: #987b83;
        margin-bottom: 22px;
        font-size: 14px;
    }

    .status-modal-content select {
        width: 100%;
        padding: 13px;
        border: 1px solid #ead5db;
        border-radius: 8px;
        margin-bottom: 18px;
        background: white;
        color: #49383e;
        outline: none;
    }

    .status-modal-content button {
        width: 100%;
        padding: 13px;
        border: none;
        border-radius: 8px;
        background: #bd6878;
        color: white;
        cursor: pointer;
        transition: 0.2s;
    }

    .status-modal-content button:hover {
        background: #a95164;
    }

    .status-modal-content button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .status-modal-content .status-cancel {
        margin-top: 10px;
        background: #f8edf0;
        color: #bd6878;
    }

    .status-modal-content .status-cancel:hover {
        background: #f2dfe4;
    }

    .toast-container {
        position: fixed;
        top: 25px;
        right: 25px;
        z-index: 10001;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .custom-toast {
        min-width: 280px;
        max-width: 360px;
        padding: 17px 20px;
        border-radius: 12px;
        background: white;
        box-shadow: 0 8px 30px rgba(0,0,0,0.13);
        border-left: 4px solid #bd6878;
        color: #403438;
        font-size: 14px;
        transition: 0.3s;
        animation: toastIn 0.3s ease;
    }

    .custom-toast.success {
        border-left-color: #78a98b;
    }

    .custom-toast.error {
        border-left-color: #d65d70;
    }

    @keyframes toastIn {
        from {
            opacity: 0;
            transform: translateX(25px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .products-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        margin-bottom: 25px;
        flex-wrap: wrap;
    }

    .products-header h2 {
        color: #30272a;
    }

    #addProductButton,
    #saveProductButton {
        background: #bd6878;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 8px;
        cursor: pointer;
        transition: 0.2s;
    }

    #addProductButton:hover,
    #saveProductButton:hover {
        background: #a95164;
    }

    #productFormContainer {
        background: white;
        border: 1px solid #f0dfe3;
        border-radius: 14px;
        padding: 25px;
        margin-bottom: 25px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.04);
    }

    #productFormTitle {
        color: #30272a;
        margin-bottom: 22px;
    }

    #productForm {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 18px;
    }

    #productForm label {
        display: block;
        margin-bottom: 8px;
        color: #66565b;
        font-size: 13px;
    }

    #productForm input {
        width: 100%;
        padding: 13px;
        border: 1px solid #ead5db;
        border-radius: 8px;
        outline: none;
        color: #49383e;
        background: #fffafa;
    }

    #productForm input:focus {
        border-color: #bd6878;
    }

    .product-form-buttons {
        grid-column: 1 / -1;
        display: flex;
        gap: 10px;
        margin-top: 5px;
    }

    #cancelProductButton {
        padding: 12px 20px;
        border: none;
        border-radius: 8px;
        background: #f8edf0;
        color: #bd6878;
        cursor: pointer;
    }

    #productsContainer {
        background: white;
        border-radius: 14px;
        overflow: hidden;
    }

    .product-table {
        width: 100%;
        border-collapse: collapse;
        min-width: 750px;
    }

    .product-table th,
    .product-table td {
        padding: 15px;
        text-align: left;
        border-bottom: 1px solid #f1e5e8;
        font-size: 13px;
    }

    .product-table th {
        background: #fff5f7;
        color: #76545d;
        font-weight: 600;
    }

    .product-table td {
        color: #49383e;
    }

    .product-image-preview {
        width: 48px;
        height: 48px;
        object-fit: cover;
        border-radius: 8px;
        background: #fff5f7;
    }

    .product-actions {
        display: flex;
        gap: 8px;
        white-space: nowrap;
    }

    .product-actions button {
        border: none;
        border-radius: 7px;
        padding: 9px 12px;
        color: white;
        cursor: pointer;
        font-size: 12px;
    }

    .product-edit-button {
        background: #30272a;
    }

    .product-delete-button {
        background: #bd6878;
    }

    .product-actions button:hover {
        opacity: 0.82;
    }

    .image-upload-container {
        grid-column: 1 / -1;
        margin-top: 5px;
    }

    .image-upload-container label {
        display: block;
        margin-bottom: 8px;
        color: #66565b;
        font-size: 13px;
    }

    .image-upload-container input {
        width: 100%;
        padding: 12px;
        border: 1px dashed #bd6878;
        border-radius: 8px;
        background: #fff5f7;
        cursor: pointer;
    }

    #productImagePreview {
        width: 130px;
        height: 130px;
        object-fit: cover;
        border-radius: 12px;
        margin-top: 15px;
        border: 1px solid #f0dfe3;
        background: #fff5f7;
    }

    #imageUploadMessage {
        font-size: 12px;
        color: #bd6878;
        margin-top: 8px;
    }

    @media (max-width: 600px) {
        .details-content {
            padding: 25px 18px;
        }

        .details-info-grid {
            grid-template-columns: 1fr;
        }

        .details-info.full {
            grid-column: auto;
        }

        .status-modal-content {
            padding: 25px 20px;
        }

        .toast-container {
            left: 15px;
            right: 15px;
            top: 15px;
        }

        .custom-toast {
            min-width: 0;
            max-width: none;
        }

        #productForm {
            grid-template-columns: 1fr;
        }

        .product-form-buttons {
            grid-column: auto;
        }
    }
`;

document.head.appendChild(style);

document.body.insertAdjacentHTML("beforeend", `
    <div class="details-modal" id="detailsModal">
        <div class="details-content">
            <button class="details-close" id="detailsClose">&times;</button>
            <div id="detailsBody"></div>
        </div>
    </div>

    <div class="status-modal" id="statusModal">
        <div class="status-modal-content">
            <h2>Update Status</h2>
            <p id="statusOrderTitle">Change order status</p>

            <select id="newOrderStatus">
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
            </select>

            <button id="saveStatusButton">Save Changes</button>
            <button class="status-cancel" id="cancelStatusButton">
                Cancel
            </button>
        </div>
    </div>
`);

const detailsModal = document.getElementById("detailsModal");
const detailsBody = document.getElementById("detailsBody");
const detailsClose = document.getElementById("detailsClose");

const statusModal = document.getElementById("statusModal");
const newOrderStatus = document.getElementById("newOrderStatus");
const statusOrderTitle = document.getElementById("statusOrderTitle");
const saveStatusButton = document.getElementById("saveStatusButton");
const cancelStatusButton = document.getElementById("cancelStatusButton");

const toastContainer = document.createElement("div");
toastContainer.className = "toast-container";
document.body.appendChild(toastContainer);

const productImageUploadParent = productImage.parentElement;

productImage.type = "hidden";

const imageUploadContainer = document.createElement("div");
imageUploadContainer.className = "image-upload-container";

imageUploadContainer.innerHTML = `
    <label for="productImageFile">Product Image</label>
    <input
        type="file"
        id="productImageFile"
        accept="image/png,image/jpeg,image/webp,image/gif"
    >
    <img
        id="productImagePreview"
        src=""
        alt="Product Preview"
        style="display:none;"
    >
    <p id="imageUploadMessage"></p>
`;

productImageUploadParent.appendChild(imageUploadContainer);

const productImageFile = document.getElementById("productImageFile");
const productImagePreview = document.getElementById("productImagePreview");
const imageUploadMessage = document.getElementById("imageUploadMessage");

function showToast(message, type = "success") {
    const toast = document.createElement("div");

    toast.className = `custom-toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(25px)";

        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showImagePreview(imageUrl) {
    if (!imageUrl) {
        productImagePreview.style.display = "none";
        productImagePreview.src = "";
        return;
    }

    productImagePreview.src = imageUrl;
    productImagePreview.style.display = "block";
}

productImageFile.addEventListener("change", function() {
    const file = productImageFile.files[0];

    selectedImageFile = file || null;

    imageUploadMessage.textContent = "";

    if (!file) {
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showToast("Image must be smaller than 5 MB.", "error");
        productImageFile.value = "";
        selectedImageFile = null;
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
        showToast("Please select a valid image.", "error");
        productImageFile.value = "";
        selectedImageFile = null;
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {
        showImagePreview(event.target.result);
    };

    reader.readAsDataURL(file);
});

async function uploadProductImage(file) {
    const formData = new FormData();

    formData.append("image", file);

    const response = await fetch(`${API_URL}/products/upload`, {
        method: "POST",
        credentials: "include",
        body: formData
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.message ||
            result?.title ||
            "Image upload failed."
        );
    }

    return result.imageUrl;
}

const adminSections = {
    dashboard: { link: dashboardLink, element: dashboardSection, title: "Dashboard" },
    orders: { link: ordersLink, element: ordersSection, title: "Orders" },
    products: { link: productsLink, element: productsSection, title: "Products" },
    customers: { link: customersLink, element: customersSection, title: "Customers" },
    promos: { link: promosLink, element: promosSection, title: "Promo Codes" }
};

const sectionLoaders = {
    orders: () => loadOrders(),
    products: () => loadProducts()
};

function showSection(section) {
    Object.entries(adminSections).forEach(([name, item]) => {
        item.element.hidden = name !== section;
        item.link.classList.toggle("active", name === section);
    });

    pageTitle.textContent = adminSections[section].title;

    if (sectionLoaders[section]) {
        sectionLoaders[section]();
    }
}

Object.entries(adminSections).forEach(([name, item]) => {
    item.link.addEventListener("click", event => {
        event.preventDefault();
        showSection(name);
    });
});

async function checkAdmin() {
    try {
        const response = await fetch(`${API_URL}/admin/me`, {
            credentials: "include"
        });

        if (!response.ok) {
            window.location.href = "admin-login.html";
            return false;
        }

        return true;

    } catch {
        ordersContainer.textContent = "Cannot connect to server.";
        return false;
    }
}

async function loadOrders() {
    try {
        ordersContainer.textContent = "Loading orders...";

        if (allOrdersContainer) {
            allOrdersContainer.textContent = "Loading orders...";
        }

        const response = await fetch(`${API_URL}/orders`, {
            credentials: "include"
        });

        if (response.status === 401 || response.status === 403) {
            window.location.href = "admin-login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load orders.");
        }

        ordersData = await response.json();

        displayOrders(ordersData);

    } catch (error) {
        ordersContainer.textContent = error.message;

        if (allOrdersContainer) {
            allOrdersContainer.textContent = error.message;
        }
    }
}

function renderOrdersTable(orders, container) {
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = "<p>No orders yet.</p>";
        return;
    }

    container.innerHTML = `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    ${orders.map(order => `
                        <tr>
                            <td>#${escapeHTML(order.id)}</td>
                            <td>
                                ${escapeHTML(order.customerName)}
                                <span class="customer-type">${order.customerId ? "Account" : "Guest"}</span>
                            </td>
                            <td>${escapeHTML(order.email)}</td>
                            <td>₾${Number(order.total || 0).toFixed(2)}</td>

                            <td>
                                <span class="status">
                                    ${escapeHTML(order.status || "Pending")}
                                </span>
                            </td>

                            <td>
                                ${order.createdAt
                                    ? new Date(order.createdAt).toLocaleDateString()
                                    : "-"}
                            </td>

                            <td>
                                <div class="order-actions">
                                    <button
                                        class="details-button"
                                        data-action="details"
                                        data-id="${escapeHTML(order.id)}">
                                        Details
                                    </button>

                                    <button
                                        class="edit-button"
                                        data-action="edit"
                                        data-id="${escapeHTML(order.id)}">
                                        Edit
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function displayOrders(orders) {
    const newestFirst = [...orders].sort((first, second) =>
        new Date(second.createdAt) - new Date(first.createdAt)
    );

    renderOrdersTable(newestFirst.slice(0, 6), ordersContainer);
    renderOrdersTable(newestFirst, allOrdersContainer);
}

function openStatusModal(id) {
    const order = ordersData.find(o => o.id === Number(id));

    if (!order) {
        showToast("Order not found.", "error");
        return;
    }

    selectedOrderId = order.id;

    statusOrderTitle.textContent = `Change status for Order #${order.id}`;

    newOrderStatus.value = statuses.includes(order.status)
        ? order.status
        : "Pending";

    statusModal.classList.add("active");
}

async function updateOrderStatus(id) {
    const status = newOrderStatus.value;

    saveStatusButton.disabled = true;
    saveStatusButton.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/orders/${id}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                status: status
            })
        });

        const result = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(result?.message || "Could not update status.");
        }

        statusModal.classList.remove("active");
        selectedOrderId = null;

        showToast("Order status updated successfully!", "success");

        await loadOrders();

        if (typeof loadAnalytics === "function") {
            loadAnalytics();
        }

    } catch (error) {
        showToast(error.message, "error");

    } finally {
        saveStatusButton.disabled = false;
        saveStatusButton.textContent = "Save Changes";
    }
}

function showOrderDetails(id) {
    const order = ordersData.find(o => o.id === Number(id));

    if (!order) {
        showToast("Order not found.", "error");
        return;
    }

    detailsBody.innerHTML = `
        <h2>Order #${escapeHTML(order.id)}</h2>

        <div class="details-info-grid">

            <div class="details-info">
                <span>Customer Name</span>
                <strong>${escapeHTML(order.customerName)}</strong>
            </div>

            <div class="details-info">
                <span>Email Address</span>
                <strong>${escapeHTML(order.email)}</strong>
            </div>

            <div class="details-info full">
                <span>Delivery Address</span>
                <strong>${escapeHTML(order.address)}</strong>
            </div>

            <div class="details-info">
                <span>Order Status</span>
                <strong>${escapeHTML(order.status || "Pending")}</strong>
            </div>

            <div class="details-info">
                <span>Customer Type</span>
                <strong>${order.customerId ? "Registered account" : "Guest checkout"}</strong>
            </div>

            <div class="details-info">
                <span>Payment</span>
                <strong>${escapeHTML(order.paymentMethod || "Not recorded")}</strong>
            </div>

            <div class="details-info">
                <span>Order Date</span>
                <strong>${
                    order.createdAt
                        ? new Date(order.createdAt).toLocaleString()
                        : "-"
                }</strong>
            </div>

        </div>

        <h3>Ordered Products</h3>

        ${(order.items || []).map(item => `
            <div class="detail-product">
                <p><strong>${escapeHTML(item.productName)}</strong></p>
                <p>Unit Price: ₾${Number(item.price || 0).toFixed(2)}</p>
                <p>Quantity: ${escapeHTML(item.quantity)}</p>
                <p>Subtotal: ₾${(
                    Number(item.price || 0) *
                    Number(item.quantity || 0)
                ).toFixed(2)}</p>
            </div>
        `).join("")}

        ${order.hasPriceBreakdown ? `
            <div class="details-breakdown">
                <p><span>Subtotal</span><span>₾${Number(order.subtotal).toFixed(2)}</span></p>
                ${Number(order.discount) > 0 ? `
                    <p><span>Discount${order.promoCode ? ` (${escapeHTML(order.promoCode)})` : ""}</span><span>−₾${Number(order.discount).toFixed(2)}</span></p>
                ` : ""}
                <p><span>Shipping</span><span>${Number(order.shippingCost) === 0 ? "Free" : `₾${Number(order.shippingCost).toFixed(2)}`}</span></p>
            </div>
        ` : ""}

        <div class="details-total">
            Total: ₾${Number(order.total || 0).toFixed(2)}${order.hasPriceBreakdown ? "" : " (shipping not recorded)"}
        </div>
    `;

    detailsModal.classList.add("active");
}

async function loadProducts() {
    try {
        productsContainer.textContent = "Loading products...";

        const response = await fetch(`${API_URL}/products`, {
            credentials: "include"
        });

        if (response.status === 401 || response.status === 403) {
            window.location.href = "admin-login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load products.");
        }

        productsData = await response.json();

        displayProducts(productsData);

    } catch (error) {
        productsContainer.textContent = error.message;
        showToast(error.message, "error");
    }
}

function displayProducts(products) {
    if (products.length === 0) {
        productsContainer.innerHTML = "<p>No products found.</p>";
        return;
    }

    productsContainer.innerHTML = `
        <div class="table-wrapper">
            <table class="product-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Category</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    ${products.map(product => `
                        <tr>
                            <td>#${escapeHTML(product.id)}</td>

                            <td>
                                <img
                                    class="product-image-preview"
                                    src="${escapeHTML(product.image || "")}"
                                    alt="${escapeHTML(product.name)}"
                                    onerror="this.style.display='none'"
                                >
                            </td>

                            <td>${escapeHTML(product.name)}</td>
                            <td>₾${Number(product.price || 0).toFixed(2)}</td>
                            <td>${escapeHTML(product.category)}</td>
                            <td>${stockCell(product.stock)}</td>

                            <td>
                                <div class="product-actions">
                                    <button
                                        class="product-edit-button"
                                        data-product-action="edit"
                                        data-id="${escapeHTML(product.id)}">
                                        Edit
                                    </button>

                                    <button
                                        class="product-delete-button"
                                        data-product-action="delete"
                                        data-id="${escapeHTML(product.id)}">
                                        Delete
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function stockCell(stock) {
    if (stock === null || stock === undefined) {
        return '<span class="stock-tag stock-tag--untracked">Not tracked</span>';
    }

    if (Number(stock) === 0) {
        return '<span class="stock-tag stock-tag--out">Out of stock</span>';
    }

    if (Number(stock) <= 5) {
        return `<span class="stock-tag stock-tag--low">${escapeHTML(stock)} left</span>`;
    }

    return `<span class="stock-tag">${escapeHTML(stock)}</span>`;
}

function readStockInput() {
    const value = productStock.value.trim();

    if (value === "") {
        return null;
    }

    const stock = Number(value);

    return Number.isInteger(stock) && stock >= 0 ? stock : NaN;
}

function openAddProductForm() {
    productForm.reset();
    productId.value = "";
    selectedImageFile = null;
    productImage.value = "";
    productImageFile.value = "";
    productFormTitle.textContent = "Add New Product";
    imageUploadMessage.textContent = "";
    showImagePreview("");
    productFormContainer.hidden = false;
    productName.focus();
}

function openEditProductForm(id) {
    const product = productsData.find(item => item.id === Number(id));

    if (!product) {
        showToast("Product not found.", "error");
        return;
    }

    productId.value = product.id;
    productName.value = product.name;
    productPrice.value = product.price;
    productCategory.value = product.category;
    productStock.value = product.stock ?? "";
    productImage.value = product.image || "";

    selectedImageFile = null;
    productImageFile.value = "";
    imageUploadMessage.textContent = "";

    showImagePreview(product.image || "");

    productFormTitle.textContent = "Edit Product";
    productFormContainer.hidden = false;

    productFormContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function closeProductForm() {
    productForm.reset();
    productId.value = "";
    productImage.value = "";
    selectedImageFile = null;
    productImageFile.value = "";
    imageUploadMessage.textContent = "";
    showImagePreview("");
    productFormContainer.hidden = true;
    productFormTitle.textContent = "Add New Product";
}

async function saveProduct(event) {
    event.preventDefault();

    const id = productId.value;

    const product = {
        name: productName.value.trim(),
        price: Number(productPrice.value),
        category: productCategory.value.trim().toUpperCase(),
        image: productImage.value.trim(),
        stock: readStockInput()
    };

    if (
        !product.name ||
        !product.category ||
        !Number.isFinite(product.price) ||
        product.price < 0
    ) {
        showToast("Please enter valid product information.", "error");
        return;
    }

    if (Number.isNaN(product.stock)) {
        showToast("Stock must be a whole number of 0 or more, or empty.", "error");
        return;
    }

    const isEditing = Boolean(id);

    const url = isEditing
        ? `${API_URL}/products/${id}`
        : `${API_URL}/products`;

    const method = isEditing ? "PUT" : "POST";

    const saveButton = document.getElementById("saveProductButton");

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        if (selectedImageFile) {
            imageUploadMessage.textContent = "Uploading image...";

            product.image = await uploadProductImage(selectedImageFile);
        }

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(product)
        });

        const result = await response.json().catch(() => null);

        if (response.status === 401 || response.status === 403) {
            window.location.href = "admin-login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(
                result?.message ||
                result?.title ||
                "Could not save product."
            );
        }

        closeProductForm();

        showToast(
            isEditing
                ? "Product updated successfully!"
                : "Product added successfully!",
            "success"
        );

        await loadProducts();

    } catch (error) {
        showToast(error.message, "error");

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Product";
    }
}

async function deleteProduct(id) {
    const product = productsData.find(item => item.id === Number(id));

    if (!product) {
        showToast("Product not found.", "error");
        return;
    }

    const confirmed = window.confirm(
        `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/products/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const result = await response.json().catch(() => null);

        if (response.status === 401 || response.status === 403) {
            window.location.href = "admin-login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(
                result?.message || "Could not delete product."
            );
        }

        showToast("Product deleted successfully!", "success");

        await loadProducts();

    } catch (error) {
        showToast(error.message, "error");
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

document.addEventListener("click", event => {
    const orderButton = event.target.closest("button[data-action]");

    if (orderButton) {
        const id = orderButton.dataset.id;

        if (orderButton.dataset.action === "details") {
            showOrderDetails(id);
        }

        if (orderButton.dataset.action === "edit") {
            openStatusModal(id);
        }
    }

    const productButton = event.target.closest("button[data-product-action]");

    if (productButton) {
        const id = productButton.dataset.id;

        if (productButton.dataset.productAction === "edit") {
            openEditProductForm(id);
        }

        if (productButton.dataset.productAction === "delete") {
            deleteProduct(id);
        }
    }
});

saveStatusButton.addEventListener("click", () => {
    if (selectedOrderId === null) return;

    updateOrderStatus(selectedOrderId);
});

cancelStatusButton.addEventListener("click", () => {
    statusModal.classList.remove("active");
    selectedOrderId = null;
});

detailsClose.addEventListener("click", () => {
    detailsModal.classList.remove("active");
});

detailsModal.addEventListener("click", event => {
    if (event.target === detailsModal) {
        detailsModal.classList.remove("active");
    }
});

statusModal.addEventListener("click", event => {
    if (event.target === statusModal) {
        statusModal.classList.remove("active");
        selectedOrderId = null;
    }
});

addProductButton.addEventListener("click", openAddProductForm);

cancelProductButton.addEventListener("click", closeProductForm);

productForm.addEventListener("submit", saveProduct);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        detailsModal.classList.remove("active");
        statusModal.classList.remove("active");
        selectedOrderId = null;
        closeProductForm();
    }
});

logoutButton.addEventListener("click", async () => {
    try {
        const response = await fetch(`${API_URL}/admin/logout`, {
            method: "POST",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Logout failed.");
        }

        window.location.href = "admin-login.html";

    } catch {
        showToast("Could not log out. Please try again.", "error");
    }
});

async function initDashboard() {
    const isAdmin = await checkAdmin();

    if (isAdmin) {
        await loadOrders();

        if (typeof loadAnalytics === "function") {
            loadAnalytics();
        }
    }
}

initDashboard();
