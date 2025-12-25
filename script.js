/* --------------------------------------------------
   MUSIC CONTROL
-------------------------------------------------- */
const musicBtn = document.getElementById("musicBtn");
const musicIcon = document.getElementById("musicIcon");
const bgMusic = document.getElementById("bgMusic");
let isPlaying = false;

musicBtn.addEventListener("click", () => {
  if (isPlaying) {
    bgMusic.pause();
    musicIcon.textContent = "🎵";
    musicBtn.classList.remove("playing");
  } else {
    bgMusic.play();
    musicIcon.textContent = "⏸️";
    musicBtn.classList.add("playing");
  }
  isPlaying = !isPlaying;
});

// Autoplay hint: Browsers block it, so we wait for interaction.
document.body.addEventListener(
  "click",
  () => {
    if (!isPlaying) {
      // Optional: remove comment to auto-start on first click anywhere
      // bgMusic.play();
      // isPlaying = true;
      // musicIcon.textContent = '⏸️';
      // musicBtn.classList.add('playing');
    }
  },
  { once: true }
);

/* --------------------------------------------------
   TYPING EFFECT
-------------------------------------------------- */
const textToType =
  "My love, every moment with you feels magical.\nOn your special day, I just want you to know\nhow deeply I love you ❤️";
const typingElement = document.getElementById("typingText");
let charIndex = 0;

function typeText() {
  if (charIndex < textToType.length) {
    const char = textToType.charAt(charIndex);
    if (char === "\n") {
      typingElement.innerHTML += "<br>";
    } else {
      typingElement.innerHTML += char;
    }
    charIndex++;
    setTimeout(typeText, 50); // Adjust speed
  }
}

// Start typing when the section is in view
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        if (entry.target.querySelector("#typingText") && charIndex === 0) {
          typeText();
        }
      }
    });
  },
  { threshold: 0.1 }
);

document.querySelectorAll(".section").forEach((section) => {
  observer.observe(section);
});

/* --------------------------------------------------
   MODAL & SURPRISE
-------------------------------------------------- */
const surpriseBtn = document.getElementById("surpriseBtn");
const modal = document.getElementById("surpriseModal");
const closeBtn = document.querySelector(".close-btn");
const fireworksCanvas = document.getElementById("fireworksCanvas");

surpriseBtn.addEventListener("click", () => {
  modal.style.display = "flex";
  fireworksCanvas.style.display = "block";
  startFireworks();
  // Also play music if not playing?
  if (!isPlaying) {
    bgMusic.play();
    isPlaying = true;
    musicIcon.textContent = "⏸️";
    musicBtn.classList.add("playing");
  }
});

closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
  stopFireworks(); // Optional: stop or let them fade
});

window.addEventListener("click", (e) => {
  if (e.target == modal) {
    modal.style.display = "none";
  }
});

/* --------------------------------------------------
   FIREWORKS ANIMATION
-------------------------------------------------- */
const ctx = fireworksCanvas.getContext("2d");
let fireworks = [];
let particles = [];
let animationId;

