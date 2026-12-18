const CARD_CATALOGUE = window.CardAdvisorCatalogue;

const SAMPLE_WALLET = [{ cardId: "amex-cobalt-ca", last4: "2048" }, { cardId: "scotia-passport-visa-infinite-ca", last4: "7812" }, { cardId: "wealthsimple-visa-infinite-plus-ca", last4: "4410" }];
const GUEST_KEY = "card-advisor-guest-v2";
const DEFAULT_PURCHASE = () => ({ amount: 340, category: "electronics", merchantCountry: "CA", acceptsAmex: true, empire: false, remaining: {} });
function cleanWallet(wallet) {
  if (!Array.isArray(wallet)) return [];
  const seen = new Set();
  return wallet.filter(item => item && CARD_CATALOGUE.some(card => card.id === item.cardId) && !seen.has(item.cardId) && seen.add(item.cardId)).map(item => ({ cardId: item.cardId, last4: /^\d{4}$/.test(item.last4 || "") ? item.last4 : "" }));
}
function readGuest() {
  try {
    const current = JSON.parse(localStorage.getItem(GUEST_KEY) || "null");
    if (current && Array.isArray(current.wallet)) return { demo: !!current.demo, wallet: cleanWallet(current.wallet) };
    const legacy = JSON.parse(localStorage.getItem("card-advisor-wallet") || localStorage.getItem("cardwise-wallet") || "null");
    const wallet = cleanWallet(legacy);
    if (Array.isArray(legacy) && JSON.stringify(wallet) !== JSON.stringify(SAMPLE_WALLET)) return { demo: false, wallet };
  } catch { /* invalid storage is not trusted */ }
  return { demo: true, wallet: SAMPLE_WALLET.map(card => ({ ...card })) };
}
const guest = readGuest();
const state = {
  screen: "wallet",
  wallet: guest.wallet,
  demo: guest.demo,
  modal: null,
  comparison: null,
  purchase: DEFAULT_PURCHASE(),
  foreignCurrency: false,
  user: null,
  syncReady: false,
  cloudCatalogue: [],
  walletMessage: "",
  authMessage: ""
};

function persistGuest() {
  if (!state.user) localStorage.setItem(GUEST_KEY, JSON.stringify({ wallet: state.wallet, demo: state.demo }));
}

