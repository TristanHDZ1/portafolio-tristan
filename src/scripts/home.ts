// Homepage-only interactions: reveal-on-scroll, pinned timeline and
// draggable project cards. Re-initialized after Astro View Transitions
// swaps the DOM (`astro:page-load`), and torn down beforehand so we never
// double-bind listeners across navigations.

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

  els.forEach((el, i) => {
    el.style.setProperty("--reveal-delay", `${Math.min(i % 4, 3) * 0.08}s`);
    observer.observe(el);
  });

  return () => observer.disconnect();
}

/* ------------------------------ Pinned timeline ---------------------------- */
function animateCount(el: HTMLElement) {
  if (el.dataset.counted === "true") return;
  el.dataset.counted = "true";

  const target = Number(el.dataset.countTo ?? "0");
  const suffix = el.dataset.countSuffix ?? "";
  const duration = 1100;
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

function initPinnedTimeline(): Cleanup {
  const wrapper = document.querySelector<HTMLElement>("[data-pin-wrapper]");
  if (!wrapper) return () => {};

  const panels = Array.from(wrapper.querySelectorAll<HTMLElement>("[data-pin-panel]"));
  const dots = Array.from(wrapper.querySelectorAll<HTMLElement>("[data-pin-dot]"));
  const progressBar = wrapper.querySelector<HTMLElement>("[data-pin-progress]");
  if (panels.length === 0) return () => {};

  // Below the breakpoint, or with reduced motion requested, keep the
  // accessible static baseline (see portfolio.css) and skip pinning.
  if (prefersReducedMotion() || window.innerWidth < 768) {
    return () => {};
  }

  wrapper.style.height = `${panels.length * 100}svh`;
  wrapper.classList.add("is-pinned");
  panels[0].classList.add("is-active");
  let activeIndex = 0;
  let ticking = false;

  function update() {
    ticking = false;
    const rect = wrapper!.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    const progress = total > 0 ? scrolled / total : 0;
    const index = Math.min(panels.length - 1, Math.floor(progress * panels.length));

    if (index !== activeIndex) {
      activeIndex = index;
      panels.forEach((p, i) => p.classList.toggle("is-active", i === index));
      dots.forEach((d, i) => d.classList.toggle("bg-accent", i === index));
      panels[index]
        .querySelectorAll<HTMLElement>("[data-count-to]")
        .forEach(animateCount);
    }
    if (progressBar) {
      progressBar.style.setProperty("--pin-progress", String(Math.min(progress, 1)));
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    wrapper.classList.remove("is-pinned");
    wrapper.style.height = "";
  };
}

/* ------------------------------ Draggable cards ---------------------------- */
function initDraggableCards(): Cleanup {
  const cards = Array.from(document.querySelectorAll<HTMLElement>(".drag-card"));
  const teardowns: Cleanup[] = [];

  cards.forEach(card => {
    const baseRot = card.dataset.rot ?? "0";
    card.style.setProperty("--base-rot", `${baseRot}deg`);
    card.style.transform = `rotate(${baseRot}deg)`;

    let startX = 0;
    let startY = 0;
    let dragging = false;
    let moved = false;

    function onPointerDown(e: PointerEvent) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      card.classList.add("is-dragging");
      card.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e: PointerEvent) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 6) moved = true;
      const extraRot = Math.max(-12, Math.min(12, dx / 8));
      card.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${Number(baseRot) + extraRot}deg)`;
    }

    function onPointerUp(e: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      card.classList.remove("is-dragging");
      card.style.transform = `rotate(${baseRot}deg)`;
      if (moved) {
        const suppressClick = (ev: MouseEvent) => {
          ev.preventDefault();
          ev.stopPropagation();
          card.removeEventListener("click", suppressClick, true);
        };
        card.addEventListener("click", suppressClick, true);
      }
      card.releasePointerCapture(e.pointerId);
    }

    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerup", onPointerUp);
    card.addEventListener("pointercancel", onPointerUp);

    teardowns.push(() => {
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerup", onPointerUp);
      card.removeEventListener("pointercancel", onPointerUp);
    });
  });

  return () => teardowns.forEach(fn => fn());
}

function teardown() {
  cleanups.splice(0).forEach(fn => fn());
}

function init() {
  teardown();
  cleanups.push(
    initReveal(),
    initCounters(),
    initPinnedTimeline(),
    initDraggableCards()
  );
}

init();
document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", teardown);
