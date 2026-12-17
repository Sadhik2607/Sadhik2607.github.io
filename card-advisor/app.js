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
    activity: '<path d="M4 6h16"/><path d="M4 12h10"/><path d="M4 18h7"/><circle cx="18" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>'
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
  return layout(`<section class="page-head"><div><div class="eyebrow">Decision-ready wallet</div><h1>One wallet.<br><span>One clear move.</span></h1><p class="lead">Know which card to reach for before you pay—with the exact reward, fee and protection logic visible.</p></div><span class="catalogue-chip">${walletCards().length} cards · beta catalogue</span></section>
    <section class="decision-stage">
      <div class="decision-copy"><span class="stage-label">PURCHASE ADVISOR</span><h2>What are you about to buy?</h2><p>Enter the amount and category. Card Advisor ranks only the cards you already own.</p><button class="stage-cta" data-screen="compare"><span>Start a comparison</span><span class="cta-key">30 sec</span></button><div class="privacy-line"><span class="privacy-icon">⌁</span>No bank connection required</div></div>
      <div class="stage-visual" aria-hidden="true"><div class="scan-line"></div><div class="purchase-orb"><span>$</span><strong>340</strong><small>electronics</small></div><div class="orbit orbit-one"><i></i></div><div class="orbit orbit-two"><i></i></div><div class="choice-pill choice-a">2×</div><div class="choice-pill choice-b">0% FX</div></div>
    </section>
    <div class="section-title"><div><span class="section-kicker">YOUR WALLET</span><h2>Cards in play</h2></div><button class="quiet-action" data-modal="add">Add a card</button></div>
    <section class="card-stack">${walletCards().map(cardTile).join("")}</section>
    <section class="signal-strip"><div class="signal-head"><span class="section-kicker">QUICK READ</span><h2>Where each card wins</h2></div><div class="signals"><button data-screen="compare"><span class="signal-index">01</span><span><strong>Cobalt</strong><small>Food & grocery</small></span><b>5×</b></button><button data-screen="compare"><span class="signal-index">02</span><span><strong>Passport</strong><small>Foreign currency</small></span><b>0% FX</b></button><button data-screen="compare"><span class="signal-index">03</span><span><strong>Wealthsimple</strong><small>Eligible CAD spend</small></span><b>2%</b></button></div></section>`);
}

function cardTile(card) {
  return `<button type="button" class="credit-card" style="background:${card.color}" data-card="${card.id}" aria-label="Open ${card.name} details">
    <div class="card-shine"></div><div class="card-top"><div><div class="card-issuer">${card.issuer}</div><div class="card-name">${card.name.replace(card.issuer, "").trim() || card.name}</div></div><span class="network-word">${card.network}</span></div>
    <div class="card-chip"><i></i><i></i><i></i></div><div class="card-bottom"><span class="card-digits">•••• ${card.last4 || "----"}</span><div class="card-stat"><strong>${card.fxFee ? card.fxFee + "%" : "0%"}</strong><span>FX fee</span></div></div>
  </button>`;
}

function compareScreen() {
  const result = state.comparison;
  return layout(`<section class="subpage-head"><div class="eyebrow">Purchase comparison</div><h1>Before you tap,<br><span>check the math.</span></h1><p class="lead">Rewards and fees are calculated separately. Protections stay conditional—never padded into a fake dollar value.</p></section>
    <section class="compare-workspace">
      <div class="input-column"><div class="workspace-label"><span>01</span><strong>Purchase details</strong><small>Three inputs. No bank connection.</small></div><form id="compare-form" class="panel form-grid">
        <label>Purchase amount (CAD)<input name="amount" type="number" inputmode="decimal" min="1" step="0.01" value="340" required /></label>
        <label>What are you buying?<select name="category"><option value="electronics">Electronics</option><option value="groceries">Groceries</option><option value="dining">Dining</option><option value="gas">Gas</option><option value="streaming">Streaming subscription</option><option value="entertainment">Entertainment</option><option value="travel">Travel</option><option value="transit">Transit</option><option value="online">Online shopping</option><option value="other">Something else</option></select></label>
        <label>Merchant (optional)<input name="merchant" placeholder="e.g. Best Buy" /></label>
        <div class="toggle-row"><div><strong>Foreign-currency charge</strong><div class="muted small">Include each card's FX fee</div></div><button class="toggle ${state.foreignCurrency ? "on" : ""}" type="button" id="fx-toggle" aria-label="Toggle foreign currency"><span></span></button></div>
        <button class="primary" type="submit">Compare my cards</button>
      </form></div>
      <div class="output-column"><div class="workspace-label"><span>02</span><strong>Recommendation</strong><small>Ranked by calculable net value.</small></div>${result ? comparisonResults(result) : comparisonEmpty()}</div>
    </section>`);
}

