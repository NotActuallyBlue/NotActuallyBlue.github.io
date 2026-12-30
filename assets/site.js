// Interactive 4.3" layout switcher (when present on page)
const heroImg = document.getElementById("hero-screen");
const captionEl = document.getElementById("layout-caption");
const tabs = document.querySelectorAll(".layout-tab");
if (heroImg && tabs.length) {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      heroImg.style.opacity = "0.25";
      setTimeout(() => {
        heroImg.src = tab.dataset.src;
        heroImg.alt = tab.textContent + " layout";
        if (captionEl) captionEl.textContent = tab.dataset.caption || "";
        heroImg.style.opacity = "1";
      }, 90);
    });
  });
}

// Click-to-zoom lightbox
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
