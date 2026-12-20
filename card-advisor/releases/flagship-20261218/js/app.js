// Card Advisor Canada — Unified Apple Daylight Controller
// Real-time Three.js 3D cards, GSAP ScrollTrigger, Lenis smooth scroll,
// 60fps FX particle stream, clean accounting table, Tufte range calipers, and 33-card advisor.

let gsap = { fromTo() {} }, ScrollTrigger = { create() {} }, Lenis, WebGLCardStage, WebGLTeardownCard;
async function loadMotion() {
  const [motion, trigger, scroll, stage] = await Promise.allSettled([
    import('https://esm.sh/gsap@3.12.5'), import('https://esm.sh/gsap@3.12.5/ScrollTrigger'),
    import('https://esm.sh/lenis@1.1.14'), import('./webgl-stage.js?v=wave1')
  ]);
  if (motion.value?.default && trigger.value?.default) {
    gsap = motion.value.default;
    ScrollTrigger = trigger.value.default;
    gsap.registerPlugin(ScrollTrigger);
    Lenis = scroll.value?.default;
  }
  if (stage.value) ({WebGLCardStage, WebGLTeardownCard} = stage.value);
}

import { CARDS, CATEGORIES, DEFAULT_WALLET_IDS, CATALOGUE_VERIFIED_DATE, getCardById } from './catalogue.js?v=wave1';
import { evaluateCard, compareWallet, formatMoney, formatRange } from './engine.js?v=wave1';

import { FXStreamCanvas } from './fx-particles.js?v=fees2';
import { renderHardwareCard, attachCardTilt, animateFLIP } from './cards3d.js?v=3';
import { createAdvisorStore } from './advisor-modules.js?v=wave1';



function fxLabel(card) {
  return card.fxFeeRate === 0 ? 'No FX fee' : (card.fxFeeRate * 100).toFixed(1) + '% FX';
}

const STORAGE_KEY = 'card_advisor_flagship_wallet_v4';

const state = {
  isDemoWallet: true,
  wallet: DEFAULT_WALLET_IDS.map((id) => ({
    cardId: id,
    last4: getCardById(id).defaultLast4,
  })),
  compare: {
    amount: 340,
    category: 'groceries',
    location: 'canada',
    isForeignCurrency: false,
    acceptsAmex: true,
    isEmpireGrocery: false,
    remainingCaps: {},
  },
  expandedResultIds: new Set(),
  activeWsTab: 'compare',
  catalogueIssuer: 'All',
  catalogueQuery: '',
  activity: [
    {
      title: 'Wallet loaded locally',
      detail: '3 sample Canadian cards ready with no bank login',
      time: 'Just now',
    },
  ],
  heroScenarioIndex: 0,
  fxLab: { amount: 1200, isForeign: true },
  caliper: { mode: 'unknown', capValue: 100 },
};

let heroWebGL = null;
let teardownWebGL = null;
let fxStream = null;
let lenisInstance = null;
let advisorMod = null;

function hydrateWallet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.wallet)) {
      state.isDemoWallet = !!parsed.isDemoWallet;
      state.wallet = parsed.wallet.filter((item) => !!getCardById(item.cardId) && /^\d{4}$/.test(item.last4));
    }
  } catch { /* ignore */ }
}

function persistWallet() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ isDemoWallet: state.isDemoWallet, wallet: state.wallet }));
  } catch { /* ignore */ }
}

function logActivity(title, detail) {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  state.activity.unshift({ title, detail, time: timeStr });
  if (state.activity.length > 20) state.activity.pop();
  if (advisorMod) {
    advisorMod.addAudit('Wallet', title, 'Local', 'Updated', detail);
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-shown');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-shown'), 2400);
}

// ============================================================================
// TUFTE / APPLE HEALTH PRECISION RANGE CALIPER (CLEAN LIGHT SYSTEM)
// ============================================================================

function renderTufteCaliper({ minVal, maxVal, domainMin, domainMax, isTie = false }) {
  const span = Math.max(0.01, domainMax - domainMin);
  const toPct = (v) => Math.max(2, Math.min(98, ((v - domainMin) / span) * 100));

  const minPct = toPct(minVal);
  const maxPct = toPct(maxVal);
  const zeroPct = domainMin < 0 ? toPct(0) : 0;
  const isRange = Math.abs(maxVal - minVal) > 0.005;
  const isNeg = maxVal < -0.005;

  const ticks = domainMin < 0
    ? [
        `<span class="tufte-tick" style="left:2%;"></span>`,
        `<span class="tufte-tick tufte-tick--zero" style="left:${zeroPct.toFixed(1)}%;"></span>`,
        `<span class="tufte-tick" style="left:98%;"></span>`,
      ].join('')
    : [0, 25, 50, 75, 100]
        .map((p) => `<span class="tufte-tick ${p === 0 ? 'tufte-tick--zero' : ''}" style="left:${p}%;"></span>`)
        .join('');

  const dotVariant = isTie ? 'tufte-dot--tie' : isNeg ? 'tufte-dot--neg' : '';

  const markers = isRange
    ? `
      <span class="tufte-span" style="left:${minPct.toFixed(1)}%; width:${Math.max(1.5, maxPct - minPct).toFixed(1)}%;"></span>
      <span class="tufte-dot ${dotVariant}" style="left:${minPct.toFixed(1)}%;" title="Minimum: ${formatMoney(minVal)}"></span>
      <span class="tufte-dot tufte-dot--ceiling" style="left:${maxPct.toFixed(1)}%;" title="Up to: ${formatMoney(maxVal)}"></span>
    `
    : `<span class="tufte-dot ${dotVariant}" style="left:${maxPct.toFixed(1)}%;" title="Estimate: ${formatMoney(maxVal)}"></span>`;

  const midLabel = domainMin < 0 ? '$0' : formatMoney(domainMax / 2);

  return `
    <div class="tufte-axis" aria-hidden="true">
      <div class="tufte-rail">
        ${ticks}
        ${markers}
      </div>
    </div>
    <div class="tufte-axis-labels">
      <span>${formatMoney(domainMin)}</span>
      <span>${isRange ? `At least ${formatMoney(minVal)}, up to ${formatMoney(maxVal)}` : midLabel}</span>
      <span>${formatMoney(domainMax)}</span>
    </div>
  `;
}

// ============================================================================
// INSTANT APPLE-STYLE ENTRANCE + LENIS SMOOTH SCROLL
// ============================================================================

function playHeroEntrance() {
  const heroLines = document.querySelectorAll('.js-hero-line');
  gsap.fromTo(heroLines, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: 'expo.out' });
  gsap.fromTo(['.hero-kicker', '.hero-sub', '.hero-cta-row', '.hero-dock'], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, delay: 0.12, ease: 'power3.out' });
}

function initSmoothScroll() {
  lenisInstance = new Lenis({
    duration: 1.0,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const el = document.querySelector(targetId);
      if (el) {
        e.preventDefault();
        lenisInstance.scrollTo(el, { offset: 0, duration: 1.0 });
      }
    });
  });

  const topBar = document.getElementById('top-bar');
  ScrollTrigger.create({
    start: 'top -24',
    onUpdate: (self) => topBar?.classList.toggle('is-solid', self.scroll() > 24),
  });

  ['stage', 'about', 'app-showcase', 'physics', 'studio', 'vault'].forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 42%',
      end: 'bottom 42%',
      onToggle: (self) => {
        if (!self.isActive) return;
        document.querySelectorAll('[data-nav]').forEach((a) => {
          a.classList.toggle('is-active', a.dataset.nav === id);
        });
      },
    });
  });
}

