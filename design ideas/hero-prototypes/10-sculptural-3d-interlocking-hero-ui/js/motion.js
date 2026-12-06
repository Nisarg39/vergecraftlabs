import { HERO_CONFIG } from "./config.js";

export async function initMotion({ state, signal }) {
  const root = document.documentElement;
  const curtain = document.querySelector("[data-poster-curtain]");
  const motif = document.querySelector("[data-motif]");
  const chars = [...document.querySelectorAll(".wm-char")];
  const subItems = [...document.querySelectorAll("[data-sub-arc] > span")];
  const subChars = subItems.filter((el) => el.classList.contains("sub-char"));

  // Position subtitle spans along a smooth downward arc opposite to VERGECRAFT
  const subLast = Math.max(1, subItems.length - 1);
  subItems.forEach((el, idx) => {
    const u = (idx / subLast) * 2 - 1;
    el.style.setProperty("--shift", `${((1 - u * u) * 1.15).toFixed(3)}em`);
    el.style.setProperty("--tilt", `${(-u * 10.5).toFixed(2)}deg`);
  });

  const clearCurtain = () => {
    if (curtain) curtain.style.display = "none";
    root.classList.remove("js-motion-ready");
    state.heroEnter = 1;
  };

  if (state.reducedMotion) {
    clearCurtain();
    return null;
  }

  let gsap;
  try {
    const mod = await import("gsap");
    gsap = mod.gsap || mod.default;
  } catch {
    clearCurtain();
    return null;
  }

  root.classList.add("js-motion-ready");
  const failsafe = window.setTimeout(clearCurtain, HERO_CONFIG.failsafeMs);

  const tl = gsap.timeline({
    defaults: { ease: "power4.out" },
    onComplete: () => {
      window.clearTimeout(failsafe);
      if (curtain) curtain.style.display = "none";
    },
  });

  tl.to(".poster-curtain__panel", {
    yPercent: -101,
    duration: 0.62,
    stagger: 0.045,
    ease: "expo.inOut",
  }, 0)
    .from(chars, {
      yPercent: 105,
      opacity: 0,
      duration: 0.72,
      stagger: 0.028,
      ease: "power4.out",
      clearProps: "opacity,yPercent",
    }, 0.18)
    .to(state, {
      heroEnter: 1,
      duration: 0.9,
      ease: "power3.out",
    }, 0.26)
    .from("[data-rotating-seal]", {
      scale: 0.72,
      opacity: 0,
      duration: 0.7,
      ease: "power3.out",
      clearProps: "transform,opacity",
    }, 0.5)
    .from("[data-reveal-top] > *, [data-reveal-kicker] > *", {
      y: -24,
      opacity: 0,
      duration: 0.54,
      stagger: 0.05,
      clearProps: "transform,opacity",
    }, 0.44)
    .from("[data-reveal-foot] > *", {
      y: 28,
      opacity: 0,
      duration: 0.58,
      stagger: 0.08,
      clearProps: "transform,opacity",
    }, 0.54);

  // macOS Dock-style smooth proximity magnification on both main wordmark & subtitle letters
  const dockChars = [
    ...chars.map((ch) => ({ el: ch, cur: 1, target: 1, radius: 220, maxBoost: 0.18 })),
    ...subChars.map((ch) => ({ el: ch, cur: 1, target: 1, radius: 160, maxBoost: 0.24 })),
  ];

  let dockRaf = 0;
  let lastPx = -9999;
  let lastPy = -9999;
  let pointerInside = false;

  const tickDock = () => {
    dockRaf = 0;
    let moving = false;

    for (const m of dockChars) {
      if (pointerInside) {
        const rect = m.el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const d = Math.hypot(lastPx - cx, lastPy - cy);
        const t = Math.max(0, 1 - d / m.radius);
        const smooth = t * t * (3 - 2 * t);
        m.target = 1 + smooth * m.maxBoost;
      } else {
        m.target = 1;
      }

      const diff = m.target - m.cur;
      if (Math.abs(diff) > 0.0005) {
        m.cur += diff * 0.18;
        m.el.style.setProperty("--dock-scale", m.cur.toFixed(4));
        moving = true;
      } else if (m.cur !== m.target) {
        m.cur = m.target;
        m.el.style.setProperty("--dock-scale", m.cur.toFixed(4));
      }
    }

    if (moving) dockRaf = requestAnimationFrame(tickDock);
  };

  window.addEventListener("pointermove", (e) => {
    lastPx = e.clientX;
    lastPy = e.clientY;
    pointerInside = true;
    if (!dockRaf) dockRaf = requestAnimationFrame(tickDock);
  }, { passive: true, signal });

  document.addEventListener("pointerleave", () => {
    pointerInside = false;
    if (!dockRaf) dockRaf = requestAnimationFrame(tickDock);
  }, { passive: true, signal });

  if (motif) {
    const qx = gsap.quickTo(motif, "x", { duration: 0.9, ease: "power3.out" });
    const qy = gsap.quickTo(motif, "y", { duration: 0.9, ease: "power3.out" });
    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      qx(nx * -18);
      qy(ny * -14);
    }, { passive: true, signal });
  }

  return gsap;
}
