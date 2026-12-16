// Homepage-only interactions: a scroll-triggered reveal for the few spots
// that use it, the pinned "Trayectoria" timeline, the draggable project
// rail, and a subtle cursor-tilt on the portrait. Re-initialized after
// Astro View Transitions swaps the DOM (`astro:page-load`), and torn down
// beforehand so we never double-bind listeners across navigations.

type Cleanup = () => void;
const cleanups: Cleanup[] = [];

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ----------------------------- Reveal on scroll ---------------------------- */
function initReveal(): Cleanup {
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (els.length === 0 || prefersReducedMotion()) {
    els.forEach(el => el.classList.add("is-visible"));
    return () => {};
  }

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );

  els.forEach(el => observer.observe(el));
  return () => observer.disconnect();
}

/* ------------------------------ Pinned timeline ---------------------------- */
function animateCount(el: HTMLElement) {
  if (el.dataset.counted === "true") return;
  el.dataset.counted = "true";

  const target = Number(el.dataset.countTo ?? "0");
  const suffix = el.dataset.countSuffix ?? "";
  const duration = 1000;
  const start = performance.now();

  function tick(now: number) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initCounters(): Cleanup {
  const counters = Array.from(document.querySelectorAll<HTMLElement>("[data-count-to]"));
  if (counters.length === 0) return () => {};

  if (prefersReducedMotion()) {
    counters.forEach(el => {
      el.textContent = `${el.dataset.countTo}${el.dataset.countSuffix ?? ""}`;
    });
    return () => {};
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) animateCount(entry.target as HTMLElement);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach(el => observer.observe(el));
  return () => observer.disconnect();
}

/* -------------------------- Draggable project rail -------------------------- */
function initRail(): Cleanup {
  const rail = document.querySelector<HTMLElement>("[data-rail]");
  if (!rail) return () => {};

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startScroll = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;
  let momentumFrame = 0;
  let grabbedCard: HTMLElement | null = null;

  function onPointerDown(e: PointerEvent) {
    cancelAnimationFrame(momentumFrame);
    dragging = true;
    moved = false;
    startX = e.clientX;
    startScroll = rail!.scrollLeft;
    lastX = e.clientX;
    lastT = performance.now();
    velocity = 0;
    rail!.classList.add("is-dragging");
    rail!.setPointerCapture(e.pointerId);

    grabbedCard = (e.target as HTMLElement).closest<HTMLElement>(".rail-card");
    grabbedCard?.classList.add("is-grabbed");
  }

  function onPointerMove(e: PointerEvent) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) moved = true;
    rail!.scrollLeft = startScroll - dx;

    const now = performance.now();
    const dt = now - lastT;
    if (dt > 0) velocity = (e.clientX - lastX) / dt;
    lastX = e.clientX;
    lastT = now;
  }

  function flingMomentum() {
    velocity *= 0.94;
    if (Math.abs(velocity) < 0.02) return;
    rail!.scrollLeft -= velocity * 16;
    momentumFrame = requestAnimationFrame(flingMomentum);
  }

  function onPointerUp(e: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    rail!.classList.remove("is-dragging");
    grabbedCard?.classList.remove("is-grabbed");
    grabbedCard = null;
    if (moved) {
      const suppressClick = (ev: MouseEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
        rail!.removeEventListener("click", suppressClick, true);
      };
      rail!.addEventListener("click", suppressClick, true);
      if (!prefersReducedMotion()) flingMomentum();
    }
    rail!.releasePointerCapture(e.pointerId);
  }

  rail.addEventListener("pointerdown", onPointerDown);
  rail.addEventListener("pointermove", onPointerMove);
  rail.addEventListener("pointerup", onPointerUp);
  rail.addEventListener("pointercancel", onPointerUp);

  return () => {
    cancelAnimationFrame(momentumFrame);
    grabbedCard?.classList.remove("is-grabbed");
    rail.removeEventListener("pointerdown", onPointerDown);
    rail.removeEventListener("pointermove", onPointerMove);
    rail.removeEventListener("pointerup", onPointerUp);
    rail.removeEventListener("pointercancel", onPointerUp);
  };
}

