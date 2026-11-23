/**
 * Special Birthday Surprise Website — Master Interactive Engine
 * Features: Audio Synthesizer, Petals Canvas, Bengali Grapheme Typewriter,
 * Love Days Counter, Cake & Candle Blowout, Open When Letters, Love Jar,
 * Love Coupons, Voice Note Player, Memories Modal, Prank Button, Wish Card,
 * and Secret Easter Egg.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Floating Canvas Particles
  initFloatingCanvas();

  // 2. Audio Manager
  AudioManager.init();

  // 3. Loading Screen
  initLoadingScreen();

  // 4. Envelope Section
  initEnvelopeSection();

  // 5. Love Days Counter
  initLoveDaysCounter();

  // 6. Interactive Birthday Cake & Candle
  initCakeSection();

  // 7. Photo Gallery
  renderPhotoGallery();

  // 8. Memories Timeline & Modal
  renderMemories();

  // 9. "Open When..." Letters
  initOpenWhenLetters();

  // 10. "Why I Love You" Jar
  initLoveReasonsJar();

  // 11. Love Coupons (ভাউচার)
  initCouponsSection();

  // 12. Voice Note Player
  initVoiceNotePlayer();

  // 13. Prank Question Section
  initPrankSection();

  // 14. Wish Card & Actions (Download/Share)
  initWishCardSection();

  // 15. Ending Section & Secret Easter Egg
  renderEndingSection();
  initSecretEasterEgg();
});

/* ==========================================================================
   1. FLOATING CANVAS PARTICLES (Petals & Hearts)
   ========================================================================== */
