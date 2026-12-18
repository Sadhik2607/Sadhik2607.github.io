const CARD_CATALOGUE = [
  {
    id: "amex-cobalt-ca",
    name: "American Express Cobalt",
    issuer: "American Express",
    network: "Amex",
    color: "linear-gradient(135deg,#536cc8,#293366 70%,#1e2548)",
    annualFee: 191.88,
    fxFee: 2.5,
    pointValue: 0.01,
    foreignRewardEligible: true,
    rewards: { groceries: 5, dining: 5, streaming: 3, gas: 2, transit: 2, travel: 1, electronics: 1, online: 1, other: 1 },
    conditions: ["5× food and grocery earn is capped at $2,500 in posted purchases monthly", "Merchant coding determines the earn category"],
    benefits: ["Mobile-device insurance may apply", "Purchase protection may apply", "Extended warranty may apply"],
    sourceUrl: "https://www.americanexpress.com/en-ca/credit-cards/cobalt-card/",
    sourceLabel: "American Express Canada · retrieved Dec 17, 2026"
  },
  {
    id: "scotia-passport-visa-infinite-ca",
    name: "Scotiabank Passport Visa Infinite +",
    issuer: "Scotiabank",
    network: "Visa",
    color: "linear-gradient(135deg,#262d35,#11151a 62%,#313b48)",
    annualFee: 150,
    fxFee: 0,
    pointValue: 0.01,
    foreignRewardEligible: true,
    rewards: { groceries: 2, dining: 2, entertainment: 2, transit: 2, travel: 1, electronics: 1, online: 1, other: 1 },
    conditions: ["3× applies at participating Empire-family grocery merchants", "Accelerated categories share a $50,000 annual spend threshold"],
    benefits: ["No foreign transaction fee", "Six lounge visits after enrollment", "Travel coverage may apply", "Purchase protection may apply"],
    sourceUrl: "https://www.scotiabank.com/ca/en/personal/credit-cards/visa/passport-infinite-card.html",
    sourceLabel: "Scotiabank Canada · retrieved Dec 17, 2026"
  },
  {
    id: "wealthsimple-visa-infinite-plus-ca",
    name: "Wealthsimple Visa Infinite +",
    issuer: "Wealthsimple",
    network: "Visa",
    color: "linear-gradient(135deg,#1c6c58,#0f3d36 66%,#132b28)",
    annualFee: 240,
    fxFee: 0,
    pointValue: 0.01,
    foreignRewardEligible: false,
    rewards: { groceries: 2, dining: 2, streaming: 2, gas: 2, transit: 2, travel: 2, entertainment: 2, electronics: 2, online: 2, other: 2 },
    conditions: ["Current help-centre terms exclude non-CAD purchases from cash back", "$240 fee may be waived with qualifying assets or direct deposits"],
    benefits: ["No foreign transaction fee", "Mobile-device insurance may apply", "Purchase protection may apply", "Extended warranty may apply", "Travel coverage may apply"],
    sourceUrl: "https://www.wealthsimple.com/en-ca/wealthsimple-visa-infinite-card",
    sourceLabel: "Wealthsimple · retrieved Dec 17, 2026"
  }
];

const state = {
  screen: "wallet",
  wallet: JSON.parse(localStorage.getItem("card-advisor-wallet") || localStorage.getItem("cardwise-wallet") || "null") || [
    { cardId: "amex-cobalt-ca", last4: "2048" },
    { cardId: "scotia-passport-visa-infinite-ca", last4: "7812" },
    { cardId: "wealthsimple-visa-infinite-plus-ca", last4: "4410" }
  ],
  modal: null,
  comparison: null,
  purchase: { amount: 340, category: "electronics", merchant: "" },
  foreignCurrency: false,
  user: null,
  authMessage: ""
};

if (!state.wallet.length || state.wallet.some(item => !CARD_CATALOGUE.some(card => card.id === item.cardId))) {
  state.wallet = [
    { cardId: "amex-cobalt-ca", last4: "2048" },
    { cardId: "scotia-passport-visa-infinite-ca", last4: "7812" },
    { cardId: "wealthsimple-visa-infinite-plus-ca", last4: "4410" }
  ];
  localStorage.setItem("card-advisor-wallet", JSON.stringify(state.wallet));
}

