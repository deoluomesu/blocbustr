// ===== Firebase Setup =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAKtJC_ttw1XPIDEmwl0mKkLhb9u8NbZSw",
  authDomain: "movie-app-91f59.firebaseapp.com",
  projectId: "movie-app-91f59",
  storageBucket: "movie-app-91f59.firebasestorage.app",
  messagingSenderId: "390682805645",
  appId: "1:390682805645:web:b48b066671e8304ab269c4"
};

// Init Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ===== TMDb API Key =====
const apiKey = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyNWI2N2YyODZjZDljYjEzODQyNjkzYzM0ZGViOTEzNyIsIm5iZiI6MTczODg1MTkxNS43MDcsInN1YiI6IjY3YTRjNjRiMWZjYmZlZTU0ZDJmZGE3MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.jV09ePRHpFBt4kHAvBwkrx344516_0vzMbQFbM-INEs";

// ===== Wait for DOM to be fully loaded =====
document.addEventListener('DOMContentLoaded', async () => {
  console.log('DOM fully loaded');

  // Get container elements
  const popularContainer = document.getElementById("popular-movies");
  const topRatedContainer = document.getElementById("top-rated");
  const upcomingContainer = document.getElementById("upcoming");

  console.log('Containers found:', {
    popularContainer: !!popularContainer,
    topRatedContainer: !!topRatedContainer,
    upcomingContainer: !!upcomingContainer
  });

  // ===== Fetch Movies Function =====
  async function fetchMovies(category, container) {
    if (!container) {
      console.error(`Container for ${category} not found`);
      return;
    }

    try {
      console.log(`Fetching ${category} movies...`);
      const response = await fetch(`https://api.themoviedb.org/3/movie/${category}?language=en-US&page=1`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(`${category} movies data:`, data.results ? data.results.length : 0, 'movies');

      if (data.results && data.results.length > 0) {
        // Clear existing content
        container.innerHTML = '';

        // Add movies to container
        data.results.forEach(movie => {
          const card = createMovieCard(movie);
          container.appendChild(card);
          console.log(`Added movie card for: ${movie.title}`);
        });

        if (category === "popular") {
          const randomIndex = Math.floor(Math.random() * data.results.length);
          const heroMovie = data.results[randomIndex];
          updateHero(heroMovie);
        }
      } else {
        container.innerHTML = "<p>No movies found.</p>";
      }
    } catch (err) {
      console.error(`Error fetching ${category} movies:`, err);
      container.innerHTML = `<p class="error-message">Failed to load ${category} movies. ${err.message}</p>`;
      
      if (category === "popular") {
        updateHero({
          title: "Movie Information Unavailable",
          overview: "We're having trouble loading the movie information. Please try refreshing the page.",
          poster_path: null
        });
      }
    }
  }

  // ===== Create Movie Card =====
  function createMovieCard(movie) {
    const card = document.createElement("div");
    card.className = "movie-card";
    
    // Poster
    const img = document.createElement("img");
    img.src = movie.poster_path
      ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
      : "../images/no-movie.png";
    img.alt = `${movie.title} Poster`;
    
    // Title
    const title = document.createElement("h5");
    title.textContent = movie.title;
    
    // Release date
    const releaseDate = document.createElement("p");
    releaseDate.className = "release-date";
    releaseDate.textContent = `Released: ${movie.release_date || "N/A"}`;
    
    // Append children
    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(releaseDate);
    
    // Add click event to open modal
    card.addEventListener("click", () => {
      openMovieModal(movie);
    });
    
    return card;
  }

  // ===== Update Hero Section =====
  function updateHero(movie) {
    if (!movie) return;
    
    const heroImg = document.getElementById("hero-poster");
    const heroTitle = document.getElementById("movie-title");
    const heroDescription = document.querySelector(".info p");
    
    if (heroImg) {
      heroImg.src = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "../images/no-movie.png";
      heroImg.alt = `${movie.title} Poster`;
    }
    
    if (heroTitle) heroTitle.textContent = movie.title;
    if (heroDescription) heroDescription.textContent = movie.overview;
    
    // Add download button functionality
    const downloadBtn = document.querySelector('.hero .download');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        showQualityOptions(movie, { x: downloadBtn.offsetLeft, y: downloadBtn.offsetTop + downloadBtn.offsetHeight });
      });
    }
  }

  // ===== Modal Functionality =====
  const modal = document.getElementById('movie-modal');
  const modalClose = document.querySelector('.modal-close');
  
  function openMovieModal(movie) {
    const modalTitle = document.getElementById('modal-title');
    const modalDescription = document.getElementById('modal-description');
    const modalPoster = document.getElementById('modal-poster-img');
    const downloadOptions = document.querySelector('.download-options');
    
    if (modalTitle) modalTitle.textContent = movie.title;
    if (modalDescription) modalDescription.textContent = movie.overview;
    if (modalPoster) {
      modalPoster.src = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "../images/no-movie.png";
    }

    // Setup download button functionality
    const downloadBtn = modal?.querySelector('.download');
    const qualityBtns = modal?.querySelectorAll('.quality-btn');

    downloadBtn?.addEventListener('click', () => {
      if (downloadOptions) {
        downloadOptions.style.display = downloadOptions.style.display === 'none' ? 'block' : 'none';
      }
    });

    qualityBtns?.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        qualityBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');
        
        // Show mock download progress
        const quality = btn.dataset.quality;
        const movieName = movie.title.replace(/[^a-zA-Z0-9]/g, '_');
        const fileName = `${movieName}_${quality}.mp4`;
        
        alert(`Mock Download Started: ${fileName}\n\nNote: This is just a demonstration. No actual file will be downloaded.`);
      });
    });
    
    modal?.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal?.classList.remove('show');
    document.body.style.overflow = '';
  }

  modalClose?.addEventListener('click', closeModal);
  
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('show')) {
      closeModal();
    }
  });

  // ===== Carousel Navigation =====
  document.querySelectorAll(".carousel").forEach(carousel => {
    const track = carousel.querySelector(".carousel-track");
    const prevBtn = carousel.querySelector(".prev");
    const nextBtn = carousel.querySelector(".next");

    prevBtn?.addEventListener("click", () => {
      track?.scrollBy({ left: -300, behavior: "smooth" });
    });

    nextBtn?.addEventListener("click", () => {
      track?.scrollBy({ left: 300, behavior: "smooth" });
    });
  });

  // ===== Load Movies =====
  console.log('Starting to fetch movies...');
  await fetchMovies("popular", popularContainer);
  await fetchMovies("top_rated", topRatedContainer);
  await fetchMovies("upcoming", upcomingContainer);
  console.log('Finished fetching all movies');

  // ===== Auth State Changes =====
  onAuthStateChanged(auth, async (user) => {
    const usernameEl = document.querySelector(".username");
    const profilePic = document.querySelector(".profile-pic");
    
    if (user) {
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        
        let displayName = user.email?.split("@")[0] || "User";
        let photoUrl = null;
        
        if (docSnap.exists()) {
          const userData = docSnap.data();
          if (userData.username) displayName = userData.username.split(" ")[0];
          if (userData.photoUrl) photoUrl = userData.photoUrl;
        }
        
        if (usernameEl) usernameEl.textContent = `Welcome, ${displayName}`;
        if (profilePic) {
          profilePic.src = photoUrl || user.photoURL || "https://via.placeholder.com/50?text=User";
          profilePic.alt = `${displayName}'s profile`;
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        if (usernameEl) usernameEl.textContent = "Welcome, User";
        if (profilePic) profilePic.src = "https://via.placeholder.com/50?text=User";
      }
    } else {
      if (usernameEl) usernameEl.textContent = "Welcome, Guest";
      if (profilePic) profilePic.src = "https://via.placeholder.com/50?text=Guest";
    }
  });

  // ===== Logout Handler =====
  const logoutBtn = document.querySelector(".btn");
  logoutBtn?.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = "signIn.html";
    } catch (err) {
      console.error("Error signing out:", err);
    }
  });

  // ===== Mobile Menu =====
  const hamburger = document.querySelector('.hamburger');
  const navContainer = document.querySelector('.nav-container');

  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navContainer?.classList.toggle('active');
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('active');
      navContainer?.classList.remove('active');
    });
  });

  document.addEventListener('click', (e) => {
    if (navContainer?.classList.contains('active') &&
        !navContainer.contains(e.target) &&
        !hamburger?.contains(e.target)) {
      hamburger?.classList.remove('active');
      navContainer.classList.remove('active');
    }
  });
});