function initFloatingCanvas() {
  const canvas = document.getElementById('floating-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = window.innerWidth < 600 ? 18 : 32;

  class FloatingParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -20;
      this.size = Math.random() * 9 + 7;
      this.speedY = Math.random() * 0.9 + 0.6;
      this.speedX = Math.random() * 0.8 - 0.4;
      this.opacity = Math.random() * 0.45 + 0.25;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 1.5 - 0.75;
      this.isHeart = Math.random() > 0.45;
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(this.y * 0.015) * 0.4;
      this.rotation += this.rotationSpeed;

      if (this.y > height + 20 || this.x < -20 || this.x > width + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.globalAlpha = this.opacity;

      if (this.isHeart) {
        ctx.fillStyle = '#FF758F';
        ctx.beginPath();
        const topCurveHeight = this.size * 0.3;
        ctx.moveTo(0, topCurveHeight);
        ctx.bezierCurveTo(0, 0, -this.size / 2, 0, -this.size / 2, topCurveHeight);
        ctx.bezierCurveTo(-this.size / 2, (this.size + topCurveHeight) / 2, 0, (this.size + topCurveHeight) / 2, 0, this.size);
        ctx.bezierCurveTo(0, (this.size + topCurveHeight) / 2, this.size / 2, (this.size + topCurveHeight) / 2, this.size / 2, topCurveHeight);
        ctx.bezierCurveTo(this.size / 2, 0, 0, 0, 0, topCurveHeight);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#F8B4C4';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size * 0.8, this.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new FloatingParticle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. AUDIO CONTROLLER (Web Audio Synthesizer + MP3 Fallback)
   ========================================================================== */
const AudioManager = {
  audioElement: null,
  isMuted: false,
  isPlaying: false,
  synthInterval: null,
  audioCtx: null,

  init() {
    this.pillBtn = document.getElementById('audio-control-pill');
    this.iconEl = document.getElementById('audio-icon');
    this.textEl = document.getElementById('audio-status-text');

    const savedMute = localStorage.getItem('birthday_music_muted');
    this.isMuted = savedMute === 'true';

    this.updateUI();

    if (this.pillBtn) {
      this.pillBtn.addEventListener('click', () => this.toggleMute());
    }
  },

  updateUI() {
    if (!this.iconEl || !this.textEl) return;
    if (this.isMuted) {
      this.iconEl.textContent = '🔇';
      this.textEl.textContent = 'মিউজিক বন্ধ';
    } else {
      this.iconEl.textContent = '🔊';
      this.textEl.textContent = 'মিউজিক চালু';
    }
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('birthday_music_muted', this.isMuted);

    if (this.audioElement) {
      this.audioElement.muted = this.isMuted;
    }

    if (this.isMuted && this.audioCtx && this.audioCtx.state === 'running') {
      this.audioCtx.suspend();
    } else if (!this.isMuted && this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.updateUI();
  },

  play() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    const audioSrc = CONFIG.audio && CONFIG.audio.src ? CONFIG.audio.src : 'assets/audio/romantic-tune.mp3';
    const audio = new Audio();
    audio.src = audioSrc;
    audio.loop = true;
    audio.volume = 0;
    audio.muted = this.isMuted;

    const startFadeIn = () => {
      this.audioElement = audio;
      let vol = 0;
      const fadeIn = setInterval(() => {
        if (!this.audioElement) {
          clearInterval(fadeIn);
          return;
        }
        vol += 0.06;
        if (vol >= 0.75) {
          audio.volume = 0.75;
          clearInterval(fadeIn);
        } else {
          audio.volume = vol;
        }
      }, 100);
    };

    audio.addEventListener('error', () => {
      console.warn('MP3 load failed, attempting WAV fallback or Web Audio synth...');
      if (!audio.src.endsWith('.wav')) {
        audio.src = 'assets/audio/romantic-tune.wav';
        audio.play().then(startFadeIn).catch(() => {
          this.startRomanticMelodySynthesizer();
        });
      } else {
        this.startRomanticMelodySynthesizer();
      }
    });

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(startFadeIn)
        .catch(err => {
          console.warn('Audio play restricted or failed:', err);
          this.startRomanticMelodySynthesizer();
        });
    }

    setTimeout(() => {
      if (!this.audioElement && !this.synthInterval) {
        this.startRomanticMelodySynthesizer();
      }
    }, 1000);
  },

  startRomanticMelodySynthesizer() {
    if (this.synthInterval) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.audioCtx = new AudioContext();

      if (this.isMuted) {
        this.audioCtx.suspend();
      }

      const frequencies = [
        261.63, 329.63, 392.00, 493.88, 523.25, 659.25,
        220.00, 261.63, 329.63, 440.00, 523.25,
        174.61, 261.63, 329.63, 392.00, 440.00
      ];

      let noteIndex = 0;
      const playChime = () => {
        if (!this.audioCtx || this.isMuted || this.audioCtx.state === 'suspended') return;
        const now = this.audioCtx.currentTime;

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequencies[noteIndex % frequencies.length], now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 1.8);

        noteIndex++;
      };

      playChime();
      this.synthInterval = setInterval(playChime, 480);
    } catch (e) {
      console.warn('Audio synthesis error:', e);
    }
  }
};

/* ==========================================================================
   3. LOADING SCREEN (Auto 3s Transition)
   ========================================================================== */
function initLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  const loadingTextEl = document.getElementById('loading-screen-text');

  if (loadingTextEl && CONFIG.loadingText) {
    loadingTextEl.textContent = CONFIG.loadingText;
  }

  setTimeout(() => {
    if (loadingScreen) {
      loadingScreen.classList.add('fade-out');
      setTimeout(() => {
        loadingScreen.style.display = 'none';
      }, 800);
    }
  }, 2800);
}

/* ==========================================================================
   4. ENVELOPE CONTROLLER & BENGALI TYPEWRITER
   ========================================================================== */
