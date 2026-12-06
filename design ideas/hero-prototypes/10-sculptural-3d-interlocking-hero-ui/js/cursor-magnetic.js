export function initCursorAndMagnetic({ gsap, state, signal }) {
  const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
  const cursor = document.querySelector("[data-cursor]");
  const labelEl = document.querySelector("[data-cursor-label]");

  if (!fine || state.reducedMotion || !gsap) {
    return { setGLText() {} };
  }

  let domText = "";
  let glText = "";

  const sync = () => {
    const text = domText || glText;
    if (labelEl) labelEl.textContent = text;
    if (cursor) cursor.classList.toggle("is-hover", Boolean(text));
  };

  if (cursor) {
    document.documentElement.classList.add("has-cursor");
    const qx = gsap.quickTo(cursor, "x", { duration: 0.26, ease: "power3.out" });
    const qy = gsap.quickTo(cursor, "y", { duration: 0.26, ease: "power3.out" });
    gsap.set(cursor, { x: window.innerWidth / 2, y: window.innerHeight / 2 });

    window.addEventListener("pointermove", (e) => {
      cursor.classList.add("is-on");
      qx(e.clientX);
      qy(e.clientY);
    }, { passive: true, signal });

    document.addEventListener("pointerleave", () => cursor.classList.remove("is-on"), { signal });

    document.addEventListener("pointerover", (e) => {
      const target = e.target.closest("[data-cursor-text]");
      domText = target?.dataset?.cursorText || "";
      sync();
    }, { signal });
  }

  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const qx = gsap.quickTo(el, "x", { duration: 0.42, ease: "power3.out" });
    const qy = gsap.quickTo(el, "y", { duration: 0.42, ease: "power3.out" });

    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = Math.max(-7, Math.min(7, (e.clientX - (r.left + r.width / 2)) * 0.22));
      const dy = Math.max(-7, Math.min(7, (e.clientY - (r.top + r.height / 2)) * 0.26));
      qx(dx);
      qy(dy);
    }, { passive: true, signal });

    el.addEventListener("pointerleave", () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.78, ease: "elastic.out(1, 0.45)" });
    }, { signal });
  });

  return {
    setGLText(text) {
      glText = text || "";
      sync();
    },
  };
}
