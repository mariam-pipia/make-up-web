
const API_URL = (["5500", "5501"].includes(window.location.port) || window.location.protocol === "file:" ? "http://127.0.0.1:5269" : "") + "/api/admin";
console.log("NEW LOGIN FILE LOADED");

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");

togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.classList.toggle("fa-eye");
    togglePassword.classList.toggle("fa-eye-slash");
});

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    message.style.color = "#bd6878";
    message.textContent = "Signing in...";

    loginButton.disabled = true;
    loginButton.innerHTML = "SIGNING IN...";

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        message.style.color = "green";
        message.textContent = "Login successful!";

        setTimeout(() => {
            window.location.href = "admin.html";
        }, 1000);

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        message.style.color = "#bd6878";
        message.textContent = error.message || "Server connection failed.";

    } finally {
        loginButton.disabled = false;
        loginButton.innerHTML = 'SIGN IN <i class="fa-solid fa-arrow-right"></i>';
    }
});
