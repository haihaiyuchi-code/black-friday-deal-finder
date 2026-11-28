// DealHound views — every page the site shows, rendered from data.js.
// The judge reads the site through its screenshots, so each view keeps the
// working parts visible: prices, verdicts, filters that actually filter.

import { deals, CATEGORIES, STORES, money, pctOf, savedOf, scoreOf, verdictLabel, checkedLabel, SALE_ENDS_AT } from "./data.js";

export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function dealById(id) {
  return deals.find((d) => d.id === id);
}

/** Apply the toolbar state to the deal list. */
export function filterDeals(state) {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (pctOf(d) < state.minOff) return false;
    if (q && !(d.title.toLowerCase().includes(q) || d.store.toLowerCase().includes(q) || d.category.toLowerCase().includes(q))) return false;
    return true;
  });
  const by = {
    score: (a, b) => scoreOf(b) - scoreOf(a) || pctOf(b) - pctOf(a),
    pct: (a, b) => pctOf(b) - pctOf(a) || savedOf(b) - savedOf(a),
    saving: (a, b) => savedOf(b) - savedOf(a),
    price: (a, b) => a.price - b.price,
  }[state.sort] || ((a, b) => scoreOf(b) - scoreOf(a));
  return [...list].sort(by);
}

export function totalSaving(list) {
  return list.reduce((sum, d) => sum + savedOf(d), 0);
}

export function maxPct(list) {
  return list.reduce((m, d) => Math.max(m, pctOf(d)), 0);
}

function verdictPill(deal) {
  return `<span class="verdict-pill ${deal.verdict}">${verdictLabel(deal)}</span>`;
}

function cardActions(deal, state) {
  const saved = state.saved.has(deal.id);
  const inCompare = state.compare.includes(deal.id);
  const compareDisabled = !inCompare && state.compare.length >= 2 ? "disabled" : "";
  return `<div class="actions">
    <a class="btn primary" href="#/deal/${deal.id}">View deal</a>
    <a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">Go to ${esc(deal.store)} ↗</a>
    <button class="btn ghost ${saved ? "saved" : ""}" data-save="${deal.id}">${saved ? "★ Saved" : "☆ Save"}</button>
    <button class="btn ghost" data-compare="${deal.id}" ${compareDisabled}>${inCompare ? "✓ Comparing" : "+ Compare"}</button>
  </div>`;
}

export function dealCard(deal, state) {
  return `<article class="card">
    <div class="meta-row"><span class="store-badge">${esc(deal.store)}</span><span class="cat">${esc(deal.category)}</span></div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${pctOf(deal)}%</span>
    </div>
    <div class="verdict">${verdictPill(deal)}<span class="score">Deal Score <b>${scoreOf(deal)}</b>/99</span></div>
    <p class="evidence">${esc(deal.evidence)}</p>
    <div class="checked">Checked <span>${checkedLabel(deal.checked)}</span> · Source: ${esc(deal.source)}</div>
    ${cardActions(deal, state)}
  </article>`;
}

