/* ============================================================
   ArtSpace — script.js
   Event-Driven Programming
   All events are clearly labeled for easy understanding
   ============================================================ */


/* ============================================================
   PAGE LOAD EVENT
   Runs once the full page has finished loading.
   Shows a loading screen with a spinning gold star.
   When loading is done, the star "falls" and screen fades away.
   ============================================================ */
window.addEventListener("load", function () {

  var loaderStar   = document.getElementById("loaderStar");
  var loadingScreen = document.getElementById("loadingScreen");

  // Step 1: trigger the "fall" animation on the star
  loaderStar.classList.add("fall");

  // Step 2: after the star falls (0.6s), fade out the whole loading screen
  setTimeout(function () {
    loadingScreen.classList.add("hide");
  }, 600);

  // Step 3: remove the loading screen from the page entirely after fade
  setTimeout(function () {
    loadingScreen.style.display = "none";
  }, 1200);

  // Show keyboard shortcut toast briefly
  var toast = document.getElementById("kbToast");
  setTimeout(function () {
    toast.classList.add("show");
  }, 1400);

  setTimeout(function () {
    toast.classList.remove("show");
  }, 5400);

  // Trigger initial reveal check
  checkReveal();
  checkGalleryReveal();

  // Start the floating stars canvas animation
  initStars();
});


/* ============================================================
   FLOATING STARS — Canvas Animation
   Draws small drifting stars, distinct glowing stars,
   and zodiac-style constellation dot clusters across the page.
   Stars move slowly upward to give a drifting-through-space feel.
   ============================================================ */
