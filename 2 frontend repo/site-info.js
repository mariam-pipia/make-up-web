(function () {
    const API_BASE = window.LumeraAuth ? window.LumeraAuth.apiUrl("") : (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api";

    let sitePromise = null;

    function getSiteInfo() {
        if (!sitePromise) {
            sitePromise = fetch(API_BASE + "/site", { cache: "no-store" })
                .then(response => (response.ok ? response.json() : null))
                .catch(() => null);
        }

        return sitePromise;
    }

    function applySocials(info) {
        const socials = (info && info.socials) || {};

        document.querySelectorAll("[data-social]").forEach(link => {
            const url = socials[link.dataset.social];

            if (url) {
                link.href = url;
                link.hidden = false;
            } else {
                link.hidden = true;
            }
        });
    }

    window.LumeraSite = { getSiteInfo };

    getSiteInfo().then(applySocials);
})();