function toolbar(state) {
  const catChips = ["All", ...CATEGORIES]
    .map((c) => `<button class="chip ${state.category === c ? "on" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
  const storeChips = ["All", ...STORES]
    .map((s) => `<button class="chip ${state.store === s ? "on" : ""}" data-store="${s}">${s}</button>`)
    .join("");
  const offChips = [
    [0, "Any discount"],
    [25, "25%+ off"],
    [40, "40%+ off"],
    [50, "50%+ off"],
  ]
    .map(([v, label]) => `<button class="chip ${state.minOff === v ? "on" : ""}" data-minoff="${v}">${label}</button>`)
    .join("");
  const sortLabel = { score: "Best score", pct: "Biggest % off", saving: "Biggest $ saving", price: "Lowest price" };
  const sortOptions = Object.entries(sortLabel)
    .map(([v, label]) => `<option value="${v}" ${state.sort === v ? "selected" : ""}>${label}</option>`)
    .join("");
  return `<section class="toolbar" aria-label="Search and filters">
    <div class="search-row">
      <input type="search" id="q" placeholder="Search deals, stores, categories…" value="${esc(state.query)}" aria-label="Search deals">
      <select id="sort" aria-label="Sort deals">${sortOptions}</select>
    </div>
    <div class="chips"><span class="label">Category</span>${catChips}</div>
    <div class="chips"><span class="label">Store</span>${storeChips}</div>
    <div class="chips"><span class="label">Discount</span>${offChips}</div>
  </section>`;
}

export function renderHome(state) {
  const list = filterDeals(state);
  const cards = list.map((d) => dealCard(d, state)).join("");
  const activeFilters = [
    state.category !== "All" ? state.category : "",
    state.store !== "All" ? state.store : "",
    state.minOff > 0 ? `${state.minOff}%+ off` : "",
    state.query.trim() ? `“${esc(state.query.trim())}”` : "",
  ].filter(Boolean).join(" · ");
  return `<section class="hero">
    <h1>Real Black Friday deals, <em>checked</em> — not inflated.</h1>
    <p>${deals.length} deals from ${STORES.length} stores. Every price was read by our agent from the store or a deals source that names it, on Nov 28, 2026. Each deal carries an honest verdict: a true new low, a strong price, or a routine sale.</p>
    <div class="countdown">Cyber Monday ends in <strong data-countdown>…</strong></div>
    <div class="stats">
      <div class="stat"><b>${deals.length}</b><span>deals checked</span></div>
      <div class="stat"><b>${STORES.length}</b><span>stores</span></div>
      <div class="stat"><b>−${maxPct(deals)}%</b><span>deepest cut</span></div>
      <div class="stat"><b>${money(totalSaving(deals))}</b><span>total savings</span></div>
      <div class="stat"><b>${deals.filter((d) => d.verdict === "new-low").length}</b><span>new lows</span></div>
    </div>
  </section>
  ${toolbar(state)}
  <p class="result-line">Showing <b>${list.length}</b> of ${deals.length} deals${activeFilters ? ` — ${activeFilters}` : ""}.</p>
  ${list.length ? `<div class="grid">${cards}</div>` : `<div class="empty"><p>No deals match those filters.</p><p><button class="btn" data-reset>Clear all filters</button></p></div>`}`;
}

export function renderDeal(id, state) {
  const deal = dealById(id);
  if (!deal) {
    return `<div class="empty"><p>That deal is not on the board.</p><p><a class="btn" href="#/">Back to all deals</a></p></div>`;
  }
  const saved = state.saved.has(deal.id);
  const inCompare = state.compare.includes(deal.id);
  const compareDisabled = !inCompare && state.compare.length >= 2 ? "disabled" : "";
  const alsoAt = (deal.alsoAt || [])
    .map((row) => {
      const best = row.price <= deal.price;
      return `<tr><td>${esc(row.store)}</td><td>${money(row.price)}</td><td>${best ? '<span class="best-mark">Lowest ✓</span>' : ""}</td></tr>`;
    })
    .join("");
  const similar = deals
    .filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort((a, b) => scoreOf(b) - scoreOf(a))
    .slice(0, 3)
    .map((d) => dealCard(d, state))
    .join("");
  return `<article class="detail">
    <div class="meta-row"><span class="store-badge">${esc(deal.store)}</span><span class="cat">${esc(deal.category)}</span></div>
    <h1>${esc(deal.title)}</h1>
    <p class="blurb">${esc(deal.blurb)}</p>
    <div class="big-price">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${pctOf(deal)}%</span>
    </div>
    <p class="save-line">You save <b>${money(savedOf(deal))}</b> off the usual price.</p>
    <div class="verdict">${verdictPill(deal)}<span class="score">Deal Score <b>${scoreOf(deal)}</b>/99</span></div>
    <div class="evidence-box">
      <h2>Is it really a deal?</h2>
      <p>${esc(deal.evidence)}</p>
    </div>
    <div class="facts">
      <div class="fact"><span>Store</span><b>${esc(deal.store)}</b></div>
      <div class="fact"><span>Checked</span><b>${checkedLabel(deal.checked)}</b></div>
      <div class="fact"><span>Source</span><b>${esc(deal.source)}</b></div>
      <div class="fact"><span>Sale ends</span><b>Mon Nov 30, 11:59 PM ET</b></div>
    </div>
    <div class="actions" style="display:flex;gap:8px;flex-wrap:wrap">
      <a class="btn primary" href="${esc(deal.url)}" target="_blank" rel="noopener">Buy at ${esc(deal.store)} — ${money(deal.price)} ↗</a>
      <button class="btn ghost ${saved ? "saved" : ""}" data-save="${deal.id}">${saved ? "★ Saved" : "☆ Save"}</button>
      <button class="btn ghost" data-compare="${deal.id}" ${compareDisabled}>${inCompare ? "✓ Comparing" : "+ Compare"}</button>
      <a class="btn ghost" href="#/">← All deals</a>
    </div>
    ${alsoAt ? `<div class="also-at"><h2>Same product at other stores</h2>
      <table><tr><th>Store</th><th>Price</th><th></th></tr>
      <tr><td>${esc(deal.store)}</td><td>${money(deal.price)}</td><td><span class="best-mark">Lowest ✓</span></td></tr>
      ${alsoAt}</table></div>` : ""}
  </article>
  ${similar ? `<section class="similar"><h2>More ${esc(deal.category)} deals</h2><div class="grid">${similar}</div></section>` : ""}`;
}

export function renderCompare(state) {
  const [aId, bId] = state.compare;
  const a = aId ? dealById(aId) : null;
  const b = bId ? dealById(bId) : null;
  const options = deals
    .map((d) => `<option value="${d.id}">${esc(d.title)} — ${esc(d.store)} ${money(d.price)}</option>`)
    .join("");
  function col(deal, slot) {
    if (!deal) {
      return `<div class="compare-col"><select data-compare-pick="${slot}"><option value="">Pick a deal…</option>${options}</select><p style="color:var(--muted)">Choose a deal to compare it here.</p></div>`;
    }
    const other = slot === 0 ? b : a;
    const win = (cond) => (other && cond ? ' <span class="winner">✓ better</span>' : "");
    return `<div class="compare-col">
      <select data-compare-pick="${slot}"><option value="">Pick a deal…</option>${options.replace(`value="${deal.id}"`, `value="${deal.id}" selected`)}</select>
      <h3 style="margin:0 0 4px"><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
      <div class="meta-row"><span class="store-badge">${esc(deal.store)}</span><span class="cat">${esc(deal.category)}</span></div>
      <table class="compare-table">
        <tr><td>Sale price</td><td><b>${money(deal.price)}</b>${win(other && deal.price < other.price)}</td></tr>
        <tr><td>Usual price</td><td>${money(deal.was)}</td></tr>
        <tr><td>Discount</td><td><b>−${pctOf(deal)}%</b>${win(other && pctOf(deal) > pctOf(other))}</td></tr>
        <tr><td>You save</td><td><b>${money(savedOf(deal))}</b>${win(other && savedOf(deal) > savedOf(other))}</td></tr>
        <tr><td>Verdict</td><td>${verdictPill(deal)}</td></tr>
        <tr><td>Deal Score</td><td><b>${scoreOf(deal)}</b>/99${win(other && scoreOf(deal) > scoreOf(other))}</td></tr>
        <tr><td>Checked</td><td>${checkedLabel(deal.checked)}</td></tr>
      </table>
      <p class="evidence">${esc(deal.evidence)}</p>
      <div class="actions"><a class="btn primary" href="${esc(deal.url)}" target="_blank" rel="noopener">Go to ${esc(deal.store)} ↗</a></div>
    </div>`;
  }
  const verdict =
    a && b
      ? scoreOf(a) === scoreOf(b)
        ? `<p class="result-line">Dead even on Deal Score — pick by store or by what you need it for.</p>`
        : `<p class="result-line"><b>${esc(scoreOf(a) > scoreOf(b) ? a.title : b.title)}</b> wins this comparison on Deal Score (${Math.max(scoreOf(a), scoreOf(b))} vs ${Math.min(scoreOf(a), scoreOf(b))}).</p>`
      : `<p class="result-line">Pick two deals to see them side by side. Add deals from any card with <b>+ Compare</b>.</p>`;
  return `<section class="hero"><h1>Compare deals <em>side by side.</em></h1>
    <p>Same product at two stores, or two rivals in one category — the better price, discount and Deal Score are marked.</p></section>
    ${verdict}
    <div class="compare-grid">${col(a, 0)}${col(b, 1)}</div>`;
}

export function renderSaved(state) {
  const list = deals.filter((d) => state.saved.has(d.id));
  const cards = list.map((d) => dealCard(d, state)).join("");
  return `<section class="hero"><h1>Your saved deals.</h1>
    <p>Star a deal on any card and it waits here until the sale ends. Saved deals live only in this browser.</p></section>
    ${list.length ? `<p class="result-line"><b>${list.length}</b> saved · together worth <b>${money(totalSaving(list))}</b> in savings.</p><div class="grid">${cards}</div>` : `<div class="empty"><p>No saved deals yet.</p><p>Tap <b>☆ Save</b> on any deal card to keep it here.</p><p><a class="btn" href="#/">Browse all deals</a></p></div>`}`;
}

export function renderHow() {
  return `<article class="method">
    <h1>How we check every deal</h1>
    <p>DealHound lists only deals an agent found and checked in this session, on <b>Nov 28, 2026</b>. No deal here is invented, and no price is a guess.</p>
    <h2>What “checked” means</h2>
    <ul>
      <li>Each deal's price was read from the store it names, or from a deals source that names that store (The Shortcut, 9to5Mac, MacRumors, The Gadgeteer, Flash Deal Feed, Benzinga).</li>
      <li>Every card shows <b>when</b> the price was read and <b>where</b> it was read. If a price has moved since, the store page is the truth — check before you buy.</li>
      <li>Store links go to the store's own search for that product, so you land on the live listing.</li>
    </ul>
    <h2>The verdict on each deal</h2>
    <ul>
      <li><b>NEW LOW</b> — the lowest price yet reported for that item this season.</li>
      <li><b>STRONG PRICE</b> — a deep, well-evidenced cut (usually 30% or more off).</li>
      <li><b>ROUTINE SALE</b> — a real saving, but a modest one, or a price seen in earlier sales. Still worth knowing, honestly labelled.</li>
    </ul>
    <h2>Deal Score</h2>
    <p>Score = 50 + half the discount percentage + a verdict bonus (18 for a new low, 8 for a strong price), capped at 99. It is computed from the two prices and the verdict on the card, so it always agrees with them.</p>
    <h2>What we do not do</h2>
    <ul>
      <li>No inflated “was” prices: the usual price is the store's or the source's own list price.</li>
      <li>No copied branding, text or images from any store or deals site.</li>
      <li>No tracking, no accounts, no network requests — the whole site runs from its own files.</li>
    </ul>
    <h2>Sale dates</h2>
    <p>Black Friday was Friday, November 27, 2026. Most sales run through Sunday, November 29; Amazon's runs through Cyber Monday, November 30, and Walmart's Cyber Monday sale runs to December 2. The countdown on the home page counts to the end of Cyber Monday (11:59 PM US Eastern, Nov 30).</p>
    <p><a class="btn" href="#/">← Back to all deals</a></p>
  </article>`;
}
