import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

// ✅ Firebase config (same as sign-up page)
const firebaseConfig = {
  apiKey: "AIzaSyAKtJC_ttw1XPIDEmwl0mKkLhb9u8NbZSw",
  authDomain: "movie-app-91f59.firebaseapp.com",
  projectId: "movie-app-91f59",
  storageBucket: "movie-app-91f59.firebasestorage.app",
  messagingSenderId: "390682805645",
  appId: "1:390682805645:web:b48b066671e8304ab269c4"
};

// ✅ Init
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ✅ References
const loginForm = document.getElementById("loginForm");
const errorMsg = document.getElementById("errorMsg");
const googleBtn = document.getElementById("google-btn");

// 🔹 Email/Password Login
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log("Signed in:", userCredential.user);
    alert("Login successful ✅");
    window.location.href = "./mainPage.html"; // redirect after login
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.color = "red";
  }
});

// 🔹 Google Login
const provider = new GoogleAuthProvider();

googleBtn.addEventListener("click", async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    console.log("Google sign-in successful:", result.user);
    alert("Google login successful ✅");
    window.location.href = "./mainPage.html";
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.color = "red";
  }
});
