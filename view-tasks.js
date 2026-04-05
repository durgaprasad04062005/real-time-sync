/**
 * view-tasks.js
 * Run: node view-tasks.js
 * Shows all tasks assigned to djboss@gmail.com in real time from Firebase RTDB.
 */

const { initializeApp }                          = require("firebase/app");
const { getAuth, signInWithEmailAndPassword }    = require("firebase/auth");
const { getDatabase, ref, query, orderByChild, equalTo, onValue } = require("firebase/database");

const firebaseConfig = {
  apiKey:            "AIzaSyBXjUziCDlMVDpHo58hE8djq7aekIIcXfw",
  authDomain:        "taskflow-sync-1c523.firebaseapp.com",
  databaseURL:       "https://taskflow-sync-1c523-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "taskflow-sync-1c523",
  storageBucket:     "taskflow-sync-1c523.firebasestorage.app",
  messagingSenderId: "551540368493",
  appId:             "1:551540368493:web:2b6d63c4d74bc0e7804b64"
};

const EMAIL    = "djboss@gmail.com";
const PASSWORD = "0987654321";

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getDatabase(app);

const c = {
    reset: "\x1b[0m", bold: "\x1b[1m", cyan: "\x1b[36m",
    green: "\x1b[32m", yellow: "\x1b[33m", red: "\x1b[31m",
    grey: "\x1b[90m", white: "\x1b[97m", blue: "\x1b[34m"
};

function statusColor(s) {
    if (s === "completed")   return c.green;
    if (s === "in-progress") return c.yellow;
    return c.red;
}

function printTasks(tasks) {
    console.clear();
    console.log(c.bold + c.cyan +
        "╔══════════════════════════════════════════════════╗\n" +
        "║         TaskFlow — Assigned Tasks Viewer         ║\n" +
        "╚══════════════════════════════════════════════════╝" + c.reset);
    console.log(c.grey + `  Logged in as: ${c.white}${EMAIL}` + c.reset);
    console.log(c.grey + "  Listening for real-time updates... (Ctrl+C to exit)\n" + c.reset);

    if (tasks.length === 0) {
        console.log(c.grey + "  No tasks assigned to this account yet.\n" + c.reset);
        return;
    }

    console.log(c.bold + `  ${tasks.length} task(s) assigned to you:\n` + c.reset);

    tasks.forEach((t, i) => {
        const sc   = statusColor(t.status);
        const date = t.createdAt ? new Date(t.createdAt).toLocaleString() : "Unknown";
        console.log(c.bold + c.white + `  [${i+1}] ${t.title}` + c.reset);
        if (t.description) console.log(c.grey + `      Description : ` + c.reset + t.description);
        console.log(c.grey + `      Status      : ` + sc + c.bold + t.status.toUpperCase() + c.reset);
        console.log(c.grey + `      Assigned by : ` + c.reset + (t.assignedByName || t.assignedBy || "Unknown"));
        console.log(c.grey + `      Date        : ` + c.reset + date);
        console.log(c.grey + `      Task ID     : ` + c.reset + t.id);
        console.log(c.grey + "      " + "─".repeat(46) + c.reset);
    });

    const done    = tasks.filter(t => t.status === "completed").length;
    const pending = tasks.filter(t => t.status === "pending").length;
    const inProg  = tasks.filter(t => t.status === "in-progress").length;
    console.log(c.bold + "\n  Summary: " + c.reset +
        c.green  + `${done} completed  ` +
        c.yellow + `${inProg} in-progress  ` +
        c.red    + `${pending} pending` + c.reset + "\n");
}

async function main() {
    console.log(c.cyan + "\n  Signing in to Firebase..." + c.reset);
    try {
        await signInWithEmailAndPassword(auth, EMAIL, PASSWORD);
        console.log(c.green + "  ✓ Authenticated\n" + c.reset);
    } catch (err) {
        console.error(c.red + `  ✗ Auth failed: ${err.message}` + c.reset);
        process.exit(1);
    }

    const q = query(ref(db, "tasks"), orderByChild("assignedTo"), equalTo(EMAIL));
    onValue(q, (snapshot) => {
        const tasks = [];
        snapshot.forEach(child => tasks.push({ id: child.key, ...child.val() }));
        tasks.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        printTasks(tasks);
    }, (err) => {
        console.error(c.red + `\n  Database error: ${err.message}` + c.reset);
    });
}

main();
