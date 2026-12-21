(function () {
    const API_PORT = 5269;
    const API_HOST = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
    const IS_LOCAL_DEV = ["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:";
    // Local Live Server -> local backend; deployed site -> same server ("/api")
    const API_BASE = IS_LOCAL_DEV ? `http://${API_HOST}:${API_PORT}/api` : "/api";
    const SAFE_PAGE = /^[A-Za-z0-9_-]+\.html(\?id=\d{1,9})?(#[A-Za-z0-9_-]+)?$/;
    const AUTH_PAGES = ["login.html", "register.html"];

    let sessionPromise = null;

    function apiUrl(path) {
        return API_BASE + path;
    }

    async function request(path, options = {}) {
        const settings = {
            method: options.method || "GET",
            credentials: "include",
            cache: "no-store",
            headers: {
                Accept: "application/json"
            }
        };

        if (options.body !== undefined) {
            settings.headers["Content-Type"] = "application/json";
            settings.body = JSON.stringify(options.body);
        }

        let response;

        try {
            response = await fetch(apiUrl(path), settings);
        } catch (error) {
            return {
                ok: false,
                status: 0,
                data: { message: "Cannot connect to the server. Please make sure the backend is running." }
            };
        }

        let data = {};

        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        if (!response.ok && !data.message) {
            data.message = response.status === 401
                ? "Please log in to continue."
                : "Something went wrong. Please try again.";
        }

        return { ok: response.ok, status: response.status, data };
    }

    function getSession(forceRefresh) {
        if (!sessionPromise || forceRefresh) {
            sessionPromise = request("/customers/me").then(result => ({
                available: result.status !== 0,
                authenticated: Boolean(result.ok && result.data.authenticated),
                customer: result.ok && result.data.authenticated ? result.data.customer : null
            }));
        }

        return sessionPromise;
    }

    function setSession(customer) {
        sessionPromise = Promise.resolve({
            available: true,
            authenticated: Boolean(customer),
            customer: customer || null
        });

        sessionPromise.then(updateNavigation);
    }

    async function logout() {
        await request("/customers/logout", { method: "POST" });
        setSession(null);
    }

    function safeRedirect(value, fallback) {
        if (!value || !SAFE_PAGE.test(value)) {
            return fallback;
        }

        const page = value.split(/[?#]/)[0].toLowerCase();

        return AUTH_PAGES.includes(page) ? fallback : value;
    }

    function getRedirectTarget(fallback) {
        const params = new URLSearchParams(window.location.search);
        return safeRedirect(params.get("redirect"), fallback);
    }

    function loginUrl(redirectTo) {
        const target = safeRedirect(redirectTo, "");
        return target ? `login.html?redirect=${encodeURIComponent(target)}` : "login.html";
    }

    function currentPage() {
        const page = window.location.pathname.split("/").pop() || "index.html";
        const id = new URLSearchParams(window.location.search).get("id");
        const query = id && /^\d{1,9}$/.test(id) ? `?id=${id}` : "";

        return page + query + window.location.hash;
    }

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function firstName(customer) {
        return customer && customer.fullName ? customer.fullName.split(" ")[0] : "";
    }

    function updateNavigation(session) {
        document.querySelectorAll("[data-auth='guest']").forEach(link => {
            link.hidden = session.authenticated;
        });

        document.querySelectorAll("[data-auth='customer']").forEach(link => {
            link.hidden = !session.authenticated;
        });

        document.querySelectorAll("[data-auth-login]").forEach(link => {
            link.href = loginUrl(currentPage());
        });
    }

    window.LumeraAuth = {
        apiUrl,
        request,
        getSession,
        setSession,
        logout,
        getRedirectTarget,
        loginUrl,
        currentPage,
        escapeHtml,
        firstName
    };

    function start() {
        getSession().then(updateNavigation);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
