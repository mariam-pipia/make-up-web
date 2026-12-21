(function () {
    const MAX_QUANTITY = 99;
    const LOW_STOCK = 5;

    function isTracked(product) {
        return product && product.stock !== null && product.stock !== undefined && Number.isFinite(Number(product.stock));
    }

    function available(product) {
        return isTracked(product) ? Math.max(0, Math.floor(Number(product.stock))) : MAX_QUANTITY;
    }

    function isOutOfStock(product) {
        return isTracked(product) && available(product) === 0;
    }

    function limitFor(product) {
        return Math.min(MAX_QUANTITY, available(product));
    }

    function label(product) {
        if (!isTracked(product)) {
            return "";
        }

        const count = available(product);

        if (count === 0) {
            return "Out of stock";
        }

        return count <= LOW_STOCK ? `Only ${count} left` : "";
    }

    function badgeHTML(product) {
        const text = label(product);

        if (!text) {
            return "";
        }

        const className = isOutOfStock(product) ? "stock-badge stock-badge--out" : "stock-badge";

        return `<p class="${className}">${text}</p>`;
    }

    window.LumeraStock = {
        MAX_QUANTITY,
        isTracked,
        available,
        isOutOfStock,
        limitFor,
        label,
        badgeHTML
    };
})();