function initEnvelopeSection() {
  const openBtn = document.getElementById('btn-open-envelope');
  const envelopeWrapper = document.getElementById('envelope-wrapper');
  let hasOpened = false;

  function handleOpen() {
    if (hasOpened) return;
    hasOpened = true;

    envelopeWrapper.classList.add('is-open');
    AudioManager.play();
    fireConfetti();

    setTimeout(() => {
      const letterSection = document.getElementById('letter-section');
      if (letterSection) {
        letterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        startTypewriter();
      }
    }, 1100);
  }

  if (openBtn) openBtn.addEventListener('click', handleOpen);
  if (envelopeWrapper) envelopeWrapper.addEventListener('click', handleOpen);

  const btnNextStep = document.getElementById('btn-letter-next');
  if (btnNextStep) {
    btnNextStep.addEventListener('click', () => {
      const counterSection = document.getElementById('counter-section');
      if (counterSection) {
        counterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  const btnSkip = document.getElementById('btn-skip-typewriter');
  if (btnSkip) {
    btnSkip.addEventListener('click', () => {
      skipTypewriter();
    });
  }
}

function fireConfetti() {
  if (typeof confetti !== 'function') return;

  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#F8B4C4', '#FF758F', '#D4AF7A', '#FFFDFB', '#E8A0B0']
  });

  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#FF758F', '#D4AF7A']
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#F8B4C4', '#E8A0B0']
    });
  }, 350);
}

// Bengali Grapheme Typewriter
let typewriterStarted = false;
let typewriterDone = false;
let fullLetterText = '';

function startTypewriter() {
  if (typewriterStarted) return;
  typewriterStarted = true;

  const letterTitleEl = document.getElementById('letter-title');
  const letterBodyEl = document.getElementById('letter-content');
  const letterAuthorEl = document.getElementById('letter-sign-author');
  const letterPrefixEl = document.getElementById('letter-sign-prefix');

  if (letterTitleEl) letterTitleEl.textContent = CONFIG.letter.title;
  if (letterPrefixEl) letterPrefixEl.textContent = CONFIG.letter.signature;
  if (letterAuthorEl) letterAuthorEl.textContent = CONFIG.letter.signatureAuthor || CONFIG.yourName;

  fullLetterText = CONFIG.letter.body;

  let segments = [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('bn', { granularity: 'grapheme' });
    segments = Array.from(segmenter.segment(fullLetterText), s => s.segment);
  } else {
    segments = Array.from(fullLetterText);
  }

  let index = 0;
  letterBodyEl.innerHTML = '<span class="typewriter-cursor"></span>';

  function typeNext() {
    if (typewriterDone) return;
    if (index < segments.length) {
      const char = segments[index];
      const textSoFar = segments.slice(0, index + 1).join('');
      letterBodyEl.innerHTML = textSoFar.replace(/\n/g, '<br>') + '<span class="typewriter-cursor"></span>';
      index++;

      const delay = char === '\n' ? 140 : char === '।' || char === '!' ? 200 : Math.random() * 25 + 30;
      setTimeout(typeNext, delay);
    } else {
      finishTypewriter();
    }
  }

  typeNext();
}

function skipTypewriter() {
  if (typewriterDone) return;
  typewriterDone = true;
  const letterBodyEl = document.getElementById('letter-content');
  if (letterBodyEl && fullLetterText) {
    letterBodyEl.innerHTML = fullLetterText.replace(/\n/g, '<br>');
  }
  finishTypewriter();
}

function finishTypewriter() {
  typewriterDone = true;
  const cursor = document.querySelector('.typewriter-cursor');
  if (cursor) cursor.remove();

  const nextSectionCta = document.getElementById('letter-next-cta');
  if (nextSectionCta) {
    nextSectionCta.classList.add('visible');
  }
}

/* ==========================================================================
   5. LOVE DAYS COUNTER (আমরা একসাথে কত দিন...)
   ========================================================================== */
function initLoveDaysCounter() {
  const daysEl = document.getElementById('counter-days');
  const hoursEl = document.getElementById('counter-hours');
  const minutesEl = document.getElementById('counter-minutes');
  const secondsEl = document.getElementById('counter-seconds');

  if (!daysEl) return;

  const startDate = new Date(CONFIG.relationshipStartDate || '2023-01-01T00:00:00');

  function updateCounter() {
    const now = new Date();
    const diff = now - startDate;

    if (diff < 0) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    // Convert numbers to Bengali digits
    const toBengali = num => {
      const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      return String(num).split('').map(d => bnDigits[d] || d).join('');
    };

    daysEl.textContent = toBengali(days);
    hoursEl.textContent = toBengali(hours);
    minutesEl.textContent = toBengali(minutes);
    secondsEl.textContent = toBengali(seconds);
  }

  updateCounter();
  setInterval(updateCounter, 1000);
}

