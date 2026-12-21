(function () {
    const { request, getSession, setSession, getRedirectTarget } = window.LumeraAuth;
    const form = window.LumeraForm;

    const loginForm = document.getElementById("login-form");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const loginButton = document.getElementById("login-button");
    const alertBox = document.getElementById("form-alert");
    const registerLink = document.getElementById("register-link");

    const redirectTarget = getRedirectTarget("account.html");
    const params = new URLSearchParams(window.location.search);

    if (params.has("redirect")) {
        registerLink.href = `register.html?redirect=${encodeURIComponent(redirectTarget)}`;
    }

    if (params.get("reason") === "expired") {
        form.showAlert(alertBox, "Your session has ended. Please log in again.", "info");
    }

    const validators = {
        email: () => form.validateEmail(emailInput.value.trim()),
        password: () => (passwordInput.value ? "" : "Please enter your password.")
    };

    form.liveValidate(loginForm, validators);

    getSession().then(session => {
        if (session.authenticated) {
            window.location.replace(redirectTarget);
        }
    });

    loginForm.addEventListener("submit", async event => {
        event.preventDefault();
        form.showAlert(alertBox, "");

        if (!form.runValidators(loginForm, validators)) {
            return;
        }

        form.setLoading(loginButton, true, "Logging in...");

        const result = await request("/customers/login", {
            method: "POST",
            body: {
                email: emailInput.value.trim(),
                password: passwordInput.value
            }
        });

        if (!result.ok) {
            form.setLoading(loginButton, false);
            form.showAlert(alertBox, result.data.message);

            if (result.status === 401) {
                passwordInput.value = "";
                passwordInput.focus();
            }

            return;
        }

        setSession(result.data.customer);
        form.showAlert(alertBox, result.data.message, "success");
        window.location.replace(redirectTarget);
    });
})();
