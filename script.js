const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = window.innerWidth < 768;
let userPausedBgMusic = false;
let finalPopupShown = false;

function resumeBgAudioIfAllowed() {
  const bgAudio = document.getElementById("bg-apology-audio");
  const mainContent = document.getElementById("main-content");
  if (!bgAudio || userPausedBgMusic) return;
  if (mainContent && mainContent.classList.contains("hidden")) return;
  if (bgAudio.paused) {
    bgAudio.play().catch(() => { });
  }
}

// ==========================================
// 0. HARDCODED LOGIN GATE (Nickname + DOB)
//    Nicknames: Azhagi, azhagi, Ammu, ammu, Amma, amma
//    Password (DOB): set Maalathy's Date of Birth below
// ==========================================
const ALLOWED_NICKNAMES = ["Azhagi", "azhagi", "Ammu", "ammu", "Amma", "amma"];
const ALLOWED_DOBS = ["13/10/2001", "13-10-2001", "13102001", "2001-10-13"];

(function initLoginGate() {
  const loginScreen = document.getElementById("login-screen");
  const mainContent = document.getElementById("main-content");
  const loginForm = document.getElementById("login-form");
  const userInput = document.getElementById("login-username");
  const dobInput = document.getElementById("login-dob");
  const transformBox = document.getElementById("login-transform-preview");
  const sorryNickEl = document.getElementById("sorry-nickname-display");
  const maalathyRevealEl = document.getElementById("maalathy-name-display");
  const loginError = document.getElementById("login-error");
  const lockBtn = document.getElementById("lock-site-btn");
  const submitBtn = document.getElementById("login-submit-btn");
  const bgAudio = document.getElementById("bg-apology-audio");
  const musicToggleBtn = document.getElementById("bg-music-toggle");

  if (!loginScreen || !mainContent || !loginForm) return;

  let paraParaTimer = null;

  function syncMusicBtn() {
    if (!musicToggleBtn || !bgAudio) return;
    musicToggleBtn.textContent = bgAudio.paused ? "🎵 இசை இயக்கு" : "⏸️ இசை நிறுத்து";
  }

  if (bgAudio) {
    bgAudio.addEventListener("play", syncMusicBtn);
    bgAudio.addEventListener("pause", syncMusicBtn);
  }

  if (musicToggleBtn && bgAudio) {
    musicToggleBtn.addEventListener("click", () => {
      if (bgAudio.paused) {
        userPausedBgMusic = false;
        bgAudio.play().catch(() => { });
      } else {
        userPausedBgMusic = true;
        bgAudio.pause();
      }
    });
  }

  function scheduleParaParaBg() {
    clearTimeout(paraParaTimer);
    paraParaTimer = setTimeout(() => {
      if (!bgAudio) return;
      const heroVid = document.getElementById("apology-motion-video");
      const heroVidPlaying = heroVid && !heroVid.paused;
      bgAudio.pause();
      bgAudio.src = "audio/para%20para.mpeg";
      bgAudio.loop = true;
      bgAudio.load();
      if (!userPausedBgMusic && !heroVidPlaying) {
        bgAudio.play().catch(() => { });
      }
    }, 10000);
  }

  function showUnlocked() {
    loginScreen.classList.add("hidden");
    mainContent.classList.remove("hidden");
    scheduleParaParaBg();
    if (typeof window.startHeroBannerSequence === "function") {
      window.startHeroBannerSequence();
    }
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }

  function showLocked() {
    clearTimeout(paraParaTimer);
    userPausedBgMusic = false;
    finalPopupShown = false;
    if (typeof window.stopHeroBannerSequence === "function") {
      window.stopHeroBannerSequence();
    }
    mainContent.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    if (bgAudio) {
      bgAudio.pause();
      bgAudio.src = "audio/mannipaaya.mpeg";
      bgAudio.currentTime = 0;
    }
    if (userInput) userInput.value = "";
    if (dobInput) {
      dobInput.type = "password";
      dobInput.value = "";
    }
    if (transformBox) transformBox.classList.add("hidden");
    if (loginError) loginError.textContent = "";
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "திறக்கவும் 💙";
    }
    sessionStorage.removeItem("maalathy_unlocked_nick");
  }

  const savedNick = sessionStorage.getItem("maalathy_unlocked_nick");
  if (savedNick && ALLOWED_NICKNAMES.includes(savedNick)) {
    showUnlocked(savedNick);
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredNick = userInput.value.trim();
    const enteredDob = dobInput.value.trim();

    if (!ALLOWED_NICKNAMES.includes(enteredNick)) {
      loginError.textContent = "தவறான செல்லப்பெயர்! மீண்டும் முயற்சிக்கவும்.";
      return;
    }

    if (!ALLOWED_DOBS.includes(enteredDob)) {
      loginError.textContent = "தவறான பிறந்த தேதி! மீண்டும் முயற்சிக்கவும்.";
      return;
    }

    loginError.textContent = "";

    // On valid submit: username displays with Sorry & password changes to Maalathy
    userInput.value = `Sorry ${enteredNick} 💙`;
    dobInput.type = "text";
    dobInput.value = "Maalathy 💙";

    if (transformBox && sorryNickEl && maalathyRevealEl) {
      sorryNickEl.textContent = `Sorry ${enteredNick} 💙`;
      maalathyRevealEl.textContent = "Maalathy 💙";
      transformBox.classList.remove("hidden");
    }

    sessionStorage.setItem("maalathy_unlocked_nick", enteredNick);
    userPausedBgMusic = false;

    // Auto-play mannipaaya.mpeg immediately on login submit
    if (bgAudio) {
      bgAudio.src = "audio/mannipaaya.mpeg";
      bgAudio.currentTime = 0;
      bgAudio.play().catch(() => { });
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "திறக்கிறது... 💙";
    }

    setTimeout(() => {
      showUnlocked(enteredNick);
    }, 5000);
  });

  if (lockBtn) {
    lockBtn.addEventListener("click", showLocked);
  }
})();