// ============================================================================
// ACT I: REAL-TIME THREE.JS HERO STAGE + HUMAN-READABLE SCENARIO BAR
// ============================================================================

const HERO_SCENARIOS = [
  {
    id: 'groceries-cad',
    label: 'Groceries',
    tag: '$150',
    accent: 0xffffff,
    ctx: { amount: 150, category: 'groceries', location: 'canada', isForeignCurrency: false, acceptsAmex: true, isEmpireGrocery: false, remainingCaps: {} },
  },
  {
    id: 'electronics-usd',
    label: 'Shopping in USD',
    tag: '$1,200',
    accent: 0xeff6ff,
    ctx: { amount: 1200, currency:'USD', category: 'electronics', location: 'foreign', isForeignCurrency: true, acceptsAmex: true, isEmpireGrocery: false, remainingCaps: {} },
  },
  {
    id: 'dining-cad',
    label: 'Dining',
    tag: '$95',
    accent: 0xffffff,
    ctx: { amount: 95, category: 'dining', location: 'canada', isForeignCurrency: false, acceptsAmex: true, isEmpireGrocery: false, remainingCaps: { 'amex-cobalt': 2000 } },
  },
  {
    id: 'travel-usd',
    label: 'Travel abroad',
    tag: '$840',
    accent: 0xffffff,
    ctx: { amount: 840, currency:'USD', category: 'travel', location: 'foreign', isForeignCurrency: true, acceptsAmex: true, isEmpireGrocery: false, remainingCaps: {} },
  },
];

function initHeroStage() {
  const webglCanvas = document.getElementById('hero-webgl');
  try {
    heroWebGL = new WebGLCardStage(webglCanvas);
  } catch (err) {
    console.warn('WebGL Hero fallback:', err);
  }

  const pillsEl = document.getElementById('hero-scenario-pills');
  pillsEl.innerHTML = HERO_SCENARIOS.map(
    (s, idx) => `
      <button type="button" class="dock-pill ${idx === 0 ? 'is-active' : ''}" data-hero-idx="${idx}">
        <span>${s.label}</span>
        <span class="tnum">${s.tag}</span>
      </button>
    `
  ).join('');

  pillsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-hero-idx]');
    if (!btn) return;
    state.heroScenarioIndex = Number(btn.dataset.heroIdx);
    pillsEl.querySelectorAll('.dock-pill').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    updateHeroScenario(true);
  });

  document.getElementById('hero-open-palette')?.addEventListener('click', openAddCardModal);
  updateHeroScenario(false);
}

function updateHeroScenario(spin = true) {
  const scenario = HERO_SCENARIOS[state.heroScenarioIndex];
  const comp = compareWallet(DEFAULT_WALLET_IDS, scenario.ctx);
  const leader = comp.leader;

  if (heroWebGL) {
    heroWebGL.setRanking(comp.results.map((r) => r.card.id), spin, scenario.accent);
  }

  const statusEl = document.getElementById('dock-status');
  const eqEl = document.getElementById('dock-equation');
  const nameEl = document.getElementById('dock-winner-name');
  const subEl = document.getElementById('dock-winner-sub');
  const yieldEl = document.getElementById('dock-yield');

  statusEl.textContent = comp.status === 'uncertain' ? 'Likely best card' : 'Best card for this purchase';
  statusEl.className = `dock-formula-status ${comp.status === 'uncertain' ? 'is-amber' : ''}`;
  eqEl.textContent = formatRange(leader.rewardsMin,leader.rewardsMax)+' rewards · '+formatMoney(leader.fxFee)+' FX fee';
  nameEl.textContent = leader.card.name;
  subEl.textContent = comp.subline;
  yieldEl.textContent = formatRange(leader.netMin, leader.netMax);

  gsap.fromTo(yieldEl, { opacity: 0.55, y: 3 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' });
}

// ============================================================================
// PINNED 3D HARDWARE CARD INSPECTION
// ============================================================================

const DISSECT_LAYERS = [
  '1. Store category rules',
  '2. Foreign currency fees',
  '3. Monthly and annual caps',
  '4. Card protections',
];

function initDissectionAct() {
  const canvas = document.getElementById('dissect-webgl');
  try {
    teardownWebGL = new WebGLTeardownCard(canvas);
  } catch (err) {
    console.warn('WebGL Dissect fallback:', err);
  }

  const section = document.getElementById('dissect');
  const steps = document.querySelectorAll('.dissect-step');
  const angleEl = document.getElementById('dissect-angle-readout');
  const layerEl = document.getElementById('dissect-layer-label');
  const barEl = document.getElementById('dissect-progress-bar');

  function applyProgress(p) {
    if (teardownWebGL) teardownWebGL.setProgress(p);
    if (angleEl) angleEl.textContent = `${String(Math.round(p * 360)).padStart(3, '0')}°`;
    if (barEl) barEl.style.width = `${(p * 100).toFixed(1)}%`;

    const stepIdx = Math.min(3, Math.floor(p * 4));
    if (layerEl) layerEl.textContent = DISSECT_LAYERS[stepIdx];
    steps.forEach((s, i) => s.classList.toggle('is-active', i === stepIdx));
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    onUpdate: (self) => applyProgress(self.progress),
  });

  steps.forEach((step, idx) => {
    step.addEventListener('click', () => applyProgress(idx * 0.28 + 0.08));
  });
}

// ============================================================================
// FX PARTICLE STREAM + ACCOUNTING TABLE + SPEND-CAP CALIPER
// ============================================================================

function initPhysicsTheater() {
  const streamCanvas = document.getElementById('fx-stream-canvas');
  if (streamCanvas) fxStream = new FXStreamCanvas(streamCanvas);

  const slider = document.getElementById('fx-amount-slider');
  const toggleGroup = document.getElementById('fx-currency-toggle');

  slider?.addEventListener('input', () => {
    state.fxLab.amount = Number(slider.value);
    renderFxLab();
  });

  toggleGroup?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-fx]');
    if (!btn) return;
    state.fxLab.isForeign = btn.dataset.fx === 'true';
    toggleGroup.querySelectorAll('button').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderFxLab();
  });

  renderFxLab();

  const cPills = document.getElementById('caliper-mode-pills');
  const cSlider = document.getElementById('caliper-slider');

  cPills?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]');
    if (!btn) return;
    state.caliper.mode = btn.dataset.mode;
    if (state.caliper.mode === 'tie') state.caliper.capValue = 100;
    if (state.caliper.mode === 'full') state.caliper.capValue = 400;
    if (state.caliper.mode === 'zero') state.caliper.capValue = 0;
    cSlider.value = String(state.caliper.capValue);
    cPills.querySelectorAll('button').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderCaliperDemo();
  });

  cSlider?.addEventListener('input', () => {
    state.caliper.mode = 'custom';
    state.caliper.capValue = Number(cSlider.value);
    cPills.querySelectorAll('button').forEach((b) => b.classList.remove('is-active'));
    renderCaliperDemo();
  });

  renderCaliperDemo();
}