function resizeCanvas() {
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function random(min, max) {
  return Math.random() * (max - min) + min;
}

class Firework {
  constructor(sx, sy, tx, ty) {
    this.x = sx;
    this.y = sy;
    this.sx = sx;
    this.sy = sy;
    this.tx = tx;
    this.ty = ty;
    this.distanceToTarget = Math.sqrt(
      Math.pow(tx - sx, 2) + Math.pow(ty - sy, 2)
    );
    this.distanceTraveled = 0;
    this.coordinates = [];
    this.coordinateCount = 3;
    while (this.coordinateCount--) {
      this.coordinates.push([this.x, this.y]);
    }
    this.angle = Math.atan2(ty - sy, tx - sx);
    this.speed = 2;
    this.acceleration = 1.05;
    this.brightness = random(50, 70);
    this.targetRadius = 1;
  }

  update(index) {
    this.coordinates.pop();
    this.coordinates.unshift([this.x, this.y]);

    if (this.targetRadius < 8) {
      this.targetRadius += 0.3;
    } else {
      this.targetRadius = 1;
    }

    this.speed *= this.acceleration;
    const vx = Math.cos(this.angle) * this.speed;
    const vy = Math.sin(this.angle) * this.speed;
    this.distanceTraveled = Math.sqrt(
      Math.pow(this.sx - this.x, 2) + Math.pow(this.sy - this.y, 2)
    );

    if (this.distanceTraveled >= this.distanceToTarget) {
      createParticles(this.tx, this.ty);
      fireworks.splice(index, 1);
    } else {
      this.x += vx;
      this.y += vy;
    }
  }

  draw() {
    ctx.beginPath();
    ctx.moveTo(
      this.coordinates[this.coordinates.length - 1][0],
      this.coordinates[this.coordinates.length - 1][1]
    );
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle =
      "hsl(" + random(0, 360) + ", 100%, " + this.brightness + "%)";
    ctx.stroke();
  }
}

class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.coordinates = [];
    this.coordinateCount = 5;
    while (this.coordinateCount--) {
      this.coordinates.push([this.x, this.y]);
    }
    this.angle = random(0, Math.PI * 2);
    this.speed = random(1, 10);
    this.friction = 0.95;
    this.gravity = 1;
    this.hue = random(0, 360);
    this.brightness = random(50, 80);
    this.alpha = 1;
    this.decay = random(0.015, 0.03);
  }

  update(index) {
    this.coordinates.pop();
    this.coordinates.unshift([this.x, this.y]);
    this.speed *= this.friction;
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed + this.gravity;
    this.alpha -= this.decay;

    if (this.alpha <= this.decay) {
      particles.splice(index, 1);
    }
  }

  draw() {
    ctx.beginPath();
    ctx.moveTo(
      this.coordinates[this.coordinates.length - 1][0],
      this.coordinates[this.coordinates.length - 1][1]
    );
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle =
      "hsla(" +
      this.hue +
      ", 100%, " +
      this.brightness +
      "%, " +
      this.alpha +
      ")";
    ctx.stroke();
  }
}

function createParticles(x, y) {
  let particleCount = 30;
  while (particleCount--) {
    particles.push(new Particle(x, y));
  }
}

function loop() {
  animationId = requestAnimationFrame(loop);
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
  ctx.globalCompositeOperation = "lighter";

  let i = fireworks.length;
  while (i--) {
    fireworks[i].draw();
    fireworks[i].update(i);
  }

  let j = particles.length;
  while (j--) {
    particles[j].draw();
    particles[j].update(j);
  }

  // Auto launch fireworks randomly
  if (Math.random() < 0.05) {
    fireworks.push(
      new Firework(
        fireworksCanvas.width / 2,
        fireworksCanvas.height,
        random(0, fireworksCanvas.width),
        random(0, fireworksCanvas.height / 2)
      )
    );
  }
}

function startFireworks() {
  if (!animationId) {
    loop();
  }
}

function stopFireworks() {
  // Optionally stop animation loop or just clear canvas
  // cancelAnimationFrame(animationId);
  // animationId = null;
  // ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
}

/* =========================================
   NEW FEATURES LOGIC
   ========================================= */

// 7. PASSWORD PROTECTION
// 7. PASSWORD PROTECTION
const passwordScreen = document.getElementById('passwordScreen');
const passwordInput = document.getElementById('passwordInput');
const loginBtn = document.getElementById('loginBtn');
const loginError = document.getElementById('loginError');

function checkPassword() {
    if (passwordInput.value.toLowerCase() === '1426' ) {
        passwordScreen.style.opacity = '0';
        setTimeout(() => {
            passwordScreen.classList.add('hidden');
        }, 1000);
        // Attempt audio play
        bgMusic.play().catch(e => console.log("Autoplay blocked until interaction"));
    } else {
        loginError.style.display = 'block';
        passwordInput.style.border = '2px solid red';
        passwordInput.classList.add('shake');
        setTimeout(() => {
            passwordInput.classList.remove('shake');
            passwordInput.style.border = '2px solid white';
        }, 500);
    }
}

if (loginBtn) {
    loginBtn.addEventListener('click', checkPassword);
}

if (passwordInput) {
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkPassword();
        }
        loginError.style.display = 'none'; // Hide error when typing
    });
}

// 1. RAIN ANIMATION
const rainContainer = document.getElementById('rainContainer');

function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart-rain');
    heart.innerText = '❤️'; 
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = Math.random() * 2 + 3 + 's';
    heart.style.fontSize = Math.random() * 1 + 0.5 + 'rem';
    
    if(rainContainer) {
        rainContainer.appendChild(heart);
        setTimeout(() => {
            heart.remove();
        }, 5000);
    }
}
setInterval(createHeart, 300);

// 2. THEME TOGGLE
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('night-mode');
        themeToggle.textContent = document.body.classList.contains('night-mode') ? '☀️' : '🌙';
    });
}