const money = value => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(value);
const cardById = id => CARD_CATALOGUE.find(card => card.id === id);
const walletCards = () => state.wallet.map(item => ({ ...cardById(item.cardId), ...item })).filter(Boolean);

function calculateComparison({ amount, category, foreignCurrency }) {
  return walletCards().map(card => {
    const multiplier = foreignCurrency && !card.foreignRewardEligible ? 0 : (card.rewards[category] || card.rewards.other);
    const rewards = amount * multiplier * card.pointValue;
    const fxCost = foreignCurrency ? amount * (card.fxFee / 100) : 0;
    const net = rewards - fxCost;
    const protections = category === "electronics"
      ? card.benefits.filter(item => /device|purchase|warranty/i.test(item))
      : category === "travel"
        ? card.benefits.filter(item => /travel/i.test(item))
        : card.benefits.filter(item => /purchase/i.test(item));
    return { ...card, multiplier, rewards, fxCost, net, protections };
  }).sort((a, b) => b.net - a.net);
}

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
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

function layout(content) {
  return `<div class="app-frame">
    ${sideRail()}
    <main class="viewport">
      <header class="topbar"><div class="brand"><span class="brand-mark">CA</span><span>Card Advisor</span></div><div class="top-actions"><span class="source-status"><i></i> Terms checked Dec 17</span><button class="profile-button" data-modal="account" aria-label="Account">${state.user ? initials(state.user.email) : "Sign in"}</button></div></header>
      <div class="shell page-enter">${content}</div>
    </main>
  </div>${bottomNav()}${state.modal ? modal() : ""}`;
}

function navItems() {
  return [["wallet","Wallet"],["compare","Compare"],["advisor","Advisor"],["benefits","Benefits"],["activity","Activity"]];
}

function sideRail() {
  return `<aside class="side-rail"><div class="rail-brand"><span class="brand-mark">CA</span><span>Card Advisor</span></div><nav class="rail-nav" aria-label="Primary navigation">${navItems().map(([id,label]) => `<button class="rail-item ${state.screen === id ? "active" : ""}" data-screen="${id}">${icon(id)}<span>${label}</span></button>`).join("")}</nav><div class="rail-foot"><div class="trust-mark">Private by design</div><p>No bank login or card number</p></div></aside>`;
}

