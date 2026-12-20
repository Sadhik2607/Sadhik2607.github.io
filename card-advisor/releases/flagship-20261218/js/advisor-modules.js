// Card Advisor Canada — Interactive iPhone 16 Pro App Showcase Engine
// One clear focal point at a time: elevated dark-mode iPhone prototype paired with a minimal
// 5-chapter story rail (Advisor, Wallet, Trips, Claims, Audit) with zero text clutter.

import { getCardById } from './catalogue.js?v=wave1';
import { formatMoney } from './engine.js?v=wave1';
import { renderHardwareCard } from './cards3d.js';

export function createAdvisorStore(appState, callbacks) {
  const store = {
    mobileTab: 'advisor', // 'advisor' | 'wallet' | 'trips' | 'claims' | 'audit'
    selectedWalletCardId: 'all', // 'all' or specific cardId

    transactions: [
      {
        id: 'tx-iphone',
        merchant: 'Apple Store',
        item: 'iPhone 16 Pro',
        amount: 1499,
        date: 'Nov 30',
        daysAgo: 18,
        cardId: 'amex-cobalt',
      },
      {
        id: 'tx-flight',
        merchant: 'Air Canada',
        item: 'YYZ to LHR (AC 854)',
        amount: 1180,
        date: 'Dec 9',
        daysAgo: 9,
        cardId: 'scotia-passport-vi',
      },
    ],

    benefits: [
      {
        id: 'ben-lounge',
        cardId: 'scotia-passport-vi',
        title: 'Airport Lounges',
        sub: '6 annual passes · Visa Companion',
        status: 'not_activated',
      },
      {
        id: 'ben-mobile',
        cardId: 'amex-cobalt',
        title: 'Mobile Device Protection',
        sub: 'Up to $1,000 · $50 deductible',
        status: 'active',
      },
      {
        id: 'ben-delay',
        cardId: 'scotia-passport-vi',
        title: 'Flight Delay Coverage',
        sub: 'Up to $500 after 4h delay',
        status: 'active',
      },
      {
        id: 'ben-purchase',
        cardId: 'wealthsimple-vi',
        title: 'Purchase Security',
        sub: '90 days + 1 yr warranty',
        status: 'active',
      },
    ],

    trip: {
      origin: 'YYZ',
      originCity: 'Toronto',
      dest: 'LHR',
      destCity: 'London',
      flight: 'AC 854',
      date: 'Dec 22',
      gate: 'E74',
      cardId: 'scotia-passport-vi',
      status: 'on_time', // 'on_time' | 'delayed'
    },

    claim: {
      txId: 'tx-iphone',
      quotedAmount: 389,
      deductible: 50,
      evidence: [
        { name: 'Apple_Receipt.pdf', verified: true },
        { name: 'Genius_Quote_389.pdf', verified: true },
      ],
      status: 'draft', // 'draft' | 'prepared'
    },

    tasks: [
      { title: 'Sample policies loaded', status: 'completed', progress: 100 },
    ],

    audit: [
      { time: 'Now', tag: 'System', title: 'Local wallet loaded', outcome: '3 cards' },
    ],

    chat: [
      {
        id: 'msg-1',
        role: 'assistant',
        text: 'Ask about any damaged purchase, delayed flight, or card perk. This preview uses sample policies.',
        card: {
          status: 'eligible',
          tag: '3 Cards Tracked',
          title: '1 perk ready to activate',
          body: '6 Passport Visa airport lounge passes need one-time enrollment.',
        },
      },
    ],
  };

  function nowTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addAudit(tag, title, outcome) {
    store.audit.unshift({ time: nowTime(), tag, title, outcome });
    if (store.audit.length > 16) store.audit.pop();
    callbacks.onSync();
  }

  function spawnTask(title, doneCb) {
    const task = { title, status: 'running', progress: 30 };
    store.tasks.unshift(task);
    callbacks.onSync();
    setTimeout(() => {
      task.progress = 100;
      task.status = 'completed';
      if (doneCb) doneCb();
      callbacks.onSync();
    }, 680);
  }

  function handlePrompt(raw) {
    const text = raw.trim().slice(0, 300);
    if (/(?:[0-9][ .-]*){9}/.test(text)) return callbacks.toast('Use a sample question without personal numbers.');
    if (!text) return;

    store.mobileTab = 'advisor';
    store.chat.push({ id: `u-${Date.now()}`, role: 'user', text: text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') });
    const q = text.toLowerCase();

    if (q.includes('iphone') || q.includes('screen') || q.includes('crack')) {
      store.chat.push({
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: 'Matched your Nov 30 Apple Store purchase ($1,499 on Amex Cobalt).',
        card: {
          status: 'eligible',
          tag: 'May apply · $339 est.',
          title: 'Mobile Device Protection',
          body: 'Within 2-year window. $389 repair minus $50 deductible.',
        },
        gate: {
          id: `g-${Date.now()}`,
          title: 'Prefill claim packet?',
          approveLabel: 'Prefill claim',
          action: 'prefill_phone',
          resolved: null,
        },
      });
      addAudit('Check', 'iPhone 16 Pro damage', 'May apply');
    } else if (q.includes('flight') || q.includes('delay') || q.includes('ac')) {
      store.trip.status = 'delayed';
      store.chat.push({
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: 'AC 854 is delayed 4h 20m. Your Passport Visa Infinite covers up to $500.',
        card: {
          status: 'urgent',
          tag: 'Disruption Alert',
          title: 'Flight Delay Coverage',
          body: 'Meals and hotel may qualify. Keep airline notice and receipts.',
        },
        gate: {
          id: `g-${Date.now()}`,
          title: 'Start delay claim?',
          approveLabel: 'Open claim',
          action: 'prefill_flight',
          resolved: null,
        },
      });
      addAudit('Trip', 'AC 854 delay detected', '$500 limit');
    } else if (q.includes('lounge') || q.includes('activate')) {
      const ben = store.benefits.find((b) => b.id === 'ben-lounge');
      const active = ben?.status === 'activated';
      store.chat.push({
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: active
          ? 'Your 6 airport lounge passes are already active.'
          : 'Your Passport Visa includes 6 complimentary airport lounge visits per year.',
        card: {
          status: active ? 'eligible' : 'potential',
          tag: active ? 'Active' : 'Consent Needed',
          title: 'Visa Airport Companion',
          body: active ? '6 of 6 passes ready for Toronto YYZ.' : 'One-time enrollment required before departure.',
        },
        gate: active
          ? null
          : {
              id: `g-${Date.now()}`,
              title: 'Approve enrollment?',
              approveLabel: 'Activate now',
              action: 'activate_lounge',
              resolved: null,
            },
      });
      addAudit('Benefit', 'Passport lounge check', active ? 'Active' : 'Needs consent');
    } else {
      store.chat.push({
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: 'Was this item paid in full on a wallet card within the last 90 days?',
        card: {
          status: 'potential',
          tag: 'More Info Needed',
          title: 'Need card and date',
          body: 'Share the item or card so I can verify your exact coverage window.',
        },
      });
      addAudit('Advisor', 'Requested purchase date', 'Pending');
    }

    callbacks.onSync();
  }

  function resolveGate(gateId, ok) {
    let gate = null;
    store.chat.forEach((m) => {
      if (m.gate?.id === gateId) gate = m.gate;
    });
    if (!gate || gate.resolved) return;
    gate.resolved = ok ? 'approved' : 'declined';

    if (!ok) {
      addAudit('Consent', gate.title, 'Cancelled');
      callbacks.onSync();
      return;
    }

    if (gate.action === 'activate_lounge') {
      spawnTask('Activating 6 lounge passes', () => {
        const b = store.benefits.find((x) => x.id === 'ben-lounge');
        if (b) b.status = 'activated';
        addAudit('Consent', 'Lounge access simulated', '6 passes');
        callbacks.toast('Lounge access simulated');
      });
    } else if (gate.action === 'prefill_phone') {
      store.claim.txId = 'tx-iphone';
      store.claim.quotedAmount = 389;
      store.claim.deductible = 50;
      store.claim.status = 'draft';
      spawnTask('Prefilling iPhone claim', () => {
        store.mobileTab = 'claims';
        addAudit('Claim', 'Prefilled iPhone 16 Pro', '$339 est.');
        callbacks.toast('Opened prefilled claim');
      });
    } else if (gate.action === 'prefill_flight') {
      store.claim.txId = 'tx-flight';
      store.claim.quotedAmount = 245;
      store.claim.deductible = 0;
      store.claim.status = 'draft';
      spawnTask('Prefilling AC 854 claim', () => {
        store.mobileTab = 'claims';
        addAudit('Claim', 'Prefilled AC 854 delay', '$245 est.');
        callbacks.toast('Opened flight delay claim');
      });
    }

    callbacks.onSync();
  }

  function toggleBenefit(id) {
    const b = store.benefits.find((x) => x.id === id);
    if (!b || b.status !== 'not_activated') return;
    spawnTask(`Activating ${b.title}`, () => {
      b.status = 'activated';
      addAudit('Consent', `${b.title} activated`, 'Approved');
      callbacks.toast(`${b.title} activated`);
    });
  }

  function toggleDelay() {
    store.trip.status = store.trip.status === 'on_time' ? 'delayed' : 'on_time';
    addAudit('Trip', `AC 854 ${store.trip.status === 'delayed' ? 'delayed 4h 20m' : 'back on time'}`, store.trip.status === 'delayed' ? 'Demo · up to $500' : 'On time');
    callbacks.onSync();
  }

  function submitClaim() {
    const tx = store.transactions.find((x) => x.id === store.claim.txId) || store.transactions[0];
    const payout = Math.max(0, store.claim.quotedAmount - store.claim.deductible);
    spawnTask('Preparing claim packet', () => {
      store.claim.status = 'prepared';
      addAudit('Claim', `Prepared ${tx.item}`, formatMoney(payout));
      callbacks.toast('Claim packet prepared');
    });
  }

  // ============================================================================
  // RENDER THE FOCUSED APPLE-STYLE APP SHOWCASE (STORY RAIL + IPHONE 16 PRO)
  // ============================================================================

  const CHAPTERS = [
    {
      id: 'advisor',
      label: 'AI Advisor',
      title: 'Ask before you swipe or file.',
      desc: 'Scripted answers using sample policies, with clear approval gates before any action.',
      actionLabel: 'Try "Cracked iPhone screen"',
      actionType: 'prompt_iphone',
    },
    {
      id: 'wallet',
      label: 'Wallet & Perks',
      title: 'Hidden card benefits, unlocked.',
      desc: 'See which perks are active and enroll in benefits like airport lounge passes with one confirmation.',
      actionLabel: 'Activate 6 lounge passes',
      actionType: 'activate_lounge',
    },
    {
      id: 'trips',
      label: 'Trip Protection',
      title: 'Flight delays caught early.',
      desc: 'Tracks booked itineraries against your card delay thresholds and tells you exactly what receipts to keep.',
      actionLabel: 'Simulate 4h 20m flight delay',
      actionType: 'toggle_delay',
    },
    {
      id: 'claims',
      label: 'Guided Claims',
      title: 'Prefilled from your receipts.',
      desc: 'Matches your purchase date, verifies documents, calculates deductibles, and waits for your sign-off.',
      actionLabel: 'Approve sample $339 claim',
      actionType: 'submit_claim',
    },
    {
      id: 'audit',
      label: 'Audit & Tasks',
      title: 'Every action logged clearly.',
      desc: 'Full history of every eligibility check, consent decision, and background task running on your device.',
      actionLabel: 'Inspect live audit log',
      actionType: 'open_audit',
    },
  ];

  function renderShowcase(container) {
    if (!container) return;
    const tab = store.mobileTab;
    const t = store.trip;
    const isDelayed = t.status === 'delayed';
    const tx = store.transactions.find((x) => x.id === store.claim.txId) || store.transactions[0];
    const payout = Math.max(0, store.claim.quotedAmount - store.claim.deductible);

    let phoneHtml = '';

    if (tab === 'advisor') {
      phoneHtml = `
        <div class="ios-header">
          <span class="ios-title">Advisor</span>
          <span class="ios-pill-ok">Protected</span>
        </div>
        <div class="ios-scroll" id="ios-chat-scroll">
          ${store.chat
            .map(
              (m) => `
            <div class="ios-msg ios-msg--${m.role}">
              <div>${m.text}</div>
              ${
                m.card
                  ? `
                <div class="ios-card-notice ios-card-notice--${m.card.status}">
                  <div class="ios-notice-tag">${m.card.tag}</div>
                  <div class="ios-notice-title">${m.card.title}</div>
                  <div class="ios-notice-body">${m.card.body}</div>
                </div>
              `
                  : ''
              }
              ${
                m.gate
                  ? `
                <div class="ios-gate">
                  <div style="font-weight:600; font-size:12px; color:#FFF; margin-bottom:7px;">${m.gate.title}</div>
                  ${
                    m.gate.resolved
                      ? `<div style="font-size:11px; color:#22C55E; font-weight:600;">${m.gate.resolved === 'approved' ? '✓ Approved' : 'Cancelled'}</div>`
                      : `
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="ios-btn-green" data-ios-approve="${m.gate.id}">${m.gate.approveLabel}</button>
                      <button type="button" class="ios-btn-dim" data-ios-decline="${m.gate.id}">Cancel</button>
                    </div>
                  `
                  }
                </div>
              `
                  : ''
              }
            </div>
          `
            )
            .join('')}
          <div class="ios-prompts">
            <button type="button" data-ios-prompt="I cracked my iPhone screen">Cracked iPhone</button>
            <button type="button" data-ios-prompt="Flight AC 854 delayed 4h">Flight delayed</button>
            <button type="button" data-ios-prompt="Activate airport lounges">Lounges</button>
          </div>
        </div>
        <form class="ios-composer" id="ios-chat-form">
          <input type="text" id="ios-chat-input" placeholder="Try a sample. No personal details." autocomplete="off" />
          <button type="submit">↑</button>
        </form>
      `;
    } else if (tab === 'wallet') {
      const activeCount = store.benefits.filter((b) => b.status !== 'not_activated').length;
      const pendingCount = store.benefits.length - activeCount;
      const selId = store.selectedWalletCardId;
      const visibleBenefits = selId === 'all' ? store.benefits : store.benefits.filter((b) => b.cardId === selId);

      phoneHtml = `
        <div class="ios-header">
          <span class="ios-title">Wallet &amp; Perks</span>
          <span class="${pendingCount > 0 ? 'ios-pill-amber' : 'ios-pill-ok'}">${pendingCount > 0 ? `${pendingCount} to activate` : 'All active'}</span>
        </div>
        <div class="ios-scroll">
          <!-- Compact interactive card selector strip (takes ~108px so all perks stay above the fold!) -->
          <div class="ios-mini-wallet">
            ${appState.wallet
              .map((w) => {
                const c = getCardById(w.cardId);
                if (!c) return '';
                const isSel = selId === c.id;
                return `
                  <button type="button" class="ios-mini-card ${isSel ? 'is-selected' : ''}" style="background:${c.design.bg};" data-ios-select-card="${c.id}">
                    <span class="ios-mini-card-iss">${c.issuer.split(' ')[0]}</span>
                    <span class="ios-mini-card-name">${c.shortName.replace('Visa Infinite', 'VI').replace('Amex ', '')}</span>
                    <span class="ios-mini-card-fx">${c.fxFeeRate === 0 ? '0% FX' : c.fxFeeRate*100+'% FX'}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="ios-perk-summary">
            <div><strong>${activeCount}/${store.benefits.length}</strong><span>Active perks</span></div>
            <div><strong>$1,500+</strong><span>Coverage limits</span></div>
            <div><strong>${selId === 'all' ? 'All cards' : getCardById(selId)?.shortName.split(' ')[0]}</strong><span>${selId === 'all' ? 'Tap card to filter' : '<button type="button" class="ios-reset-filter" data-ios-select-card="all">Show all</button>'}</span></div>
          </div>

          <div style="font-size:10.5px; font-weight:600; color:rgba(255,255,255,0.5); margin:6px 2px 2px; letter-spacing:0.04em; text-transform:uppercase;">Active perks &amp; coverage limits</div>

          ${visibleBenefits
            .map((b) => {
              const c = getCardById(b.cardId);
              const needsAct = b.status === 'not_activated';
              return `
                <div class="ios-perk-row ${needsAct ? 'is-pending' : ''}">
                  <div style="min-width:0;">
                    <div style="display:flex; align-items:center; gap:6px;">
                      <span style="font-size:12px; font-weight:600; color:#FFF;">${b.title}</span>
                    </div>
                    <div style="font-size:10.5px; color:rgba(255,255,255,0.68); margin-top:2px;">${b.sub}</div>
                    <div style="font-size:10px; color:rgba(255,255,255,0.45); margin-top:2px;">${c?.shortName || b.cardId}</div>
                  </div>
                  ${
                    needsAct
                      ? `<button type="button" class="ios-btn-green" data-ios-activate="${b.id}">Activate</button>`
                      : `<span class="ios-check-pill">Active</span>`
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (tab === 'trips') {
      const loungeActive = store.benefits.find((b) => b.id === 'ben-lounge')?.status === 'activated';
      phoneHtml = `
        <div class="ios-header">
          <span class="ios-title">Trips</span>
          <span class="${isDelayed ? 'ios-pill-red' : 'ios-pill-ok'}">${isDelayed ? 'Delayed 4h 20m' : 'On time'}</span>
        </div>
        <div class="ios-scroll">
          <div class="ios-boarding-pass ${isDelayed ? 'is-delayed' : ''}">
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:rgba(255,255,255,0.55);">
              <span>AIR CANADA ${t.flight}</span>
              <span>${t.date} · GATE ${t.gate}</span>
            </div>
            <div class="ios-route-row">
              <div><div class="ios-iata">${t.origin}</div><div class="ios-city">${t.originCity}</div></div>
              <div class="ios-plane-line">✈</div>
              <div style="text-align:right;"><div class="ios-iata">${t.dest}</div><div class="ios-city">${t.destCity}</div></div>
            </div>
            <div class="ios-pass-foot">
              <span>Passport Visa Infinite</span>
              <span style="color:${isDelayed ? '#EF4444' : '#22C55E'}; font-weight:600;">${isDelayed ? 'Up to $500 may apply' : '$500 delay shield'}</span>
            </div>
          </div>

          <div style="display:flex; gap:8px;">
            <button type="button" class="${isDelayed ? 'ios-btn-dim' : 'ios-btn-amber'}" id="ios-sim-delay" style="flex:1; padding:9px;">
              ${isDelayed ? 'Reset flight' : 'Simulate 4h 20m delay'}
            </button>
            ${isDelayed ? `<button type="button" class="ios-btn-green" id="ios-start-flight-claim" style="flex:1; padding:9px;">Start claim</button>` : ''}
          </div>

          <div class="ios-tile">
            <div>
              <div style="font-size:12.5px; font-weight:600;">Airport Lounges</div>
              <div style="font-size:10.5px; color:rgba(255,255,255,0.55);">6 annual visits at YYZ</div>
            </div>
            ${
              loungeActive
                ? `<span class="ios-check-pill">6 Ready</span>`
                : `<button type="button" class="ios-btn-green" data-ios-activate="ben-lounge">Activate</button>`
            }
          </div>
          <div class="ios-tile">
            <div>
              <div style="font-size:12.5px; font-weight:600;">Travel Medical</div>
              <div style="font-size:10.5px; color:rgba(255,255,255,0.55);">Up to 25 days may apply</div>
            </div>
            <span class="ios-check-pill">Active</span>
          </div>
          <div class="ios-tile">
            <div>
              <div style="font-size:12.5px; font-weight:600;">0% Foreign Fee</div>
              <div style="font-size:10.5px; color:rgba(255,255,255,0.55);">No 2.5% GBP markup</div>
            </div>
            <span class="ios-check-pill">Auto</span>
          </div>
        </div>
      `;
    } else if (tab === 'claims') {
      const prepared = store.claim.status === 'prepared';
      phoneHtml = `
        <div class="ios-header">
          <span class="ios-title">Claims</span>
          <span class="ios-pill-ok">${prepared ? 'Prepared' : 'May apply'}</span>
        </div>
        <div class="ios-scroll">
          <div class="ios-payout-hero">
            <div style="font-size:11px; color:rgba(255,255,255,0.58);">Estimated payout</div>
            <div class="tnum" style="font-size:34px; font-weight:700; color:#22C55E; letter-spacing:-0.03em; line-height:1.1; margin:4px 0;">${formatMoney(payout)}</div>
            <div style="font-size:11.5px; color:rgba(255,255,255,0.72);">${tx.item} · ${tx.merchant} (${tx.date})</div>
          </div>

          <div class="ios-tile">
            <span style="font-size:11.5px; color:rgba(255,255,255,0.65);">Expense / Deductible</span>
            <span class="tnum" style="font-size:12px; font-weight:600;">${formatMoney(store.claim.quotedAmount)} − ${formatMoney(store.claim.deductible)}</span>
          </div>

          <div style="font-size:11px; font-weight:600; color:rgba(255,255,255,0.5); margin:8px 2px 2px; text-transform:uppercase; letter-spacing:0.04em;">Sample evidence</div>
          ${store.claim.evidence
            .map(
              (ev) => `
            <div class="ios-tile">
              <span style="font-size:11.5px; color:#FFF;">${ev.name}</span>
              <span class="ios-check-pill">Sample</span>
            </div>
          `
            )
            .join('')}

          <button type="button" class="ios-btn-green" id="ios-submit-claim" style="width:100%; padding:11px; margin-top:8px; font-size:12.5px;" ${prepared ? 'disabled' : ''}>
            ${prepared ? '✓ Claim packet prepared' : 'Approve and prepare claim'}
          </button>
        </div>
      `;
    } else {
      phoneHtml = `
        <div class="ios-header">
          <span class="ios-title">Activity</span>
          <span style="font-size:11px; color:rgba(255,255,255,0.55);">${store.audit.length} events</span>
        </div>
        <div class="ios-scroll">
          <div style="font-size:11px; font-weight:600; color:rgba(255,255,255,0.5); margin:2px 2px 4px; text-transform:uppercase; letter-spacing:0.04em;">Background tasks</div>
          ${store.tasks
            .slice(0, 3)
            .map(
              (tk) => `
            <div class="ios-tile" style="flex-direction:column; align-items:stretch; gap:6px;">
              <div style="display:flex; justify-content:space-between; font-size:11.5px;">
                <span style="font-weight:600;">${tk.title}</span>
                <span style="color:${tk.status === 'completed' ? '#22C55E' : '#F59E0B'}; font-size:10.5px;">${tk.status === 'completed' ? 'Done' : 'Running'}</span>
              </div>
              <div style="height:3px; border-radius:99px; background:rgba(255,255,255,0.1); overflow:hidden;">
                <div style="height:100%; width:${tk.progress}%; background:#22C55E;"></div>
              </div>
            </div>
          `
            )
            .join('')}

          <div style="font-size:11px; font-weight:600; color:rgba(255,255,255,0.5); margin:10px 2px 4px; text-transform:uppercase; letter-spacing:0.04em;">Audit trail</div>
          ${store.audit
            .slice(0, 6)
            .map(
              (a) => `
            <div class="ios-tile">
              <div>
                <div style="font-size:12px; font-weight:600;">${a.title}</div>
                <div style="font-size:10.5px; color:rgba(255,255,255,0.5);">${a.tag} · ${a.time}</div>
              </div>
              <span style="font-size:11px; font-weight:600; color:#22C55E;">${a.outcome}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="showcase-grid">
        <div class="showcase-rail">
          ${CHAPTERS.map((ch) => {
            const active = ch.id === tab;
            return `
              <div class="story-item ${active ? 'is-active' : ''}" data-story-tab="${ch.id}">
                <div class="story-item-label">${ch.label}</div>
                <h3 class="story-item-title">${ch.title}</h3>
                ${
                  active
                    ? `
                  <p class="story-item-desc">${ch.desc}</p>
                  <button type="button" class="mag-btn mag-btn--primary mag-btn--sm" data-story-action="${ch.actionType}" style="align-self:flex-start; margin-top:4px;">${ch.actionLabel}</button>
                `
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>

        <div class="showcase-phone-wrap">
          <div class="iphone-bezel">
            <div class="iphone-island"></div>
            <div class="iphone-status-bar">
              <span>9:41</span>
              <span>Demo data</span>
            </div>
            <div class="iphone-screen">
              ${phoneHtml}
            </div>
            <nav class="iphone-tabbar" aria-label="iPhone app tabs">
              ${[
                ['advisor', 'Advisor'],
                ['wallet', 'Wallet'],
                ['trips', 'Trips'],
                ['claims', 'Claims'],
                ['audit', 'Audit'],
              ]
                .map(
                  ([id, label]) =>
                    `<button type="button" class="ios-tab ${tab === id ? 'is-active' : ''}" data-ios-tab="${id}">${label}</button>`
                )
                .join('')}
            </nav>
          </div>
        </div>
      </div>
    `;

    const scrollBox = container.querySelector('#ios-chat-scroll');
    if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

    container.querySelectorAll('[data-story-tab]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-story-action]')) return;
        store.mobileTab = el.dataset.storyTab;
        callbacks.onSync();
      });
    });

    container.querySelectorAll('[data-story-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.storyAction;
        if (act === 'prompt_iphone') handlePrompt('I cracked my iPhone screen');
        if (act === 'activate_lounge') toggleBenefit('ben-lounge');
        if (act === 'toggle_delay') toggleDelay();
        if (act === 'submit_claim') submitClaim();
        if (act === 'open_audit') {
          store.mobileTab = 'audit';
          callbacks.onSync();
        }
      });
    });

    container.querySelectorAll('[data-ios-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.mobileTab = btn.dataset.iosTab;
        callbacks.onSync();
      });
    });
    container.querySelectorAll('[data-ios-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => handlePrompt(btn.dataset.iosPrompt));
    });
    container.querySelectorAll('[data-ios-approve]').forEach((btn) => {
      btn.addEventListener('click', () => resolveGate(btn.dataset.iosApprove, true));
    });
    container.querySelectorAll('[data-ios-decline]').forEach((btn) => {
      btn.addEventListener('click', () => resolveGate(btn.dataset.iosDecline, false));
    });
    container.querySelectorAll('[data-ios-activate]').forEach((btn) => {
      btn.addEventListener('click', () => toggleBenefit(btn.dataset.iosActivate));
    });
    container.querySelectorAll('[data-ios-select-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.iosSelectCard;
        store.selectedWalletCardId = store.selectedWalletCardId === next ? 'all' : next;
        callbacks.onSync();
      });
    });
    container.querySelector('#ios-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = container.querySelector('#ios-chat-input');
      handlePrompt(inp.value);
      inp.value = '';
    });
    container.querySelector('#ios-sim-delay')?.addEventListener('click', toggleDelay);
    container.querySelector('#ios-start-flight-claim')?.addEventListener('click', () => {
      store.claim.txId = 'tx-flight';
      store.claim.quotedAmount = 245;
      store.claim.deductible = 0;
      store.mobileTab = 'claims';
      addAudit('Claim', 'Started AC 854 delay claim', '$245 est.');
      callbacks.onSync();
    });
    container.querySelector('#ios-submit-claim')?.addEventListener('click', submitClaim);
  }

  return { store, addAudit, renderShowcase };
}
