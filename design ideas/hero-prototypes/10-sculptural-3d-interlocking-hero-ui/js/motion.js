import { HERO_CONFIG } from "./config.js";

export async function initMotion({ state, signal }) {
  const root = document.documentElement;
  const curtain = document.querySelector("[data-poster-curtain]");
  const motif = document.querySelector("[data-motif]");
  const chars = [...document.querySelectorAll(".wm-char")];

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
    .from("[data-labs-crest]", {
      y: -22,
      opacity: 0,
      duration: 0.56,
      ease: "power4.out",
      clearProps: "transform,opacity",
    }, 0.42)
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

  // Stateful per-letter hover: crisp futuristic elevation & electric mint glow
  for (const ch of chars) {
    ch.addEventListener("pointerenter", () => {
      gsap.to(ch, {
        y: -14,
        color: "#34e89e",
        textShadow: "0 18px 36px rgba(52, 232, 158, 0.34)",
        duration: 0.24,
        ease: "power3.out",
        overwrite: "auto",
      });
    }, { signal });

    ch.addEventListener("pointerleave", () => {
      gsap.to(ch, {
        y: 0,
        color: "#f4f7fc",
        textShadow: "0 18px 46px rgba(4, 7, 14, 0.68)",
        duration: 0.36,
        ease: "power3.out",
        overwrite: "auto",
      });
    }, { signal });
  }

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
