import { initMotion } from "./motion.js";
import { initGalaxyBackground } from "./galaxy-bg.js";
import { initQuantumScene } from "./quantum-scene.js";
import { initCursorAndMagnetic } from "./cursor-magnetic.js";
import { initInteractions } from "./interactions.js";

async function boot() {
  const controller = new AbortController();
  const { signal } = controller;

  const state = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    heroEnter: 0,
    pointer: { nx: 0, ny: 0 },
    rigPose: { rotX: 0.56, rotY: 0, bobY: 0, pulse: 0 },
  };

  window.addEventListener("pointermove", (e) => {
    state.pointer.nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    state.pointer.ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  }, { passive: true, signal });

  initInteractions({ signal });
  const gsap = await initMotion({ state, signal });
  const cursorApi = initCursorAndMagnetic({ gsap, state, signal });

  const galaxyBgPromise = initGalaxyBackground({
    canvas: document.querySelector("[data-galaxy-canvas]"),
    state,
    signal,
  });

  const qScene = await initQuantumScene({
    canvas: document.querySelector("[data-gl-canvas]"),
    state,
    signal,
    onHoverLabel: (label) => cursorApi.setGLText(label),
  });
  const galaxyBg = await galaxyBgPromise;

  window.addEventListener("pagehide", () => {
    controller.abort();
    galaxyBg?.dispose();
    qScene?.dispose();
  }, { once: true });
}

boot();