/* ------------------------------ Portrait tilt ------------------------------ */
function initPhotoTilt(): Cleanup {
  const photo = document.querySelector<HTMLElement>("[data-photo-tilt]");
  if (!photo || prefersReducedMotion() || window.matchMedia("(pointer: coarse)").matches) {
    return () => {};
  }

  function onMove(e: MouseEvent) {
    const rect = photo!.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    photo!.style.setProperty("--tilt-y", `${px * 8}deg`);
    photo!.style.setProperty("--tilt-x", `${-py * 8}deg`);
  }

  function onLeave() {
    photo!.style.setProperty("--tilt-y", "0deg");
    photo!.style.setProperty("--tilt-x", "0deg");
  }

  photo.addEventListener("mousemove", onMove);
  photo.addEventListener("mouseleave", onLeave);

  return () => {
    photo.removeEventListener("mousemove", onMove);
    photo.removeEventListener("mouseleave", onLeave);
  };
}

/* --------------------------------- Typing hero -------------------------------- */
function initTyping(): Cleanup {
  const el = document.querySelector<HTMLElement>("[data-typing]");
  if (!el) return () => {};

  if (prefersReducedMotion()) {
    el.classList.add("is-done");
    return () => {};
  }

  const fullText = el.textContent?.trim() ?? "";
  el.textContent = "";
  let i = 0;
  let cancelled = false;
  const CHAR_DELAY = 45;
  const START_DELAY = 550; // let the fade-in wrapper settle first

  function typeNext() {
    if (cancelled) return;
    if (i <= fullText.length) {
      el!.textContent = fullText.slice(0, i);
      i++;
      window.setTimeout(typeNext, CHAR_DELAY);
    } else {
      el!.classList.add("is-done");
    }
  }

  const startTimer = window.setTimeout(typeNext, START_DELAY);

  return () => {
    cancelled = true;
    window.clearTimeout(startTimer);
    el.textContent = fullText;
    el.classList.add("is-done");
  };
}

/* ------------------------------ Portrait parallax ------------------------------ */
function initPhotoParallax(): Cleanup {
  const el = document.querySelector<HTMLElement>("[data-photo-parallax]");
  if (!el || prefersReducedMotion()) return () => {};

  let ticking = false;

  function update() {
    ticking = false;
    const rect = el!.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(
      Math.max((vh - rect.top) / (vh + rect.height), 0),
      1
    );
    el!.style.setProperty("--parallax-y", `${(progress - 0.5) * 24}px`);
    el!.style.setProperty("--parallax-scale", `${1 + progress * 0.04}`);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  update();

  return () => window.removeEventListener("scroll", onScroll);
}

/* ------------------------- Scroll position memory ------------------------- */
// Remembers where on the homepage the visitor was, so the post page's
// "go back" link can return them there instead of always landing at the top.
const SCROLL_KEY = "homeScrollY";
const RESTORE_FLAG = "restoreHomeScroll";

function initScrollMemory(): Cleanup {
  if (sessionStorage.getItem(RESTORE_FLAG)) {
    sessionStorage.removeItem(RESTORE_FLAG);
    const y = Number(sessionStorage.getItem(SCROLL_KEY) ?? "0");
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
  }

  function saveScroll() {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  }

  window.addEventListener("scroll", saveScroll, { passive: true });
  return () => window.removeEventListener("scroll", saveScroll);
}

function teardown() {
  cleanups.splice(0).forEach(fn => fn());
}

function init() {
  teardown();
  cleanups.push(
    initReveal(),
    initCounters(),
    initRail(),
    initPhotoTilt(),
    initPhotoParallax(),
    initTyping(),
    initScrollMemory()
  );
}

init();
document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", teardown);