// 3. SCROLL PROGRESS
const progressBar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
    if (progressBar) {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = scrolled + '%';
    }
});

// 4. VOICE MESSAGE
const voiceBtn = document.getElementById('voiceBtn');
const voiceMessage = document.getElementById('voiceMessage');

if (voiceBtn && voiceMessage) {
    voiceBtn.addEventListener('click', () => {
        if (voiceMessage.paused) {
            voiceMessage.play();
            voiceBtn.textContent = '⏸️ Playing...';
            voiceBtn.classList.add('playing');
        } else {
            voiceMessage.pause();
            voiceBtn.textContent = '🎤 Play My Voice ❤️';
            voiceBtn.classList.remove('playing');
        }
    });
}

// 5. LOVE COUNTER
const startDate = new Date('2024-07-08'); // YYYY-MM-DD
function updateCounter() {
    const now = new Date();
    const diff = now - startDate;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    const dEl = document.getElementById('days');
    if (dEl) {
        dEl.innerText = days;
        document.getElementById('hours').innerText = hours;
        document.getElementById('minutes').innerText = minutes;
        document.getElementById('seconds').innerText = seconds;
    }
}
setInterval(updateCounter, 1000);

// 6. QUOTES CAROUSEL
const quotes = document.querySelectorAll('.quote-item');
let quoteIndex = 0;

function showNextQuote() {
    if (quotes.length > 0) {
        quotes[quoteIndex].classList.remove('active');
        quoteIndex = (quoteIndex + 1) % quotes.length;
        quotes[quoteIndex].classList.add('active');
    }
}
setInterval(showNextQuote, 4000);

/* MAP INTERACTION - POPUP MODAL */
const mapModal = document.getElementById('mapModal');
const mapModalImg = document.getElementById('mapModalImg');
const mapModalTitle = document.getElementById('mapModalTitle');
const mapModalText = document.getElementById('mapModalText');
const closeMapBtn = document.querySelector('.close-map-btn');

function initMapPoints() {
    const points = document.querySelectorAll('.map-point');
    if(points.length === 0) return;

    points.forEach(point => {
        point.removeAttribute('onclick'); 
        
        point.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation(); 
            
            const title = point.getAttribute('data-title');
            const msg = point.getAttribute('data-message');
            const img = point.getAttribute('data-image');
            
            if(mapModal) {
                mapModalImg.src = img || 'https://placehold.co/600x400/ffe4e1/ff69b4?text=Memory';
                mapModalTitle.textContent = title || "Our Memory";
                mapModalText.textContent = msg || "A beautiful moment frozen in time.";
                
                mapModal.style.display = 'flex';
                document.body.style.overflow = 'hidden'; 
            }
        });
    });
}
// Run init immediately
initMapPoints();

if(closeMapBtn) {
    closeMapBtn.addEventListener('click', () => {
        if(mapModal){
             mapModal.style.display = 'none';
             document.body.style.overflow = 'auto'; 
        }
    });
}

if(mapModal) {
    mapModal.addEventListener('click', (e) => {
        if(e.target === mapModal) {
            mapModal.style.display = 'none';
            document.body.style.overflow = 'auto'; 
        }
    });
}

// 11. SHARE BUTTON
const shareBtn = document.getElementById('shareBtn');
if (shareBtn) {
    shareBtn.addEventListener('click', () => {
        if (navigator.share) {
            navigator.share({
                title: 'Happy Birthday My Love',
                text: 'Check out this website I made for you! ❤️',
                url: window.location.href
            }).then(() => console.log('Successful share'))
              .catch((error) => console.log('Error sharing', error));
        } else {
            alert('Share not supported on this browser, URL copied to clipboard!');
            navigator.clipboard.writeText(window.location.href);
        }
    });
}

// 12. EASTER EGG
let titleClicks = 0;
const titleElement = document.querySelector('.title');
if (titleElement) {
    titleElement.addEventListener('click', () => {
        titleClicks++;
        if (titleClicks === 5) {
            alert("🎉 You found a secret! I love you infinitely! ♾️");
            startFireworks(); 
        }
    });
}

// 14. AUTO MIDNIGHT TRIGGER
function checkMidnight() {
    const now = new Date();
    if (now.getHours() === 0 && now.getMinutes() === 0 && now.getSeconds() === 0) {
       startFireworks();
       const modal = document.getElementById('surpriseModal');
       if(modal && modal.style.display !== 'flex') {
           modal.style.display = 'flex';
           const title = document.querySelector('.modal-title');
           if(title) title.textContent = "It's Your Special Moment! 🕛";
       }
    }
}
setInterval(checkMidnight, 1000);