/* ==========================================================================
   6. INTERACTIVE BIRTHDAY CAKE & CANDLE BLOWOUT
   ========================================================================== */
function initCakeSection() {
  const flameEl = document.getElementById('candle-flame');
  const candleBtn = document.getElementById('btn-blow-candle');
  const wishBanner = document.getElementById('cake-wish-banner');
  let isBlown = false;

  function blowCandle() {
    if (isBlown) return;
    isBlown = true;

    if (flameEl) flameEl.classList.add('blown-out');
    fireConfetti();

    if (candleBtn) {
      candleBtn.style.opacity = '0.6';
      candleBtn.style.pointerEvents = 'none';
      candleBtn.textContent = 'উইশ করা সম্পন্ন! 💖';
    }

    if (wishBanner) {
      wishBanner.classList.add('revealed');
    }

    showToast('শুভ জন্মদিন পিউ! ঈশ্বর তোমার সব উইশ পূরণ করুক 🌸✨');
  }

  if (flameEl) flameEl.addEventListener('click', blowCandle);
  if (candleBtn) candleBtn.addEventListener('click', blowCandle);
}

/* ==========================================================================
   7. PHOTO GALLERY (Polaroids with Tilt & Tape)
   ========================================================================== */
function renderPhotoGallery() {
  const grid = document.getElementById('polaroid-grid');
  if (!grid || !CONFIG.photos) return;

  grid.innerHTML = '';
  CONFIG.photos.forEach((photo, idx) => {
    const card = document.createElement('div');
    card.className = 'polaroid-card';
    card.setAttribute('tabindex', '0');

    card.innerHTML = `
      <div class="washi-tape"></div>
      <div class="polaroid-img-wrapper">
        <img src="${photo.src}" alt="${photo.alt || 'ফটো ' + (idx + 1)}" loading="lazy">
      </div>
      <p class="polaroid-caption">${photo.caption}</p>
    `;

    card.addEventListener('click', () => {
      document.querySelectorAll('.polaroid-card').forEach(c => {
        if (c !== card) c.classList.remove('active');
      });
      card.classList.toggle('active');
    });

    grid.appendChild(card);
  });
}

/* ==========================================================================
   8. MEMORIES TIMELINE & MODAL
   ========================================================================== */
function renderMemories() {
  const container = document.getElementById('memories-list');
  if (!container || !CONFIG.memories) return;

  container.innerHTML = '';
  CONFIG.memories.forEach((mem, idx) => {
    const item = document.createElement('div');
    item.className = 'memory-timeline-item';

    item.innerHTML = `
      <div class="timeline-node-icon"></div>
      <div class="memory-card" data-memory-id="${mem.id || idx}">
        <span class="memory-tag">${mem.tag || mem.date || 'মধুর স্মৃতি'}</span>
        <h3 class="memory-title">${mem.title}</h3>
        <p class="memory-short-desc">${mem.short}</p>
        <span class="memory-read-more">পুরো গল্পটি পড়ুন ✨ &rarr;</span>
      </div>
    `;

    const card = item.querySelector('.memory-card');
    card.addEventListener('click', () => {
      openMemoryModal(mem);
    });

    container.appendChild(item);
  });

  const modalOverlay = document.getElementById('story-modal-overlay');
  const modalCloseBtn = document.getElementById('story-modal-close');

  if (modalCloseBtn && modalOverlay) {
    modalCloseBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
    });

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('active');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        modalOverlay.classList.remove('active');
      }
    });
  }
}

function openMemoryModal(mem) {
  const modalOverlay = document.getElementById('story-modal-overlay');
  const titleEl = document.getElementById('story-modal-title');
  const dateEl = document.getElementById('story-modal-date');
  const bodyEl = document.getElementById('story-modal-body');
  const imgEl = document.getElementById('story-modal-img');

  if (!modalOverlay) return;

  if (titleEl) titleEl.textContent = mem.title;
  if (dateEl) dateEl.textContent = mem.date || mem.tag || '';
  if (bodyEl) bodyEl.textContent = mem.fullStory;
  if (imgEl) {
    imgEl.src = mem.photo || 'assets/photos/p1.svg';
    imgEl.alt = mem.title;
  }

  modalOverlay.classList.add('active');
}

