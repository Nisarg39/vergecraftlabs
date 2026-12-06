import { HERO_CONFIG } from "./config.js";

export function initInteractions({ signal }) {
  const backdrop = document.querySelector("[data-modal-backdrop]");
  const pitchModal = document.querySelector("[data-pitch-modal]");
  const pitchIdea = document.getElementById("pitch-idea");
  const pitchForm = document.querySelector("[data-pitch-form]");
  const pitchStatus = document.querySelector("[data-pitch-status]");

  const closeAll = () => {
    if (backdrop) backdrop.hidden = true;
    if (pitchModal) pitchModal.hidden = true;
  };

  const openPitch = () => {
    if (backdrop) backdrop.hidden = false;
    if (pitchModal) pitchModal.hidden = false;
    if (pitchStatus) pitchStatus.textContent = "";
    pitchIdea?.focus();
  };

  document.querySelectorAll('[data-action="open-pitch"]').forEach((btn) => {
    btn.addEventListener("click", openPitch, { signal });
  });

  document.querySelectorAll('[data-action="close-modals"]').forEach((btn) => {
    btn.addEventListener("click", closeAll, { signal });
  });

  backdrop?.addEventListener("click", closeAll, { signal });

  pitchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (pitchStatus) pitchStatus.textContent = HERO_CONFIG.pitchConfirmation;
  }, { signal });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  }, { signal });
}