function renderFxLab() {
  const { amount, isForeign } = state.fxLab;
  const amountLabel = document.getElementById('fx-amount-label');
  const rowsEl = document.getElementById('fx-rows');
  const calloutEl = document.getElementById('fx-insight-callout');
  if (!rowsEl) return;

  amountLabel.textContent = `$${amount.toLocaleString('en-CA')}`;
  if (fxStream) fxStream.setState(amount, isForeign);

  const activeWallet = state.wallet.length > 0 ? state.wallet : DEFAULT_WALLET_IDS;
  const comp = compareWallet(activeWallet, {
    ...settings.input(),rogersPurchase:false,currency:isForeign?'USD':'CAD',amount,
    category: 'electronics',
    location: isForeign ? 'foreign' : 'canada',
    isForeignCurrency: isForeign,
    acceptsAmex: true,
    isEmpireGrocery: false,
    remainingCaps: {},
  });

  rowsEl.innerHTML = comp.results
    .map((r) => {
      const effRate = amount > 0 ? (r.netMax / amount) * 100 : 0;
      const rateCls = effRate > 0.01 ? 'rate-tag--pos' : effRate < -0.01 ? 'rate-tag--neg' : 'rate-tag--zero';
      const rateStr = r.uncertain?'Cap dependent':`${effRate > 0 ? '+' : ''}${effRate.toFixed(2)}% net`;
      const netColor = r.netMax > 0.005 ? 'var(--gain)' : r.netMax < -0.005 ? 'var(--loss)' : 'var(--ink-muted)';

      return `
        <div class="acct-row ${r.uncertain?'has-range':''}">
          <div class="acct-card-cell">
            <div style="width:76px; flex-shrink:0;">
              ${renderHardwareCard(r.card, { size: 'mini', last4: r.card.defaultLast4, interactive: false })}
            </div>
            <div style="min-width:0;">
              <div style="font-weight:600; font-size:14.5px; color:var(--ink);">${r.card.name}</div>
              <div style="font-size:12px; color:var(--ink-muted); margin-top:2px;">
                ${r.specialNote || (r.fxFee > 0 ? (r.card.fxFeeRate*100).toFixed(1)+'% foreign fee applies' : r.card.fxFeeRate === 0 ? 'No foreign transaction fee' : 'Billed in Canadian dollars')}
              </div>
            </div>
          </div>

          <div class="acct-num" style="color:${r.rewardsMax > 0 ? 'var(--ink)' : 'var(--ink-muted)'};">
            ${r.rewardsMax > 0 ? '+' + formatRange(r.rewardsMin,r.rewardsMax) : '$0.00'}
          </div>

          <div class="acct-num" style="color:${r.fxFee > 0 ? 'var(--loss)' : 'var(--ink-muted)'};">
            ${r.fxFee > 0 ? '−' + formatMoney(r.fxFee) : 'Waived'}
          </div>

          <div class="acct-net-cell">
            <span class="acct-net-val" style="color:${netColor};">${formatRange(r.netMin,r.netMax)}</span>
            <span class="rate-tag ${rateCls}">${rateStr}</span>
          </div>
        </div>
      `;
    })
    .join('');

  const topCard = comp.results[0];
  if(topCard){
    const prefix=isForeign?'USD purchase, amount shown in CAD':'CAD purchase, no currency conversion';
    const label=comp.status==='tie'?'Tied for first':comp.status==='uncertain'?'Highest potential return':'Top estimate';
    calloutEl.textContent=prefix+'. '+label+' · '+topCard.card.name+' '+formatRange(topCard.netMin,topCard.netMax)+'.';
  }
}

function renderCaliperDemo() {
  const cardsEl = document.getElementById('caliper-cards');
  const verdictLine = document.getElementById('caliper-verdict-line');
  const readout = document.getElementById('caliper-cap-readout');
  if (!cardsEl) return;

  const isUnknown = state.caliper.mode === 'unknown';
  readout.textContent = isUnknown ? 'Unknown ($500 max)' : `$${state.caliper.capValue} left`;

  const comp = compareWallet(['bmo-cashback-we', 'td-cashback-vi'], {
    amount: 200,
    category: 'groceries',
    location: 'canada',
    isForeignCurrency: false,
    acceptsAmex: true,
    isEmpireGrocery: false,
    remainingCaps: {
      'bmo-cashback-we': isUnknown ? null : state.caliper.capValue,
      'td-cashback-vi': 1000,
    },
  });

  const badgeColor = comp.status === 'tie' ? 'var(--amber)' : comp.status === 'uncertain' ? 'var(--amber)' : 'var(--gain)';
  verdictLine.innerHTML = `
    <span style="font-size:13px; font-weight:600; color:${badgeColor};">${comp.headline}</span>
    <span style="font-size:12.5px; color:var(--ink-muted);">${comp.subline}</span>
  `;

  animateFLIP(cardsEl, () => {
    cardsEl.innerHTML = comp.results
      .map((r, idx) => {
        const isTie = comp.status === 'tie';
        const valColor = isTie ? 'var(--amber)' : idx === 0 ? 'var(--gain)' : 'var(--ink)';

        return `
          <div class="caliper-row ${isTie ? 'is-tie' : idx === 0 ? 'is-leader' : ''}" data-flip-id="${r.card.id}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
              <div>
                <div style="font-size:11.5px; font-weight:600; color:${isTie ? 'var(--amber)' : idx === 0 ? 'var(--gain)' : 'var(--ink-muted)'};">${r.badge}</div>
                <div style="font-weight:600; font-size:15.5px; margin-top:2px; color:var(--ink);">${r.card.name}</div>
              </div>
              <div class="tnum" style="font-size:21px; font-weight:700; letter-spacing:-0.025em; color:${valColor};">${formatRange(r.netMin, r.netMax)}</div>
            </div>

            ${renderTufteCaliper({ minVal: r.netMin, maxVal: r.netMax, domainMin: 0, domainMax: 10, isTie })}

            <div class="mono" style="font-size:11.5px; color:var(--ink-muted); margin-top:8px;">${r.formula}</div>
          </div>
        `;
      })
      .join('');
  });
}

// ============================================================================
// LIVE COMPARISON WORKBENCH
// ============================================================================

const CAT_ICONS = {
  groceries: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  dining: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  electronics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
  travel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/></svg>',
  transit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/></svg>',
  gas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h12"/><path d="M4 9h10"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.9a2 2 0 0 0-.6-1.4L18 5"/></svg>',
  ev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>',
  pharmacy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  warehouse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  streaming: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>',
  recurring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  entertainment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>',
  online: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
};

