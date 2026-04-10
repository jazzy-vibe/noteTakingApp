const API = "http://localhost:5000";

let currentId = null;
let dragged = null;

const notesGrid = document.getElementById("notesGrid");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");
const modalColor = document.getElementById("modalColor");
const deleteBtn = document.getElementById("deleteBtn");

async function checkSession() {
    const res = await fetch(`${API}/notes`, { credentials: "include" });
    if (!res.ok) window.location.href = "login.html";
}
checkSession();

async function logout() {
    await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
    window.location.href = "login.html";
}

async function safeFetch(url, options = {}, { suppressAlert = false } = {}) {
    try {
        const res = await fetch(url, { ...options, credentials: "include" });
        if (res.status === 401) {
            window.location.href = "login.html";
            return null;
        }
        const text = await res.text();
        let data = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch {
            data = { error: "Server returned invalid JSON" };
        }
        if (!res.ok && !suppressAlert) alert(data?.error || data?.msg || "Something went wrong.");
        return data;
    } catch (err) {
        console.error(err);
        if (!suppressAlert) alert("Something went wrong.");
    }
}

async function loadNotes() {
    let notes = await safeFetch(`${API}/notes`);
    if (!notes) return;

    const search = document.getElementById("search")?.value.toLowerCase();
    if (search) {
        notes = notes.filter(n =>
            n.title.toLowerCase().includes(search) ||
            n.content.toLowerCase().includes(search)
        );
    }
    render(notes);
}

function render(notes) {
    notes.sort((a, b) => b.pinned - a.pinned || a.order - b.order);
    notesGrid.innerHTML = "";
    notes.forEach(n => {
        const card = document.createElement("div");
        card.className = "card";
        card.dataset.id = n._id;
        card.style.backgroundColor = n.color || "#ffffff";
        if (n.pinned) {
            card.classList.add("pinned");
            card.style.position = "relative";
            card.style.zIndex = "10";
        }
        card.innerHTML = `
            <div class="card-header" style="position: relative;">
                <h4>${n.title}</h4>
                <span class="pin-icon">${n.pinned ? '📌' : ''}</span>
            </div>
            <p>${n.content.slice(0, 50)}</p>
            <button onclick="pin(event,'${n._id}')">${n.pinned ? "Unpin" : "Pin"}</button>
        `;
        card.addEventListener("click", () => openModal(n));
        dragEvents(card);
        notesGrid.appendChild(card);
    });
}

function dragEvents(card) {
    card.draggable = true;
    card.addEventListener("dragstart", e => {
        dragged = card;
        card.style.opacity = "0.5";
        card.style.position = "relative";
        card.style.zIndex = "1000";
    });
    card.addEventListener("dragend", e => {
        dragged = null;
        card.style.opacity = "1";
        if (card.classList.contains("pinned")) card.style.zIndex = "10";
        else card.style.zIndex = "";
        card.style.position = "";
    });
    card.addEventListener("dragover", e => e.preventDefault());
    card.addEventListener("drop", async e => {
        e.preventDefault();
        if (!dragged || dragged === card) return;
        const rect = card.getBoundingClientRect();
        const offset = e.clientY - rect.top;
        const parent = card.parentNode;
        if (offset < rect.height / 2) parent.insertBefore(dragged, card);
        else parent.insertBefore(dragged, card.nextSibling);
        await saveOrder();
    });
}

async function saveOrder() {
    const cards = [...notesGrid.children];
    const notesPayload = cards.map((card, index) => ({
        noteId: card.dataset.id,
        order: index
    }));
    try {
        const res = await fetch(`${API}/notes/reorder`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ notes: notesPayload }),
            credentials: "include"
        });
        if (!res.ok) {
            const text = await res.text();
            console.error("Reorder failed:", res.status, text);
            alert(`Failed to reorder notes: ${text}`);
            return;
        }
        await loadNotes();
    } catch (err) {
        console.error("Network error:", err);
        alert("Could not save note order. Make sure the backend is running.");
    }
}

function openModal(note) {
    currentId = note._id;
    modal.style.display = "flex";
    modalTitle.value = note.title;
    modalContent.value = note.content;
    modalColor.value = note.color || "#ffffff";
    deleteBtn.style.display = "inline";
}

function closeModal() {
    modal.style.display = "none";
    currentId = null;
}

function setModalColor(color) {
    modalColor.value = color;
}

function newNote() {
    currentId = null;
    modal.style.display = "flex";
    modalTitle.value = "";
    modalContent.value = "";
    modalColor.value = "#ffffff";
    deleteBtn.style.display = "none";
}

async function saveModal() {
    const noteData = {
        title: modalTitle.value,
        content: modalContent.value,
        color: modalColor.value
    };
    if (currentId) {
        await safeFetch(`${API}/notes/${currentId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(noteData)
        });
    } else {
        await safeFetch(`${API}/notes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(noteData)
        });
    }
    closeModal();
    await loadNotes();
}

async function deleteModal() {
    if (!currentId) return;
    await safeFetch(`${API}/notes/${currentId}`, { method: "DELETE" });
    closeModal();
    await loadNotes();
}

async function pin(e, id) {
    e.stopPropagation();
    await safeFetch(`${API}/notes/${id}/pin`, { method: "PATCH" });
    await loadNotes();
}

loadNotes();