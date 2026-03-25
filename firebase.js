import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCaYbwTKOFwaM07HDy9qU5gz4BDM54n0vA",
  authDomain: "real-time-event-synchro.firebaseapp.com",
  projectId: "real-time-event-synchro",
  appId: "1:94204521414:web:163523dc0029beb65460c7"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// const firebaseConfig = {
//   apiKey: "AIzaSyCaYbwTKOFwaM07HDy9qU5gz4BDM54n0vA",
//   authDomain: "real-time-event-synchro.firebaseapp.com",
//   projectId: "real-time-event-synchro",
//   storageBucket: "real-time-event-synchro.firebasestorage.app",
//   messagingSenderId: "94204521414",
//   appId: "1:94204521414:web:163523dc0029beb65460c7",
//   measurementId: "G-8XY9GRKGEK"
// };