const settings=CardSettings.panel(document.getElementById('bonus'));
function initStudioOS() {
  document.getElementById('bonus').addEventListener('input',()=>{renderDynamicCapInputs();renderCompareResults();renderFxLab()});
  document.getElementById('ws-usd').addEventListener('change',()=>{renderDynamicCapInputs();renderCompareResults()});
  document.querySelectorAll('[data-ws-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchWsTab(btn.dataset.wsTab));
  });

  const amtInput = document.getElementById('ws-amount');
  const amtSlider = document.getElementById('ws-amount-slider');
  const presetWrap = document.getElementById('ws-amount-presets');

  function syncAmountUI(val) {
    state.compare.amount = Math.max(0, Number(val) || 0);
    if (amtInput && Number(amtInput.value) !== state.compare.amount) amtInput.value = String(state.compare.amount);
    if (amtSlider) amtSlider.value = String(Math.min(3000, Math.max(25, state.compare.amount)));
    presetWrap?.querySelectorAll('.preset-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.amt) === state.compare.amount);
    });
  }

  amtInput?.addEventListener('input', () => {
    syncAmountUI(amtInput.value);
    renderCompareResults();
  });

  amtSlider?.addEventListener('input', () => {
    syncAmountUI(amtSlider.value);
    renderCompareResults();
  });

  presetWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-btn');
    if (!btn) return;
    syncAmountUI(btn.dataset.amt);
    renderCompareResults(true);
  });

  const catGrid = document.getElementById('ws-category-grid');
  document.getElementById('ws-category-count').textContent = CATEGORIES.length + ' categories';
  catGrid.innerHTML = CATEGORIES.map(
    (c) => `<button type="button" class="mcc-btn ${c.id === state.compare.category ? 'is-active' : ''}" data-cat-id="${c.id}">${CAT_ICONS[c.id] || ''}<span>${c.label}</span></button>`
  ).join('');

  catGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat-id]');
    if (!btn) return;
    settings.clearPurchase();state.compare.isEmpireGrocery=false;document.getElementById('ws-empire-toggle').checked=false;state.compare.category = btn.dataset.catId; state.compare.remainingCaps = {};
    catGrid.querySelectorAll('.mcc-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderDynamicCapInputs();
    renderCompareResults(true);
  });

  const locSeg = document.getElementById('ws-location-seg');
  locSeg.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-loc]');
    if (!btn) return;
    state.compare.location = btn.dataset.loc;
    locSeg.querySelectorAll('button').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    if (state.compare.location === 'foreign' && !state.compare.isForeignCurrency) {
      state.compare.isForeignCurrency = true;
      document.getElementById('ws-fx-toggle').checked = true;
    }
    renderDynamicCapInputs();
    renderCompareResults(true);
  });

  document.getElementById('ws-fx-toggle')?.addEventListener('change', (e) => {
    state.compare.isForeignCurrency = e.target.checked;renderDynamicCapInputs();
    renderCompareResults(true);
  });

  const capsToggle = document.getElementById('ws-caps-toggle');
  const capsBody = document.getElementById('ws-caps-body');
  const capsChev = document.getElementById('ws-caps-chevron');
  capsToggle?.addEventListener('click', () => {
    const collapsed = capsBody.classList.toggle('is-collapsed');
    capsToggle.setAttribute('aria-expanded', String(!collapsed));
    capsChev.textContent = collapsed ? 'Show' : 'Hide';
  });

  document.getElementById('ws-amex-toggle')?.addEventListener('change', (e) => {
    state.compare.acceptsAmex = e.target.checked;
    renderCompareResults(true);
  });

  document.getElementById('ws-empire-toggle')?.addEventListener('change', (e) => {
    state.compare.isEmpireGrocery = e.target.checked;renderDynamicCapInputs();
    renderCompareResults(true);
  });

  document.getElementById('ws-add-card-btn')?.addEventListener('click', openAddCardModal);
  document.getElementById('ws-wallet-add-btn')?.addEventListener('click', openAddCardModal);

  document.getElementById('ws-switch-own-btn')?.addEventListener('click', () => {
    if (state.isDemoWallet) {
      state.isDemoWallet = false;
      state.wallet = [];
      persistWallet();
      logActivity('Started custom wallet', 'Cleared sample cards to pick your own');
      syncAllWalletViews();
      openAddCardModal();
      showToast('Sample cards cleared. Pick your own cards.');
    } else {
      restoreSampleWallet();
    }
  });

  // Wire the focused Apple-style iPhone 16 Pro App Showcase
  advisorMod = createAdvisorStore(state, {
    onSync: () => renderAdvisorModules(),
    toast: (msg) => showToast(msg),
  });

  syncAllWalletViews();
  renderAdvisorModules();
}

function renderAdvisorModules() {
  if (!advisorMod) return;
  advisorMod.renderShowcase(document.getElementById('iphone-showcase-root'));
}