function comparisonEmpty() {
  return `<div class="result-empty"><div class="empty-radar"><span></span><i></i></div><strong>Your ranking will appear here</strong><p>Card Advisor will show the winner, the exact advantage, every fee, and the conditions that could change the answer.</p><div class="empty-legend"><span><i></i>Rewards</span><span><i></i>Fees</span><span><i></i>Protections</span></div></div>`;
}

function comparisonResults(result) {
  const winner = result.cards[0];
  const advantage = result.cards.length > 1 ? winner.net - result.cards[1].net : winner.net;
  return `<section class="result-hero"><div class="winner-line"><i></i> Best estimated value</div><div class="result-value">${winner.name}</div><div class="muted">${money(Math.max(0, advantage))} ahead of the next card on calculable value</div>
      <div class="tag-row"><span class="tag good">${winner.multiplier}× rewards</span>${winner.fxCost === 0 && result.foreignCurrency ? '<span class="tag good">No FX fee</span>' : ""}${winner.protections.map(p => `<span class="tag">${p.replace(" may apply","")}</span>`).join("")}</div>
    </section>
    <section class="comparison">${result.cards.map((card,index) => `<article class="comparison-row"><div class="comparison-head"><div><span class="small muted">${index === 0 ? "Recommended" : `Option ${index + 1}`}</span><h3>${card.name}</h3></div><strong>${money(card.net)}</strong></div><div class="math">${money(result.amount)} × ${card.multiplier}× × ${money(card.pointValue)}/point = ${money(card.rewards)} rewards${card.fxCost ? ` − ${money(card.fxCost)} FX fee` : ""}</div><div class="tag-row">${card.protections.map(p => `<span class="tag">${p}</span>`).join("") || '<span class="tag">No category-specific protection in demo catalogue</span>'}</div></article>`).join("")}</section>
      <div class="notice">Beta catalogue checked Dec 17, 2026. Verify issuer terms before relying on a recommendation; merchant coding, caps and account-specific offers can change the result.</div>`;
}

function advisorScreen() {
  return layout(`<div class="eyebrow">Benefits advisor</div><h1>Ask. Verify.<br/>Then act.</h1><p class="lead">This walkthrough mirrors the reference video's conversational benefit check without pretending an insurer made a decision.</p>
    <section class="chat">
      <div class="bubble assistant">What happened, what did you buy, and which card did you use?</div>
      <div class="bubble user">My phone screen cracked. I bought it four months ago with my Cobalt card.</div>
      <div class="bubble assistant">I found a mobile-device protection rule in the demo catalogue. I still need two facts: was the full purchase charged to that card, and do you have the receipt?</div>
      <div class="verdict"><div class="small muted">PRELIMINARY VERDICT</div><strong>Potentially eligible</strong><p class="small muted">Why: purchase age is inside the demo window. Missing: payment proof, receipt, cause of damage, deductible, and current policy certificate.</p></div>
      <div class="notice">No claim is submitted. Production must cite the effective certificate and hand the user to the insurer's official channel.</div>
    </section>`);
}

function benefitsScreen() {
  return layout(`<div class="eyebrow">Benefit centre</div><h1>Know what you<br/>already pay for.</h1><p class="lead">A single place for rewards, fees, protections, and important conditions across your wallet.</p>
    ${walletCards().map(card => `<section class="panel" style="margin-bottom:12px" data-card="${card.id}"><div class="comparison-head"><div><span class="small muted">${card.issuer}</span><h3>${card.name}</h3></div><span class="tag">${money(card.annualFee)}/yr</span></div><div class="benefit-list">${card.benefits.slice(0,2).map(b => `<div class="benefit"><span>✓</span><div>${b}<div class="small muted">Open for conditions and exclusions</div></div></div>`).join("")}</div></section>`).join("")}`);
}

function activityScreen() {
  return layout(`<div class="eyebrow">Transparent activity</div><h1>Nothing happens<br/>in the dark.</h1><p class="lead">A future audit trail for comparisons, consent, source updates, and confirmed actions.</p>
    <section class="panel timeline">
      <div class="event"><div class="event-dot"></div><div class="event-body"><strong>Purchase comparison completed</strong><p>$340 electronics · three wallet cards · demo rules</p><span class="small muted">Just now</span></div></div>
      <div class="event"><div class="event-dot"></div><div class="event-body"><strong>Wallet loaded locally</strong><p>No bank connection and no full card numbers</p><span class="small muted">This session</span></div></div>
      <div class="event"><div class="event-dot"></div><div class="event-body"><strong>Demo catalogue acknowledged</strong><p>Values are illustrative until sources are verified</p><span class="small muted">This session</span></div></div>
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
  const fx = document.getElementById("fx-toggle");
  if (fx) fx.addEventListener("click", () => { state.foreignCurrency = !state.foreignCurrency; fx.classList.toggle("on", state.foreignCurrency); });
  const compareForm = document.getElementById("compare-form");
  if (compareForm) compareForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(compareForm);
    const amount = Number(data.get("amount"));
    const category = data.get("category");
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
