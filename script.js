// Realindex.html — Admin task assignment via Firebase Realtime Database

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, push, remove, update }
    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

let currentUser = null;
let adminName   = "Admin";
let unsubscribe = null;

// ── Auth ──
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        adminName   = user.displayName || user.email;
    } else {
        adminName = localStorage.getItem("lsUserName") || "Admin";
    }
    document.getElementById("userName").value = adminName;
    updateAvatar();
    setConnected(true);
});

// ── Assign task ──
document.getElementById("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title    = document.getElementById("taskTitle").value.trim();
    const desc     = document.getElementById("taskDesc").value.trim();
    const assignTo = document.getElementById("assignTo").value.trim().toLowerCase();
    const confirm  = document.getElementById("assignConfirm");
    if (!title || !assignTo) return;

    const senderEmail = currentUser ? currentUser.email : adminName;
    const senderName  = currentUser ? (currentUser.displayName || currentUser.email) : adminName;

    push(ref(db, "tasks"), {
        title,
        description:    desc,
        status:         "pending",
        assignedTo:     assignTo,
        assignedBy:     senderEmail,
        assignedByName: senderName,
        userName:       senderName,
        userId:         currentUser ? currentUser.uid : null,
        source:         "realindex",          // marks this as coming from Live Sync page
        createdAt:      Date.now()
    }).then(() => {
        confirm.style.display = "block";
        confirm.textContent   = `✓ Task "${title}" assigned to ${assignTo}`;
        setTimeout(() => { confirm.style.display = "none"; }, 4000);
    }).catch(err => {
        console.error("Assign error:", err);
        alert("Failed to assign task: " + err.message);
    });

    document.getElementById("taskForm").reset();
});

// ── Name input ──
document.getElementById("userName").addEventListener("change", (e) => {
    adminName = e.target.value.trim() || "Admin";
    localStorage.setItem("lsUserName", adminName);
    updateAvatar();
});

// ── Delete ──
window.deleteTask = (taskId) => {
    if (!confirm("Delete this assigned task?")) return;
    remove(ref(db, "tasks/" + taskId))
        .catch(err => alert("Delete failed: " + err.message));
};

// ── Update status ──
window.updateStatus = (taskId, newStatus) => {
    update(ref(db, "tasks/" + taskId), { status: newStatus })
        .catch(err => alert("Update failed: " + err.message));
};

function setConnected(on) {
    const el = document.getElementById("connectionStatus");
    if (!el) return;
    el.className = "conn-pill " + (on ? "connected" : "disconnected");
    el.innerHTML = `<span class="conn-dot"></span><span class="conn-text">${on ? "Connected" : "Disconnected"}</span>`;
}

function updateAvatar() {
    const el = document.getElementById("userAvatarHero");
    if (el) el.textContent = adminName.charAt(0).toUpperCase();
}

function escapeHtml(text) {
    const d = document.createElement("div");
    d.textContent = text || ""; return d.innerHTML;
}