function switchWsTab(tabId) {
  state.activeWsTab = tabId;
  document.querySelectorAll('[data-ws-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.wsTab === tabId));
  document.querySelectorAll('[data-ws-pane]').forEach((p) => p.classList.toggle('is-active', p.dataset.wsPane === tabId));
}

function renderDynamicCapInputs() {
  const empireRow = document.getElementById('ws-empire-row');
  const dynCaps = document.getElementById('ws-dynamic-caps');
  if (!dynCaps) return;

  settings.update(state.wallet.map(w=>getCardById(w.cardId).product),state.compare.isForeignCurrency);
  const usd=document.getElementById('ws-usd');
  usd.parentElement.hidden=!state.compare.isForeignCurrency;
  if(!state.compare.isForeignCurrency)usd.checked=false;
  Object.assign(state.compare,settings.input(),{currency:usd.checked?'USD':state.compare.isForeignCurrency?'other':'CAD'});
  const isGrocery = state.compare.category === 'groceries';
  const hasScotia = state.wallet.some((w) => w.cardId === 'scotia-passport-vi'||w.cardId==='scotia-gold-amex-ca');
  empireRow.style.display = isGrocery && hasScotia && state.compare.location === 'canada' ? 'flex' : 'none';

  const capped = state.wallet
    .map((w) => getCardById(w.cardId))
    .filter(Boolean)
    .map((card) => {
      const cap=evaluateCard(card,{...state.compare,amount:1}).capInfo;
      return cap ? {card,cap:{...cap,defaultMax:cap.amount}} : null;
    })
    .filter(Boolean);

  dynCaps.innerHTML = capped
    .map(({ card, cap }) => {
      const val = state.compare.remainingCaps[card.id] ?? '';
      return `
        <div class="cap-input-row">
          <div>
            <div style="font-size:13px; font-weight:600;">${card.shortName}</div>
            <div style="font-size:11.5px; color:var(--ink-muted);">${cap.period} (max $${cap.defaultMax.toLocaleString('en-CA')})</div>
          </div>
          <input type="number" class="cap-input-field" data-cap-card="${card.id}" placeholder="Unknown" value="${val}" min="0" step="0.01" max="${cap.defaultMax}" />
        </div>
      `;
    })
    .join('');

  dynCaps.querySelectorAll('[data-cap-card]').forEach((inp) => {
    inp.addEventListener('input', () => {
      state.compare.remainingCaps[inp.dataset.capCard] = inp.value === '' ? null : Number(inp.value);
      renderCompareResults();
    });
  });
}

function renderCompareResults(shouldLog = false) {
  const bannerEl = document.getElementById('ws-verdict-banner');
  const listEl = document.getElementById('ws-result-list');
  if (!bannerEl || !listEl) return;

  if (state.wallet.length === 0) {
    bannerEl.innerHTML = `
      <div>
        <div style="font-size:12px; color:var(--ink-muted); font-weight:600;">Empty wallet</div>
        <h3 style="margin:4px 0 0; font-size:20px; font-weight:600;">Add your first Canadian card</h3>
      </div>
      <button type="button" class="mag-btn mag-btn--primary mag-btn--sm" id="empty-add-btn">+ Add card</button>
    `;
    document.getElementById('empty-add-btn')?.addEventListener('click', openAddCardModal);
    listEl.innerHTML = '';
    renderAdvisorPane(null);
    return;
  }

  if(!(state.compare.amount>0&&state.compare.amount<=100000)){
    bannerEl.textContent='Enter a purchase amount between $0.01 and $100,000.';listEl.replaceChildren();renderAdvisorPane(null);return;
  }
  const comp = compareWallet(state.wallet, state.compare);
  const catObj = CATEGORIES.find((c) => c.id === state.compare.category);

  if (shouldLog && comp.leader) {
    logActivity(
      `Compared ${formatMoney(state.compare.amount)} on ${catObj?.short || state.compare.category}`,
      `Winner: ${comp.leader.card.shortName} (${formatRange(comp.leader.netMin, comp.leader.netMax)})`
    );
  }

  if (comp.leader) {
    bannerEl.innerHTML = `
      <div>
        <div style="font-size:12px; font-weight:600; color:${comp.status === 'uncertain' || comp.status === 'tie' ? '#FBBF24' : '#4ADE80'};">${comp.headline}</div>
        <h3 style="margin:4px 0 4px; font-size:21px; font-weight:700; letter-spacing:-0.02em; color:#FFFFFF;">${comp.leader.card.name}</h3>
        <div style="font-size:13px; color:rgba(255,255,255,0.68); margin-bottom:12px;">${comp.subline}</div>
        <div class="tnum" style="font-size:34px; font-weight:700; letter-spacing:-0.03em; color:#4ADE80; line-height:1;">${formatRange(comp.leader.netMin, comp.leader.netMax)}</div>
      </div>
      <div class="verdict-3d-wrap" data-inspect-winner="${comp.leader.card.id}" style="cursor:pointer;">
        ${renderHardwareCard(comp.leader.card, { size: 'catalogue', last4: comp.leader.last4 })}
      </div>
    `;
    attachCardTilt(bannerEl);
    bannerEl.querySelector('[data-inspect-winner]')?.addEventListener('click', () => openCardDrawer(comp.leader.card.id));
    gsap.fromTo(bannerEl.querySelector('.verdict-3d-wrap'), { y: 6, scale: 0.96 }, { y: 0, scale: 1, duration: 0.36, ease: 'power3.out' });
  } else {
    bannerEl.innerHTML = `
      <div>
        <div style="font-size:12px; color:#F87171; font-weight:600;">No accepted card</div>
        <h3 style="margin:4px 0 0; font-size:20px; font-weight:600; color:#FFFFFF;">Turn on Amex acceptance or add a Visa or Mastercard</h3>
      </div>
    `;
  }

  animateFLIP(listEl, () => {
    listEl.innerHTML = comp.results
      .map((r, idx) => {
        const isExpanded = state.expandedResultIds.has(r.card.id);
        const amtColor = !r.accepted || Math.abs(r.netMax) < 0.005 ? 'var(--ink-muted)' : r.netMax < 0 ? 'var(--loss)' : 'var(--gain)';
        const breakdown = !r.accepted
          ? r.reason
          : state.compare.isForeignCurrency
          ? `${formatRange(r.rewardsMin, r.rewardsMax)} rewards minus ${formatMoney(r.fxFee)} foreign fee`
          : `${formatRange(r.rewardsMin, r.rewardsMax)} rewards in CAD`;

        const rateLabel = !r.accepted
          ? 'Not accepted'
          : r.uncertain
          ? `${r.effectiveRateMin.toFixed(1)}%–${r.effectiveRateMax.toFixed(1)}% back`
          : `${r.effectiveRateMax > 0 ? '+' : ''}${r.effectiveRateMax.toFixed(1)}% net`;
        const rateCls = !r.accepted || Math.abs(r.netMax) < 0.005 ? 'rate-tag--zero' : r.netMax < 0 ? 'rate-tag--neg' : 'rate-tag--pos';

        return `
          <article class="studio-result-row ${idx === 0 && r.accepted ? 'is-top' : ''} ${!r.accepted ? 'is-excluded' : ''}" data-flip-id="${r.card.id}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:14px;">
              <div style="display:flex; align-items:center; gap:14px; min-width:0;">
                <div style="width:84px; flex-shrink:0;">
                  ${renderHardwareCard(r.card, { size: 'mini', last4: r.last4, interactive: false })}
                </div>
                <div style="min-width:0;">
                  <div style="font-size:11.5px; font-weight:600; color:${idx === 0 && r.accepted ? 'var(--gain)' : 'var(--ink-muted)'};">${r.badge}</div>
                  <div style="font-size:15.5px; font-weight:600; letter-spacing:-0.015em; color:var(--ink);">${r.card.name}</div>
                  <div style="font-size:12.5px; color:var(--ink-muted);">${breakdown}</div>
                </div>
              </div>
              <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                <div class="tnum" style="font-size:21px; font-weight:700; letter-spacing:-0.025em; color:${amtColor}; white-space:nowrap;">${r.accepted ? formatRange(r.netMin, r.netMax) : 'N/A'}</div>
                <span class="rate-tag ${rateCls}">${rateLabel}</span>
              </div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; color:var(--ink-muted); margin-top:12px; padding-top:10px; border-top:1px solid var(--line);">
              <span>${r.applicableProtections.length > 0 ? `${r.applicableProtections.length} protection${r.applicableProtections.length > 1 ? 's' : ''} may apply` : 'Standard card terms'}</span>
              <div style="display:flex; gap:14px;">
                <button type="button" style="border:none; background:none; font-size:12.5px; font-weight:600; color:var(--ink);" data-inspect-card="${r.card.id}">Card details</button>
                <button type="button" style="border:none; background:none; font-size:12.5px; font-weight:600; color:var(--gain);" data-toggle-detail="${r.card.id}">${isExpanded ? 'Hide math' : 'Show math'}</button>
              </div>
            </div>

            ${
              isExpanded
                ? `
              <div style="margin-top:12px; padding:14px; border-radius:10px; background:var(--bg-soft); border:1px solid var(--line); display:flex; flex-direction:column; gap:10px;">
                <div class="mono" style="font-size:12px; color:var(--ink); background:#FFFFFF; padding:10px 12px; border-radius:8px; border:1px solid var(--line);">${r.formula}</div>
                ${
                  r.applicableProtections.length > 0
                    ? `<div style="display:flex; flex-wrap:wrap; gap:6px;">${r.applicableProtections.map((p) => `<span style="font-size:11.5px; font-weight:500; padding:4px 9px; border-radius:999px; background:var(--gain-soft); color:var(--gain);">✓ ${p.label}</span>`).join('')}</div>`
                    : ''
                }
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--ink-muted);">
                  <span>Annual fee: ${r.card.annualFeeLabel}, Foreign fee: ${(r.card.fxFeeRate * 100).toFixed(1)}%</span>
                  <a href="${r.card.issuerUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--ink); font-weight:600;">${r.card.product.sourceLabel} ↗</a>
                </div>
              </div>
            `
                : ''
            }
          </article>
        `;
      })
      .join('');
  });

  listEl.querySelectorAll('[data-toggle-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleDetail;
      if (state.expandedResultIds.has(id)) state.expandedResultIds.delete(id);
      else state.expandedResultIds.add(id);
      renderCompareResults();
    });
  });

  listEl.querySelectorAll('[data-inspect-card]').forEach((btn) => {
    btn.addEventListener('click', () => openCardDrawer(btn.dataset.inspectCard));
  });

  renderAdvisorPane(comp);
}

