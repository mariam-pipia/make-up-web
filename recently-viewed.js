(function () {
    const STORAGE_KEY = "lumeraRecentlyViewed";
    const MAX_SAVED = 12;

    function read() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(saved)
                ? saved.map(Number).filter(id => Number.isInteger(id) && id > 0)
                : [];
        } catch (error) {
            return [];
        }
    }

    function track(id) {
        const productId = Number(id);

        if (!Number.isInteger(productId) || productId <= 0) {
            return;
        }

        const ids = [productId, ...read().filter(item => item !== productId)].slice(0, MAX_SAVED);

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
        } catch (error) {
            return;
        }
    }

    function pick(products, options = {}) {
        const exclude = Number(options.exclude);
        const limit = options.limit || 4;
        const byId = new Map(products.map(product => [Number(product.id), product]));

        return read()
            .filter(id => id !== exclude && byId.has(id))
            .slice(0, limit)
            .map(id => byId.get(id));
    }

    window.LumeraRecent = { track, pick, read };
})();
