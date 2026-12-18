// Hardware-grade 3D Metallic Credit Card renderer, pointer-tracking glare, and FLIP motion engine.

export function renderNetworkMark(card, compact = false) {
  if (card.network === 'mastercard') {
    return `
      <span class="hw-network hw-network--mc" aria-label="Mastercard">
        <svg viewBox="0 0 38 24" width="34" height="22" fill="none">
          <circle cx="14" cy="12" r="9.5" fill="#EB001B" fill-opacity="0.92"/>
          <circle cx="24" cy="12" r="9.5" fill="#F79E1B" fill-opacity="0.9"/>
          <path d="M19 4.55a9.48 9.48 0 0 0 0 14.9 9.48 9.48 0 0 0 0-14.9Z" fill="#FF5F00"/>
        </svg>
        <span class="hw-network-sub">${card.networkLabel}</span>
      </span>
    `;
  }
  if (card.network === 'amex') {
    return `<span class="hw-network hw-network--amex">AMEX</span>`;
  }
  return `<span class="hw-network hw-network--visa">${compact ? 'VISA' : card.networkLabel}</span>`;
}

export function renderChipSvg(tone = 'gold') {
  const isGold = tone === 'gold';
  const gradId = `chip-${tone}-${Math.random().toString(36).slice(2, 7)}`;
  const c1 = isGold ? '#F3E3B6' : '#ECEFF4';
  const c2 = isGold ? '#C9A85C' : '#B7C0CE';
  const c3 = isGold ? '#DFC686' : '#DCE2EB';
  return `
    <svg class="hw-chip" viewBox="0 0 46 34" width="42" height="31" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="52%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect x="0.75" y="0.75" width="44.5" height="32.5" rx="6" fill="url(#${gradId})" stroke="rgba(0,0,0,0.22)" stroke-width="1"/>
      <path d="M1 12h13M32 12h13M1 22h13M32 22h13M16 1v32M30 1v32" stroke="rgba(0,0,0,0.24)" stroke-width="1"/>
      <rect x="16" y="10" width="14" height="14" rx="2.5" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="1"/>
    </svg>
  `;
}

export function renderContactlessSvg() {
  return `
    <svg class="hw-nfc" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <path d="M8.5 9.5a4 4 0 0 1 0 5"/>
      <path d="M11.8 7a7.8 7.8 0 0 1 0 10"/>
      <path d="M15.2 4.5a11.5 11.5 0 0 1 0 15"/>
    </svg>
  `;
}

/**
 * Generates HTML for a physical 3D metallic card object.
 */
export function renderHardwareCard(card, options = {}) {
  const {
    size = 'wallet', // 'hero' | 'wallet' | 'mini' | 'catalogue'
    last4 = card.defaultLast4,
    pill = '',
    pillTone = 'mint', // 'mint' | 'amber' | 'crimson' | 'neutral'
    interactive = true,
    extraClass = '',
    dataAttrs = '',
  } = options;

  const fxBadge = card.fxFeeRate === 0 ? '0% FX' : `${(card.fxFeeRate * 100).toFixed(1)}% FX`;
  const pillHtml = pill
    ? `<div class="hw-pill hw-pill--${pillTone}">${pill}</div>`
    : '';

  const isMini = size === 'mini';
  const miniIssuerMap = {
    'American Express': 'AMEX',
    'Scotiabank': 'SCOTIA',
    'Wealthsimple': 'WEALTHSIMPLE',
    'Simplii Financial': 'SIMPLII',
    'National Bank': 'NBC',
    'Home Trust': 'HOME TRUST',
  };
  const issuerDisplay = isMini ? (miniIssuerMap[card.issuer] || card.issuer.toUpperCase()) : card.issuer;

  return `
    <div class="hw-card hw-card--${size} ${interactive ? 'js-tilt-card' : ''} ${extraClass}"
         style="--card-bg: ${card.design.bg}; --card-accent: ${card.design.accent};"
         ${dataAttrs}>
      <div class="hw-card-surface">
        <div class="hw-grain"></div>
        <div class="hw-glare"></div>
        <div class="hw-edge-glow"></div>

        <div class="hw-top">
          <div class="hw-issuer-group">
            <span class="hw-issuer">${issuerDisplay}</span>
            <span class="hw-product">${card.shortName}</span>
          </div>
          <span class="hw-fx-tag ${card.fxFeeRate === 0 ? 'hw-fx-tag--zero' : ''}">${fxBadge}</span>
        </div>

        <div class="hw-mid">
          ${renderChipSvg(card.design.chip)}
          ${renderContactlessSvg()}
        </div>

        <div class="hw-bottom">
          <span class="hw-digits">•••• ${last4 || card.defaultLast4}</span>
          ${renderNetworkMark(card, isMini)}
        </div>
      </div>
      ${pillHtml}
    </div>
  `;
}

/**
 * Attaches smooth pointer-tracking 3D tilt & specular light movement to all .js-tilt-card elements inside root.
 */
export function attachCardTilt(root = document) {
  const cards = root.querySelectorAll('.js-tilt-card');
  cards.forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';

    const surface = card.querySelector('.hw-card-surface');
    if (!surface) return;

    const maxTilt = card.classList.contains('hw-card--hero') ? 10 : 12;

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;

      surface.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      surface.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      surface.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      surface.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.classList.add('is-tilting');
    });

    card.addEventListener('pointerleave', () => {
      surface.style.setProperty('--rx', '0deg');
      surface.style.setProperty('--ry', '0deg');
      surface.style.setProperty('--mx', '30%');
      surface.style.setProperty('--my', '20%');
      card.classList.remove('is-tilting');
    });
  });
}

/**
 * Smooth FLIP layout animation helper for live card re-ranking!
 * Elements must have a unique `data-flip-id`.
 */
export function animateFLIP(container, updateDomFn) {
  if (!container) return;
  const firstRects = new Map();
  container.querySelectorAll('[data-flip-id]').forEach((el) => {
    firstRects.set(el.dataset.flipId, el.getBoundingClientRect());
  });

  updateDomFn();

  const items = container.querySelectorAll('[data-flip-id]');
  items.forEach((el) => {
    const first = firstRects.get(el.dataset.flipId);
    if (!first) return;
    const last = el.getBoundingClientRect();
    const dy = first.top - last.top;
    const dx = first.left - last.left;
    if (Math.abs(dy) < 0.5 && Math.abs(dx) < 0.5) return;

    el.style.transition = 'none';
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    // Force reflow
    void el.offsetHeight;
    el.style.transition = 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';

    el.addEventListener(
      'transitionend',
      () => {
        el.style.transition = '';
        el.style.transform = '';
      },
      { once: true }
    );
  });
}

/**
 * Animates a numeric string readout cleanly with easing.
 */
export function animateNumber(el, from, to, formatFn, duration = 380) {
  if (!el) return;
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = from + (to - from) * eased;
    el.textContent = formatFn(val);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