// ==========================================
// 1. THREE.JS HEART GEOMETRY HELPER
// ==========================================
function createHeartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.35);
  shape.bezierCurveTo(0, 0.35, -0.5, 0.85, -0.95, 0.35);
  shape.bezierCurveTo(-1.35, -0.1, -0.85, -0.75, 0, -1.25);
  shape.bezierCurveTo(0.85, -0.75, 1.35, -0.1, 0.95, 0.35);
  shape.bezierCurveTo(0.5, 0.85, 0, 0.35, 0, 0.35);

  const extrudeSettings = {
    depth: 0.35,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 2,
    bevelSize: 0.12,
    bevelThickness: 0.12
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  return geometry;
}

// ==========================================
// 2. HERO & BACKGROUND 3D SCENE (#bg-canvas)
// ==========================================
(function initBackground3D() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 7;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Romantic blue & sky-blue lighting
  const ambientLight = new THREE.AmbientLight(0xbae6fd, 0.75);
  scene.add(ambientLight);

  const pinkLight = new THREE.PointLight(0x38bdf8, 2.8, 25);
  pinkLight.position.set(3, 3, 4);
  scene.add(pinkLight);

  const purpleLight = new THREE.PointLight(0x1d4ed8, 2.4, 25);
  purpleLight.position.set(-4, -2, 3);
  scene.add(purpleLight);

  const goldLight = new THREE.PointLight(0xe0f2fe, 1.8, 20);
  goldLight.position.set(0, 4, 2);
  scene.add(goldLight);

  // Center glowing 3D blue heart
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0c4a6e,
    roughness: 0.22,
    metalness: 0.5
  });
  const heroHeart = new THREE.Mesh(createHeartGeometry(), heartMat);
  heroHeart.scale.set(1.15, 1.15, 1.15);
  heroHeart.position.set(0, 0.2, 0);
  scene.add(heroHeart);

  // Falling red & pink rose petals
  const petalCount = isMobile ? 35 : 70;
  const petals = [];
  const petalGeo = new THREE.PlaneGeometry(0.18, 0.24);

  for (let i = 0; i < petalCount; i += 1) {
    const isRed = i % 2 === 0;
    const petalMat = new THREE.MeshBasicMaterial({
      color: isRed ? 0xe11d48 : 0xf472b6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.set(
      (Math.random() - 0.5) * 14,
      Math.random() * 12 - 4,
      (Math.random() - 0.5) * 6
    );
    petal.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    petal.userData = {
      speedY: 0.012 + Math.random() * 0.018,
      sway: Math.random() * 0.02,
      rotSpeed: 0.01 + Math.random() * 0.02
    };
    scene.add(petal);
    petals.push(petal);
  }

  // Floating glowing particles
  const particleCount = isMobile ? 60 : 120;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 16;
    positions[i + 1] = (Math.random() - 0.5) * 14;
    positions[i + 2] = (Math.random() - 0.5) * 8;
  }
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xf5d08a,
    size: 0.06,
    transparent: true,
    opacity: 0.75
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  window.addEventListener("pointermove", (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.9;
    targetY = -(e.clientY / window.innerHeight - 0.5) * 0.6;
  });

  let clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      heroHeart.rotation.y = Math.sin(t * 0.6) * 0.45;
      heroHeart.position.y = 0.2 + Math.sin(t * 1.4) * 0.18;

      petals.forEach((p) => {
        p.position.y -= p.userData.speedY;
        p.position.x += Math.sin(t + p.position.y) * p.userData.sway;
        p.rotation.x += p.userData.rotSpeed;
        p.rotation.y += p.userData.rotSpeed;
        if (p.position.y < -6) {
          p.position.y = 7;
          p.position.x = (Math.random() - 0.5) * 14;
        }
      });

      particles.rotation.y = t * 0.04;
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ==========================================
// 3. DEDICATED 3D HEART SHOWCASE (#heart-canvas)
// ==========================================
(function initShowcaseHeart() {
  const canvas = document.getElementById("heart-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const width = canvas.clientWidth || 340;
  const height = canvas.clientHeight || 280;
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 50);
  camera.position.z = 4.2;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const light1 = new THREE.PointLight(0xff4d79, 3, 15);
  light1.position.set(2, 2, 3);
  scene.add(light1);

  const light2 = new THREE.PointLight(0xf5d08a, 2, 15);
  light2.position.set(-2, -1, 3);
  scene.add(light2);

  scene.add(new THREE.AmbientLight(0xffc0cb, 0.6));

  const heart = new THREE.Mesh(
    createHeartGeometry(),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      roughness: 0.2,
      metalness: 0.55
    })
  );
  heart.scale.set(1.25, 1.25, 1.25);
  scene.add(heart);

  function animateHeart() {
    requestAnimationFrame(animateHeart);
    if (!prefersReducedMotion) {
      heart.rotation.y += 0.015;
    }
    renderer.render(scene, camera);
  }
  animateHeart();
})();