const money = value => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(value);
const cardById = id => CARD_CATALOGUE.find(card => card.id === id);
const walletCards = () => state.wallet.filter(item => cardById(item.cardId)).map(item => ({ ...cardById(item.cardId), ...item }));
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function icon(name) {
  const paths = {
    wallet: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M16 11h5"/><circle cx="16" cy="12" r="1"/>',
    compare: '<path d="M5 19V9"/><path d="m2 12 3-3 3 3"/><path d="M19 5v10"/><path d="m16 12 3 3 3-3"/>',
    advisor: '<path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Z"/><path d="m18.5 14 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3Z"/>',
    benefits: '<path d="M12 3 5 6v5c0 4.6 2.9 8.1 7 10 4.1-1.9 7-5.4 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
    activity: '<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shield: '<path d="M12 3 4 7v5c0 4 3 7 8 9 5-2 8-5 8-9V7l-8-4Z"/><path d="m9 12 2 2 4-4"/>',
    grocery: '<path d="M3 9h18l-2 11H5L3 9Z"/><path d="m7 9 3-6m7 6-3-6M9 13v3m6-3v3"/>',
    dining: '<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18M19 3c-2 0-4 3-4 6v3h4v9V3Z"/>',
    travel: '<path d="m3 11 18-7-7 18-3-8-8-3Z"/><path d="m11 14 4-4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

function layout(content) {
  return `<div class="app-frame">
    ${sideRail()}
    <main class="viewport">
      <header class="topbar"><div class="brand"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>Card Advisor</span></div><div class="top-actions"><span class="source-status"><i></i> Guest preview</span><button class="profile-button" data-modal="account" aria-label="Account and privacy">${state.user ? escapeHtml(initials(state.user.email)) : "Account"}</button></div></header>
      <div class="shell page-enter">${content}</div>
    </main>
  </div>${bottomNav()}${state.modal ? modal() : ""}`;
}

function navItems() {
  return [["wallet","Wallet"],["compare","Compare"],["advisor","Advisor"],["benefits","Benefits"],["activity","Activity"]];
}

function sideRail() {
  return `<aside class="side-rail"><div class="rail-brand"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>Card Advisor</span></div><nav class="rail-nav" aria-label="Primary navigation">${navItems().map(([id,label]) => `<button class="rail-item ${state.screen === id ? "active" : ""}" data-screen="${id}" aria-current="${state.screen === id ? "page" : "false"}">${icon(id)}<span>${label}</span></button>`).join("")}</nav><div class="rail-foot"><div class="trust-mark">Private by design</div><p>No bank login or card number</p></div></aside>`;
}

function initials(email = "") {
  return email.split("@")[0].split(/[._-]/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "SA";
}

function bottomNav() {
  return `<nav class="bottom-nav">${navItems().map(([id,label]) => `<button class="nav-item ${state.screen === id ? "active" : ""}" data-screen="${id}" aria-current="${state.screen === id ? "page" : "false"}"><span class="nav-icon">${icon(id)}</span>${label}</button>`).join("")}</nav>`;
}

function cardSurface(card) {
  return `<div class="card-art" style="background:${card.color}" aria-hidden="true"><span class="card-art-issuer">${escapeHtml(card.issuer)}</span><span class="card-chip"><i></i></span><span class="card-art-network">${escapeHtml(card.network)}</span></div>`;
}

function walletScreen() {
  const cards = walletCards();
  return layout(`<section class="page-head"><div><h1>Your wallet</h1><p class="lead">${state.demo ? "Explore with sample cards." : state.user ? (state.syncReady ? "Synced wallet" : "Wallet sync unavailable") : "Saved on this device"}</p></div>${state.demo ? '<span class="demo-pill">Demo data</span>' : ""}</section>
    <section class="decision-stage">
      <div class="decision-copy"><h2>Make every purchase count.</h2><p>Find the card in your wallet with the best estimated value.</p><button class="stage-cta" data-screen="compare"><span>Compare a purchase</span>${icon("arrow")}</button></div>
      <div class="wallet-visual" aria-hidden="true">${cards.slice(0,3).map((card,index) => `<div class="fan-card fan-${index}" style="--fan-index:${index}">${cardSurface(card)}</div>`).join("")}${!cards.length ? '<div class="fan-empty"><span>+</span></div>' : ""}</div>
    </section>
    <section class="quick-compare" aria-label="Quick purchase categories">
      ${[["groceries","Groceries","grocery"],["dining","Dining","dining"],["travel","Travel","travel"]].map(([id,label,glyph]) => `<button class="quick-tile" data-screen="compare" data-category="${id}"><span>${icon(glyph)}</span><strong>${label}</strong>${icon("chevron")}</button>`).join("")}
    </section>
    <div class="section-title"><div><h2>My cards <span class="count-inline">${cards.length}</span></h2></div><button class="quiet-action add-action" data-modal="${state.demo ? "start" : "add"}">${icon("plus")} ${state.demo ? "Use my cards" : "Add card"}</button></div>
    ${state.walletMessage ? `<div class="notice" role="status">${escapeHtml(state.walletMessage)}</div>` : ""}
    ${cards.length ? `<section class="card-stack">${cards.map(cardTile).join("")}</section>` : `<section class="panel empty"><h3>Add your first card</h3><p>Choose a product from the Canadian catalogue.</p><button class="primary" data-modal="add">Add a card ${icon("plus")}</button>${!state.user ? '<button class="quiet-action" id="try-demo">Try sample wallet</button>' : ""}</section>`}
    <section class="privacy-note">${icon("shield")}<span>No bank login or full card number required.</span><button class="quiet-action" data-modal="privacy">Privacy</button></section>`);
}

function cardTile(card) {
  return `<button type="button" class="credit-card" data-card="${card.id}" aria-label="Open ${card.name} details">
    ${cardSurface(card)}<div class="card-info"><strong>${escapeHtml(card.name.replace(/ \+$/, "\u00a0+"))}</strong><span>${card.last4 && card.last4 !== "----" ? `•••• ${card.last4}` : card.network} <span class="card-meta-separator">·</span> ${card.fxFee === 0 ? "No FX fee" : `${card.fxFee}% FX fee`}</span></div><span class="card-chevron">${icon("chevron")}</span>
  </button>`;
}

function compareScreen() {
  const result = state.comparison;
  if (!state.wallet.length) return layout(`<section class="subpage-head"><h1>Compare cards</h1><p class="lead">Add at least one card before comparing a purchase.</p></section><section class="panel"><button class="primary" data-modal="add">Add a card ${icon("plus")}</button></section>`);
  return layout(`<section class="subpage-head"><h1>Compare cards</h1><p class="lead">Find the best estimated value for your next purchase.${state.demo ? " · Demo data" : ""}</p></section>
    <section class="compare-workspace">
      <div class="input-column"><form id="compare-form" class="panel form-grid"><h2>Purchase details</h2>
        <label>Purchase amount<div class="amount-field"><span>$</span><input name="amount" type="number" inputmode="decimal" min="1" step="0.01" value="${state.purchase.amount}" required /><span>CAD</span></div></label>
        <label>Category<select name="category">${[["electronics","Electronics"],["groceries","Groceries"],["dining","Restaurants / cafés"],["gas","Gasoline"],["ev_charging","EV charging"],["pharmacy","Pharmacy"],["warehouse","Warehouse / superstore"],["streaming","Streaming subscription"],["recurring_bills","Recurring bills"],["entertainment","Entertainment"],["travel","Travel"],["transit","Transit"],["online","Online shopping"],["other","Something else"]].map(([value,label]) => `<option value="${value}" ${state.purchase.category === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <label>Merchant location<select name="merchantCountry"><option value="CA" ${state.purchase.merchantCountry === "CA" ? "selected" : ""}>Canada</option><option value="OTHER" ${state.purchase.merchantCountry === "OTHER" ? "selected" : ""}>Outside Canada / unknown</option></select></label>
        <div class="toggle-row"><div><strong>Foreign currency</strong><div class="muted small">Include foreign transaction fees</div></div><button class="toggle ${state.foreignCurrency ? "on" : ""}" type="button" id="fx-toggle" role="switch" aria-checked="${state.foreignCurrency}" aria-label="Foreign currency"><span></span></button></div>
        <details class="purchase-options"><summary>Merchant acceptance &amp; reward caps</summary><div class="option-fields"><label class="check-row"><input name="acceptsAmex" type="checkbox" ${state.purchase.acceptsAmex ? "checked" : ""}/> Merchant accepts American Express</label><label class="check-row" id="empire-option" ${state.purchase.category === "groceries" ? "" : "hidden"}><input name="empire" type="checkbox" ${state.purchase.empire ? "checked" : ""}/> Eligible Empire-family grocery store</label><div id="cap-fields">${renderCapFields(state.purchase.category, state.purchase.remaining)}</div><p class="small muted">Leave caps blank if unknown. We show the potential range instead of assuming you have bonus capacity left.</p></div></details>
        <button class="primary" type="submit">Compare my cards ${icon("arrow")}</button>
      </form></div>
      <div class="output-column">${result ? comparisonResults(result) : comparisonEmpty()}</div>
    </section>`);
}

function renderCapFields(category, remaining = {}) {
  return walletCards().filter(card => card.caps?.[category]).map(card => { const cap = card.caps[category]; return `<label>${card.name}<span class="small muted">Remaining accelerated spend · ${cap.period}</span><input name="cap-${card.id}" type="number" min="0" max="${cap.amount}" step="0.01" inputmode="decimal" placeholder="Unknown ($${cap.amount.toLocaleString('en-CA')} max)" value="${remaining[card.id] ?? ""}" /></label>`; }).join("");
}

function comparisonEmpty() {
  return `<div class="result-empty"><div class="empty-symbol">${icon("compare")}</div><strong>See how your cards compare</strong><p>Enter a purchase to see estimated rewards, fees and protections side by side.</p></div>`;
}

function comparisonResults(result) {
  const { winner, kind, advantage } = CardAdvisorEngine.verdict(result.cards);
  const range = (low, high) => low === high ? money(high) : `${money(low)}–${money(high)}`;
  const ceiling = Math.max(0, ...result.cards.filter(c => c.accepted).map(c => c.rewards));
  const rewardBar = card => card.accepted && ceiling > 0 ? `<div class="reward-track" aria-hidden="true"><span class="reward-upper" style="--reward-width:${Math.min(100, Math.max(0, card.rewards / ceiling * 100))}%"></span><span class="reward-lower" style="--reward-width:${Math.min(100, Math.max(0, card.minRewards / ceiling * 100))}%"></span></div>` : "";
  return `<section class="result-hero"><div class="winner-line"><span class="result-symbol">${icon("compare")}</span>${kind === "none" ? "No accepted card" : kind === "conditional" ? "Potential best · cap uncertain" : kind === "tie" ? "Equal estimated value" : kind === "only" ? "Only accepted card" : "Best estimated value"}</div>${winner ? `<div class="result-value">${range(winner.minNet,winner.net)}</div><h2>${winner.name}</h2><div class="muted">${kind === "conditional" ? "The ranking may change with remaining cap capacity." : kind === "tie" ? "Two or more cards tie. Check protections and acceptance." : kind === "only" ? "Consider merchant acceptance before paying." : `${money(advantage)} minimum advantage over the next card`}</div>` : '<p class="muted">Change the merchant acceptance settings or add another card.</p>'}
    </section>
    <section class="comparison"><h2 class="ranking-title">All wallet cards</h2><p class="chart-caption">Estimated rewards before FX fees · lighter bar shows possible bonus capacity</p>${result.cards.map((card,index) => `<article class="comparison-row" style="--rank-index:${index}"><div class="comparison-head"><div><span class="small muted">${!card.accepted ? "Not accepted" : index === 0 ? (kind === "conditional" ? "Potential leader" : kind === "tie" ? "Tied" : "Recommended") : `Option ${index + 1}`}</span><h3>${card.name}</h3></div><strong>${card.accepted ? range(card.minNet, card.net) : "—"}</strong></div><div class="math">${range(card.minRewards,card.rewards)} rewards${result.foreignCurrency ? ` − ${money(card.fxCost)} FX fee` : " · CAD purchase"}</div>${rewardBar(card)}<details class="ranking-details"><summary>${card.protections.length ? `${card.protections.length} protection${card.protections.length === 1 ? "" : "s"} may apply` : "Calculation and terms"}<span>Details</span></summary><div class="math">${money(card.accelerated)} × ${card.multiplier} × ${money(card.pointValue)}${card.accelerated < result.amount ? ` + ${money(result.amount-card.accelerated)} × ${card.fallback} × ${money(card.pointValue)}` : ""} = ${money(card.rewards)} estimated rewards${card.cap && !card.capKnown ? "; remaining cap unknown, lower rate may apply" : ""}.</div><p class="small muted">${card.sourceLabel}</p><div class="tag-row">${card.protections.map(p => `<span class="tag">${p}</span>`).join("") || '<span class="tag">Protection not reviewed for this purchase</span>'}</div><a class="source-link" href="${card.sourceUrl}" target="_blank" rel="noreferrer">View issuer terms ↗</a></details></article>`).join("")}</section>
      <div class="notice">Estimate assumes an eligible purchase coded as selected; no welcome offers, interest, live exchange rate or account-specific offers. Annual fees are not allocated to this purchase. Beta catalogue checked Dec 17, 2026.</div>`;
}

function advisorScreen() {
  const result = state.comparison;
  if (!result) return layout(`<section class="subpage-head"><h1>Advisor</h1><p class="lead">Understand the trade-offs behind your next purchase.</p></section><section class="advisor-feature"><span class="advisor-icon">${icon("advisor")}</span><h2>Get an explanation grounded in your cards.</h2><p>Compare a purchase first. We'll explain the result using your chosen cards, the stated merchant assumptions, rewards and foreign transaction fees.</p><button class="primary" data-screen="compare">Compare a purchase ${icon("arrow")}</button></section>`);
  const { winner, kind, advantage } = CardAdvisorEngine.verdict(result.cards);
  const range = (low, high) => low === high ? money(high) : `${money(low)}–${money(high)}`;
  return layout(`<section class="subpage-head"><h1>Advisor</h1><p class="lead">${money(result.amount)} purchase · ${escapeHtml(result.category.replaceAll("_"," "))}${state.demo ? " · Demo data" : ""}</p></section>
  <section class="advisor-feature"><span class="advisor-icon">${icon("advisor")}</span><h2>${winner ? escapeHtml(winner.name) : "No accepted card"}</h2><p>${kind === "conditional" ? "This is a potential leader, not a guaranteed winner. Your remaining reward caps could change the ranking." : kind === "tie" ? "Two or more cards provide the same estimated value. Consider acceptance and protections." : kind === "none" ? "No card in this wallet meets your merchant acceptance selection." : kind === "only" ? "This is the only card accepted under the selected merchant assumptions." : `The estimated net value is at least ${money(advantage)} higher than the next card.`}</p>
  ${winner ? `<div class="advisor-math"><div><span>Estimated rewards</span><strong>${range(winner.minRewards,winner.rewards)}</strong></div><div><span>FX fees</span><strong>${money(winner.fxCost)}</strong></div><div><span>Net estimated value</span><strong>${range(winner.minNet,winner.net)}</strong></div></div><a class="source-link" href="${winner.sourceUrl}" target="_blank" rel="noreferrer">Check issuer terms ↗</a>` : ""}<button class="primary" data-screen="compare">View full comparison ${icon("arrow")}</button></section>`);
}
function benefitsScreen() {
  return layout(`<section class="subpage-head"><h1>Card benefits</h1><p class="lead">Rewards, fees and protections across your wallet.${state.demo ? " · Demo data" : ""}</p></section>
    ${walletCards().map(card => `<section class="panel" style="margin-bottom:12px" data-card="${card.id}"><div class="comparison-head"><div><span class="small muted">${card.issuer}</span><h3>${card.name}</h3></div><span class="tag">${money(card.annualFee)}/yr</span></div><div class="benefit-list">${card.benefits.slice(0,2).map(b => `<div class="benefit"><span>✓</span><div>${b}<div class="small muted">Open for conditions and exclusions</div></div></div>`).join("")}</div></section>`).join("")}`);
}

function activityScreen() {
  return layout(`<section class="subpage-head"><h1>Activity</h1><p class="lead">Your recent comparisons and wallet activity.${state.demo ? " · Demo data" : ""}</p></section>
    <section class="panel timeline">
      ${state.comparison ? `<div class="event"><div class="event-dot"></div><div class="event-body"><strong>Purchase comparison completed</strong><p>${money(state.comparison.amount)} · ${state.comparison.category} · ${state.comparison.cards.length} cards</p><span class="small muted">This session</span></div></div>` : ""}
      <div class="event"><div class="event-dot"></div><div class="event-body"><strong>Wallet loaded locally</strong><p>No bank connection and no full card numbers</p><span class="small muted">This session</span></div></div>
    </section>`);
}

function modal() {
  if (state.modal === "privacy") return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>Privacy &amp; terms</h2><p class="muted">Guest preview · updated December 17, 2026</p><div class="benefit-list"><div><h3>What stays on this device</h3><p>Your selected card products and optional four-digit labels are saved in this browser. Purchase comparisons are calculated locally and are not uploaded to our database. Browser storage is not a secure vault; use a made-up label, or leave it blank.</p></div><div><h3>What we don't collect</h3><p>Do not enter full card numbers, security codes, bank logins, or SINs. We do not connect to banks, process payments, or submit insurance claims. This preview does not use advertising or analytics trackers.</p></div><div><h3>Hosting</h3><p>GitHub Pages serves this website. Hosting providers may process technical request logs outside your province or Canada. Cloud account access is closed until privacy and security checks are complete.</p></div><div><h3>Using the estimates</h3><p>Results are informational estimates, not financial advice. Verify current issuer terms, merchant coding, account-specific limits and coverage before making a purchase. The issuer or insurer makes final decisions.</p></div><div><h3>Control your data</h3><p>Clear your local wallet below, or use your browser's site data controls. Clearing your wallet does not cancel any credit card.</p></div></div><button class="secondary" data-modal="clear-wallet">Clear local wallet</button><button class="quiet-action" data-modal="account">Back to account</button></section></div>`;
  if (state.modal === "clear-wallet") return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>Clear this device's wallet?</h2><p class="muted">This removes all locally saved card selections and labels, and resets the current comparison. It does not cancel your real cards or modify a cloud account.</p><button class="primary" id="clear-wallet">Clear local wallet</button><button class="secondary" data-modal="privacy">Cancel</button></section></div>`;
  if (state.modal === "start") return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>Build your own wallet</h2><p class="muted">Remove the three sample cards from this device and choose the cards you actually own. Your bank accounts will not be affected.</p><button class="primary" id="start-wallet">Start my wallet</button></section></div>`;
  if (state.modal === "account") {
    const backendReady = window.CardAdvisorBackend?.authEnabled;
    if (state.user) return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><div class="eyebrow">Secure account</div><h2>${escapeHtml(state.user.email)}</h2><p class="muted">${state.syncReady ? "Your wallet is synced with your account." : "Wallet synchronization is unavailable. Try signing in again."} Your guest wallet and sample cards are separate.</p><button class="secondary" id="sign-out">Sign out</button></section></div>`;
    return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>${backendReady ? "Invited testers" : "Your account"}</h2><p class="muted">${backendReady ? "Invited testers can sign in using a passwordless email link. Your cloud and guest wallets are separate." : "You're using the guest preview. Your cards stay on this device; no account is needed."}</p>${backendReady ? `<form id="auth-form" class="form-grid"><label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required /></label><label class="check-row"><input type="checkbox" required name="consent" /> I understand my email is sent to Supabase for authentication and my selected cards are stored if I use cloud sync.</label><button class="primary">Email me a sign-in link</button></form>` : `<div class="notice">Account registration is closed while we complete security checks.</div>`}<button class="secondary" data-modal="privacy">Privacy &amp; terms</button>${state.authMessage ? `<p class="auth-message">${escapeHtml(state.authMessage)}</p>` : ""}</section></div>`;
  }
  if (state.modal === "add") {
    const already = new Set(state.wallet.map(item => item.cardId));
    const choices = CARD_CATALOGUE.filter(card => !already.has(card.id) && (!state.user || state.cloudCatalogue.includes(card.id)));
    return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>Add a card</h2><p class="muted small">Choose from ${choices.length} available card products. Never enter card credentials.</p>${choices.length ? `<form id="add-form" class="form-grid"><label>Search catalogue<input id="catalogue-search" type="search" placeholder="Issuer or card name" autocomplete="off" /></label><label>Card product<select name="cardId">${choices.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label><label>Optional four-digit label (made-up is fine)<input name="last4" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="e.g. 1234" autocomplete="off" /></label><button class="primary" ${state.user && !state.syncReady ? "disabled" : ""}>Add to wallet</button></form>` : '<div class="empty">No additional cards available for this wallet.</div>'}${state.user && state.cloudCatalogue.length < CARD_CATALOGUE.length ? '<p class="small muted">Some catalogue cards are available in guest mode only until cloud updates are applied.</p>' : ""}<p class="auth-message" id="wallet-error" role="status"></p></section></div>`;
  }
  if (state.modal.startsWith("remove:")) {
    const id = state.modal.slice(7); const card = cardById(id);
    return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>Remove ${card.name}?</h2><p class="muted">Remove this card product and its optional four-digit label from ${state.user ? "your synced Card Advisor account" : "this device's wallet"}. This does not cancel or change the real credit card.</p><button class="primary" id="confirm-remove" data-id="${id}">Remove from wallet</button><p class="auth-message" id="wallet-error" role="status"></p></section></div>`;
  }
  const card = cardById(state.modal);
  const item = state.wallet.find(w => w.cardId === card.id);
  return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><div class="eyebrow">Card details</div><h2>${card.name}</h2><p class="muted">${card.issuer} · ${card.network}</p><div class="notice">${card.sourceLabel}. Benefits remain conditional on the current certificate and your circumstances.</div><div class="benefit-list">${card.benefits.map(b => `<div class="benefit"><span>✓</span><div>${b}</div></div>`).join("") || '<p class="small muted">Protection details not reviewed yet.</p>'}</div><div class="section-title"><h3>Important conditions</h3></div><div class="benefit-list">${card.conditions.map(c => `<div class="benefit"><span>!</span><div>${c}</div></div>`).join("")}</div><div class="section-title"><h3>Fees & earning</h3></div><div class="comparison-row"><div class="comparison-head"><span>Annual fee</span><strong>${money(card.annualFee)}</strong></div><div class="comparison-head"><span>Foreign transaction fee</span><strong>${card.fxFee}%</strong></div></div><a class="source-link" href="${card.sourceUrl}" target="_blank" rel="noreferrer">Open issuer source ↗</a>${card.feeSourceUrl ? `<a class="source-link" href="${card.feeSourceUrl}" target="_blank" rel="noreferrer">Fee disclosure ↗</a>` : ""}<button class="primary" data-screen="compare">Compare for a purchase</button>${!state.demo && item ? `<form id="edit-form" class="form-grid"><label>Optional four-digit label<input name="last4" value="${escapeHtml(item.last4)}" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" /></label><button class="secondary" type="submit">Save label</button></form><button class="quiet-action" data-modal="remove:${card.id}">Remove card</button><p class="auth-message" id="wallet-error" role="status"></p>` : ""}</section></div>`;
}

let modalOpener = null;
let previousModal = null;
function render() {
  const active = document.activeElement;
  if (state.modal && !previousModal && active instanceof HTMLElement) modalOpener = { card: active.dataset.card, modal: active.dataset.modal };
  const closing = previousModal && !state.modal;
  const screens = { wallet: walletScreen, compare: compareScreen, advisor: advisorScreen, benefits: benefitsScreen, activity: activityScreen };
  document.getElementById("app").innerHTML = screens[state.screen]();
  const sheet = document.querySelector(".sheet");
  if (sheet) {
    sheet.insertAdjacentHTML("afterbegin", `<button class="sheet-close" type="button" aria-label="Close dialog">${icon("close")}</button>`);
    sheet.querySelector("h2")?.setAttribute("id","dialog-title");
    sheet.setAttribute("aria-labelledby","dialog-title");
    document.querySelector(".app-frame").inert = true;
    document.querySelector(".bottom-nav").inert = true;
  }
  bindEvents();
  if (sheet && previousModal !== state.modal) sheet.querySelector(".sheet-close").focus();
  if (closing && modalOpener) {
    const target = [...document.querySelectorAll("[data-card], [data-modal]")].find(el => (modalOpener.card && el.dataset.card === modalOpener.card) || (modalOpener.modal && el.dataset.modal === modalOpener.modal));
    target?.focus({preventScroll:true});
    modalOpener = null;
  }
  previousModal = state.modal;
}

function bindEvents() {
  document.querySelectorAll("[data-screen]").forEach(button => button.addEventListener("click", () => { state.screen = button.dataset.screen; if (button.dataset.category) { state.purchase = {...state.purchase, category: button.dataset.category, remaining: {}, empire: false}; state.comparison = null; } state.modal = null; render(); window.scrollTo(0,0); }));
  document.querySelectorAll("[data-card]").forEach(card => card.addEventListener("click", () => { state.modal = card.dataset.card; render(); }));
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.credit-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--ry', `${x * 7}deg`);
        card.style.setProperty('--rx', `${y * -7}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }
  document.querySelectorAll("[data-modal]").forEach(button => button.addEventListener("click", () => { state.modal = button.dataset.modal; render(); }));
  const backdrop = document.querySelector("[data-close]");
  if (backdrop) backdrop.addEventListener("click", event => { if (event.target === backdrop) { state.modal = null; render(); } });
  document.querySelector(".sheet-close")?.addEventListener("click", () => { state.modal = null; render(); });
  const fx = document.getElementById("fx-toggle");
  function markStale() { if (state.comparison) { state.comparison = null; document.querySelector(".output-column").innerHTML = comparisonEmpty(); } }
  if (fx) fx.addEventListener("click", () => { state.foreignCurrency = !state.foreignCurrency; fx.classList.toggle("on", state.foreignCurrency); fx.setAttribute("aria-checked", String(state.foreignCurrency)); markStale(); });
  const compareForm = document.getElementById("compare-form");
  if (compareForm) {
    compareForm.addEventListener("input", markStale);
    compareForm.elements.category.addEventListener("change", () => {
      document.getElementById("cap-fields").innerHTML = renderCapFields(compareForm.elements.category.value);
      document.getElementById("empire-option").hidden = compareForm.elements.category.value !== "groceries";
    });
    compareForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(compareForm);
    const amount = Number(data.get("amount"));
    const category = data.get("category");
    if (!Number.isFinite(amount) || amount <= 0 || amount > 9999999999) return;
    const remaining = Object.fromEntries([...data.entries()].filter(([key,value]) => key.startsWith("cap-") && value !== "").map(([key,value]) => [key.slice(4), Number(value)]));
    state.purchase = { amount, category, merchantCountry: data.get("merchantCountry"), acceptsAmex: data.has("acceptsAmex"), empire: category === "groceries" && data.has("empire"), remaining };
    const input = { ...state.purchase, foreignCurrency: state.foreignCurrency };
    state.comparison = { ...input, cards: CardAdvisorEngine.calculate(walletCards(), input) };
    render();
    setTimeout(() => document.querySelector(".result-hero")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }), 20);
    });
  }
  document.getElementById("start-wallet")?.addEventListener("click", () => { if (!state.demo) return; state.demo = false; state.wallet = []; state.comparison = null; state.walletMessage = ""; persistGuest(); state.modal = "add"; render(); });
  document.getElementById("try-demo")?.addEventListener("click", () => { if (state.user || state.wallet.length) return; state.demo = true; state.wallet = SAMPLE_WALLET.map(item => ({ ...item })); state.comparison = null; state.walletMessage = ""; persistGuest(); render(); });
  document.getElementById("clear-wallet")?.addEventListener("click", () => { localStorage.removeItem("card-advisor-wallet"); localStorage.removeItem("cardwise-wallet"); localStorage.setItem(GUEST_KEY, JSON.stringify({wallet: [], demo: false})); if (!state.user) { state.wallet = []; state.demo = false; } state.purchase = DEFAULT_PURCHASE(); state.foreignCurrency = false; state.comparison = null; state.modal = null; state.screen = "wallet"; state.walletMessage = "Local wallet cleared."; render(); });
  async function updateWallet(action, nextWallet, message) {
    if (state.user) {
      if (!state.syncReady) throw new Error("Wallet sync unavailable. Please sign in again.");
      await action();
    }
    state.wallet = nextWallet;
    state.comparison = null;
    state.walletMessage = message;
    persistGuest();
    state.modal = null;
    render();
  }
  function reportWalletError(error, button) { const message = document.getElementById("wallet-error"); if (message) message.textContent = error.message || "Unable to update wallet. Please retry."; button.disabled = false; }
  const addForm = document.getElementById("add-form");
  if (addForm) {
    const select = addForm.elements.cardId;
    const options = Array.from(select.options).map(o => ({value:o.value, label:o.textContent}));
    const search = document.getElementById("catalogue-search");
    search?.addEventListener("input", () => {
      const query=search.value.toLowerCase().trim();
      const matching=options.filter(o=>o.label.toLowerCase().includes(query));
      select.replaceChildren(...matching.map(o=>new Option(o.label,o.value)));
      addForm.querySelector('button').disabled=!matching.length || (state.user && !state.syncReady);
      document.getElementById('wallet-error').textContent=matching.length ? '' : 'No matching cards. Try another issuer or card name.';
    });
  }
  if (addForm) addForm.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(addForm);
    const walletCard = { cardId: data.get("cardId"), last4: data.get("last4") || "" };
    if (!cardById(walletCard.cardId) || state.wallet.some(item => item.cardId === walletCard.cardId) || (walletCard.last4 && !/^\d{4}$/.test(walletCard.last4))) return;
    const button = addForm.querySelector("button"); button.disabled = true;
    try { await updateWallet(() => window.CardAdvisorBackend.saveWalletCard(walletCard), [...state.wallet, walletCard], "Card added to your wallet."); } catch(error) { reportWalletError(error, button); }
  });
  const editForm = document.getElementById("edit-form");
  if (editForm) editForm.addEventListener("submit", async event => {
    event.preventDefault(); const cardId = state.modal; const last4 = new FormData(editForm).get("last4") || ""; if (last4 && !/^\d{4}$/.test(last4)) return;
    const button = editForm.querySelector("button"); button.disabled = true;
    try { await updateWallet(() => window.CardAdvisorBackend.saveWalletCard({cardId,last4}), state.wallet.map(item => item.cardId === cardId ? {cardId,last4} : item), "Card label updated."); } catch(error) { reportWalletError(error,button); }
  });
  document.getElementById("confirm-remove")?.addEventListener("click", async event => {
    const button = event.currentTarget; const cardId = button.dataset.id; button.disabled = true;
    try { await updateWallet(() => window.CardAdvisorBackend.removeWalletCard(cardId), state.wallet.filter(item => item.cardId !== cardId), "Card removed from your wallet."); } catch(error) { reportWalletError(error,button); }
  });
  const authForm = document.getElementById("auth-form");
  if (authForm) authForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = authForm.querySelector("button");
    if (!new FormData(authForm).has("consent")) return;
    button.disabled = true;
    button.textContent = "Sending…";
    try {
      const email = new FormData(authForm).get("email");
      await window.CardAdvisorBackend.sendMagicLink(email);
      state.authMessage = "Check your email for the secure sign-in link.";
    } catch (error) {
      state.authMessage = error.message;
    }
    render();
  });
  const signOut = document.getElementById("sign-out");
  if (signOut) signOut.addEventListener("click", async () => {
    const remoteSignOut = window.CardAdvisorBackend.signOut();
    const local = readGuest();
    state.user = null;
    state.syncReady = false;
    state.cloudCatalogue = [];
    state.wallet = local.wallet;
    state.demo = local.demo;
    state.comparison = null;
    state.purchase = DEFAULT_PURCHASE();
    state.foreignCurrency = false;
    state.walletMessage = "";
    state.modal = null;
    render();
    if (!await remoteSignOut) { state.walletMessage = "Signed out on this device. Server session revocation could not be confirmed."; render(); }
  });
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && state.modal) { state.modal = null; render(); }
  if (event.key === "Tab" && state.modal) {
    const focusable = [...document.querySelectorAll(".sheet button:not([disabled]),.sheet input:not([disabled]),.sheet select:not([disabled]),.sheet a[href],.sheet summary")].filter(el => el.getClientRects().length);
    if (!focusable.length) return;
    if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
  }
});

render();

async function bootstrapCloud() {
  if (!window.CardAdvisorBackend?.authEnabled) return;
  try {
    state.user = await window.CardAdvisorBackend.currentUser();
    if (!state.user) return;
    state.wallet = [];
    state.demo = false;
    state.comparison = null;
    const [remote, cloudCatalogue] = await Promise.all([window.CardAdvisorBackend.loadWallet(), window.CardAdvisorBackend.loadCatalogueIds()]);
    state.cloudCatalogue = cloudCatalogue;
    state.wallet = cleanWallet((remote || []).map(item => ({ cardId: item.card_id, last4: item.last4 || "" })));
    state.syncReady = true;
  } catch (error) {
    state.walletMessage = "Wallet synchronization unavailable. No guest or demo cards were uploaded.";
    state.syncReady = false;
  }
  render();
}

bootstrapCloud();
