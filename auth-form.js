(function () {
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function cleanName(value) {
        return String(value || "").trim().replace(/\s+/g, " ");
    }

    function validateName(value) {
        if (!value) {
            return "Please enter your full name.";
        }

        if (value.length < 2 || value.length > 80) {
            return "Full name must be between 2 and 80 characters.";
        }

        if (!/\p{L}/u.test(value)) {
            return "Full name must contain letters.";
        }

        return "";
    }

    function validateEmail(value) {
        if (!value) {
            return "Please enter your email address.";
        }

        if (value.length > 254 || !EMAIL_PATTERN.test(value)) {
            return "Please enter a valid email address.";
        }

        return "";
    }

    function getPasswordRules(value) {
        return {
            length: value.length >= 8 && value.length <= 128,
            letter: /\p{L}/u.test(value),
            number: /\d/.test(value)
        };
    }

    function validatePassword(value) {
        if (!value) {
            return "Please enter a password.";
        }

        const rules = getPasswordRules(value);

        if (!rules.length) {
            return "Password must be between 8 and 128 characters.";
        }

        if (!rules.letter || !rules.number) {
            return "Password must contain at least one letter and one number.";
        }

        return "";
    }

    function validateConfirmation(password, confirmation) {
        if (!confirmation) {
            return "Please confirm your password.";
        }

        return password === confirmation ? "" : "Passwords do not match.";
    }

    function setFieldError(form, name, message) {
        const input = form.querySelector(`[name="${name}"]`);
        const output = input ? document.getElementById(`${input.id}-error`) : null;

        if (input) {
            input.setAttribute("aria-invalid", message ? "true" : "false");
            const field = input.closest(".field");

            if (field) {
                field.classList.toggle("has-error", Boolean(message));
            }
        }

        if (output) {
            output.textContent = message || "";
        }
    }

    function clearErrors(form) {
        form.querySelectorAll("[name]").forEach(input => setFieldError(form, input.name, ""));
    }

    function showServerErrors(form, errors) {
        let shown = false;

        Object.entries(errors || {}).forEach(([name, message]) => {
            if (form.querySelector(`[name="${name}"]`)) {
                setFieldError(form, name, message);
                shown = true;
            }
        });

        return shown;
    }

    function focusFirstError(form) {
        const invalid = form.querySelector("[aria-invalid='true']");

        if (invalid) {
            invalid.focus();
        }
    }

    function showAlert(alert, message, type) {
        alert.textContent = message;
        alert.className = `form-alert form-alert--${type || "error"}`;
        alert.hidden = !message;
    }

    function setLoading(button, loading, loadingText) {
        if (loading) {
            button.dataset.label = button.textContent;
            button.textContent = loadingText;
        } else if (button.dataset.label) {
            button.textContent = button.dataset.label;
        }

        button.disabled = loading;
        button.classList.toggle("is-loading", loading);
    }

    function watchPasswordRules(input, list) {
        const update = () => {
            const rules = getPasswordRules(input.value);

            list.querySelectorAll("[data-rule]").forEach(item => {
                item.classList.toggle("is-met", rules[item.dataset.rule]);
            });
        };

        input.addEventListener("input", update);
        update();
    }

    function liveValidate(form, validators) {
        Object.entries(validators).forEach(([name, validate]) => {
            const input = form.querySelector(`[name="${name}"]`);

            input.addEventListener("blur", () => {
                const message = input.value ? validate() : "";

                if (message) {
                    setFieldError(form, name, message);
                }
            });

            input.addEventListener("input", () => {
                if (input.getAttribute("aria-invalid") === "true") {
                    setFieldError(form, name, validate());
                }
            });
        });
    }

    function runValidators(form, validators) {
        let valid = true;

        Object.entries(validators).forEach(([name, validate]) => {
            const message = validate();
            setFieldError(form, name, message);
            valid = valid && !message;
        });

        if (!valid) {
            focusFirstError(form);
        }

        return valid;
    }

    document.addEventListener("click", event => {
        const toggle = event.target.closest("[data-toggle-password]");

        if (!toggle) {
            return;
        }

        const input = toggle.parentElement.querySelector("input");
        const showing = input.type === "text";

        input.type = showing ? "password" : "text";
        toggle.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        toggle.classList.toggle("is-active", !showing);
    });

    window.LumeraForm = {
        cleanName,
        validateName,
        validateEmail,
        validatePassword,
        validateConfirmation,
        setFieldError,
        clearErrors,
        showServerErrors,
        focusFirstError,
        showAlert,
        setLoading,
        watchPasswordRules,
        liveValidate,
        runValidators
    };
})();