// ==========================================
// 4. GSAP 3D ANIMATIONS
// ==========================================
if (typeof gsap !== "undefined" && !prefersReducedMotion) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero-content > *", {
    y: 35,
    opacity: 0,
    rotationX: 15,
    duration: 1,
    stagger: 0.2,
    ease: "power3.out"
  });

  gsap.utils.toArray(".reveal-3d").forEach((card) => {
    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: "top 85%",
        once: true
      },
      y: 45,
      opacity: 0,
      rotationX: 12,
      duration: 0.9,
      ease: "power3.out",
      clearProps: "transform"
    });
  });

  gsap.from(".acrostic-item", {
    scrollTrigger: {
      trigger: ".acrostic-list",
      start: "top 82%",
      once: true
    },
    rotationY: -35,
    y: 30,
    opacity: 0,
    duration: 0.75,
    stagger: 0.18,
    ease: "back.out(1.4)",
    clearProps: "transform"
  });
}

// ==========================================
// 5. 3D ENVELOPE INTERACTION
// ==========================================
const envelope = document.getElementById("envelope");
const openLetterBtn = document.getElementById("open-letter-btn");

if (envelope && openLetterBtn) {
  openLetterBtn.addEventListener("click", () => {
    const isOpen = envelope.classList.toggle("is-open");
    openLetterBtn.textContent = isOpen ? "Close Letter 💌" : "Open My Letter 💌";
  });
}

// ==========================================
// 6. HIGH-CLASS 3D INTERACTIVE CARD TILT
// ==========================================
if (!prefersReducedMotion) {
  document.querySelectorAll(".glass-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.animation = "none";
      card.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
      card.style.animation = "";
    });
  });

  // 3D Scroll-linked depth on hero couple banner
  if (typeof gsap !== "undefined") {
    gsap.to(".couple-scene", {
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      },
      y: 40,
      scale: 0.94,
      rotationX: 8
    });
  }
}