function initStars() {
  var canvas = document.getElementById("starsCanvas");
  var ctx    = canvas.getContext("2d");

  // Resize canvas to match the window
  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // --- Star types ---
  var stars = [];

  // 1. Small drifting stars (many, tiny, slow)
  for (var i = 0; i < 90; i++) {
    stars.push({
      type:    "small",
      x:       Math.random() * window.innerWidth,
      y:       Math.random() * window.innerHeight,
      size:    Math.random() * 1.2 + 0.3,
      speed:   Math.random() * 0.25 + 0.05,
      opacity: Math.random() * 0.5 + 0.2,
      twinkle: Math.random() * Math.PI * 2   // offset for twinkle phase
    });
  }

  // 2. Distinct glowing stars (fewer, larger, with a soft glow ring)
  for (var j = 0; j < 14; j++) {
    stars.push({
      type:    "glow",
      x:       Math.random() * window.innerWidth,
      y:       Math.random() * window.innerHeight,
      size:    Math.random() * 2 + 1.5,
      speed:   Math.random() * 0.15 + 0.03,
      opacity: Math.random() * 0.4 + 0.5,
      twinkle: Math.random() * Math.PI * 2,
      color:   Math.random() > 0.5 ? "#c084fc" : "#fde68a"  // purple or gold
    });
  }

  // 3. Zodiac constellation dots — small tight clusters of 3–5 dots
  //    connected by faint lines to suggest star sign patterns
  var constellations = [];
  for (var k = 0; k < 5; k++) {
    var baseX    = Math.random() * window.innerWidth;
    var baseY    = Math.random() * window.innerHeight;
    var dotCount = Math.floor(Math.random() * 3) + 3;
    var dots     = [];
    for (var d = 0; d < dotCount; d++) {
      dots.push({
        x: baseX + (Math.random() * 80 - 40),
        y: baseY + (Math.random() * 80 - 40)
      });
    }
    constellations.push({
      dots:    dots,
      speed:   Math.random() * 0.1 + 0.02,
      opacity: Math.random() * 0.25 + 0.1
    });
  }

  var frame = 0;

  function drawFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frame++;

    // --- Draw small drifting stars ---
    stars.forEach(function (s) {
      // Twinkle: opacity pulses gently
      var twinkleOpacity = s.opacity + Math.sin(frame * 0.02 + s.twinkle) * 0.2;
      twinkleOpacity = Math.max(0.05, Math.min(1, twinkleOpacity));

      ctx.save();
      ctx.globalAlpha = twinkleOpacity;

      if (s.type === "glow") {
        // Glowing star — draw a radial glow behind it
        var grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 6);
        grad.addColorStop(0,   s.color);
        grad.addColorStop(0.4, s.color + "88");
        grad.addColorStop(1,   "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 6, 0, Math.PI * 2);
        ctx.fill();

        // Bright center dot
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Small plain star dot
        ctx.fillStyle = "#e8e0ff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Move star upward slowly — when it leaves the top, reset to bottom
      s.y -= s.speed;
      if (s.y < -10) {
        s.y = canvas.height + 10;
        s.x = Math.random() * canvas.width;
      }
    });

    // --- Draw zodiac constellation clusters ---
    constellations.forEach(function (c) {
      ctx.save();
      ctx.globalAlpha = c.opacity;
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth   = 0.5;

      // Draw lines between dots
      ctx.beginPath();
      c.dots.forEach(function (dot, idx) {
        if (idx === 0) {
          ctx.moveTo(dot.x, dot.y);
        } else {
          ctx.lineTo(dot.x, dot.y);
        }
      });
      ctx.stroke();

      // Draw each dot
      c.dots.forEach(function (dot) {
        ctx.fillStyle = "#c4b5fd";
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();

      // Move constellation slowly upward
      c.dots.forEach(function (dot) {
        dot.y -= c.speed;
      });

      // Reset when off the top
      var firstDot = c.dots[0];
      if (firstDot.y < -100) {
        var shiftY = canvas.height + 120;
        var shiftX = Math.random() * canvas.width - firstDot.x;
        c.dots.forEach(function (dot) {
          dot.y += shiftY;
          dot.x += shiftX;
        });
      }
    });

    requestAnimationFrame(drawFrame);
  }

  drawFrame();
}


/* ============================================================
   WINDOW RESIZE EVENT
   Runs every time the browser window changes size.
   Used to: adjust navbar padding on small screens
   ============================================================ */
window.addEventListener("resize", function () {
  var navbar = document.getElementById("navbar");
  if (window.innerWidth < 600) {
    navbar.style.padding = "12px 18px";
  } else {
    navbar.style.padding = "";
  }
});


/* ============================================================
   SCROLL EVENT
   Runs as the user scrolls down.
   Used to:
     1. Add background to navbar when scrolled
     2. Trigger scroll-reveal animations
     3. Move the parallax image downward (obvious parallax effect)
     4. Subtle parallax on the About image
   ============================================================ */
window.addEventListener("scroll", function () {
  var scrollY = window.scrollY;

  // --- 1. Navbar gets a background after scrolling past hero ---
  var navbar = document.getElementById("navbar");
  if (scrollY > 60) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  // --- 2. Scroll reveal ---
  checkReveal();
  checkGalleryReveal();

  // --- 3. Parallax image moves downward as you scroll ---
  // The image moves at 40% of scroll speed, so it lags behind —
  // this creates the obvious parallax depth effect.
  var parallaxBg = document.getElementById("parallaxBg");
  if (parallaxBg) {
    parallaxBg.style.transform = "translateY(" + (scrollY * 0.4) + "px)";
  }

  // --- 4. Subtle parallax on About artist image ---
  var aboutImgWrap   = document.getElementById("aboutImgWrap");
  var aboutSection   = document.getElementById("about");
  if (aboutImgWrap && aboutSection) {
    var aboutTop = aboutSection.getBoundingClientRect().top;
    aboutImgWrap.style.transform = "translateY(" + (aboutTop * -0.05) + "px)";
  }
});


/* ============================================================
   SCROLL REVEAL HELPERS
   ============================================================ */
function checkReveal() {
  var items = document.querySelectorAll(".reveal");
  items.forEach(function (item) {
    var rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight - 80) {
      item.classList.add("visible");
    }
  });
}

function checkGalleryReveal() {
  var cards = document.querySelectorAll(".art-card");
  cards.forEach(function (card, index) {
    var rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight - 60) {
      setTimeout(function () {
        card.classList.add("visible");
      }, index * 80);
    }
  });
}

// Mark sections for reveal on scroll
(function markRevealElements() {
  var targets = document.querySelectorAll(
    ".section-header, .about-inner, .contact-form, .video-wrap, .filter-bar"
  );
  targets.forEach(function (el) {
    el.classList.add("reveal");
  });
})();


