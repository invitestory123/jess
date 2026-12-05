/* ==========================================================================
   PREMIUM CINEMATIC DIGITAL WEDDING INVITATION — JESSICA & DWIJ
   COMBINED LOGIC & ANIMATION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Element References
  const posterImg = document.getElementById('doorPoster');
  const video = document.getElementById('doorVideo');
  const staticCanvas = document.getElementById('staticFrameCanvas');
  const canvasCtx = staticCanvas ? staticCanvas.getContext('2d') : null;
  
  const tapOverlay = document.getElementById('tapOverlay');
  const invitationOverlay = document.getElementById('invitationOverlay');
  const contentScrollable = document.getElementById('contentScrollable');
  const lanternsContainer = document.getElementById('lanternsContainer');
  
  // Controls & Buttons
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioIconOn = document.getElementById('audioIconOn');
  const audioIconOff = document.getElementById('audioIconOff');
  const replayBtn = document.getElementById('replayBtn');
  const replayHeaderBtn = document.getElementById('replayHeaderBtn');
  const addToCalendarBtn = document.getElementById('addToCalendarBtn');
  const bgMusic = document.getElementById('bgMusic');

  if (bgMusic) {
    bgMusic.loop = true;
  }

  // Application State
  let isAudioMuted = false;
  let isPlaying = false;
  let hasOpened = false;
  let audioCtx = null;

  // --- Background Music Helper Functions ---
  function playBackgroundMusic() {
    if (!bgMusic || isAudioMuted) return;
    initAudioContext();
    bgMusic.play().catch(() => {
      // Browsers defer autoplay until user interaction
    });
  }

  function pauseBackgroundMusic() {
    if (bgMusic) {
      bgMusic.pause();
    }
  }

  // --- Audio Context Helper for Ambient Chime ---
  function initAudioContext() {
    if (!audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        audioCtx = new AudioCtxClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playAuspiciousChime() {
    if (isAudioMuted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      // Soft temple chime frequency chord
      const freqs = [528, 660, 792, 1056];
      freqs.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.001, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.12 / (i + 1), now + i * 0.12 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 2.8);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 3.0);
      });
    } catch (e) {
      // Audio fallback silent
    }
  }

  // --- 1. Staggered Floating Sky Lanterns Engine ---
  function initFloatingLanterns() {
    if (!lanternsContainer) return;

    lanternsContainer.innerHTML = '';
    const lanternCount = 24;
    const depthTiers = ['depth-far', 'depth-far', 'depth-mid', 'depth-mid', 'depth-near'];

    for (let i = 0; i < lanternCount; i++) {
      const lantern = document.createElement('div');
      const depthClass = depthTiers[Math.floor(Math.random() * depthTiers.length)];
      lantern.className = `sky-lantern-item ${depthClass}`;

      const leftPos = ((i / lanternCount) * 86 + 5 + (Math.random() * 6 - 3)).toFixed(1);
      const riseDuration = (4.4 + Math.random() * 2.4).toFixed(2);
      // Stagger launch across multiple graceful waves (0.0s to 3.8s)
      const riseDelay = ((i * 0.14) + Math.random() * 0.45).toFixed(2);
      const swayX = ((Math.random() > 0.5 ? 1 : -1) * (Math.random() * 16 + 8)).toFixed(0);
      const rotDeg = (Math.random() * 6 - 3).toFixed(1);

      lantern.style.left = `${leftPos}%`;
      lantern.style.setProperty('--rise-duration', `${riseDuration}s`);
      lantern.style.setProperty('--rise-delay', `${riseDelay}s`);
      lantern.style.setProperty('--sway-x', `${swayX}px`);
      lantern.style.setProperty('--rot-deg', `${rotDeg}deg`);

      lantern.innerHTML = `
        <div class="lantern-paper">
          <div class="lantern-core-flame"></div>
        </div>
        <div class="lantern-tassel"></div>
      `;

      lanternsContainer.appendChild(lantern);
    }
  }

  initFloatingLanterns();

  // --- Capture Final Video Frame for 100% Static Hold ---
  function freezeFinalFrame() {
    if (video && staticCanvas && canvasCtx && video.videoWidth && video.videoHeight) {
      staticCanvas.width = video.videoWidth;
      staticCanvas.height = video.videoHeight;
      canvasCtx.drawImage(video, 0, 0, staticCanvas.width, staticCanvas.height);
      staticCanvas.classList.add('active');
      video.pause();
    }
  }

  // --- Door Opening Interaction Handler (Lanterns Rise Up + Video Opens) ---
  function openDoorInvitation() {
    if (isPlaying || hasOpened) return;
    
    isPlaying = true;
    initAudioContext();
    playBackgroundMusic();
    playAuspiciousChime();

    if (tapOverlay) tapOverlay.classList.add('fade-out');
    if (posterImg) posterImg.classList.add('fade-out');
    if (staticCanvas) staticCanvas.classList.remove('active');

    // Lanterns slowly rise up the screen as the door opens
    if (lanternsContainer) {
      lanternsContainer.classList.add('rising');
    }
    
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay fallback
          revealInvitationContent();
        });
      }
    } else {
      revealInvitationContent();
    }
  }

  if (tapOverlay) {
    tapOverlay.addEventListener('click', openDoorInvitation);
  }

  if (video) {
    video.addEventListener('timeupdate', () => {
      if (!hasOpened && (video.currentTime >= 5.8 || video.ended)) {
        revealInvitationContent();
      }
    });

    video.addEventListener('ended', () => {
      freezeFinalFrame();
      if (!hasOpened) {
        revealInvitationContent();
      }
    });
  }

  // --- Helper: Reveal Invitation Content ---
  function revealInvitationContent() {
    freezeFinalFrame();
    hasOpened = true;
    isPlaying = false;

    if (invitationOverlay) {
      invitationOverlay.classList.remove('hidden');
      void invitationOverlay.offsetWidth;
      invitationOverlay.classList.add('revealed');
    }

    playBackgroundMusic();
    initRajmahalPetals();

    setTimeout(() => {
      initScratchCanvas();
    }, 250);
  }

  // --- Replay Opening Experience ---
  function resetAndReplay() {
    hasOpened = false;
    isPlaying = false;
    hasScratchedCleared = false;

    if (invitationOverlay) {
      invitationOverlay.classList.remove('revealed');
      setTimeout(() => {
        invitationOverlay.classList.add('hidden');
      }, 500);
    }

    if (contentScrollable) {
      contentScrollable.scrollTop = 0;
    }

    if (staticCanvas) staticCanvas.classList.remove('active');
    if (posterImg) posterImg.classList.remove('fade-out');
    if (tapOverlay) tapOverlay.classList.remove('fade-out');

    if (lanternsContainer) {
      lanternsContainer.classList.remove('rising');
      initFloatingLanterns();
    }

    if (video) {
      video.pause();
      video.currentTime = 0;
    }

    if (scratchCanvas) {
      scratchCanvas.style.display = 'block';
      scratchCanvas.classList.remove('fade-out');
      scratchCanvas.style.opacity = '1';
      scratchCanvas.style.pointerEvents = 'auto';
    }

    if (scratchHint) {
      scratchHint.classList.remove('hidden', 'fade-out');
      scratchHint.style.display = 'flex';
      scratchHint.style.animation = '';
      scratchHint.style.opacity = '1';
      scratchHint.style.pointerEvents = 'none';
    }

    if (quickRevealBtn) quickRevealBtn.style.display = 'block';

    initRajmahalPetals();
    switchChapter(0);
  }

  // --- Rajmahal Floating Marigold & Rose Petals Engine ---
  function initRajmahalPetals() {
    const petalsContainer = document.getElementById('rajmahalPetals');
    if (!petalsContainer) return;
    petalsContainer.innerHTML = '';
    const petalCount = 18;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement('div');
      petal.className = 'marigold-petal';
      const left = (Math.random() * 92 + 4).toFixed(1);
      const size = (Math.random() * 10 + 10).toFixed(0);
      const fallDuration = (Math.random() * 8 + 9).toFixed(1);
      const swayDuration = (Math.random() * 2 + 2.2).toFixed(1);
      const delay = (-(Math.random() * 15)).toFixed(1);
      const isGolden = Math.random() > 0.4;

      petal.style.left = `${left}%`;
      petal.style.animationDuration = `${fallDuration}s`;
      petal.style.animationDelay = `${delay}s`;

      const inner = document.createElement('div');
      inner.className = 'marigold-petal-inner';
      inner.style.width = `${size}px`;
      inner.style.height = `${(size * 1.35).toFixed(0)}px`;
      inner.style.borderRadius = '60% 40% 55% 45%';
      inner.style.background = isGolden 
        ? 'linear-gradient(160deg, #ffd166 0%, #d9822b 75%)'
        : 'linear-gradient(160deg, #f8bbd0 0%, #e91e63 75%)';
      inner.style.boxShadow = isGolden 
        ? '0 0 6px rgba(230, 140, 40, 0.45)'
        : '0 0 6px rgba(233, 30, 99, 0.4)';
      inner.style.animationDuration = `${swayDuration}s`;

      petal.appendChild(inner);
      petalsContainer.appendChild(petal);
    }
  }

  if (replayBtn) replayBtn.addEventListener('click', resetAndReplay);
  if (replayHeaderBtn) replayHeaderBtn.addEventListener('click', resetAndReplay);

  // Audio Toggle
  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      isAudioMuted = !isAudioMuted;
      if (audioIconOn) audioIconOn.classList.toggle('hidden', isAudioMuted);
      if (audioIconOff) audioIconOff.classList.toggle('hidden', !isAudioMuted);
      if (isAudioMuted) {
        pauseBackgroundMusic();
      } else {
        initAudioContext();
        playBackgroundMusic();
      }
    });
  }

  // Universal User Gesture Audio Unlock
  ['click', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, () => {
      if (!isAudioMuted && bgMusic && bgMusic.paused && (isPlaying || hasOpened)) {
        playBackgroundMusic();
      }
    }, { passive: true });
  });

  // Forward desktop wheel scrolling to content-scrollable container
  window.addEventListener('wheel', (e) => {
    if (hasOpened && contentScrollable) {
      contentScrollable.scrollTop += e.deltaY;
    }
  }, { passive: true });

  // --- 5. HTML5 Scratch Card Engine (May 7 & 8, 2027) ---
  const scratchCanvas = document.getElementById('scratchCanvas');
  const scratchHint = document.getElementById('scratchHint');
  const quickRevealBtn = document.getElementById('quickRevealBtn');
  let scratchCtx = null;
  let isScratching = false;
  let hasScratchedCleared = false;
  let dragCount = 0;

  function initScratchCanvas() {
    if (!scratchCanvas) return;
    scratchCtx = scratchCanvas.getContext('2d');
    
    const container = document.getElementById('scratchContainer');
    if (!container) return;
    
    scratchCanvas.width = container.offsetWidth || 340;
    scratchCanvas.height = container.offsetHeight || 156;
    
    // Metallic Gold Foil Gradient
    const grad = scratchCtx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
    grad.addColorStop(0, '#E5C158');
    grad.addColorStop(0.3, '#FFF4D0');
    grad.addColorStop(0.65, '#D4A338');
    grad.addColorStop(1, '#A67C1E');
    
    scratchCtx.fillStyle = grad;
    scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    
    // Shimmering gold foil speckles
    scratchCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * scratchCanvas.width;
      const y = Math.random() * scratchCanvas.height;
      const r = Math.random() * 2.2 + 0.5;
      scratchCtx.beginPath();
      scratchCtx.arc(x, y, r, 0, Math.PI * 2);
      scratchCtx.fill();
    }
    
    // Prompt text on gold foil
    scratchCtx.font = '600 13px Cinzel, serif';
    scratchCtx.fillStyle = 'rgba(18, 14, 8, 0.85)';
    scratchCtx.textAlign = 'center';
    scratchCtx.fillText('✦ SCRATCH TO REVEAL WEDDING DATES ✦', scratchCanvas.width / 2, scratchCanvas.height / 2 + 5);
  }

  function hideScratchHint() {
    if (scratchHint) {
      scratchHint.classList.add('hidden', 'fade-out');
      scratchHint.style.display = 'none';
      scratchHint.style.animation = 'none';
      scratchHint.style.opacity = '0';
      scratchHint.style.pointerEvents = 'none';
    }
  }

  function scratchAt(x, y) {
    if (!scratchCtx || hasScratchedCleared) return;
    
    hideScratchHint();

    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCtx.beginPath();
    scratchCtx.arc(x, y, 26, 0, Math.PI * 2);
    scratchCtx.fill();
    
    dragCount++;
    if (dragCount % 8 === 0) {
      checkScratchPercentage();
    }
  }

  function getScratchCoords(e) {
    const rect = scratchCanvas.getBoundingClientRect();
    let clientX = e.clientX;
    let clientY = e.clientY;
    
    if (e.touches && e.touches[0]) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function checkScratchPercentage() {
    if (hasScratchedCleared || !scratchCtx) return;
    
    try {
      const imgData = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height);
      const pixels = imgData.data;
      let transparentCount = 0;
      
      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] === 0) {
          transparentCount++;
        }
      }
      
      const totalSampled = pixels.length / 16;
      const ratio = transparentCount / totalSampled;
      
      if (ratio > 0.28) {
        revealDateFully();
      }
    } catch (e) {
      // Fallback
    }
  }

  function revealDateFully() {
    if (hasScratchedCleared) return;
    hasScratchedCleared = true;
    
    hideScratchHint();

    if (scratchCanvas) {
      scratchCanvas.classList.add('fade-out');
      scratchCanvas.style.opacity = '0';
      scratchCanvas.style.pointerEvents = 'none';
      setTimeout(() => {
        scratchCanvas.style.display = 'none';
      }, 500);
    }
    if (quickRevealBtn) quickRevealBtn.style.display = 'none';
    
    triggerConfetti();
    playAuspiciousChime();
  }

  if (scratchCanvas) {
    // Mouse events
    scratchCanvas.addEventListener('mousedown', (e) => {
      isScratching = true;
      hideScratchHint();
      const coords = getScratchCoords(e);
      scratchAt(coords.x, coords.y);
    });

    scratchCanvas.addEventListener('mousemove', (e) => {
      if (!isScratching) return;
      hideScratchHint();
      const coords = getScratchCoords(e);
      scratchAt(coords.x, coords.y);
    });

    ['mouseup', 'mouseleave'].forEach(evt => {
      scratchCanvas.addEventListener(evt, () => {
        isScratching = false;
      });
    });

    // Touch events: Prevent screen scrolling and box moving while scratching!
    scratchCanvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isScratching = true;
      hideScratchHint();
      const coords = getScratchCoords(e);
      scratchAt(coords.x, coords.y);
    }, { passive: false });

    scratchCanvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isScratching) return;
      hideScratchHint();
      const coords = getScratchCoords(e);
      scratchAt(coords.x, coords.y);
    }, { passive: false });

    ['touchend', 'touchcancel'].forEach(evt => {
      scratchCanvas.addEventListener(evt, () => {
        isScratching = false;
      }, { passive: false });
    });
  }

  if (quickRevealBtn) {
    quickRevealBtn.addEventListener('click', revealDateFully);
  }

  // --- Confetti Particle Celebration Engine ---
  const confettiCanvas = document.getElementById('confettiCanvas');
  let confettiCtx = null;
  let confettiParticles = [];
  let confettiAnimationId = null;

  function triggerConfetti() {
    if (!confettiCanvas) return;
    confettiCtx = confettiCanvas.getContext('2d');
    
    const container = document.getElementById('invitationOverlay');
    confettiCanvas.width = container ? container.offsetWidth : window.innerWidth;
    confettiCanvas.height = container ? container.offsetHeight : window.innerHeight;
    
    const colors = ['#FFF4D0', '#E5C158', '#D4A338', '#FFFFFF', '#F5D77F', '#FF8E8E'];
    confettiParticles = [];
    
    for (let i = 0; i < 80; i++) {
      confettiParticles.push({
        x: confettiCanvas.width / 2 + (Math.random() * 80 - 40),
        y: confettiCanvas.height * 0.35,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() * -11) - 4,
        size: Math.random() * 7 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        opacity: 1
      });
    }
    
    if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
    animateConfetti();
  }

  function animateConfetti() {
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    let activeParticles = 0;
    
    confettiParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.009;
      
      if (p.opacity > 0) {
        activeParticles++;
        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.globalAlpha = Math.max(0, p.opacity);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        confettiCtx.restore();
      }
    });
    
    if (activeParticles > 0) {
      confettiAnimationId = requestAnimationFrame(animateConfetti);
    } else {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // --- 6. Three Chapters Carousel Engine (Sangeet, Wedding, Reception) ---
  const chapterTabs = document.querySelectorAll('.chapter-tab-btn');
  const chapterCards = document.querySelectorAll('.chapter-card');
  const chapterDots = document.querySelectorAll('.chapter-dots .dot');
  const prevChapterBtn = document.getElementById('prevChapterBtn');
  const nextChapterBtn = document.getElementById('nextChapterBtn');
  const chapterStage = document.getElementById('chapterStage');
  
  let currentChapterIndex = 0;
  const totalChapters = chapterCards.length; // 3 chapters

  function switchChapter(newIndex) {
    if (newIndex < 0) newIndex = totalChapters - 1;
    if (newIndex >= totalChapters) newIndex = 0;
    
    currentChapterIndex = newIndex;

    // Update Tab Buttons
    chapterTabs.forEach((tab, idx) => {
      const isActive = idx === currentChapterIndex;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Update Cards and restart bespoke entrance motion on active card
    chapterCards.forEach((card, idx) => {
      const isActive = idx === currentChapterIndex;
      card.classList.remove('active');
      if (isActive) {
        void card.offsetWidth;
        card.classList.add('active');
      }
    });

    // Update Dots
    chapterDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentChapterIndex);
    });
  }

  chapterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = parseInt(tab.getAttribute('data-index'), 10);
      switchChapter(idx);
    });
  });

  if (prevChapterBtn) {
    prevChapterBtn.addEventListener('click', () => {
      switchChapter(currentChapterIndex - 1);
    });
  }

  if (nextChapterBtn) {
    nextChapterBtn.addEventListener('click', () => {
      switchChapter(currentChapterIndex + 1);
    });
  }

  chapterDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      switchChapter(idx);
    });
  });

  // Touch Swipe for Chapter Stage
  if (chapterStage) {
    let touchStartX = 0;
    let touchEndX = 0;

    chapterStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    chapterStage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          switchChapter(currentChapterIndex + 1); // Swipe left -> next
        } else {
          switchChapter(currentChapterIndex - 1); // Swipe right -> prev
        }
      }
    }
  }

  // --- 12. Live Countdown Timer Engine (May 7, 2027 at 6:00 PM MDT) ---
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');
  
  // May 7, 2027 18:00:00 MDT (UTC-6) === May 8, 2027 00:00:00 UTC
  const targetWeddingDate = Date.UTC(2027, 4, 8, 0, 0, 0);

  function updateCountdown() {
    if (!cdDays || !cdHours || !cdMins || !cdSecs) return;
    
    const now = Date.now();
    const distance = targetWeddingDate - now;
    
    if (distance <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMins.textContent = '00';
      cdSecs.textContent = '00';
      return;
    }
    
    const days = Math.floor(distance / 86400000);
    const hours = Math.floor((distance % 86400000) / 3600000);
    const minutes = Math.floor((distance % 3600000) / 60000);
    const seconds = Math.floor((distance % 60000) / 1000);
    
    cdDays.textContent = String(days).padStart(2, '0');
    cdHours.textContent = String(hours).padStart(2, '0');
    cdMins.textContent = String(minutes).padStart(2, '0');
    cdSecs.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --- Add to Calendar Engine (3-Event MDT .ics + Google Calendar Options) ---
  const calendarModal = document.getElementById('calendarModal');
  const closeCalendarModal = document.getElementById('closeCalendarModal');
  const downloadIcsAllBtn = document.getElementById('downloadIcsAllBtn');

  const HOTEL_POLARIS_ADDRESS = 'Hotel Polaris, 8989 North Gate Blvd, Colorado Springs, CO 80921';
  const WEDDING_EVENTS = [
    {
      id: 'sangeet',
      gcalElId: 'gcalSangeet',
      summary: 'Sangeet - Jessica & Dwij Wedding',
      description: 'Sagar, Vanessa, & Pratik invite you to share an evening of music and dancing in honor of Jessica & Dwij. Hotel Polaris - Generations Ballroom.',
      location: `Hotel Polaris - Generations Ballroom, 8989 North Gate Blvd, Colorado Springs, CO 80921`,
      startLocal: '20270507T180000',
      endLocal: '20270507T230000'
    },
    {
      id: 'ceremony',
      gcalElId: 'gcalCeremony',
      summary: 'Wedding Ceremony - Jessica & Dwij',
      description: 'Jaan Aangman 9:30 AM MDT | Hast Melap 10:00 AM MDT. Bhadresh & Bhavna Patel invite you to celebrate the wedding ceremony of Jessica & Dwij. Hotel Polaris - Eagles Peak Event Lawn.',
      location: `Hotel Polaris - Eagles Peak Event Lawn, 8989 North Gate Blvd, Colorado Springs, CO 80921`,
      startLocal: '20270508T093000',
      endLocal: '20270508T133000'
    },
    {
      id: 'reception',
      gcalElId: 'gcalReception',
      summary: 'Reception - Jessica & Dwij Wedding',
      description: 'Cocktail Hour 6:00 PM MDT | Reception 7:00 PM MDT. Bhadresh & Bhavna Patel and Dilip & Urmi Patel invite you to dinner and dancing. Hotel Polaris - Generations Ballroom.',
      location: `Hotel Polaris - Generations Ballroom, 8989 North Gate Blvd, Colorado Springs, CO 80921`,
      startLocal: '20270508T180000',
      endLocal: '20270508T235500'
    }
  ];

  // Populate Google Calendar deep links in MDT (ctz=America/Denver)
  WEDDING_EVENTS.forEach((ev) => {
    const linkEl = document.getElementById(ev.gcalElId);
    if (!linkEl) return;
    const url =
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(ev.summary)}` +
      `&dates=${ev.startLocal}/${ev.endLocal}` +
      `&ctz=America/Denver` +
      `&details=${encodeURIComponent(ev.description)}` +
      `&location=${encodeURIComponent(ev.location)}`;
    linkEl.href = url;
  });

  function formatUtcTimestamp() {
    return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  function escapeIcsText(val) {
    return val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }

  function downloadWeddingIcs() {
    const dtstamp = formatUtcTimestamp();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//InviteStory//Jessica and Dwij Wedding//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Jessica & Dwij Wedding',
      'X-WR-TIMEZONE:America/Denver',
      'BEGIN:VTIMEZONE',
      'TZID:America/Denver',
      'X-LIC-LOCATION:America/Denver',
      'BEGIN:DAYLIGHT',
      'TZOFFSETFROM:-0700',
      'TZOFFSETTO:-0600',
      'TZNAME:MDT',
      'DTSTART:19700308T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
      'END:DAYLIGHT',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:-0600',
      'TZOFFSETTO:-0700',
      'TZNAME:MST',
      'DTSTART:19701101T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
      'END:STANDARD',
      'END:VTIMEZONE'
    ];

    WEDDING_EVENTS.forEach((ev) => {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.id}-2027@jessica-dwij-wedding`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART;TZID=America/Denver:${ev.startLocal}`,
        `DTEND;TZID=America/Denver:${ev.endLocal}`,
        `SUMMARY:${escapeIcsText(ev.summary)}`,
        `DESCRIPTION:${escapeIcsText(ev.description)}`,
        `LOCATION:${escapeIcsText(ev.location)}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    const icsContent = lines.join('\r\n') + '\r\n';
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = 'Jessica-and-Dwij-Wedding.ics';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);
  }

  function openCalendarModal() {
    if (calendarModal) {
      calendarModal.classList.remove('hidden');
    } else {
      downloadWeddingIcs();
    }
  }

  function hideCalendarModal() {
    if (calendarModal) {
      calendarModal.classList.add('hidden');
    }
  }

  if (addToCalendarBtn) {
    addToCalendarBtn.addEventListener('click', openCalendarModal);
  }
  if (closeCalendarModal) {
    closeCalendarModal.addEventListener('click', hideCalendarModal);
  }
  if (calendarModal) {
    calendarModal.addEventListener('click', (e) => {
      if (e.target === calendarModal) hideCalendarModal();
    });
  }
  if (downloadIcsAllBtn) {
    downloadIcsAllBtn.addEventListener('click', downloadWeddingIcs);
  }
});
