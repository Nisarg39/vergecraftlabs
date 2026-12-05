/**
 * Centralized Hero configuration for Vergecraft Labs prototype.
 * Keeps copy, slot availability, and animation timings cleanly decoupled from DOM logic.
 */
export const HERO_CONFIG = Object.freeze({
  brand: "Vergecraft Labs",
  slot: {
    openCount: 1,
    label: "1 Free MVP Slot Open This Month",
  },
  motion: {
    staggerMs: 85,
    initialDelayMs: 60,
    fallbackRevealMs: 1400,
  },
  actions: {
    architect: "AI MVP Architect anchor target — hero prototype preview.",
    submit: "Async pitch submission anchor target — hero prototype preview.",
  },
});