/* ============================================================
   SIDEBAR EVENTS
   Opens and closes using button clicks.
   Also closes when overlay is clicked or ESC is pressed.
   ============================================================ */
var sidebar         = document.getElementById("sidebar");
var menuBtn         = document.getElementById("menuBtn");
var closeSidebarBtn = document.getElementById("closeSidebarBtn");
var sidebarOverlay  = document.getElementById("sidebarOverlay");

menuBtn.addEventListener("click", function () {
  openSidebar();
});

closeSidebarBtn.addEventListener("click", function () {
  closeSidebar();
});

sidebarOverlay.addEventListener("click", function () {
  closeSidebar();
});

var sidebarLinks = document.querySelectorAll(".sidebar-link");
sidebarLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    closeSidebar();
  });
});

function openSidebar() {
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("show");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("show");
}


/* ============================================================
   KEYBOARD EVENT
   Listens for key presses anywhere on the document.

   ArrowLeft  → opens/closes the sidebar (safe — won't conflict
                with typing in forms since arrow keys don't type text)
   Escape     → closes sidebar or lightbox
   ============================================================ */
document.addEventListener("keydown", function (event) {
  var key = event.key;

  if (key === "Escape") {
    closeSidebar();
    closeLightbox();
  }

  // Arrow Left key — only toggle sidebar if the user is NOT typing in a form field
  if (key === "ArrowLeft") {
    var active = document.activeElement;
    var isTyping = (
      active.tagName === "INPUT"    ||
      active.tagName === "TEXTAREA" ||
      active.tagName === "SELECT"
    );

    if (!isTyping) {
      if (sidebar.classList.contains("open")) {
        closeSidebar();
      } else {
        openSidebar();
      }
    }
  }
});


/* ============================================================
   HOVER EVENT
   Extra JS hover effect on filter buttons (scale up/down)
   ============================================================ */
var filterBtns = document.querySelectorAll(".filter-btn");

filterBtns.forEach(function (btn) {
  btn.addEventListener("mouseenter", function () {
    this.style.transform = "scale(1.05)";
  });

  btn.addEventListener("mouseleave", function () {
    this.style.transform = "scale(1)";
  });
});


/* ============================================================
   GALLERY FILTER — Button Click Event
   Clicking a category button shows only matching cards
   ============================================================ */
filterBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {

    // Update which button looks active
    filterBtns.forEach(function (b) { b.classList.remove("active"); });
    this.classList.add("active");

    var filter = this.getAttribute("data-filter");
    var cards  = document.querySelectorAll(".art-card");

    cards.forEach(function (card) {
      var category = card.getAttribute("data-category");

      if (filter === "all" || category === filter) {
        card.classList.remove("hidden");
        card.classList.remove("visible");
        setTimeout(function () {
          card.classList.add("visible");
        }, 50);
      } else {
        card.classList.add("hidden");
      }
    });
  });
});


/* ============================================================
   LIGHTBOX — Click on Art Card Image
   Clicking anywhere on the art card (image area) opens lightbox.
   No separate "View" button — the whole card image is clickable.
   ============================================================ */
var lightbox      = document.getElementById("lightbox");
var lightboxImg   = document.getElementById("lightboxImg");
var lightboxTitle = document.getElementById("lightboxTitle");
var lightboxDesc  = document.getElementById("lightboxDesc");
var lightboxClose = document.getElementById("lightboxClose");

// Listen for clicks on the gallery grid (event delegation)
var galleryGrid = document.getElementById("galleryGrid");
galleryGrid.addEventListener("click", function (event) {

  // Find the closest art-card that was clicked
  var card = event.target.closest(".art-card");
  if (!card) return;

  var title = card.getAttribute("data-title");
  var desc  = card.getAttribute("data-desc");
  var src   = card.getAttribute("data-src");

  openLightbox(title, desc, src);
});

// Close with the ✕ button
lightboxClose.addEventListener("click", function () {
  closeLightbox();
});