// ==========================================
// 7. ANIMATED BLUE BROKEN-HEART BACKGROUND
//    Closed connected blue hearts with subtle crack,
//    varied sizes, speeds, directions & scroll response
// ==========================================
(function initBrokenHeartsBg() {
  const container = document.getElementById("broken-hearts-bg");
  if (!container) return;

  let items = [];
  let lastScrollY = window.scrollY;
  let scrollBoost = 0;
  let scrollTimer;

  function buildHeartSvg(index) {
    const gradId = `blueHeartGrad-${index}`;
    return `
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#bae6fd" />
            <stop offset="48%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#1d4ed8" />
          </linearGradient>
        </defs>
        <g class="heart-half heart-half-left">
          <path
            d="M16 6.2 C15.1 4.4 13.2 3 10.6 3 C6.5 3 3 6.2 3 10.6 C3 19.6 16 28.5 16 28.5 L14.6 19.5 L17.6 14.8 L14.4 11.2 Z"
            fill="url(#${gradId})"
            stroke="url(#${gradId})"
            stroke-width="0.45"
            stroke-linejoin="round"
          />
        </g>
        <g class="heart-half heart-half-right">
          <path
            d="M16 6.2 L14.4 11.2 L17.6 14.8 L14.6 19.5 L16 28.5 C16 28.5 29 19.6 29 10.6 C29 6.2 25.5 3 21.4 3 C18.8 3 16.9 4.4 16 6.2 Z"
            fill="url(#${gradId})"
            stroke="url(#${gradId})"
            stroke-width="0.45"
            stroke-linejoin="round"
          />
        </g>
      </svg>
      <span class="heart-sorry-text">Sorry<br>Maalathy ❤️</span>
    `;
  }

  function createHearts() {
    container.innerHTML = "";
    items = [];
    const mobileView = window.innerWidth < 768;
    const count = mobileView ? 12 : 20;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (let i = 0; i < count; i += 1) {
      const size = mobileView ? 48 + Math.random() * 22 : 58 + Math.random() * 28;
      const el = document.createElement("span");
      el.className = "broken-heart-item";
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.opacity = `${0.32 + Math.random() * 0.25}`;
      el.innerHTML = buildHeartSvg(i);
      container.appendChild(el);

      // Mix of falling downward and gently floating upward, with left/right drift
      const dirY = i % 4 === 0 ? -1 : 1;
      items.push({
        el,
        size,
        x: Math.random() * vw,
        y: Math.random() * vh,
        speedY: (0.35 + Math.random() * 0.95) * dirY,
        driftX: (Math.random() - 0.5) * 0.45,
        swayAmp: 10 + Math.random() * 18,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 24,
        rotSpeed: (Math.random() - 0.5) * 0.25
      });
    }
  }

  createHearts();

  let tick = 0;
  function animateHearts() {
    tick += 1;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const motionScale = prefersReducedMotion ? 0.25 : 1;

    scrollBoost *= 0.92;

    items.forEach((item) => {
      item.y += (item.speedY + scrollBoost * 0.12) * motionScale;
      item.x += item.driftX * motionScale;
      item.rot += item.rotSpeed * motionScale;

      if (item.y > vh + item.size) {
        item.y = -item.size;
        item.x = Math.random() * vw;
      } else if (item.y < -item.size * 1.5) {
        item.y = vh + item.size;
        item.x = Math.random() * vw;
      }

      if (item.x > vw + item.size) item.x = -item.size;
      if (item.x < -item.size) item.x = vw + item.size;

      const swayX = Math.sin(tick * item.swayFreq + item.phase) * item.swayAmp * motionScale;
      item.el.style.transform = `translate3d(${(item.x + swayX).toFixed(1)}px, ${item.y.toFixed(1)}px, 0) rotate(${item.rot.toFixed(1)}deg)`;
    });

    requestAnimationFrame(animateHearts);
  }
  animateHearts();

  const onScrollActivity = () => {
    const currentScrollY = window.scrollY;
    const delta = currentScrollY - lastScrollY;
    lastScrollY = currentScrollY;
    scrollBoost = Math.max(-14, Math.min(14, scrollBoost + delta * 0.15));

    container.classList.add("is-scrolling");
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      container.classList.remove("is-scrolling");
    }, 650);
  };

  window.addEventListener("scroll", onScrollActivity, { passive: true });
  window.addEventListener("wheel", onScrollActivity, { passive: true });
  window.addEventListener("touchmove", onScrollActivity, { passive: true });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(createHearts, 250);
  });
})();