/* ==========================================================================
   9. "OPEN WHEN..." LETTERS
   ========================================================================== */
function initOpenWhenLetters() {
  const grid = document.getElementById('open-when-grid');
  const modalOverlay = document.getElementById('open-when-modal-overlay');
  const modalCloseBtn = document.getElementById('open-when-modal-close');
  const modalTitle = document.getElementById('open-when-modal-title');
  const modalBody = document.getElementById('open-when-modal-body');

  if (!grid || !CONFIG.openWhenLetters) return;

  grid.innerHTML = '';
  CONFIG.openWhenLetters.forEach(letter => {
    const card = document.createElement('div');
    card.className = 'open-when-envelope';
    card.innerHTML = `
      <h3 class="open-when-title">${letter.title}</h3>
      <p class="open-when-preview">${letter.preview}</p>
    `;

    card.addEventListener('click', () => {
      if (modalTitle) modalTitle.textContent = letter.title;
      if (modalBody) modalBody.textContent = letter.content;
      if (modalOverlay) modalOverlay.classList.add('active');
    });

    grid.appendChild(card);
  });

  if (modalCloseBtn && modalOverlay) {
    modalCloseBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
    });
    modalOverlay.addEventListener('click', e => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }
}

/* ==========================================================================
   10. "WHY I LOVE YOU" JAR
   ========================================================================== */
function initLoveReasonsJar() {
  const reasonCard = document.getElementById('revealed-reason-text');
  const btnNextReason = document.getElementById('btn-get-reason');

  if (!btnNextReason || !CONFIG.loveReasons) return;

  let currentIndex = 0;

  function showNextReason() {
    const reasons = CONFIG.loveReasons;
    const reason = reasons[currentIndex % reasons.length];
    currentIndex++;

    if (reasonCard) {
      reasonCard.style.opacity = '0';
      setTimeout(() => {
        reasonCard.textContent = `"${reason}"`;
        reasonCard.style.opacity = '1';
      }, 200);
    }
  }

  btnNextReason.addEventListener('click', showNextReason);
}

/* ==========================================================================
   11. LOVE COUPONS (ভালোবাসার ভাউচার)
   ========================================================================== */
function initCouponsSection() {
  const grid = document.getElementById('coupons-grid');
  if (!grid || !CONFIG.coupons) return;

  grid.innerHTML = '';
  CONFIG.coupons.forEach(coupon => {
    const ticket = document.createElement('div');
    ticket.className = 'coupon-ticket';
    ticket.id = coupon.id;

    ticket.innerHTML = `
      <div class="coupon-stamp">CLAIMED ❤️</div>
      <div>
        <span class="coupon-tag">${coupon.tag}</span>
        <h3 class="coupon-title">${coupon.title}</h3>
        <p class="coupon-desc">${coupon.desc}</p>
      </div>
      <button class="btn-claim-coupon">${coupon.buttonText || 'দাবি করো 🎟️'}</button>
    `;

    const claimBtn = ticket.querySelector('.btn-claim-coupon');
    claimBtn.addEventListener('click', () => {
      if (!ticket.classList.contains('claimed')) {
        ticket.classList.add('claimed');
        claimBtn.textContent = 'দাবি করা হয়েছে ✅';
        fireConfetti();
        showToast(`ভাউচার দাবি করা হয়েছে! অভিজিৎ তোমাকে এটা দিতে বাধ্য ❤️`);
      }
    });

    grid.appendChild(ticket);
  });
}

/* ==========================================================================
   12. VOICE NOTE PLAYER
   ========================================================================== */
