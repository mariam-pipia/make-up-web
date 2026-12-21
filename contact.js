(function () {
    const { request, escapeHtml } = window.LumeraAuth;
    const form = window.LumeraForm;

    const contactForm = document.getElementById("contact-form");
    const alertBox = document.getElementById("contact-alert");
    const button = document.getElementById("contact-button");
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");
    const trapInput = document.getElementById("website");
    const counter = document.getElementById("message-count");

    const SOCIAL_NAMES = {
        instagram: "Instagram",
        facebook: "Facebook",
        tiktok: "TikTok",
        pinterest: "Pinterest"
    };

    let sending = false;
    let formEnabled = true;

    function formatMoney(value) {
        const amount = Number(value) || 0;
        return "₾" + (Number.isInteger(amount) ? amount : amount.toFixed(2));
    }

    const validators = {
        fullName: () => form.validateName(form.cleanName(nameInput.value)),
        email: () => form.validateEmail(emailInput.value.trim()),
        subject: () => {
            const value = form.cleanName(subjectInput.value);

            if (!value) return "Please enter a subject.";
            return value.length < 3 || value.length > 120
                ? "Please enter a subject between 3 and 120 characters."
                : "";
        },
        message: () => {
            const value = messageInput.value.trim();

            if (!value) return "Please write your message.";
            return value.length < 10 ? "Please write at least 10 characters." : "";
        }
    };

    form.liveValidate(contactForm, validators);

    messageInput.addEventListener("input", () => {
        counter.textContent = `${messageInput.value.length} / 3000`;
    });

    function renderSiteInfo(info) {
        if (!info) {
            return;
        }

        document.querySelectorAll("[data-site]").forEach(element => {
            const value = info[element.dataset.site];

            if (value !== undefined && value !== null) {
                element.textContent = formatMoney(value);
            }
        });

        const details = [];

        if (info.supportEmail) {
            details.push(`<div><dt>Email</dt><dd><a href="mailto:${escapeHtml(info.supportEmail)}">${escapeHtml(info.supportEmail)}</a></dd></div>`);
        }

        if (info.businessHours) {
            details.push(`<div><dt>Support hours</dt><dd>${escapeHtml(info.businessHours)}</dd></div>`);
        }

        const detailsBox = document.getElementById("contact-details");
        detailsBox.innerHTML = details.join("");
        detailsBox.hidden = details.length === 0;

        const links = Object.entries(info.socials || {}).map(([key, url]) =>
            `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(SOCIAL_NAMES[key] || key)}</a>`
        );

        document.getElementById("contact-socials-links").innerHTML = links.join("");
        document.getElementById("contact-socials").hidden = links.length === 0;

        if (info.contactFormEnabled === false) {
            formEnabled = false;
            form.showAlert(alertBox, "The contact form isn't available right now. Please try again later.", "info");
            button.disabled = true;
        }
    }

    if (window.LumeraSite) {
        window.LumeraSite.getSiteInfo().then(renderSiteInfo);
    }

    contactForm.addEventListener("submit", async event => {
        event.preventDefault();

        if (sending || !formEnabled) {
            return;
        }

        form.showAlert(alertBox, "");

        if (!form.runValidators(contactForm, validators)) {
            return;
        }

        sending = true;
        form.setLoading(button, true, "Sending...");

        const result = await request("/contact", {
            method: "POST",
            body: {
                fullName: form.cleanName(nameInput.value),
                email: emailInput.value.trim(),
                subject: form.cleanName(subjectInput.value),
                message: messageInput.value.trim(),
                website: trapInput.value
            }
        });

        sending = false;
        form.setLoading(button, false);

        if (!result.ok) {
            if (form.showServerErrors(contactForm, result.data.errors)) {
                form.focusFirstError(contactForm);
            } else {
                form.showAlert(alertBox, result.data.message, result.status === 409 ? "info" : "error");
            }

            return;
        }

        contactForm.reset();
        counter.textContent = "0 / 3000";
        form.clearErrors(contactForm);
        form.showAlert(alertBox, result.data.message, "success");
        alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
    });
})();
