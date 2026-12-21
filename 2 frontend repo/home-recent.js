(function () {
    const section = document.getElementById("recently-viewed");
    const grid = document.getElementById("recent-grid");

    if (!section || !grid || typeof LumeraRecent === "undefined" || LumeraRecent.read().length === 0) return;

    const API_BASE = window.LumeraAuth ? window.LumeraAuth.apiUrl("") : (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api";

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function cardHTML(product) {
        const url = "product-details.html?id=" + encodeURIComponent(product.id);
        const name = escapeHtml(product.name);

        return `
            <article class="product-card${LumeraStock.isOutOfStock(product) ? " is-sold-out" : ""}" data-product-id="${Number(product.id)}">
                <a href="${url}">
                    <img src="${escapeHtml(product.image)}" alt="${name}" loading="lazy" width="200" height="240">
                    <h3>${name}</h3>
                </a>
                <p class="product-price">₾${Number(product.price)}</p>
                ${LumeraStock.badgeHTML(product)}
            </article>
        `;
    }

    fetch(API_BASE + "/products")
        .then(response => (response.ok ? response.json() : []))
        .then(products => {
            const recent = LumeraRecent.pick(products, { limit: 4 });

            if (recent.length === 0) return;

            grid.innerHTML = recent.map(cardHTML).join("");
            section.hidden = false;
        })
        .catch(() => {});
})();
