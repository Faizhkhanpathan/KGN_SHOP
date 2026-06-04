import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyBS0rzfVONIPnQeGNBz2raXLF9Cu4jesxw",
    authDomain: "kgnshop-1cf40.firebaseapp.com",
    projectId: "kgnshop-1cf40",
    storageBucket: "kgnshop-1cf40.firebasestorage.app",
    messagingSenderId: "195173216666",
    appId: "1:195173216666:web:5bd79e1bcbf5cfebce4a23",
    measurementId: "G-WBXT9DRZM0"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});