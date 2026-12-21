(function () {
    const auth = window.LumeraAuth;
    const section = document.getElementById("pd-reviews");

    if (!auth || !section) return;

    const summaryBox = document.getElementById("reviews-summary");
    const listBox = document.getElementById("reviews-list");
    const formBox = document.getElementById("review-form-box");
    const countLabel = document.getElementById("reviews-count");
    const sortSelect = document.getElementById("reviews-sort");
    const titleSummary = () => document.getElementById("pd-rating-summary");

    const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

    let product = null;
    let state = null;
    let editing = false;

    function escapeHtml(value) {
        return auth.escapeHtml(value);
    }

    function starsHTML(rating, label) {
        const rounded = Math.round(rating * 2) / 2;
        let html = "";

        for (let index = 1; index <= 5; index++) {
            const kind = rounded >= index ? "full" : rounded >= index - 0.5 ? "half" : "empty";
            html += `<span class="star star--${kind}" aria-hidden="true">★</span>`;
        }

        return `<span class="stars" role="img" aria-label="${escapeHtml(label || `${rating} out of 5 stars`)}">${html}</span>`;
    }

    function formatDate(value) {
        return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    }

    function reviewsWord(count) {
        return count === 1 ? "1 review" : `${count} reviews`;
    }

    async function load() {
        const sort = sortSelect.value;
        const result = await auth.request(`/products/${product.id}/reviews?sort=${encodeURIComponent(sort)}`);

        section.hidden = false;

        if (!result.ok) {
            summaryBox.innerHTML = "";
            formBox.innerHTML = "";
            listBox.innerHTML = `<li class="reviews-empty">${escapeHtml(result.data.message || "Reviews could not be loaded.")}</li>`;
            return;
        }

        state = result.data;
        render();
    }

    function render() {
        const mine = state.reviews.find(review => review.isMine) || null;

        countLabel.textContent = reviewsWord(state.count);
        renderTitleSummary();
        renderSummary();
        renderForm(mine);
        renderList();
    }

    function renderTitleSummary() {
        const link = titleSummary();

        if (!link) return;

        if (state.count === 0) {
            link.innerHTML = `<span class="pd-rating-summary__text">No reviews yet</span>`;
        } else {
            link.innerHTML =
                starsHTML(state.average, `Rated ${state.average} out of 5`) +
                `<span class="pd-rating-summary__text">${state.average.toFixed(1)} · ${reviewsWord(state.count)}</span>`;
        }

        link.hidden = false;
    }

    function renderSummary() {
        if (state.count === 0) {
            summaryBox.innerHTML = `
                <p class="reviews-average">–</p>
                ${starsHTML(0, "No ratings yet")}
                <p class="reviews-based">No reviews yet</p>
            `;
            return;
        }

        const bars = state.distribution.map(row => {
            const percent = state.count ? Math.round((row.count / state.count) * 100) : 0;

            return `
                <li>
                    <span class="reviews-bar__label">${row.stars} ★</span>
                    <span class="reviews-bar" aria-hidden="true"><span style="width:${percent}%"></span></span>
                    <span class="reviews-bar__count">${row.count}</span>
                </li>
            `;
        }).join("");

        summaryBox.innerHTML = `
            <p class="reviews-average">${state.average.toFixed(1)}</p>
            ${starsHTML(state.average, `Average rating ${state.average} out of 5`)}
            <p class="reviews-based">Based on ${reviewsWord(state.count)}</p>
            <ul class="reviews-bars" aria-label="Rating breakdown">${bars}</ul>
        `;
    }

    function renderForm(mine) {
        if (!state.signedIn) {
            formBox.innerHTML = `
                <p class="review-cta">
                    <a href="${escapeHtml(auth.loginUrl(auth.currentPage().split("#")[0] + "#pd-reviews"))}">Log in</a>
                    to share your thoughts on this product.
                </p>
            `;
            return;
        }

        if (editing) {
            formBox.innerHTML = formHTML(mine);
            bindForm(mine);
            return;
        }

        if (mine) {
            formBox.innerHTML = "";
            return;
        }

        formBox.innerHTML = `<button type="button" class="review-write" id="review-write">Write a Review</button>`;
        document.getElementById("review-write").addEventListener("click", () => {
            editing = true;
            renderForm(null);
            const first = formBox.querySelector("input[name='rating']");

            if (first) first.focus();
        });
    }

    function formHTML(existing) {
        const rating = existing ? existing.rating : 0;
        const stars = [5, 4, 3, 2, 1].map(value => `
            <input type="radio" id="rating-${value}" name="rating" value="${value}" ${rating === value ? "checked" : ""}>
            <label for="rating-${value}" title="${RATING_WORDS[value]}"><span class="visually-hidden">${value} star${value === 1 ? "" : "s"}, ${RATING_WORDS[value]}</span>★</label>
        `).join("");

        return `
            <form class="review-form" id="review-form" novalidate>
                <h3>${existing ? "Edit your review" : "Write a review"}</h3>

                <fieldset class="review-rating" aria-describedby="rating-error">
                    <legend>Your rating</legend>
                    <div class="review-stars">${stars}</div>
                    <span class="review-rating__word" id="rating-word" aria-hidden="true">${rating ? RATING_WORDS[rating] : ""}</span>
                </fieldset>
                <p class="field-error" id="rating-error"></p>

                <div class="field">
                    <label for="review-title">Title <span class="optional">(optional)</span></label>
                    <input type="text" id="review-title" name="title" maxlength="80" value="${existing ? escapeHtml(existing.title) : ""}" aria-describedby="review-title-error">
                    <p class="field-error" id="review-title-error"></p>
                </div>

                <div class="field">
                    <label for="review-comment">Your review</label>
                    <textarea id="review-comment" name="comment" rows="5" maxlength="1500" aria-describedby="review-comment-error" required>${existing ? escapeHtml(existing.comment) : ""}</textarea>
                    <p class="field-error" id="review-comment-error"></p>
                </div>

                <p class="form-alert form-alert--error" id="review-alert" role="alert" hidden></p>

                <div class="review-form__actions">
                    <button type="submit" class="review-submit" id="review-submit">${existing ? "Save Changes" : "Submit Review"}</button>
                    <button type="button" class="review-cancel" id="review-cancel">Cancel</button>
                </div>
            </form>
        `;
    }

    function setError(id, message) {
        const output = document.getElementById(id);

        if (output) output.textContent = message || "";
    }

    function bindForm(existing) {
        const form = document.getElementById("review-form");
        const alertBox = document.getElementById("review-alert");
        const submit = document.getElementById("review-submit");

        form.addEventListener("change", event => {
            if (event.target.name === "rating") {
                document.getElementById("rating-word").textContent = RATING_WORDS[Number(event.target.value)];
                setError("rating-error", "");
            }
        });

        document.getElementById("review-cancel").addEventListener("click", () => {
            editing = false;
            render();
        });

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const checked = form.querySelector("input[name='rating']:checked");
            const title = form.elements.title.value.trim();
            const comment = form.elements.comment.value.trim();
            let valid = true;

            alertBox.hidden = true;
            setError("rating-error", checked ? "" : "Please choose a rating.");
            setError("review-title-error", title.length > 80 ? "The title can be up to 80 characters." : "");
            setError("review-comment-error", comment.length < 10 ? "Please write at least 10 characters." : "");

            valid = Boolean(checked) && title.length <= 80 && comment.length >= 10;

            if (!valid) return;

            submit.disabled = true;
            submit.textContent = "Saving...";

            const result = await auth.request(`/products/${product.id}/reviews${existing ? "/mine" : ""}`, {
                method: existing ? "PUT" : "POST",
                body: { rating: Number(checked.value), title, comment }
            });

            if (!result.ok) {
                submit.disabled = false;
                submit.textContent = existing ? "Save Changes" : "Submit Review";

                const errors = result.data.errors || {};
                setError("rating-error", errors.rating || "");
                setError("review-title-error", errors.title || "");
                setError("review-comment-error", errors.comment || "");

                if (!errors.rating && !errors.title && !errors.comment) {
                    alertBox.textContent = result.status === 401
                        ? "Your session has ended. Please log in again."
                        : result.data.message;
                    alertBox.hidden = false;
                }

                return;
            }

            editing = false;
            await load();
            flash(result.data.message);
        });
    }

    function flash(message) {
        const note = document.createElement("p");
        note.className = "form-alert form-alert--success review-flash";
        note.setAttribute("role", "status");
        note.textContent = message;
        formBox.prepend(note);
        setTimeout(() => note.remove(), 4000);
    }

    function renderList() {
        if (state.reviews.length === 0) {
            listBox.innerHTML = `<li class="reviews-empty">Be the first to review ${escapeHtml(product.name)}.</li>`;
            return;
        }

        listBox.innerHTML = state.reviews.map(review => `
            <li class="review${review.isMine ? " review--mine" : ""}">
                <div class="review__head">
                    ${starsHTML(review.rating, `${review.rating} out of 5 stars`)}
                    ${review.title ? `<h3 class="review__title">${escapeHtml(review.title)}</h3>` : ""}
                </div>
                <p class="review__comment">${escapeHtml(review.comment)}</p>
                <p class="review__meta">
                    <span>${escapeHtml(review.authorName)}</span>
                    ${review.verifiedPurchase ? `<span class="review__verified">Verified purchase</span>` : ""}
                    <span>${escapeHtml(formatDate(review.createdAt))}${review.updatedAt ? " · edited" : ""}</span>
                </p>
                ${review.isMine ? `
                    <div class="review__actions">
                        <button type="button" data-review-action="edit">Edit</button>
                        <button type="button" data-review-action="delete">Delete</button>
                    </div>
                ` : ""}
            </li>
        `).join("");
    }

    listBox.addEventListener("click", async event => {
        const button = event.target.closest("[data-review-action]");

        if (!button) return;

        if (button.dataset.reviewAction === "edit") {
            editing = true;
            render();
            formBox.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        if (!window.confirm("Delete your review? This can't be undone.")) return;

        button.disabled = true;

        const result = await auth.request(`/products/${product.id}/reviews/mine`, { method: "DELETE" });

        if (!result.ok) {
            button.disabled = false;
            window.alert(result.data.message);
            return;
        }

        editing = false;
        await load();
        flash(result.data.message);
    });

    sortSelect.addEventListener("change", () => {
        if (product) load();
    });

    document.addEventListener("lumera:product-ready", event => {
        product = event.detail.product;
        editing = false;
        load();
    });
})();