/* =========================================
   MODERN 2025 JS UPGRADES
   ========================================= */

// 4. LIGHTBOX
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.querySelector('.lightbox-close');

document.querySelectorAll('.gallery-item img, .story-card img').forEach(img => {
    img.addEventListener('click', () => {
        if(lightbox) {
            lightbox.style.display = 'flex';
            lightboxImg.src = img.src;
        }
    });
});

if(lightbox) {
    lightbox.addEventListener('click', (e) => {
        if (e.target !== lightboxImg) {
            lightbox.style.display = 'none';
        }
    });
}
if(lightboxClose) {
  lightboxClose.addEventListener('click', () => {
    lightbox.style.display = 'none';
  });
}

// 5. CHAT SYSTEM
const chatBody = document.getElementById('chatBody');
const typingIndicator = document.getElementById('typingIndicator');
const messages = [
   { text: "Hey love! ❤️", type: "received", delay: 1000 },
   { text: "I have something to tell you...", type: "received", delay: 3000 },
   { text: "Every moment with you is magic.", type: "received", delay: 5000 },
   { text: "Happy Birthday my angel! 🎂", type: "received", delay: 7000 },
   { text: "I love you too! 😍", type: "sent", delay: 10000 }
];

function startChat() {
    let baseDelay = 0;
    messages.forEach(msg => {
        setTimeout(() => {
            if(typingIndicator && chatBody) {
                typingIndicator.classList.remove('hidden');
                chatBody.scrollTop = chatBody.scrollHeight;
                
                setTimeout(() => {
                    typingIndicator.classList.add('hidden');
                    addMessage(msg.text, msg.type);
                }, 1500); // Typing time
            }
        }, baseDelay + msg.delay);
    });
}

function addMessage(text, type) {
    const div = document.createElement('div');
    div.classList.add('chat-bubble', type);
    div.innerText = text;
    // Insert before typing indicator
    if(chatBody) {
        chatBody.insertBefore(div, typingIndicator);
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

// Observer for chat start
const chatSection = document.querySelector('.chat-section');
const chatObserver = new IntersectionObserver((entries) => {
    if(entries[0] && entries[0].isIntersecting) {
        startChat();
        chatObserver.disconnect();
    }
}, { threshold: 0.5 });
if(chatSection) chatObserver.observe(chatSection);


// 6. & 12. THEME & SETTINGS
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const motionToggle = document.getElementById('motionToggle');

if(settingsBtn) {
    settingsBtn.addEventListener('click', () => {
        settingsModal.style.display = settingsModal.style.display === 'block' ? 'none' : 'block';
    });
}
if(closeSettings) {
    closeSettings.addEventListener('click', () => {
        settingsModal.style.display = 'none';
    });
}

document.querySelectorAll('.color-circle').forEach(circle => {
    circle.addEventListener('click', () => {
        const color = circle.getAttribute('data-color');
        document.documentElement.style.setProperty('--accent-color', color);
        localStorage.setItem('themeColor', color);
    });
});

if(motionToggle) {
    motionToggle.addEventListener('change', (e) => {
        if(e.target.checked) {
            document.body.classList.add('reduce-motion');
        } else {
            document.body.classList.remove('reduce-motion');
        }
    });
}

// Load Preferences
window.addEventListener('load', () => {
    const savedColor = localStorage.getItem('themeColor');
    if(savedColor) {
        document.documentElement.style.setProperty('--accent-color', savedColor);
    }
});

// 2. PARALLAX EFFECT
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    document.querySelectorAll('.parallax').forEach(el => {
        const speed = el.getAttribute('data-speed') || 0.5;
        el.style.setProperty('--parallax-y', `${scrollY * speed}px`);
    });
});

// 9. SECTION UNLOCKING
const lockedSections = document.querySelectorAll('.section');
const unlockObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting) {
            entry.target.classList.add('section-unlocked');
            entry.target.classList.remove('section-locked');
        }
    });
}, { threshold: 0.2 });

lockedSections.forEach(section => {
    section.classList.add('section-locked');
    unlockObserver.observe(section);
});

