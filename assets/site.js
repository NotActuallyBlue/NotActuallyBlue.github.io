// Reusable smooth crossfade showcase engine (auto-cycles, pauses on hover/click, supports touch swipe)
const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initShowcase(root) {
  const stage = root.querySelector("[data-stage]");
  const triggers = Array.from(root.querySelectorAll("[data-slide]"));
  if (!stage || !triggers.length) return;

  const layers = Array.from(stage.querySelectorAll(".slide-layer"));
  if (layers.length < 2) return;

  const titleEl = root.querySelector("[data-stage-title]");
  const captionEl = root.querySelector("[data-stage-caption]");
  const counterEl = root.querySelector("[data-stage-counter]");
  const badgeText = root.querySelector("[data-stage-badge]");
  const badgeDot = root.querySelector("[data-stage-dot]");
  const progressBar = root.querySelector(".stage-progress-bar");
  const prevBtn = root.querySelector("[data-prev]");
  const nextBtn = root.querySelector("[data-next]");
  const toggleBtn = root.querySelector("[data-toggle]");

  const intervalMs = parseInt(root.dataset.interval || "3800", 10);
  let index = Math.max(0, triggers.findIndex((t) => t.getAttribute("aria-selected") === "true"));
  let activeLayer = 0;
  let playing = !reducedMotion && root.dataset.autoplay !== "false";
  let hovered = false;
  let timer = null;

  const preload = (i) => {
    const src = triggers[(i + triggers.length) % triggers.length]?.dataset.src;
    if (src) {
      const img = new Image();
      img.src = src;
    }
  };

  const resetProgress = () => {
    if (!progressBar) return;
    progressBar.style.transition = "none";
    progressBar.style.width = "0%";
    if (!playing || hovered) return;
    void progressBar.offsetWidth;
    progressBar.style.transition = `width ${intervalMs}ms linear`;
    progressBar.style.width = "100%";
  };

  const syncToggle = () => {
    if (!toggleBtn) return;
    toggleBtn.textContent = playing ? "❚❚" : "▶";
    toggleBtn.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    toggleBtn.title = playing ? "Pause" : "Play";
  };

  const schedule = () => {
    clearTimeout(timer);
    resetProgress();
    if (!playing || hovered) return;
    timer = setTimeout(() => show((index + 1) % triggers.length, false), intervalMs);
  };

  const show = (nextIdx, userInitiated) => {
    const target = triggers[nextIdx];
    if (!target) return;
    const isSame = nextIdx === index;
    index = nextIdx;

    triggers.forEach((t, i) => t.setAttribute("aria-selected", i === index ? "true" : "false"));

    if (!isSame) {
      const nextLayer = 1 - activeLayer;
      const incoming = layers[nextLayer];
      const outgoing = layers[activeLayer];
      incoming.src = target.dataset.src;
      incoming.alt = target.dataset.alt || target.dataset.title || target.textContent.trim();
      incoming.classList.add("is-active");
      outgoing.classList.remove("is-active");
      activeLayer = nextLayer;
    }

    if (titleEl && target.dataset.title !== undefined) titleEl.textContent = target.dataset.title;
    if (captionEl && target.dataset.caption !== undefined) captionEl.textContent = target.dataset.caption;
    if (counterEl) counterEl.textContent = `${index + 1} / ${triggers.length}`;
    if (badgeText && target.dataset.badge !== undefined) badgeText.textContent = target.dataset.badge;
    if (badgeDot && target.dataset.dot) badgeDot.style.background = target.dataset.dot;

    preload(index + 1);
    if (userInitiated && root.dataset.pauseOnPick === "true") {
      playing = false;
      syncToggle();
    }
    schedule();
  };

  triggers.forEach((btn, i) => {
    btn.addEventListener("click", () => show(i, true));
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      show((index - 1 + triggers.length) % triggers.length, true);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      show((index + 1) % triggers.length, true);
    });
  }
  if (toggleBtn) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      playing = !playing;
      syncToggle();
      schedule();
    });
  }

  // Pause cleanly while pointer is over the stage or controls
  root.addEventListener("mouseenter", () => {
    hovered = true;
    clearTimeout(timer);
    if (progressBar) {
      progressBar.style.transition = "none";
      progressBar.style.width = "0%";
    }
  });
  root.addEventListener("mouseleave", () => {
    hovered = false;
    schedule();
  });

  // Touch swipe on the display/phone stage
  let startX = 0;
  let startY = 0;
  stage.addEventListener("touchstart", (e) => {
    if (!e.touches.length) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      show((index + (dx < 0 ? 1 : -1) + triggers.length) % triggers.length, true);
    }
  }, { passive: true });

  // Lightbox zoom for zoomable stages
  if (stage.classList.contains("is-zoomable")) {
    stage.addEventListener("click", () => {
      const lb = document.getElementById("lightbox");
      const lbImg = document.getElementById("lightbox-img");
      if (!lb || !lbImg) return;
      const cur = layers[activeLayer];
      lbImg.src = cur.src;
      lbImg.alt = cur.alt;
      lb.classList.add("open");
    });
  }

  syncToggle();
  preload(index + 1);
  schedule();
}

document.querySelectorAll("[data-showcase]").forEach(initShowcase);

// Lightweight ambient auto-cycle for the homepage hardware bezel
document.querySelectorAll("[data-ambient-slides]").forEach((stage) => {
  if (reducedMotion) return;
  const srcs = (stage.dataset.ambientSlides || "").split(",").map((s) => s.trim()).filter(Boolean);
  const layers = Array.from(stage.querySelectorAll(".slide-layer"));
  if (srcs.length < 2 || layers.length < 2) return;
  let idx = 0;
  let active = 0;
  setInterval(() => {
    idx = (idx + 1) % srcs.length;
    const next = 1 - active;
    layers[next].src = srcs[idx];
    layers[next].classList.add("is-active");
    layers[active].classList.remove("is-active");
    active = next;
  }, 4200);
});

// Click-to-zoom lightbox (for static media-cards and zoomable showcases)
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
if (lightbox && lightboxImg) {
  document.querySelectorAll(".media-card[data-zoom]").forEach((card) => {
    card.addEventListener("click", () => {
      lightboxImg.src = card.dataset.zoom;
      lightboxImg.alt = card.querySelector("img")?.alt || "";
      lightbox.classList.add("open");
    });
  });
  lightbox.addEventListener("click", () => lightbox.classList.remove("open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lightbox.classList.remove("open");
  });
}