function renderWalletPane() {
  const grid = document.getElementById('ws-wallet-grid');
  const countBadge = document.getElementById('ws-wallet-count');
  const modeBadge = document.getElementById('ws-mode-badge');
  const navStatus = document.getElementById('nav-wallet-status');
  const switchBtn = document.getElementById('ws-switch-own-btn');
  const subtitle = document.getElementById('ws-wallet-subtitle');
  if (!grid) return;

  countBadge.textContent = String(state.wallet.length);
  modeBadge.textContent = state.isDemoWallet ? 'Demo data' : 'Saved on device';
  navStatus.textContent = state.isDemoWallet ? 'Demo data' : `My wallet (${state.wallet.length})`;
  switchBtn.textContent = state.isDemoWallet ? 'Use my own cards' : 'Restore sample wallet';
  if (subtitle) {
    subtitle.textContent = state.isDemoWallet
      ? 'Explore with three sample Canadian cards, or switch to your own cards saved locally on this device.'
      : 'Your custom Canadian wallet, stored locally in this browser with no bank login.';
  }

  if (state.wallet.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:48px 20px; border-radius:16px; border:1px dashed var(--line-strong); background:var(--bg-soft);">
        <h4 style="margin:0 0 8px; font-size:19px; font-weight:600;">Add your first Canadian card</h4>
        <p style="margin:0 0 18px; color:var(--ink-muted); font-size:14px;">Pick from 33 Canadian cards. Your selection stays only on this device.</p>
        <div style="display:flex; justify-content:center; gap:10px;">
          <button type="button" class="mag-btn mag-btn--primary mag-btn--sm" id="wallet-empty-add">+ Add a card</button>
          <button type="button" class="mag-btn mag-btn--secondary mag-btn--sm" id="wallet-empty-sample">Try sample wallet</button>
        </div>
      </div>
    `;
    document.getElementById('wallet-empty-add')?.addEventListener('click', openAddCardModal);
    document.getElementById('wallet-empty-sample')?.addEventListener('click', restoreSampleWallet);
    return;
  }

  grid.innerHTML = state.wallet
    .map((item) => {
      const card = getCardById(item.cardId);
      if (!card) return '';
      const perkNames = card.protections.slice(0, 2).map((p) => p.label).join(' · ') || 'See issuer terms';
      return `
        <div style="cursor:pointer; display:flex; flex-direction:column; gap:10px;" data-wallet-card="${card.id}">
          ${renderHardwareCard(card, { size: 'wallet', last4: item.last4 })}
          <div style="padding:0 2px;">
            <div style="display:flex; justify-content:space-between; font-size:13.5px;">
              <strong style="font-weight:600;">${card.name}</strong>
              <span class="tnum" style="color:var(--ink-muted); font-size:12.5px;">${card.annualFee === 0 ? '$0/yr' : `$${card.annualFee}/yr`}</span>
            </div>
            <div style="font-size:12px; color:var(--gain); font-weight:500; margin-top:3px;">${perkNames}</div>
          </div>
        </div>
      `;
    })
    .join('');

  attachCardTilt(grid);
  grid.querySelectorAll('[data-wallet-card]').forEach((el) => {
    el.addEventListener('click', () => openCardDrawer(el.dataset.walletCard));
  });
}

function renderAdvisorPane(comp) {
  const el = document.getElementById('ws-advisor-content');
  if (!el) return;
  if (!comp || !comp.leader) {
    el.innerHTML = `<p style="color:var(--ink-muted);">Run a comparison with at least one eligible card to view a summary.</p>`;
    return;
  }
  const l = comp.leader;
  el.innerHTML = `
    <div style="display:grid; grid-template-columns:1.15fr 0.85fr; gap:36px; align-items:center;">
      <div>
        <div style="font-size:12.5px; color:var(--gain); font-weight:600;">${comp.headline} · ${formatMoney(state.compare.amount)}</div>
        <h3 style="margin:6px 0 8px; font-size:30px; font-weight:700; letter-spacing:-0.03em;">${l.card.name}</h3>
        <p style="margin:0 0 20px; color:var(--ink-secondary);">${comp.subline}</p>
        <div style="border-radius:14px; overflow:hidden; border:1px solid var(--line-strong); margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; padding:13px 16px; border-bottom:1px solid var(--line);">
            <span>Estimated rewards</span><span class="tnum" style="font-weight:600;">${formatRange(l.rewardsMin, l.rewardsMax)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:13px 16px; border-bottom:1px solid var(--line);">
            <span>Foreign transaction fee</span><span class="tnum" style="font-weight:600; color:${l.fxFee > 0 ? 'var(--loss)' : 'inherit'};">${l.fxFee > 0 ? '−' + formatMoney(l.fxFee) : '$0.00'}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:14px 16px; background:var(--bg-soft); font-weight:700;">
            <span>Net estimated return</span><span class="tnum" style="font-size:19px; color:var(--gain);">${formatRange(l.netMin, l.netMax)}</span>
          </div>
        </div>
        <div class="mono" style="font-size:12px; padding:10px 13px; border-radius:8px; background:var(--bg-soft); border:1px solid var(--line); margin-bottom:18px;">${l.formula}</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="mag-btn mag-btn--primary mag-btn--sm" id="adv-back">Back to full comparison</button>
          <a href="${l.card.issuerUrl}" target="_blank" rel="noopener noreferrer" class="mag-btn mag-btn--secondary mag-btn--sm">Issuer terms ↗</a>
        </div>
      </div>
      <div style="max-width:350px; width:100%; margin:0 auto;">
        ${renderHardwareCard(l.card, { size: 'wallet', last4: l.last4 })}
      </div>
    </div>
  `;
  attachCardTilt(el);
  document.getElementById('adv-back')?.addEventListener('click', () => switchWsTab('compare'));
}

function renderBenefitsPane() {
  const grid = document.getElementById('ws-benefits-grid');
  if (!grid) return;
  if (state.wallet.length === 0) {
    grid.innerHTML = `<p style="color:var(--ink-muted);">Add cards to your wallet to view their protections and benefits.</p>`;
    return;
  }
  grid.innerHTML = state.wallet
    .map((item) => {
      const card = getCardById(item.cardId);
      if (!card) return '';
      return `
        <div style="border-radius:16px; border:1px solid var(--line); padding:22px; background:var(--bg-soft); display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-size:12px; color:var(--ink-muted); font-weight:500;">${card.issuer}</div>
              <h4 style="margin:2px 0 0; font-size:16.5px; font-weight:600;">${card.name}</h4>
            </div>
            <span class="tnum" style="font-size:12.5px; font-weight:600;">${card.annualFee === 0 ? '$0/yr' : `$${card.annualFee}/yr`}</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px; font-size:13px;">
            ${
              card.protections.length > 0
                ? card.protections.map((p) => `<div><strong style="color:var(--gain); font-weight:600;">✓ ${p.label}</strong><div style="font-size:12px; color:var(--ink-secondary); margin-top:1px;">${p.detail}</div></div>`).join('')
                : `<div style="color:var(--ink-muted);">Check the issuer’s certificate for any coverage.</div>`
            }
          </div>
          <button type="button" style="margin-top:auto; align-self:flex-start; border:none; background:none; padding:0; font-size:12.5px; font-weight:600; color:var(--ink);" data-benefit-inspect="${card.id}">View full conditions →</button>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-benefit-inspect]').forEach((b) => {
    b.addEventListener('click', () => openCardDrawer(b.dataset.benefitInspect));
  });
}

