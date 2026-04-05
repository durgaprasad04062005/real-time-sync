// Firebase configuration — taskflow-sync project
import { initializeApp }  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth }        from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase }    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey:            "AIzaSyBXjUziCDlMVDpHo58hE8djq7aekIIcXfw",
  authDomain:        "taskflow-sync-1c523.firebaseapp.com",
  databaseURL:       "https://taskflow-sync-1c523-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "taskflow-sync-1c523",
  storageBucket:     "taskflow-sync-1c523.firebasestorage.app",
  messagingSenderId: "551540368493",
  appId:             "1:551540368493:web:2b6d63c4d74bc0e7804b64"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getDatabase(app);
