const { initializeApp } = require("firebase/app");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require("firebase/auth");

const firebaseConfig = {
  apiKey:            "AIzaSyBXjUziCDlMVDpHo58hE8djq7aekIIcXfw",
  authDomain:        "taskflow-sync-1c523.firebaseapp.com",
  databaseURL:       "https://taskflow-sync-1c523-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "taskflow-sync-1c523",
  storageBucket:     "taskflow-sync-1c523.firebasestorage.app",
  messagingSenderId: "551540368493",
  appId:             "1:551540368493:web:2b6d63c4d74bc0e7804b64"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function main() {
    console.log("\n  Creating djboss@gmail.com on new project...");
    try {
        await createUserWithEmailAndPassword(auth, "djboss@gmail.com", "0987654321");
        console.log("  ✓ Account created.");
    } catch (err) {
        if (err.code === "auth/email-already-in-use") console.log("  ✓ Account already exists.");
        else { console.error("  ✗", err.message); process.exit(1); }
    }
    try {
        await signInWithEmailAndPassword(auth, "djboss@gmail.com", "0987654321");
        console.log("  ✓ Login verified. Run: node view-tasks.js\n");
    } catch (err) { console.error("  ✗ Login check failed:", err.message); }
    process.exit(0);
}
main();
