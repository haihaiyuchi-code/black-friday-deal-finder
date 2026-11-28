// DealHound router and state — hash routes, toolbar wiring, saved deals and
// the Cyber Monday countdown. No network requests: everything renders from
// data.js in this folder.

import { deals, SALE_ENDS_AT } from "./data.js";
import { renderHome, renderDeal, renderCompare, renderSaved, renderHow, dealById } from "./views.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "All",
  store: "All",
  minOff: 0,
  sort: "score",
  saved: new Set(loadSaved()),
  compare: [],
};

function loadSaved() {
  try {
    const raw = localStorage.getItem("dealhound-saved");
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((id) => dealById(id)) : [];
  } catch {
    return [];
  }
}

function storeSaved() {
  try {
    localStorage.setItem("dealhound-saved", JSON.stringify([...state.saved]));
  } catch {
    // Private mode or blocked storage: saved deals still work in memory.
  }
}

function updateSavedCount() {
  const el = document.getElementById("saved-count");
  if (el) el.textContent = state.saved.size ? String(state.saved.size) : "";
}

function setActiveNav(route) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === route);
  });
}

function route() {
  const hash = location.hash || "#/";
  const [pathPart, queryPart] = hash.slice(2).split("?");
  const parts = pathPart.split("/");
  const page = parts[0] || "";
  // A shareable compare link, e.g. #/compare?a=airpods-pro-3&b=sony-xm5,
  // fills the two compare slots from the query string.
  if (page === "compare" && queryPart) {
    const params = new URLSearchParams(queryPart);
    const picked = [params.get("a"), params.get("b")].filter((id) => id && dealById(id));
    if (picked.length) state.compare = picked;
  }
  if (page === "deal") {
    app.innerHTML = renderDeal(parts[1] || "", state);
    setActiveNav("home");
  } else if (page === "compare") {
    app.innerHTML = renderCompare(state);
    setActiveNav("compare");
  } else if (page === "saved") {
    app.innerHTML = renderSaved(state);
    setActiveNav("saved");
  } else if (page === "how") {
    app.innerHTML = renderHow();
    setActiveNav("how");
  } else {
    app.innerHTML = renderHome(state);
    setActiveNav("home");
    wireToolbar();
  }
  updateSavedCount();
  window.scrollTo(0, 0);
}

function wireToolbar() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.query = q.value;
      refreshHome();
    });
  }
  const sort = document.getElementById("sort");
  if (sort) {
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      refreshHome();
    });
  }
}

function refreshHome() {
  const scroll = window.scrollY;
  app.innerHTML = renderHome(state);
  wireToolbar();
  const q = document.getElementById("q");
  if (q) {
    q.focus();
    q.setSelectionRange(q.value.length, q.value.length);
  }
  window.scrollTo(0, scroll);
  updateSavedCount();
}

// One delegated listener for every button on every view.
app.addEventListener("click", (event) => {
  const saveBtn = event.target.closest("[data-save]");
  if (saveBtn) {
    const id = saveBtn.dataset.save;
    if (state.saved.has(id)) state.saved.delete(id);
    else state.saved.add(id);
    storeSaved();
    route();
    return;
  }
  const cmpBtn = event.target.closest("[data-compare]");
  if (cmpBtn) {
    const id = cmpBtn.dataset.compare;
    const at = state.compare.indexOf(id);
    if (at !== -1) state.compare.splice(at, 1);
    else if (state.compare.length < 2) state.compare.push(id);
    route();
    return;
  }
  const catBtn = event.target.closest("[data-cat]");
  if (catBtn) {
    state.category = catBtn.dataset.cat;
    refreshHome();
    return;
  }
  const storeBtn = event.target.closest("[data-store]");
  if (storeBtn) {
    state.store = storeBtn.dataset.store;
    refreshHome();
    return;
  }
  const offBtn = event.target.closest("[data-minoff]");
  if (offBtn) {
    state.minOff = Number(offBtn.dataset.minoff);
    refreshHome();
    return;
  }
  if (event.target.closest("[data-reset]")) {
    state.query = "";
    state.category = "All";
    state.store = "All";
    state.minOff = 0;
    state.sort = "score";
    refreshHome();
  }
});

app.addEventListener("change", (event) => {
  const pick = event.target.closest("[data-compare-pick]");
  if (!pick) return;
  const slot = Number(pick.dataset.comparePick);
  const id = pick.value;
  if (id && state.compare.includes(id) && state.compare.indexOf(id) !== slot) return;
  state.compare[slot] = id || undefined;
  state.compare = state.compare.filter(Boolean);
  route();
});

// Cyber Monday countdown, ticking once a second wherever it is shown.
function tickCountdown() {
  const el = document.querySelector("[data-countdown]");
  if (!el) return;
  const left = new Date(SALE_ENDS_AT).getTime() - Date.now();
  if (left <= 0) {
    el.textContent = "Sale over";
    return;
  }
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  const mins = Math.floor((left % 3600000) / 60000);
  const secs = Math.floor((left % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  el.textContent = days > 0 ? `${days}d ${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

setInterval(tickCountdown, 1000);
window.addEventListener("hashchange", route);
route();
tickCountdown();