function renderActivityPane() {
  const list = document.getElementById('ws-activity-list');
  if (!list) return;
  if (state.activity.length === 0) {
    list.innerHTML = `<div style="padding:24px; border-radius:12px; color:var(--ink-muted); border:1px solid var(--line);">No session activity recorded yet.</div>`;
    return;
  }
  list.innerHTML = state.activity
    .map(
      (a) => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:13px 16px; border-radius:12px; border:1px solid var(--line); background:var(--bg-soft);">
        <div>
          <div style="font-weight:600; font-size:13.5px;">${a.title}</div>
          <div style="font-size:12.5px; color:var(--ink-muted);">${a.detail}</div>
        </div>
        <span class="tnum" style="font-size:12px; color:var(--ink-muted);">${a.time}</span>
      </div>
    `
    )
    .join('');
}

function syncAllWalletViews() {
  renderWalletPane();
  renderDynamicCapInputs();
  renderCompareResults();
  renderFxLab();
  renderBenefitsPane();
  renderCatalogueRibbon();
  renderAdvisorModules();
}

// ============================================================================
// BELOVED 33-CARD VAULT RIBBON (UNIFIED LIGHT GALLERY)
// ============================================================================

function initVaultRibbon() {
  const filterWrap = document.getElementById('catalogue-issuer-filters');
  const searchInput = document.getElementById('catalogue-search');
  const ribbon = document.getElementById('catalogue-grid');
  if (!filterWrap || !ribbon) return;

  const issuers = ['All', 'American Express', 'Scotiabank', 'Wealthsimple', 'BMO', 'TD', 'CIBC', 'RBC', 'Desjardins', 'Simplii Financial', 'Home Trust', 'National Bank'];

  filterWrap.innerHTML = issuers
    .map(
      (iss) =>
        `<button type="button" class="vault-filter-btn ${iss === 'All' ? 'is-active' : ''}" data-issuer="${iss}">${iss === 'American Express' ? 'Amex' : iss === 'Simplii Financial' ? 'Simplii' : iss}</button>`
    )
    .join('');

  filterWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-issuer]');
    if (!btn) return;
    state.catalogueIssuer = btn.dataset.issuer;
    filterWrap.querySelectorAll('.vault-filter-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderCatalogueRibbon();
  });

  searchInput?.addEventListener('input', () => {
    state.catalogueQuery = searchInput.value.trim().toLowerCase();
    renderCatalogueRibbon();
  });

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  ribbon.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    isDown = true;
    ribbon.classList.add('is-dragging');
    startX = e.pageX - ribbon.offsetLeft;
    scrollLeft = ribbon.scrollLeft;
  });

  window.addEventListener('pointerup', () => {
    isDown = false;
    ribbon.classList.remove('is-dragging');
  });

  ribbon.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - ribbon.offsetLeft;
    ribbon.scrollLeft = scrollLeft - (x - startX) * 1.45;
  });

  renderCatalogueRibbon();
}

function renderCatalogueRibbon() {
  const ribbon = document.getElementById('catalogue-grid');
  if (!ribbon) return;

  const inWalletIds = new Set(state.wallet.map((w) => w.cardId));
  const filtered = CARDS.filter((c) => {
    if (state.catalogueIssuer !== 'All' && c.issuer !== state.catalogueIssuer) return false;
    if (state.catalogueQuery) {
      return `${c.name} ${c.issuer} ${c.networkLabel}`.toLowerCase().includes(state.catalogueQuery);
    }
    return true;
  });

  if (filtered.length === 0) {
    ribbon.innerHTML = `<div style="padding:40px; color:var(--ink-muted);">No matching Canadian cards.</div>`;
    return;
  }

  ribbon.innerHTML = filtered
    .map((card) => {
      const inW = inWalletIds.has(card.id);
      const topRule = card.rules[0];
      const highlight = card.product.rogers?'5% on eligible Rogers purchases up to the annual cap':card.product.choices?'2% on selected categories':card.id==='neo-mastercard-ca'?'Partner offers excluded':topRule
        ? `${topRule.rate}${card.currencyUnit} on ${topRule.categories.slice(0, 2).join(' and ')}`
        : `${card.baseRate}${card.currencyUnit} flat on CAD purchases`;

      return `
        <article class="vault-card-slide">
          <div style="cursor:pointer;" data-cat-inspect="${card.id}">
            ${renderHardwareCard(card, { size: 'catalogue', last4: card.defaultLast4 })}
          </div>
          <div>
            <div style="font-weight:600; font-size:15.5px; color:var(--ink);">${card.name}</div>
            <div style="font-size:12.5px; color:var(--gain); font-weight:500; margin-top:3px;">${highlight}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:14px; border-top:1px solid var(--line);">
            <span class="tnum" style="font-size:12px; color:var(--ink-muted);">${card.annualFee === 0 ? '$0/yr' : `$${card.annualFee}/yr`} · ${fxLabel(card)}</span>
            <button type="button" class="mag-btn mag-btn--sm ${inW ? 'mag-btn--secondary' : 'mag-btn--primary'}" data-cat-toggle="${card.id}">
              ${inW ? 'In wallet ✓' : '+ Add'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  attachCardTilt(ribbon);

  ribbon.querySelectorAll('[data-cat-inspect]').forEach((el) => {
    el.addEventListener('click', () => openCardDrawer(el.dataset.catInspect));
  });

  ribbon.querySelectorAll('[data-cat-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.catToggle;
      if (inWalletIds.has(id)) removeCardFromWallet(id);
      else addCardToWallet(id);
    });
  });
}

// ============================================================================
// WALLET MUTATIONS, ⌘K MODAL & CARD DETAILS DRAWER
// ============================================================================

function addCardToWallet(cardId, customLast4 = '') {
  const card = getCardById(cardId);
  if (!card) return;
  if (state.wallet.some((w) => w.cardId === cardId)) {
    showToast(`${card.shortName} is already in your wallet`);
    return;
  }
  state.isDemoWallet = false;
  const clean = (customLast4 || '').replace(/\D/g, '').slice(0, 4) || card.defaultLast4;
  state.wallet.push({ cardId, last4: clean });
  persistWallet();
  logActivity(`Added ${card.shortName}`, `Saved locally (ending ${clean})`);
  syncAllWalletViews();
  showToast(`Added ${card.shortName}`);
}

function removeCardFromWallet(cardId) {
  const card = getCardById(cardId);
  state.isDemoWallet = false;
  state.wallet = state.wallet.filter((w) => w.cardId !== cardId);
  persistWallet();
  if (card) {
    logActivity(`Removed ${card.shortName}`, 'Updated local wallet');
    showToast(`Removed ${card.shortName}`);
  }
  syncAllWalletViews();
}

function restoreSampleWallet() {
  if (!state.isDemoWallet && state.wallet.length && !confirm('Replace your cards and labels on this device with sample cards?')) return;
  state.isDemoWallet = true;
  state.wallet = DEFAULT_WALLET_IDS.map((id) => ({ cardId: id, last4: getCardById(id).defaultLast4 }));
  persistWallet();
  logActivity('Restored sample wallet', 'Cobalt, Passport Visa Infinite, and Wealthsimple Visa');
  syncAllWalletViews();
  showToast('Sample wallet restored');
}

function openAddCardModal() {
  const modal = document.getElementById('add-card-modal');
  const search = document.getElementById('palette-search');
  modal.classList.add('is-open');
  search.value = '';
  renderPaletteList('');
  setTimeout(() => search.focus(), 50);
}