// ==========================================
// 8. KOLLYWOOD SONGS (ONLY kadhale kadhale & neeyume nannume) & HOVER AUTO-PLAY
// ==========================================
(function initKollywoodMedia() {
  const kollywoodSongs = [
    {
      title: "காதலே காதலே (Kadhale Kadhale)",
      subtitle: "மாலதிக்கான சிறப்புப் பாடல் 💙",
      src: "audio/kadhale%20kadhale.mpeg"
    },
    {
      title: "நீயுமே நானுமே (Neeyume Nannume)",
      subtitle: "மாலதிக்கான சிறப்புப் பாடல் 💙",
      src: "audio/neeyume%20nannume.mpeg"
    }
  ];

  const listEl = document.getElementById("kollywood-list");
  if (listEl) {
    listEl.innerHTML = kollywoodSongs
      .map(
        (song, idx) => `
      <div class="lang-item kollywood-song-card" data-song-idx="${idx}">
        <span class="lang-name">${song.subtitle}</span>
        <span class="lang-text">${song.title}</span>
        <audio controls preload="metadata" class="media-player kollywood-song-audio" src="${song.src}"></audio>
      </div>
    `
      )
      .join("");
  }

  const songCards = Array.from(document.querySelectorAll(".kollywood-song-card"));
  const songAudios = Array.from(document.querySelectorAll(".kollywood-song-audio"));
  const videoCards = Array.from(document.querySelectorAll(".kollywood-video-card"));
  const videoPlayers = Array.from(document.querySelectorAll(".kollywood-video-item"));

  const heroVideo = document.getElementById("apology-motion-video");
  const heroVideoFrame = document.getElementById("video-3d-frame");
  const bgAudio = document.getElementById("bg-apology-audio");

  function pauseOthers(activeEl) {
    [heroVideo, ...songAudios, ...videoPlayers].forEach((el) => {
      if (el && el !== activeEl && !el.paused) {
        el.pause();
      }
    });
    const isExternalMedia = songAudios.includes(activeEl) || videoPlayers.includes(activeEl);
    if (bgAudio && isExternalMedia && !bgAudio.paused) {
      bgAudio.pause();
    }
  }

  songCards.forEach((card) => {
    const songAudio = card.querySelector(".kollywood-song-audio");
    if (!songAudio) return;

    songAudio.addEventListener("play", () => pauseOthers(songAudio));

    card.addEventListener("mouseenter", () => {
      pauseOthers(songAudio);
      songAudio.play().catch(() => { });
    });

    card.addEventListener("mouseleave", () => {
      songAudio.pause();
      resumeBgAudioIfAllowed();
    });
  });

  videoCards.forEach((card) => {
    const vid = card.querySelector(".kollywood-video-item");
    if (!vid) return;

    vid.addEventListener("play", () => pauseOthers(vid));

    card.addEventListener("mouseenter", () => {
      pauseOthers(vid);
      vid.muted = false;
      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          vid.muted = true;
          vid.play().catch(() => { });
        });
      }
    });

    card.addEventListener("mouseleave", () => {
      vid.pause();
      resumeBgAudioIfAllowed();
    });
  });

  // Mouse hover auto-play for 3D showcase video
  if (heroVideoFrame && heroVideo) {
    heroVideoFrame.addEventListener("mouseenter", () => {
      if (bgAudio && !bgAudio.paused) bgAudio.pause();
      pauseOthers(heroVideo);
      heroVideo.play().catch(() => { });
    });
  }

  // Auto-play 3D video (+ auto-off bg audio) on entering #apology-video-3d;
  // Auto-off video & resume bg audio when moving down/away to another section
  if (typeof IntersectionObserver !== "undefined") {
    const videoSection = document.getElementById("apology-video-3d");
    const kollywoodSection = document.getElementById("kollywood-media");

    if (videoSection && heroVideo) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              // Entering 3D video section: pause bg audio & auto-play video
              if (bgAudio && !bgAudio.paused) {
                bgAudio.pause();
              }
              pauseOthers(heroVideo);
              heroVideo.muted = false;
              const playPromise = heroVideo.play();
              if (playPromise && typeof playPromise.catch === "function") {
                playPromise.catch(() => {
                  // Fallback to muted autoplay if browser blocks unmuted autoplay before gesture
                  heroVideo.muted = true;
                  heroVideo.play().catch(() => { });
                });
              }
            } else {
              // Leaving 3D video section: pause video & auto-play bg audio
              if (!heroVideo.paused) heroVideo.pause();
              resumeBgAudioIfAllowed();
            }
          });
        },
        { threshold: 0.25 }
      );
      videoObserver.observe(videoSection);
    }

    if (kollywoodSection) {
      const mediaObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              [...videoPlayers, ...songAudios].forEach((el) => {
                if (el && !el.paused) el.pause();
              });
              resumeBgAudioIfAllowed();
            }
          });
        },
        { threshold: 0.1 }
      );
      mediaObserver.observe(kollywoodSection);
    }
  }
})();

