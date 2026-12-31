(() => {
  "use strict";
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const hero = document.querySelector(".hero");
  let observer;
  let pointerFrame = 0;
  let scrollFrame = 0;
  let bounds;
  let pointerX = 0;
  let pointerY = 0;
  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.append(progress);
  const stripToggle = document.querySelector(".strip-toggle");
  if (stripToggle) stripToggle.addEventListener("click", () => {
    const paused = stripToggle.closest(".studio-strip").classList.toggle("is-paused");
    stripToggle.setAttribute("aria-pressed", String(paused));
    stripToggle.setAttribute("aria-label", paused ? "Resume moving text" : "Pause moving text");
    stripToggle.textContent = paused ? "▶" : "Ⅱ";
  });

  const targets = [
    ".section-heading", ".about-layout > *", ".services > .section-kicker",
    ".services > h2", ".service", ".process-layout > div:first-child",
    ".process-list article", ".toolkit > .section-kicker", ".toolkit > h2",
    ".tool-grid article", ".skill-tags", ".contact-inner > *", ".project"
  ].join(",");

  function register(root = document) {
    if (!observer) return;
    root.querySelectorAll(targets).forEach((node, index) => {
      if (node.dataset.motionRegistered) return;
      node.dataset.motionRegistered = "true";
      const box = node.getBoundingClientRect();
      // Keep already visible content available immediately.
      if (box.top < window.innerHeight * .96) return;
      node.classList.add("motion-item", "motion-pending");
      node.style.setProperty("--motion-delay", Math.min(index % 4, 3) * 65 + "ms");
      observer.observe(node);
    });
  }

  function reveal(node) {
    node.classList.remove("motion-pending");
    if (observer) observer.unobserve(node);
  }

  function resetPointer() {
    bounds = null;
    pointerX = pointerY = 0;
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    if (hero) {
      hero.style.setProperty("--pointer-x", "0px");
      hero.style.setProperty("--pointer-y", "0px");
    }
  }

  function configureMotion() {
    if (observer) observer.disconnect();
    observer = null;
    document.documentElement.classList.toggle("motion-enabled", !preference.matches);
    document.querySelectorAll(".motion-pending").forEach(reveal);
    resetPointer();
    if (preference.matches || !("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { rootMargin: "0px 0px 8% 0px", threshold: 0 });
    document.querySelectorAll("[data-motion-registered]").forEach(node => {
      delete node.dataset.motionRegistered;
    });
    register();
  }

  function updateProgress() {
    scrollFrame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    progress.style.transform = "scaleX(" + fraction + ")";
    if (hero && !preference.matches) {
      const position = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
      const eased = position * position * (3 - 2 * position);
      hero.style.setProperty("--hero-scroll", (eased * 20) + "px");
    }
  }
  window.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
  }, { passive: true });
  window.addEventListener("resize", () => {
    resetPointer();
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
  });

  if (hero) {
    hero.addEventListener("pointerenter", () => {
      if (!preference.matches && finePointer.matches) bounds = hero.getBoundingClientRect();
    });
    hero.addEventListener("pointermove", event => {
      if (preference.matches || !finePointer.matches || !bounds) return;
      pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 14;
      pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 12;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
        hero.style.setProperty("--pointer-x", pointerX + "px");
        hero.style.setProperty("--pointer-y", pointerY + "px");
        pointerFrame = 0;
      });
    });
    hero.addEventListener("pointerleave", resetPointer);
  }
  document.addEventListener("focusin", event => {
    const pending = event.target.closest(".motion-pending");
    if (pending) reveal(pending);
  });
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.getAttribute("href").length < 2) return;
    const section = document.getElementById(link.getAttribute("href").slice(1));
    if (section) section.querySelectorAll(".motion-pending").forEach(reveal);
  });
  const grid = document.querySelector("#work-grid");
  if (grid && "MutationObserver" in window) {
    new MutationObserver(() => register(grid)).observe(grid, { childList: true, subtree: true });
  }
  preference.addEventListener("change", configureMotion);
  configureMotion();
  updateProgress();
})();
