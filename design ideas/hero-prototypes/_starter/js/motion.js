import { HERO_CONFIG } from "./config.js";

/**
 * Orchestrates Hero entrance choreography with strict reduced-motion respect
 * and an automatic visibility safeguard so content can never stay stuck hidden.
 */
export function initHeroMotion() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = Array.from(document.querySelectorAll("[data-reveal]"));

  if (prefersReduced || targets.length === 0) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return () => {};
  }

  document.documentElement.classList.add("js-motion-ready");

  const timers = [];

  // Force layout commit before scheduling staggered reveals
  requestAnimationFrame(() => {
    targets.forEach((el, index) => {
      const delay = HERO_CONFIG.motion.initialDelayMs + index * HERO_CONFIG.motion.staggerMs;
      const id = window.setTimeout(() => {
        el.classList.add("is-visible");
      }, delay);
      timers.push(id);
    });
  });

  // Safety net guaranteeing every element is visible even if timers are throttled
  const safetyTimer = window.setTimeout(() => {
    targets.forEach((el) => el.classList.add("is-visible"));
  }, HERO_CONFIG.motion.fallbackRevealMs);
  timers.push(safetyTimer);

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
  };
}