function initVoiceNotePlayer() {
  const playBtn = document.getElementById('btn-voice-play');
  const card = document.getElementById('cassette-card');
  let isPlayingVoice = false;
  let voiceAudio = null;

  if (!playBtn) return;

  playBtn.addEventListener('click', () => {
    if (!isPlayingVoice) {
      isPlayingVoice = true;
      if (card) card.classList.add('playing');
      playBtn.textContent = 'পজ করুন ⏸️';

      // Attempt to play voice note mp3 or gentle chime
      const voiceSrc = CONFIG.voiceNote && CONFIG.voiceNote.src ? CONFIG.voiceNote.src : '';
      if (voiceSrc) {
        voiceAudio = new Audio(voiceSrc);
        voiceAudio.play().catch(() => {
          showToast('তোমার জন্য অভিজিতের হৃদয়ভরা শুভেচ্ছা! 🎙️❤️');
        });
        voiceAudio.onended = () => {
          isPlayingVoice = false;
          if (card) card.classList.remove('playing');
          playBtn.textContent = 'পুনরায় শুনুন ▶️';
        };
      } else {
        showToast('তোমার জন্য অভিজিতের হৃদয়ভরা শুভেচ্ছা! 🎙️❤️');
      }
    } else {
      isPlayingVoice = false;
      if (card) card.classList.remove('playing');
      playBtn.textContent = 'শুনুন ▶️';
      if (voiceAudio) voiceAudio.pause();
    }
  });
}

/* ==========================================================================
   13. SURPRISE QUESTION PRANK (Fleeing No Button)
   ========================================================================== */
function initPrankSection() {
  const questionEl = document.getElementById('prank-question-text');
  const btnYes = document.getElementById('btn-prank-yes');
  const btnNo = document.getElementById('btn-prank-no');

  if (questionEl && CONFIG.prank) {
    questionEl.textContent = CONFIG.prank.question;
  }
  if (btnYes && CONFIG.prank) {
    btnYes.textContent = CONFIG.prank.yesBtn;
  }

  let attemptCount = 0;
  const maxAttempts = 5;

  function fleeButton(e) {
    if (attemptCount >= maxAttempts) return;
    if (e) e.preventDefault();

    attemptCount++;

    const noTexts = CONFIG.prank.noBtnTexts;
    if (noTexts && noTexts[attemptCount]) {
      btnNo.textContent = noTexts[attemptCount];
    }

    if (attemptCount >= maxAttempts) {
      btnNo.classList.add('poofed');
      if (btnYes) {
        btnYes.classList.add('grow-big');
        btnYes.textContent = 'শুধুমাত্র হ্যাঁ! ভালোবাসি তোমাকে ❤️';
      }
      return;
    }

    btnNo.classList.add('fleeing');

    const btnWidth = btnNo.offsetWidth || 120;
    const btnHeight = btnNo.offsetHeight || 44;
    const padding = 25;

    const maxX = window.innerWidth - btnWidth - padding;
    const maxY = window.innerHeight - btnHeight - padding;

    const randomX = Math.floor(Math.random() * (maxX - padding)) + padding;
    const randomY = Math.floor(Math.random() * (maxY - padding)) + padding;

    btnNo.style.left = `${randomX}px`;
    btnNo.style.top = `${randomY}px`;
  }

  if (btnNo) {
    btnNo.addEventListener('mouseenter', fleeButton);
    btnNo.addEventListener('touchstart', fleeButton, { passive: false });
    btnNo.addEventListener('click', fleeButton);
  }

  if (btnYes) {
    btnYes.addEventListener('click', () => {
      fireConfetti();
      setTimeout(() => {
        const wishCardSection = document.getElementById('wish-card-section');
        if (wishCardSection) {
          wishCardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 500);
    });
  }
}

/* ==========================================================================
   14. WISH CARD & ACTIONS (html2canvas & Web Share)
   ========================================================================== */
function initWishCardSection() {
  const titleEl = document.getElementById('wish-card-title');
  const msgEl = document.getElementById('wish-card-message');
  const footerEl = document.getElementById('wish-card-footer');
  const dateEl = document.getElementById('wish-card-date');

  if (CONFIG.wishCard) {
    if (titleEl) titleEl.textContent = CONFIG.wishCard.title;
    if (msgEl) msgEl.textContent = CONFIG.wishCard.message;
    if (footerEl) footerEl.textContent = CONFIG.wishCard.footer;
    if (dateEl) dateEl.textContent = CONFIG.wishCard.dateText;
  }

  const btnDownload = document.getElementById('btn-card-download');
  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      downloadWishCard();
    });
  }

  const btnShare = document.getElementById('btn-card-share');
  if (btnShare) {
    btnShare.addEventListener('click', () => {
      shareWishCard();
    });
  }

  const btnReload = document.getElementById('btn-card-reload');
  if (btnReload) {
    btnReload.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        window.location.reload();
      }, 600);
    });
  }
}