// ==========================================
// 9. 3D ANIMATED MOTION VIDEO CONTROLS
// ==========================================
(function initVideo3DMotion() {
  const frame = document.getElementById("video-3d-frame");
  const video = document.getElementById("apology-motion-video");
  const soundBtn = document.getElementById("video-sound-btn");

  if (frame && !prefersReducedMotion) {
    frame.addEventListener("mousemove", (e) => {
      const rect = frame.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      frame.style.animation = "none";
      frame.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) scale(1.02)`;
    });

    frame.addEventListener("mouseleave", () => {
      frame.style.transform = "";
      frame.style.animation = "";
    });
  }

  if (video && soundBtn) {
    const updateLabel = () => {
      soundBtn.textContent = video.muted
        ? "🔊 ஒலியுடன் பார் (Play with Sound) 💙"
        : "🔇 ஒலியை நிறுத்து (Mute) 💙";
    };

    soundBtn.addEventListener("click", () => {
      const bgAudio = document.getElementById("bg-apology-audio");
      if (video.muted) {
        if (bgAudio && !bgAudio.paused) bgAudio.pause();
        video.muted = false;
        video.currentTime = 0;
        video.play().catch(() => { });
      } else {
        video.muted = true;
        resumeBgAudioIfAllowed();
      }
      updateLabel();
    });

    video.addEventListener("volumechange", updateLabel);
  }
})();

// ==========================================
// 10. SAVE LETTER, 1000 TAP BURST & RESPECTFUL ENDING
// ==========================================
(function initInteractiveExtras() {
  function spawnBurstHearts(originX, originY, count = 14) {
    const icons = ["💙", "🩵", "✨", "🤍"];
    for (let i = 0; i < count; i += 1) {
      const span = document.createElement("span");
      span.className = "tap-burst-heart";
      span.textContent = icons[Math.floor(Math.random() * icons.length)];
      span.style.left = `${originX}px`;
      span.style.top = `${originY}px`;
      const tx = (Math.random() - 0.5) * 220;
      const ty = -80 - Math.random() * 140;
      span.style.setProperty("--tx", `${tx.toFixed(0)}px`);
      span.style.setProperty("--ty", `${ty.toFixed(0)}px`);
      document.body.appendChild(span);
      setTimeout(() => span.remove(), 1650);
    }
  }

  // Save / Print Letter
  const saveLetterBtn = document.getElementById("save-letter-btn");
  if (saveLetterBtn) {
    saveLetterBtn.addEventListener("click", () => {
      if (envelope && !envelope.classList.contains("is-open")) {
        envelope.classList.add("is-open");
        if (openLetterBtn) openLetterBtn.textContent = "Close Letter 💌";
      }
      setTimeout(() => window.print(), 450);
    });
  }

  // 1000 Sorry Interactive Tap
  const sorryCard = document.querySelector(".sorry-1000-card");
  const sorryCounter = document.getElementById("sorry-counter");
  let tapCount = 1000;

  if (sorryCard && sorryCounter) {
    sorryCard.addEventListener("click", (e) => {
      tapCount += 1;
      sorryCounter.textContent = String(tapCount);
      spawnBurstHearts(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 12);
    });
  }

  // Respectful Final Choice Buttons
  const acceptBtn = document.getElementById("forgive-accept-btn");
  const timeBtn = document.getElementById("need-time-btn");
  const responseBox = document.getElementById("final-response-box");

  if (acceptBtn && responseBox) {
    acceptBtn.addEventListener("click", (e) => {
      responseBox.textContent = "நன்றி மாலதி! 💙 உன் அன்புக்கும் மன்னிப்பிற்கும் என்றும் நன்றியுடன் இருப்பேன் — இனி என் செயல்களால் மட்டுமே நிரூபிப்பேன் ✨";
      responseBox.classList.remove("hidden");
      spawnBurstHearts(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 24);
    });
  }

  if (timeBtn && responseBox) {
    timeBtn.addEventListener("click", () => {
      responseBox.textContent = "உன் நேரத்தையும் முடிவையும் முழுமையாக மதிப்பேன் மாலதி. எப்போது வேண்டுமானாலும் பேசலாம் 💙🌙";
      responseBox.classList.remove("hidden");
    });
  }

  // Final Auto-Popup Modal on scrolling to #final-section
  const finalSection = document.getElementById("final-section");
  const finalPopup = document.getElementById("final-popup-modal");
  const closePopupTop = document.getElementById("close-final-popup");
  const closePopupBtn = document.getElementById("close-final-popup-btn");

  function closeFinalPopup() {
    if (finalPopup) finalPopup.classList.add("hidden");
  }

  if (closePopupTop) closePopupTop.addEventListener("click", closeFinalPopup);
  if (closePopupBtn) closePopupBtn.addEventListener("click", closeFinalPopup);
  if (finalPopup) {
    finalPopup.addEventListener("click", (e) => {
      if (e.target === finalPopup) closeFinalPopup();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeFinalPopup();
  });

  if (finalSection && finalPopup && typeof IntersectionObserver !== "undefined") {
    let popupDelayTimer = null;
    const finalObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !finalPopupShown) {
            finalPopupShown = true;
            popupDelayTimer = setTimeout(() => {
              finalPopup.classList.remove("hidden");
            }, 650);
          } else if (!entry.isIntersecting && !finalPopupShown) {
            clearTimeout(popupDelayTimer);
          }
        });
      },
      { threshold: 0.35 }
    );
    finalObserver.observe(finalSection);
  }
})();

// ==========================================
// 11. DISABLE RIGHT-CLICK & MEDIA DRAG
// ==========================================
document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});

document.addEventListener("dragstart", (e) => {
  if (e.target && (e.target.tagName === "IMG" || e.target.tagName === "VIDEO")) {
    e.preventDefault();
  }
});

// ==========================================
// 12. HERO VIDEO-TO-BANNER AUTO-SCROLLER
//     Plays make_aniamtion_29247934.mp4 -> auto-scrolls to
//     sorry-maalathy-banner.jpg -> hero-banner.jpg -> loops
// ==========================================
(function initHeroBannerScroller() {
  const track = document.getElementById("hero-banner-track");
  const bannerVideo = document.getElementById("hero-banner-video");
  const dots = Array.from(document.querySelectorAll("#hero-banner-dots .banner-dot"));
  const mainContent = document.getElementById("main-content");

  if (!track || !bannerVideo) return;

  const totalSlides = 3;
  let currentSlide = 0;
  let slideTimer = null;

  function updateDots(index) {
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
    });
  }

  function goToSlide(index) {
    clearTimeout(slideTimer);
    currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateDots(currentSlide);

    if (currentSlide === 0) {
      bannerVideo.currentTime = 0;
      bannerVideo.play().catch(() => {
        // If video cannot autoplay yet, advance to banner after 5s
        slideTimer = setTimeout(() => goToSlide(1), 5000);
      });
    } else {
      if (!bannerVideo.paused) bannerVideo.pause();
      slideTimer = setTimeout(() => {
        goToSlide(currentSlide + 1);
      }, 5000);
    }
  }

  // When animation video finishes, automatically scroll to the next banner
  bannerVideo.addEventListener("ended", () => {
    goToSlide(1);
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.slide || 0);
      goToSlide(idx);
    });
  });

  function startSequence() {
    goToSlide(0);
  }

  function stopSequence() {
    clearTimeout(slideTimer);
    if (!bannerVideo.paused) bannerVideo.pause();
    bannerVideo.currentTime = 0;
  }

  window.startHeroBannerSequence = startSequence;
  window.stopHeroBannerSequence = stopSequence;

  // Start automatically if already unlocked via sessionStorage
  if (mainContent && !mainContent.classList.contains("hidden")) {
    startSequence();
  }
})();
