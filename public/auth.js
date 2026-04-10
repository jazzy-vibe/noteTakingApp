const API = "http://localhost:5000";
async function flash(msg) {
    document.getElementById("flash").innerText = msg;
    setTimeout(() => document.getElementById("flash").innerText = '',
        2000);
}
async function register() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const res = await fetch(`${API}/auth/register`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
            credentials: "include"
        });
    const data = await res.json();
    flash(data.msg || data.error);
    if (res.ok) window.location.href = "notes.html";
}
async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const res = await fetch(`${API}/auth/login`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
            credentials: "include"
        });
    const data = await res.json();
    flash(data.msg || data.error);
    if (res.ok) window.location.href = "notes.html";
}