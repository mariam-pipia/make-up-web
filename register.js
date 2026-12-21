(function () {
    const { request, getSession, setSession, getRedirectTarget } = window.LumeraAuth;
    const form = window.LumeraForm;

    const registerForm = document.getElementById("register-form");
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmInput = document.getElementById("confirmPassword");
    const registerButton = document.getElementById("register-button");
    const alertBox = document.getElementById("form-alert");
    const loginLink = document.getElementById("login-link");

    const redirectTarget = getRedirectTarget("account.html");

    if (new URLSearchParams(window.location.search).has("redirect")) {
        loginLink.href = `login.html?redirect=${encodeURIComponent(redirectTarget)}`;
    }

    const validators = {
        fullName: () => form.validateName(form.cleanName(nameInput.value)),
        email: () => form.validateEmail(emailInput.value.trim()),
        password: () => form.validatePassword(passwordInput.value),
        confirmPassword: () => form.validateConfirmation(passwordInput.value, confirmInput.value)
    };

    form.liveValidate(registerForm, validators);
    form.watchPasswordRules(passwordInput, document.getElementById("password-rules"));

    passwordInput.addEventListener("input", () => {
        if (confirmInput.value) {
            form.setFieldError(registerForm, "confirmPassword", validators.confirmPassword());
        }
    });

    getSession().then(session => {
        if (session.authenticated) {
            window.location.replace(redirectTarget);
        }
    });

    registerForm.addEventListener("submit", async event => {
        event.preventDefault();
        form.showAlert(alertBox, "");

        if (!form.runValidators(registerForm, validators)) {
            return;
        }

        form.setLoading(registerButton, true, "Creating your account...");

        const result = await request("/customers/register", {
            method: "POST",
            body: {
                fullName: form.cleanName(nameInput.value),
                email: emailInput.value.trim(),
                password: passwordInput.value,
                confirmPassword: confirmInput.value
            }
        });

        if (!result.ok) {
            form.setLoading(registerButton, false);

            if (form.showServerErrors(registerForm, result.data.errors)) {
                form.focusFirstError(registerForm);
            } else {
                form.showAlert(alertBox, result.data.message);
            }

            return;
        }

        setSession(result.data.customer);
        form.showAlert(alertBox, "Your account has been created. Welcome to LUMÉRA!", "success");

        const destination = redirectTarget === "account.html"
            ? "account.html?welcome=1"
            : redirectTarget;

        setTimeout(() => window.location.replace(destination), 700);
    });
})();
