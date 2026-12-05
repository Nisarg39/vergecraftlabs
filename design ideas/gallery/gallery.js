const listEl = document.getElementById("prototype-list");
const frameEl = document.getElementById("preview-frame");
const frameWrapEl = document.getElementById("frame-wrap");
const activeTitleEl = document.getElementById("active-title");
const activeDirectionEl = document.getElementById("active-direction");
const openDirectEl = document.getElementById("open-direct");
const reloadBtn = document.getElementById("reload-btn");
const vpButtons = Array.from(document.querySelectorAll(".vp-btn"));

let prototypes = [];
let activeSlug = null;

function selectPrototype(slug) {
  const item = prototypes.find((entry) => entry.slug === slug) || prototypes[0];
  if (!item) return;

  activeSlug = item.slug;
  activeTitleEl.textContent = item.title;
  activeDirectionEl.textContent = item.direction;
  openDirectEl.href = item.path;
  frameEl.src = item.path;

  const url = new URL(window.location.href);
  url.searchParams.set("proto", item.slug);
  window.history.replaceState({}, "", url);

  listEl.querySelectorAll(".proto-card").forEach((card) => {
    const selected = card.dataset.slug === item.slug;
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-selected", String(selected));
  });
}

function renderList() {
  listEl.innerHTML = "";

  prototypes.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "proto-card";
    btn.dataset.slug = item.slug;
    btn.setAttribute("role", "option");

    const tagsMarkup = (item.tags || [])
      .map((tag) => `<span class="proto-tag">${tag}</span>`)
      .join("");

    btn.innerHTML = `
      <div class="proto-head">
        <span class="proto-title">${item.title}</span>
        <span class="proto-status">${item.status || "draft"}</span>
      </div>
      <p class="proto-desc">${item.direction}</p>
      <div class="proto-tags">${tagsMarkup}</div>
    `;

    btn.addEventListener("click", () => selectPrototype(item.slug));
    listEl.appendChild(btn);
  });
}

function wireControls() {
  vpButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      vpButtons.forEach((other) => other.classList.remove("is-active"));
      btn.classList.add("is-active");
      frameWrapEl.style.width = btn.dataset.width || "100%";
    });
  });

  reloadBtn.addEventListener("click", () => {
    if (!activeSlug) return;
    const item = prototypes.find((entry) => entry.slug === activeSlug);
    if (item) {
      const separator = item.path.includes("?") ? "&" : "?";
      frameEl.src = `${item.path}${separator}t=${Date.now()}`;
    }
  });
}

async function init() {
  wireControls();

  try {
    const res = await fetch(`./prototypes.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    prototypes = Array.isArray(data.prototypes) ? data.prototypes : [];

    if (prototypes.length === 0) {
      activeTitleEl.textContent = "No prototypes registered";
      return;
    }

    renderList();

    const params = new URLSearchParams(window.location.search);
    const requested = params.get("proto");
    selectPrototype(requested || prototypes[0].slug);
  } catch (err) {
    activeTitleEl.textContent = "Could not load prototypes.json";
    activeDirectionEl.textContent = "Start the local server via: node \"design ideas/serve.mjs\"";
    console.error(err);
  }
}

init();