// 11. TIME AWARE GREETING
const hourVal = new Date().getHours();
if(titleElement) {
    let greeting = "Happy Birthday";
    if(hourVal < 12) greeting = "Good Morning & Happy Birthday";
    else if(hourVal < 18) greeting = "Good Afternoon, Birthday Girl";
    else greeting = "Good Evening My Love";
    
    // Create a small sub-greeting
    const sub = document.createElement('div');
    sub.style.fontSize = "1.5rem";
    sub.style.color = "white";
    sub.innerText = greeting;
    // titleElement.parentNode.insertBefore(sub, titleElement);
}

// 13. SAVE PROGRESS
window.addEventListener('beforeunload', () => {
    localStorage.setItem('scrollPos', window.scrollY);
});
window.addEventListener('load', () => {
    const pos = localStorage.getItem('scrollPos');
    if(pos) window.scrollTo(0, pos);
});

/* =========================================
   EMOTION-FIRST JS UPGRADES (Replaces Chat with Letter)
   ========================================= */

// 5. LOVE LETTER REVEAL
const letterBody = document.getElementById('letterBody');
const letterIndicator = document.getElementById('typingIndicator');
const letterLines = [
    "It’s hard to put into words how much you mean to me...",
    "Every day, you bring so much light into my world.",
    "On your special day, I just want to say...",
    "I love you more than yesterday, but less than tomorrow. ❤️"
];

function revealLetter() {
    if (!letterBody) return;
    
    let delayTime = 0;
    letterLines.forEach((line, index) => {
        setTimeout(() => {
            if(letterIndicator) letterIndicator.classList.remove('hidden');
            
            setTimeout(() => {
                if(letterIndicator) letterIndicator.classList.add('hidden');
                
                const p = document.createElement('p');
                p.textContent = line;
                p.style.animationDelay = '0s'; // Immediate fade in handled by CSS
                letterBody.insertBefore(p, letterIndicator);
                
            }, 1500);
            
        }, delayTime);
        delayTime += 4000; // Slow pace
    });
}

// Trigger Letter on Scroll
const letterSection = document.querySelector('.letter-section');
const letterObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
        revealLetter();
        letterObserver.disconnect();
    }
}, { threshold: 0.3 });

if (letterSection) letterObserver.observe(letterSection);


// 10. TIME-AWARE LOVE MESSAGE (Soft Update)
function updateGreeting() {
    const hour = new Date().getHours();
    const subTitle = document.createElement('div');
    subTitle.style.fontSize = "1.2rem";
    subTitle.style.marginTop = "10px";
    subTitle.style.opacity = "0.9";
    
    let msg = "Hope your day is as beautiful as you are.";
    if (hour < 12) msg = "Good morning, my love. ☀️";
    else if (hour < 18) msg = "You made today beautiful. ❤️";
    else msg = "Sleep peacefully, I'm always with you. 🌙";
    
    subTitle.innerText = msg;
    
    const titleContainer = document.querySelector('.hero-content');
    if (titleContainer && !document.getElementById('timeMsg')) {
        subTitle.id = 'timeMsg';
        titleContainer.appendChild(subTitle);
    }
}
updateGreeting();

// 12. & 2. GENTLE SCROLL & RESUME
// (Existing scroll logic is fine, just ensure it's smooth)
document.documentElement.style.scrollBehavior = "smooth";



/* =========================================
   MOBILE JS POLISH & PERFORMANCE
   ========================================= */

// 8. LOADING SCREEN REMOVAL
window.addEventListener('load', () => {
    const loader = document.getElementById('loadingScreen');
    if(loader) {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 1000);
    }
});

// 3. TOUCH FRIENDLY HAPTICS
function triggerHaptic() {
    if (navigator.vibrate) {
        navigator.vibrate(40); // Soft vibration
    }
}

// Attach haptics to key buttons
document.querySelectorAll('button, .gallery-item, .map-point').forEach(el => {
    el.addEventListener('click', () => {
        triggerHaptic();
    });
});

// 5. REDUCE MOTION OPTION (Auto Detect)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (prefersReducedMotion.matches) {
    document.body.classList.add('reduce-motion');
    const toggle = document.getElementById('motionToggle');
    if(toggle) toggle.checked = true;
}

// 4. PERFORMANCE: LIMIT FIREWORKS ON MOBILE
// (Modify firework logic if needed, or just keep as is since canvas is fairly optimized)
// If screen is small, we could reduce particle count in existing logic, 
// but for now, let's keep it simple to avoid breaking existing complex logic.

// 2. SAFE AREA SCROLL FIX
// (Already handled in CSS, but JS can help debug if needed)
document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
window.addEventListener('resize', () => {
    document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
});
