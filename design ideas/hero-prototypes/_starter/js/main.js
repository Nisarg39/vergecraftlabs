import { initHeroMotion } from "./motion.js";
import { initHeroInteractions } from "./interactions.js";

/**
 * Clean entry point for this Hero UI prototype.
 * All feature logic lives in dedicated ES modules under ./js/.
 */
function bootstrap() {
  const cleanups = [initHeroMotion(), initHeroInteractions()];

  window.addEventListener(
    "pagehide",
    () => {
      cleanups.forEach((fn) => typeof fn === "function" && fn());
    },
    { once: true }
  );
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