function renderPaletteList(q) {
  const listEl = document.getElementById('palette-results');
  const last4Inp = document.getElementById('palette-last4');
  const query = q.trim().toLowerCase();
  const inW = new Set(state.wallet.map((w) => w.cardId));

  const matches = CARDS.filter((c) => !query || `${c.name} ${c.issuer} ${c.networkLabel}`.toLowerCase().includes(query));

  listEl.innerHTML = matches
    .map((c) => {
      const added = inW.has(c.id);
      return `
        <div class="palette-item">
          <div style="display:flex; align-items:center; gap:12px; min-width:0;">
            <div style="width:52px; flex-shrink:0;">${renderHardwareCard(c, { size: 'mini', interactive: false })}</div>
            <div style="min-width:0;">
              <div style="font-weight:600; font-size:13.5px; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${c.name}</div>
              <div class="tnum" style="font-size:11.5px; color:var(--ink-muted);">${c.annualFee === 0 ? '$0/yr' : `$${c.annualFee}/yr`} · ${fxLabel(c)}</div>
            </div>
          </div>
          <button type="button" class="mag-btn mag-btn--sm ${added ? 'mag-btn--secondary' : 'mag-btn--primary'}" data-palette-add="${c.id}" ${added ? 'disabled' : ''}>
            ${added ? 'Added ✓' : 'Add'}
          </button>
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-palette-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addCardToWallet(btn.dataset.paletteAdd, last4Inp.value);
      last4Inp.value = '';
      renderPaletteList(document.getElementById('palette-search').value);
    });
  });
}

function openCardDrawer(cardId) {
  const card = getCardById(cardId);
  if (!card) return;
  const drawer = document.getElementById('card-drawer');
  const panel = document.getElementById('card-drawer-panel');
  const entry = state.wallet.find((w) => w.cardId === cardId);

  panel.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span style="font-size:12px; color:var(--ink-muted); font-weight:500;">Terms checked ${CATALOGUE_VERIFIED_DATE}</span>
      <button type="button" class="modal-close" id="close-drawer-btn" aria-label="Close">✕</button>
    </div>

    ${renderHardwareCard(card, { size: 'wallet', last4: entry?.last4 || card.defaultLast4 })}

    <div>
      <div style="font-size:12px; color:var(--ink-muted); font-weight:500;">${card.issuer} (${card.networkLabel})</div>
      <h3 style="margin:4px 0 0; font-size:21px; font-weight:700; letter-spacing:-0.025em;">${card.name}</h3>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
      <div style="padding:12px 14px; border-radius:12px; border:1px solid var(--line); background:var(--bg-soft);">
        <div style="font-size:11.5px; color:var(--ink-muted);">Annual fee</div>
        <div class="tnum" style="font-weight:600; font-size:15px; margin-top:3px;">${card.annualFeeLabel}</div>
      </div>
      <div style="padding:12px 14px; border-radius:12px; border:1px solid var(--line); background:var(--bg-soft);">
        <div style="font-size:11.5px; color:var(--ink-muted);">Foreign fee</div>
        <div class="tnum" style="font-weight:600; font-size:15px; margin-top:3px; color:${card.fxFeeRate === 0 ? 'var(--gain)' : 'var(--ink)'};">${card.fxFeeRate === 0 ? '0% (No fee)' : `${(card.fxFeeRate * 100).toFixed(1)}%`}</div>
      </div>
    </div>

    <div>
      <div style="font-size:12.5px; font-weight:600; color:var(--ink); margin-bottom:8px;">Earning rates</div>
      <div style="display:flex; flex-direction:column; gap:7px; font-size:13px; color:var(--ink-secondary);">
        ${card.rules.map((r) => `<div style="padding:10px 12px; border-radius:10px; background:var(--bg-soft); border:1px solid var(--line);">${r.note}</div>`).join('')}
        <div style="padding:10px 12px; border-radius:10px; background:var(--bg-soft); border:1px solid var(--line);">Base earn: <strong style="color:var(--ink);">${card.baseRate}${card.currencyUnit}</strong> on all other eligible purchases.</div>
      </div>
    </div>

    ${
      card.protections.length > 0
        ? `
      <div>
        <div style="font-size:12.5px; font-weight:600; color:var(--ink); margin-bottom:8px;">Protections</div>
        <div style="display:flex; flex-direction:column; gap:9px; font-size:13px;">
          ${card.protections.map((p) => `<div><strong style="color:var(--gain); font-weight:600;">✓ ${p.label}</strong><div style="font-size:12px; color:var(--ink-secondary);">${p.detail}</div></div>`).join('')}
        </div>
      </div>
    `
        : ''
    }

    <div>
      <div style="font-size:12.5px; font-weight:600; color:var(--ink); margin-bottom:8px;">Important conditions</div><p style="font-size:12px">${card.product.sourceLabel}
      ${(card.product.references||[]).map((url,i)=>` · <a href="${url}" target="_blank" rel="noopener noreferrer">Terms ${i+1}</a>`).join('')}</p>
      <ul style="margin:0; padding-left:18px; font-size:12.5px; color:var(--ink-secondary); display:flex; flex-direction:column; gap:6px;">
        ${card.conditions.map((c) => `<li>${c}</li>`).join('')}
      </ul>
    </div>

    ${
      entry
        ? `
      <div style="padding:14px; border-radius:12px; border:1px solid var(--line); background:var(--bg-soft); display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <label for="drawer-last4" style="font-size:12.5px; color:var(--ink-secondary);">4-digit label</label>
          <div style="display:flex; gap:6px;">
            <input type="text" id="drawer-last4" maxlength="4" value="${entry.last4}" class="vault-search" style="width:76px; min-width:0; text-align:center; padding:6px; background:#FFFFFF;" />
            <button type="button" class="mag-btn mag-btn--secondary mag-btn--sm" id="drawer-save-last4">Save</button>
          </div>
        </div>
        <button type="button" class="mag-btn mag-btn--secondary mag-btn--sm" style="color:var(--loss); border-color:rgba(200,40,56,0.35);" id="drawer-remove-card">Remove from wallet</button>
      </div>
    `
        : `<button type="button" class="mag-btn mag-btn--primary" id="drawer-add-card">+ Add to my wallet</button>`
    }

    <div style="display:flex; gap:10px; margin-top:auto;">
      <button type="button" class="mag-btn mag-btn--primary" style="flex:1;" id="drawer-compare-btn">Compare this card</button>
      <a href="${card.issuerUrl}" target="_blank" rel="noopener noreferrer" class="mag-btn mag-btn--secondary">Issuer ↗</a>
    </div>
  `;

  drawer.classList.add('is-open');
  attachCardTilt(panel);

  document.getElementById('close-drawer-btn').addEventListener('click', () => drawer.classList.remove('is-open'));
  document.getElementById('drawer-add-card')?.addEventListener('click', () => {
    addCardToWallet(card.id);
    openCardDrawer(card.id);
  });
  document.getElementById('drawer-remove-card')?.addEventListener('click', () => {
    removeCardFromWallet(card.id);
    drawer.classList.remove('is-open');
  });
  document.getElementById('drawer-save-last4')?.addEventListener('click', () => {
    const val = document.getElementById('drawer-last4').value.replace(/\D/g, '').slice(0, 4);
    if (entry && val.length === 4) {
      entry.last4 = val;
      state.isDemoWallet = false;
      persistWallet();
      syncAllWalletViews();
      openCardDrawer(card.id);
      showToast(`Saved label ${val}`);
    } else {
      showToast('Enter 4 digits');
    }
  });
  document.getElementById('drawer-compare-btn').addEventListener('click', () => {
    drawer.classList.remove('is-open');
    const studioEl = document.getElementById('studio');
    if (lenisInstance) lenisInstance.scrollTo(studioEl);
    else studioEl.scrollIntoView({ behavior: 'smooth' });
    switchWsTab('compare');
  });
}

function initModalsAndShortcuts() {
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeModal)?.classList.remove('is-open'));
  });
  document.querySelectorAll('.modal-backdrop, .drawer-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) bg.classList.remove('is-open');
    });
  });

  document.getElementById('palette-search')?.addEventListener('input', (e) => renderPaletteList(e.target.value));

  const openPrivacy = () => document.getElementById('privacy-modal').classList.add('is-open');
  document.getElementById('open-privacy-nav')?.addEventListener('click', openPrivacy);
  document.getElementById('privacy-open-modal-btn')?.addEventListener('click', openPrivacy);

  document.getElementById('modal-reset-sample-btn')?.addEventListener('click', () => {
    restoreSampleWallet();
    document.getElementById('privacy-modal').classList.remove('is-open');
  });
  document.getElementById('modal-clear-wallet-btn')?.addEventListener('click', () => {
    if (!confirm('Remove all saved cards and labels from this device?')) return;
    state.isDemoWallet = false;
    state.wallet = [];
    persistWallet();
    logActivity('Cleared local wallet', 'Removed all locally saved cards');
    syncAllWalletViews();
    document.getElementById('privacy-modal').classList.remove('is-open');
    showToast('Local wallet cleared');
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openAddCardModal();
    } else if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.is-open, .drawer-backdrop.is-open').forEach((el) => el.classList.remove('is-open'));
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  hydrateWallet();
  initStudioOS();
  initVaultRibbon();
  initModalsAndShortcuts();
  await Promise.race([loadMotion(), new Promise(resolve => setTimeout(resolve, 5000))]);
  if (Lenis) initSmoothScroll();
  initHeroStage();
  initDissectionAct();
  initPhysicsTheater();
  playHeroEntrance();
});