function initials(email = "") {
  return email.split("@")[0].split(/[._-]/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "SA";
}

function bottomNav() {
  return `<nav class="bottom-nav">${navItems().map(([id,label]) => `<button class="nav-item ${state.screen === id ? "active" : ""}" data-screen="${id}"><span class="nav-icon">${icon(id)}</span>${label}</button>`).join("")}</nav>`;
}

function walletScreen() {
  return layout(`<section class="page-head"><div><h1>Your wallet</h1><p class="lead">Choose the right card for every purchase.</p></div><span class="catalogue-chip">${walletCards().length} cards</span></section>
    <section class="decision-stage">
      <div class="decision-copy"><div class="decision-icon">${icon("compare")}</div><h2>Which card should I use?</h2><p>Compare rewards, fees and protections before you pay.</p><button class="stage-cta" data-screen="compare"><span>Compare my cards</span>${icon("arrow")}</button></div>
      <div class="decision-example"><div class="example-label">Example · $340 electronics</div><div class="example-value">$6.80 <span>estimated rewards</span></div><div class="example-divider"></div><div class="example-card"><span class="example-dot"></span><span>Wealthsimple Visa Infinite +</span><strong>2×</strong></div><div class="example-caption">Demo data · actual rewards depend on card terms.</div></div>
    </section>
    <div class="section-title"><div><h2>My cards</h2><p class="section-caption">${state.user ? "Your saved wallet" : "Demo data · sample wallet"}</p></div><button class="quiet-action" data-modal="add">${icon("plus")} Add card</button></div>
    <section class="card-stack">${walletCards().map(cardTile).join("")}</section>
    <section class="privacy-note">${icon("shield")}<span>No bank login or full card number required.</span></section>`);
}

function cardTile(card) {
  return `<button type="button" class="credit-card" data-card="${card.id}" aria-label="Open ${card.name} details">
    <div class="card-art" style="background:${card.color}" aria-hidden="true"><span class="card-art-issuer">${card.issuer}</span><span class="card-art-network">${card.network}</span></div><div class="card-info"><strong>${card.name}</strong><span>${card.last4 && card.last4 !== "----" ? `•••• ${card.last4}` : card.network} <span class="card-meta-separator">·</span> ${card.fxFee}% FX fee</span></div><span class="card-chevron">${icon("chevron")}</span>
  </button>`;
}

function compareScreen() {
  const result = state.comparison;
  return layout(`<section class="subpage-head"><h1>Compare cards</h1><p class="lead">Find the best estimated value for your next purchase.</p></section>
    <section class="compare-workspace">
      <div class="input-column"><form id="compare-form" class="panel form-grid"><h2>Purchase details</h2>
        <label>Purchase amount<div class="amount-field"><span>$</span><input name="amount" type="number" inputmode="decimal" min="1" step="0.01" value="${state.purchase.amount}" required /><span>CAD</span></div></label>
        <label>Category<select name="category">${[["electronics","Electronics"],["groceries","Groceries"],["dining","Dining"],["gas","Gas"],["streaming","Streaming subscription"],["entertainment","Entertainment"],["travel","Travel"],["transit","Transit"],["online","Online shopping"],["other","Something else"]].map(([value,label]) => `<option value="${value}" ${state.purchase.category === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <div class="toggle-row"><div><strong>Foreign currency</strong><div class="muted small">Include foreign transaction fees</div></div><button class="toggle ${state.foreignCurrency ? "on" : ""}" type="button" id="fx-toggle" role="switch" aria-checked="${state.foreignCurrency}" aria-label="Foreign currency"><span></span></button></div>
        <button class="primary" type="submit">Compare my cards ${icon("arrow")}</button>
      </form></div>
      <div class="output-column">${result ? comparisonResults(result) : comparisonEmpty()}</div>
    </section>`);
}

function comparisonEmpty() {
  return `<div class="result-empty"><strong>Recommendations</strong><p>Enter a purchase to rank your cards by rewards minus foreign transaction fees.</p></div>`;
}

function comparisonResults(result) {
  const winner = result.cards[0];
  const advantage = result.cards.length > 1 ? winner.net - result.cards[1].net : winner.net;
  return `<section class="result-hero"><div class="winner-line">Best estimated value</div><div class="result-value">${money(winner.net)}</div><h2>${winner.name}</h2><div class="muted">${money(Math.max(0, advantage))} more than the next card · ${winner.multiplier}× rewards</div>
    </section>
    <section class="comparison"><h2 class="ranking-title">All wallet cards</h2>${result.cards.map((card,index) => `<article class="comparison-row"><div class="comparison-head"><div><span class="small muted">${index === 0 ? "Recommended" : `Option ${index + 1}`}</span><h3>${card.name}</h3></div><strong>${money(card.net)}</strong></div><div class="math">${money(card.rewards)} rewards${result.foreignCurrency ? ` − ${money(card.fxCost)} FX fee` : " · CAD purchase"}</div><details class="ranking-details"><summary>${card.protections.length ? `${card.protections.length} protection${card.protections.length === 1 ? "" : "s"} may apply` : "Calculation and terms"}<span>Details</span></summary><div class="math">${money(result.amount)} × ${card.multiplier}× × ${money(card.pointValue)}/point = ${money(card.rewards)} rewards</div><div class="tag-row">${card.protections.map(p => `<span class="tag">${p}</span>`).join("") || '<span class="tag">No category-specific protection in beta catalogue</span>'}</div><a class="source-link" href="${card.sourceUrl}" target="_blank" rel="noreferrer">View issuer terms ↗</a></details></article>`).join("")}</section>
      <div class="notice">Beta catalogue checked Dec 17, 2026. Verify issuer terms before relying on a recommendation; merchant coding, caps and account-specific offers can change the result.</div>`;
}

function advisorScreen() {
  return layout(`<section class="subpage-head"><h1>Advisor</h1><p class="lead">Explore how card protections may apply.</p></section><div class="demo-label">Demo data · sample conversation</div>
    <section class="chat">
      <div class="bubble assistant">What happened, what did you buy, and which card did you use?</div>
      <div class="bubble user">My phone screen cracked. I bought it four months ago with my Cobalt card.</div>
      <div class="bubble assistant">I found a mobile-device protection rule in the demo catalogue. I still need two facts: was the full purchase charged to that card, and do you have the receipt?</div>
      <div class="verdict"><div class="small muted">PRELIMINARY VERDICT</div><strong>Potentially eligible</strong><p class="small muted">Why: purchase age is inside the demo window. Missing: payment proof, receipt, cause of damage, deductible, and current policy certificate.</p></div>
      <div class="notice">No claim is submitted. Production must cite the effective certificate and hand the user to the insurer's official channel.</div>
    </section>`);
}

function benefitsScreen() {
  return layout(`<section class="subpage-head"><h1>Card benefits</h1><p class="lead">Rewards, fees and protections across your wallet.</p></section>
    ${walletCards().map(card => `<section class="panel" style="margin-bottom:12px" data-card="${card.id}"><div class="comparison-head"><div><span class="small muted">${card.issuer}</span><h3>${card.name}</h3></div><span class="tag">${money(card.annualFee)}/yr</span></div><div class="benefit-list">${card.benefits.slice(0,2).map(b => `<div class="benefit"><span>✓</span><div>${b}<div class="small muted">Open for conditions and exclusions</div></div></div>`).join("")}</div></section>`).join("")}`);
}

function activityScreen() {
  return layout(`<section class="subpage-head"><h1>Activity</h1><p class="lead">Your recent comparisons and wallet activity.</p></section>
    <section class="panel timeline">
      ${state.comparison ? `<div class="event"><div class="event-dot"></div><div class="event-body"><strong>Purchase comparison completed</strong><p>${money(state.comparison.amount)} · ${state.comparison.category} · ${state.comparison.cards.length} cards</p><span class="small muted">This session</span></div></div>` : ""}
      <div class="event"><div class="event-dot"></div><div class="event-body"><strong>Wallet loaded locally</strong><p>No bank connection and no full card numbers</p><span class="small muted">This session</span></div></div>
    </section>`);
}

function modal() {
  if (state.modal === "account") {
    const backendReady = window.CardAdvisorBackend?.configured;
    if (state.user) return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><div class="eyebrow">Secure account</div><h2>${state.user.email}</h2><p class="muted">Your wallet is synced using owner-only database policies. Card Advisor never requests a full card number or bank password.</p><div class="notice">Signed in · encrypted connection · RLS protected</div><button class="secondary" id="sign-out">Sign out</button></section></div>`;
    return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><div class="eyebrow">Private beta</div><h2>Sync your wallet</h2><p class="muted">Use a passwordless email link. Only public card IDs and an optional four-digit label are stored.</p>${backendReady ? `<form id="auth-form" class="form-grid"><label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required /></label><button class="primary">Email me a sign-in link</button></form>` : `<div class="notice">Cloud sync is ready in the codebase and will activate when the deployment receives its Supabase URL and public anon key. Demo mode remains fully local.</div>`}${state.authMessage ? `<p class="auth-message">${state.authMessage}</p>` : ""}</section></div>`;
  }
  if (state.modal === "add") {
    const already = new Set(state.wallet.map(item => item.cardId));
    const choices = CARD_CATALOGUE.filter(card => !already.has(card.id));
    return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><h2>Add a card</h2><p class="muted small">Select a public product. Never enter a card number, CVV, or expiry.</p>${choices.length ? `<form id="add-form" class="form-grid"><label>Card product<select name="cardId">${choices.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label><label>Optional four-digit label<input name="last4" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="1234" /></label><button class="primary">Add to wallet</button></form>` : '<div class="empty">All demo cards are already in your wallet.</div>'}</section></div>`;
  }
  const card = cardById(state.modal);
  return `<div class="sheet-backdrop" data-close><section class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div><div class="eyebrow">Card details</div><h2>${card.name}</h2><p class="muted">${card.issuer} · ${card.network}</p><div class="notice">${card.sourceLabel}. Benefits remain conditional on the current certificate and your circumstances.</div><div class="benefit-list">${card.benefits.map(b => `<div class="benefit"><span>✓</span><div>${b}</div></div>`).join("")}</div><div class="section-title"><h3>Important conditions</h3></div><div class="benefit-list">${card.conditions.map(c => `<div class="benefit"><span>!</span><div>${c}</div></div>`).join("")}</div><div class="section-title"><h3>Fees & earning</h3></div><div class="comparison-row"><div class="comparison-head"><span>Annual fee</span><strong>${money(card.annualFee)}</strong></div><div class="comparison-head"><span>Foreign transaction fee</span><strong>${card.fxFee}%</strong></div></div><a class="source-link" href="${card.sourceUrl}" target="_blank" rel="noreferrer">Open issuer source ↗</a><button class="primary" data-screen="compare">Compare for a purchase</button></section></div>`;
}

function render() {
  const screens = { wallet: walletScreen, compare: compareScreen, advisor: advisorScreen, benefits: benefitsScreen, activity: activityScreen };
  document.getElementById("app").innerHTML = screens[state.screen]();
  const sheet = document.querySelector(".sheet");
  if (sheet) sheet.insertAdjacentHTML("afterbegin", `<button class="sheet-close" type="button" aria-label="Close dialog">${icon("close")}</button>`);
  bindEvents();
}

function bindEvents() {
  document.querySelectorAll("[data-screen]").forEach(button => button.addEventListener("click", () => { state.screen = button.dataset.screen; state.modal = null; render(); window.scrollTo(0,0); }));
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
  if (fx) fx.addEventListener("click", () => { state.foreignCurrency = !state.foreignCurrency; fx.classList.toggle("on", state.foreignCurrency); fx.setAttribute("aria-checked", String(state.foreignCurrency)); });
  const compareForm = document.getElementById("compare-form");
  if (compareForm) compareForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(compareForm);
    const amount = Number(data.get("amount"));
    const category = data.get("category");
    state.purchase = { amount, category, merchant: "" };
    state.comparison = { amount, category, foreignCurrency: state.foreignCurrency, cards: calculateComparison({ amount, category, foreignCurrency: state.foreignCurrency }) };
    window.CardAdvisorBackend?.saveRecommendation(state.comparison).catch(() => {});
    render();
    setTimeout(() => document.querySelector(".result-hero")?.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
  });
  const addForm = document.getElementById("add-form");
  if (addForm) addForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(addForm);
    const walletCard = { cardId: data.get("cardId"), last4: data.get("last4") || "----" };
    state.wallet.push(walletCard);
    localStorage.setItem("card-advisor-wallet", JSON.stringify(state.wallet));
    window.CardAdvisorBackend?.saveWalletCard(walletCard).catch(() => {});
    state.modal = null;
    render();
  });
  const authForm = document.getElementById("auth-form");
  if (authForm) authForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = authForm.querySelector("button");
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
  if (signOut) signOut.addEventListener("click", () => {
    window.CardAdvisorBackend.signOut();
    state.user = null;
    state.modal = null;
    render();
  });
}

document.addEventListener("keydown", event => { if (event.key === "Escape" && state.modal) { state.modal = null; render(); } });

render();

async function bootstrapCloud() {
  if (!window.CardAdvisorBackend?.configured) return;
  state.user = await window.CardAdvisorBackend.currentUser();
  if (!state.user) return render();
  try {
    const remote = await window.CardAdvisorBackend.loadWallet();
    if (remote?.length) {
      state.wallet = remote.map(item => ({ cardId: item.card_id, last4: item.last4 || "----", nickname: item.nickname }));
      localStorage.setItem("card-advisor-wallet", JSON.stringify(state.wallet));
    } else {
      await Promise.all(state.wallet.map(card => window.CardAdvisorBackend.saveWalletCard(card)));
    }
  } catch (error) {
    console.warn("Wallet sync unavailable", error);
  }
  render();
}

bootstrapCloud();
