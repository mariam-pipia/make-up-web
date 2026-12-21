(function () {
    const { request } = window.LumeraAuth;
    const form = window.LumeraForm;

    const resetForm = document.getElementById("reset-form");
    const newPasswordInput = document.getElementById("newPassword");
    const confirmInput = document.getElementById("confirmNewPassword");
    const button = document.getElementById("reset-button");
    const alertBox = document.getElementById("form-alert");
    const token = new URLSearchParams(window.location.search).get("token") || "";

    if (token) {
        window.history.replaceState(null, "", "reset-password.html");
    } else {
        resetForm.hidden = true;
        form.showAlert(alertBox, "This reset link is incomplete. Please request a new one.");
        return;
    }

    const validators = {
        newPassword: () => form.validatePassword(newPasswordInput.value),
        confirmNewPassword: () => form.validateConfirmation(newPasswordInput.value, confirmInput.value)
    };

    form.liveValidate(resetForm, validators);
    form.watchPasswordRules(newPasswordInput, document.getElementById("password-rules"));

    resetForm.addEventListener("submit", async event => {
        event.preventDefault();
        form.showAlert(alertBox, "");

        if (!form.runValidators(resetForm, validators)) {
            return;
        }

        form.setLoading(button, true, "Saving...");

        const result = await request("/customers/reset-password", {
            method: "POST",
            body: {
                token,
                newPassword: newPasswordInput.value,
                confirmNewPassword: confirmInput.value
            }
        });

        form.setLoading(button, false);

        if (!result.ok) {
            if (result.data.expired) {
                resetForm.hidden = true;
            }

            if (!form.showServerErrors(resetForm, result.data.errors)) {
                form.showAlert(alertBox, result.data.message);
            }

            return;
        }

        resetForm.hidden = true;
        window.LumeraAuth.setSession(null);
        alertBox.innerHTML = "";
        form.showAlert(alertBox, result.data.message, "success");

        const link = document.createElement("a");
        link.href = "login.html";
        link.className = "auth-button auth-button--inline reset-login";
        link.textContent = "Log In";
        alertBox.after(link);
    });
})();
