(function () {
    const { request } = window.LumeraAuth;
    const form = window.LumeraForm;

    const forgotForm = document.getElementById("forgot-form");
    const emailInput = document.getElementById("email");
    const button = document.getElementById("forgot-button");
    const alertBox = document.getElementById("form-alert");

    const validators = {
        email: () => form.validateEmail(emailInput.value.trim())
    };

    form.liveValidate(forgotForm, validators);

    forgotForm.addEventListener("submit", async event => {
        event.preventDefault();
        form.showAlert(alertBox, "");

        if (!form.runValidators(forgotForm, validators)) {
            return;
        }

        form.setLoading(button, true, "Sending...");

        const result = await request("/customers/forgot-password", {
            method: "POST",
            body: { email: emailInput.value.trim() }
        });

        form.setLoading(button, false);

        if (!result.ok) {
            if (!form.showServerErrors(forgotForm, result.data.errors)) {
                form.showAlert(alertBox, result.data.message);
            }

            return;
        }

        forgotForm.hidden = true;
        form.showAlert(alertBox, result.data.message, "success");
    });
})();