function downloadWishCard() {
  const cardTarget = document.getElementById('wish-card-capture');
  if (!cardTarget || typeof html2canvas !== 'function') {
    showToast('ডাউনলোড প্রস্তুত হচ্ছে না। অনুগ্রহ করে স্ক্রিনশট নিন 📸');
    return;
  }

  showToast('ছবি তৈরি হচ্ছে... এক মুহূর্ত অপেক্ষা করুন 🌸');

  html2canvas(cardTarget, {
    scale: 2,
    useCORS: true,
    backgroundColor: null
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = `${CONFIG.gfName || 'nobonita'}-birthday-wish.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('উইশ কার্ডটি সফলভাবে ডাউনলোড হয়েছে! 🎉');
  }).catch(err => {
    console.error('Canvas error:', err);
    showToast('কার্ডটি সরাসরি ফোনে স্ক্রিনশট নিন ❤️');
  });
}

function shareWishCard() {
  const shareTitle = `শুভ জন্মদিন, ${CONFIG.gfName} 🎂🌸`;
  const shareText = `আমার স্পেশাল মানুষের জন্মদিনের মিষ্টি সারপ্রাইজ 🌸 — ${CONFIG.yourName} এর পক্ষ থেকে`;
  const shareUrl = window.location.href;

  if (navigator.share) {
    navigator.share({
      title: shareTitle,
      text: shareText,
      url: shareUrl
    }).catch(err => console.log('Share dismissed:', err));
  } else {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      showToast('লিংক কপি হয়েছে! WhatsApp-এ পাঠিয়ে দাও 💌');
    }
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
    window.open(whatsappUrl, '_blank');
  }
}

function showToast(message) {
  let toast = document.getElementById('toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* ==========================================================================
   15. ENDING SECTION & SECRET EASTER EGG
   ========================================================================== */
function renderEndingSection() {
  const msgEl = document.getElementById('ending-message');
  const coupleEl = document.getElementById('ending-couple');
  const dateEl = document.getElementById('ending-date');
  const hintEl = document.getElementById('ending-secret-hint');

  if (CONFIG.ending) {
    if (msgEl) msgEl.textContent = CONFIG.ending.message;
    if (coupleEl) coupleEl.textContent = CONFIG.ending.couple;
    if (dateEl) dateEl.textContent = CONFIG.ending.date;
    if (hintEl) hintEl.textContent = CONFIG.ending.secretHint || '';
  }
}

function initSecretEasterEgg() {
  const heart = document.getElementById('ending-heart');
  const hint = document.getElementById('ending-secret-hint');
  const modalOverlay = document.getElementById('secret-modal-overlay');
  const modalClose = document.getElementById('secret-modal-close');
  const modalBody = document.getElementById('secret-modal-body');

  let tapCount = 0;

  function triggerSecret() {
    tapCount++;
    if (tapCount >= 3) {
      tapCount = 0;
      if (modalBody && CONFIG.ending.secretMessage) {
        modalBody.textContent = CONFIG.ending.secretMessage;
      }
      if (modalOverlay) modalOverlay.classList.add('active');
      fireConfetti();
    } else {
      showToast(`আরেকবার ট্যাপ করো... (${tapCount}/3) 🔐`);
    }
  }

  if (heart) heart.addEventListener('click', triggerSecret);
  if (hint) hint.addEventListener('click', triggerSecret);

  if (modalClose && modalOverlay) {
    modalClose.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
    });
    modalOverlay.addEventListener('click', e => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }
}
