
document.addEventListener("DOMContentLoaded", () => {

    // LOGIN
    const login = document.getElementById("loginForm");

    if (login) {
        login.addEventListener("submit", async (e) => {
            e.preventDefault();
            setMessage("formMessage", "Signing in…");

            try {
                const data = await api("/api/auth/login", {
                    method: "POST",
                    body: JSON.stringify({
                        email: document.getElementById("email").value.trim(),
                        password: document.getElementById("password").value
                    })
                });

                const token = data.token || data.accessToken;
                const user = data.user || data;

                if (!token) {
                    throw new Error("The server did not return a login token.");
                }

                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));

                location.href = user.role === "admin"
                    ? "admin.html"
                    : "dashboard.html";

            } catch (err) {
                setMessage("formMessage", err.message);
            }
        });
    }

    // REGISTER
    const register = document.getElementById("registerForm");

    if (register) {
        register.addEventListener("submit", async (e) => {
            e.preventDefault();

            setMessage("formMessage", "Creating account…");

            try {
                const body = {
                    name: document.getElementById("name").value.trim(),
                    email: document.getElementById("email").value.trim(),
                    studentId: document.getElementById("studentId").value.trim(),
                    password: document.getElementById("password").value
                };

                const data = await api("/api/auth/register", {
                    method: "POST",
                    body: JSON.stringify(body)
                });

                if (data.token) {
                    localStorage.setItem("token", data.token);
                    localStorage.setItem("user", JSON.stringify(data.user || {}));
                    location.href = "dashboard.html";
                } else {
                    setMessage(
                        "formMessage",
                        "Account created successfully! Please log in.",
                        "success"
                    );

                    setTimeout(() => {
                        location.href = "login.html";
                    }, 1200);
                }

            } catch (err) {
                setMessage("formMessage", err.message);
            }
        });
    }

    // PROFILE
    const profile = document.getElementById("profileForm");

    if (profile) {
        if (!requireAuth()) return;

        (async () => {
            try {
                const data = await api("/api/auth/me");
                const u = data.user || data;

                document.getElementById("profileName").textContent = u.name || "User";
                document.getElementById("profileEmail").textContent = u.email || "";
                document.getElementById("profileInitial").textContent =
                    (u.name || "U").trim().charAt(0).toUpperCase();
                document.getElementById("profileRole").textContent = u.role || "Student";

                document.getElementById("name").value = u.name || "";
                document.getElementById("email").value = u.email || "";

                localStorage.setItem("user", JSON.stringify(u));

            } catch (err) {
                setMessage("formMessage", err.message);
            }
        })();

        profile.addEventListener("submit", async (e) => {
            e.preventDefault();

            try {
                const data = await api("/api/auth/me", {
                    method: "PUT",
                    body: JSON.stringify({
                        name: document.getElementById("name").value.trim()
                    })
                });

                const u = data.user || data;
                localStorage.setItem("user", JSON.stringify(u));

                setMessage("formMessage", "Profile updated.", "success");

            } catch (err) {
                setMessage("formMessage", err.message);
            }
        });
    }

});
