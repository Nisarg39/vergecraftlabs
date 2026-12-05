import { HERO_CONFIG } from "./config.js";

/**
 * Wires hero interactive controls cleanly using an AbortController for teardown hygiene.
 */
export function initHeroInteractions() {
  const controller = new AbortController();
  const { signal } = controller;

  const slotLabel = document.querySelector("[data-slot-label]");
  if (slotLabel) {
    slotLabel.textContent = HERO_CONFIG.slot.label;
  }

  const statusNode = document.querySelector("[data-artifact-status]");
  const actionLinks = document.querySelectorAll("[data-hero-action]");

  actionLinks.forEach((link) => {
    link.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        const key = link.getAttribute("data-hero-action");
        if (statusNode && key && HERO_CONFIG.actions[key]) {
          statusNode.textContent = key.toUpperCase() + " SELECTED";
        }
      },
      { signal }
    );
  });

  return () => controller.abort();
}