// Close by clicking the dark backdrop
lightbox.addEventListener("click", function (event) {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

function openLightbox(title, desc, src) {
  lightboxTitle.textContent = title;
  lightboxDesc.textContent  = desc;
  lightboxImg.src           = src;
  lightboxImg.alt           = title;
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}


/* ============================================================
   VIDEO EVENTS
   Covers: play, pause, ended, timeupdate, loadedmetadata
   Plus custom controls: play/pause button, progress bar, mute
   ============================================================ */
var video        = document.getElementById("processVideo");
var playPauseBtn = document.getElementById("playPauseBtn");
var progressBar  = document.getElementById("progressBar");
var progressWrap = document.getElementById("progressWrap");
var videoTime    = document.getElementById("videoTime");
var muteBtn      = document.getElementById("muteBtn");
var videoStatus  = document.getElementById("videoStatus");

function showVideoStatus(msg) {
  videoStatus.textContent = msg;
  videoStatus.classList.add("show");
  setTimeout(function () {
    videoStatus.classList.remove("show");
  }, 1200);
}

function formatTime(seconds) {
  var m = Math.floor(seconds / 60);
  var s = Math.floor(seconds % 60);
  return m + ":" + (s < 10 ? "0" + s : s);
}

playPauseBtn.addEventListener("click", function () {
  if (video.paused) {
    video.play();
  } else {
    video.pause();
  }
});

// VIDEO EVENT: play
video.addEventListener("play", function () {
  playPauseBtn.textContent = "⏸";
  showVideoStatus("Playing");
});

// VIDEO EVENT: pause
video.addEventListener("pause", function () {
  playPauseBtn.textContent = "▶";
  showVideoStatus("Paused");
});

// VIDEO EVENT: ended
video.addEventListener("ended", function () {
  playPauseBtn.textContent  = "▶";
  progressBar.style.width   = "0%";
  showVideoStatus("Finished");
});

// VIDEO EVENT: timeupdate — updates progress bar as video plays
video.addEventListener("timeupdate", function () {
  if (video.duration) {
    var percent = (video.currentTime / video.duration) * 100;
    progressBar.style.width   = percent + "%";
    videoTime.textContent     = formatTime(video.currentTime);
  }
});

// VIDEO EVENT: loadedmetadata — video is ready
video.addEventListener("loadedmetadata", function () {
  videoTime.textContent = "0:00";
});

// Click progress bar to seek
progressWrap.addEventListener("click", function (event) {
  var rect  = progressWrap.getBoundingClientRect();
  var ratio = (event.clientX - rect.left) / rect.width;
  video.currentTime = ratio * video.duration;
});

// Mute toggle
muteBtn.addEventListener("click", function () {
  video.muted       = !video.muted;
  muteBtn.textContent = video.muted ? "🔇" : "🔊";
});


/* ============================================================
   FORM SUBMISSION EVENT
   Validates the form and shows errors or a success message.
   Prevents the page from reloading (event.preventDefault).
   ============================================================ */
var contactForm  = document.getElementById("contactForm");
var nameInput    = document.getElementById("nameInput");
var emailInput   = document.getElementById("emailInput");
var messageInput = document.getElementById("messageInput");
var nameError    = document.getElementById("nameError");
var emailError   = document.getElementById("emailError");
var messageError = document.getElementById("messageError");
var formSuccess  = document.getElementById("formSuccess");

contactForm.addEventListener("submit", function (event) {
  event.preventDefault(); // Stop default browser form submit

  // Clear previous messages
  nameError.textContent    = "";
  emailError.textContent   = "";
  messageError.textContent = "";
  formSuccess.textContent  = "";
  nameInput.classList.remove("invalid");
  emailInput.classList.remove("invalid");
  messageInput.classList.remove("invalid");

  var valid = true;

  if (nameInput.value.trim() === "") {
    nameError.textContent = "Please enter your name.";
    nameInput.classList.add("invalid");
    valid = false;
  }

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailInput.value.trim() === "") {
    emailError.textContent = "Please enter your email.";
    emailInput.classList.add("invalid");
    valid = false;
  } else if (!emailPattern.test(emailInput.value.trim())) {
    emailError.textContent = "Please enter a valid email address.";
    emailInput.classList.add("invalid");
    valid = false;
  }

  if (messageInput.value.trim() === "") {
    messageError.textContent = "Please write a message.";
    messageInput.classList.add("invalid");
    valid = false;
  }

  if (valid) {
    formSuccess.textContent = "✦ Message sent! Thank you for reaching out.";
    contactForm.reset();
  }
});