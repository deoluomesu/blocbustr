// Firebase Core
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";

// Auth
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

// Firestore
import { 
  getFirestore, 
  doc, 
  setDoc 
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyAKtJC_ttw1XPIDEmwl0mKkLhb9u8NbZSw",
  authDomain: "movie-app-91f59.firebaseapp.com",
  projectId: "movie-app-91f59",
  storageBucket: "movie-app-91f59.firebasestorage.app",
  messagingSenderId: "390682805645",
  appId: "1:390682805645:web:b48b066671e8304ab269c4"
};

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  // your signup + google login logic here...


// ✅ References
const signupForm = document.getElementById("signupForm");
const errorMsg = document.getElementById("errorMsg");
const googleBtn = document.getElementById("google-btn");

// ✅ Handle Email + Password Sign Up
signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = signupForm.username.value;
  const age = signupForm.age.value;
  const email = signupForm.email.value;
  const password = signupForm.password.value;
  const confirmP = document.getElementById("confirmP").value;

  if (password !== confirmP) {
    errorMsg.textContent = "Passwords do not match!";
    errorMsg.style.color = "red";
    return;
  }

  try {
    // Register user with Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save extra details to Firestore
    await setDoc(doc(db, "users", user.uid), {
      username: username,
      age: age,
      email: email,
      createdAt: new Date()
    });

    console.log("User Registered:", user);
    alert("Registration successful!");
    window.location.href = "./mainPage.html"; 
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.color = "red";
  }
});

// ✅ Handle Google Sign Up
const provider = new GoogleAuthProvider();

googleBtn.addEventListener("click", async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Save Google user to Firestore (only if new)
    await setDoc(doc(db, "users", user.uid), {
      username: user.displayName || "Anonymous",
      age: null, 
      email: user.email,
      photo: user.photoURL || null,
      createdAt: new Date()
    }, { merge: true });

    console.log("Google Sign-In Successful:", user);
    alert("Signed up with Google!");
    window.location.href = "mainPage.html";
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.color = "red";
    console.error(error);
  }
});
