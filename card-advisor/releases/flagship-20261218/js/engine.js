// 100% Deterministic Canadian Credit Card Calculation Engine
// Zero black-box AI, zero external APIs, exact interval math under spend-cap uncertainty.

import { getCardById } from './catalogue.js?v=5';

export function formatMoney(val) {
  const neg = val < -0.004;
  const abs = Math.abs(val);
  return `${neg ? '−' : ''}$${abs.toLocaleString('en-CA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatRange(min, max) {
  if (Math.abs(max - min) < 0.005) return formatMoney(min);
  return `${formatMoney(min)}–${formatMoney(max)}`;
}

/**
 * Evaluates a single card for a given purchase scenario.
 * @param {object} card - Card product from catalogue
 * @param {object} ctx
 * @param {number} ctx.amount - Purchase amount in CAD
 * @param {string} ctx.category - Category id
 * @param {'canada'|'foreign'} ctx.location - Merchant location
 * @param {boolean} ctx.isForeignCurrency - Whether billed in non-CAD currency
 * @param {boolean} ctx.acceptsAmex - Whether merchant accepts American Express
 * @param {boolean} ctx.isEmpireGrocery - Eligible Empire-family grocery banner
 * @param {Record<string, number|null|undefined>} ctx.remainingCaps - Per-card remaining cap override
 */
export function evaluateCard(card, ctx) {
  const amount = Math.max(0, Number(ctx.amount) || 0);
  const {
    category,
    location = 'canada',
    isForeignCurrency = false,
    acceptsAmex = true,
    isEmpireGrocery = false,
    remainingCaps = {},
  } = ctx;

  // Check network acceptance
  if (card.network === 'amex' && !acceptsAmex) {
    return {
      card,
      accepted: false,
      reason: 'Merchant does not accept American Express',
      rewardsMin: 0,
      rewardsMax: 0,
      fxFee: 0,
      netMin: -Infinity,
      netMax: -Infinity,
      uncertain: false,
      formula: 'Excluded because American Express is not accepted at this store.',
      applicableProtections: [],
      matchedRule: null,
    };
  }

  const fxFee = isForeignCurrency ? amount * card.fxFeeRate : 0;
  const isDomestic = location === 'canada';

  // Applicable protections
  const applicableProtections = (card.protections || []).filter((p) => {
    if (p.id === 'no-fx') return isForeignCurrency;
    return p.categories.includes(category);
  });

  // Special rule: Non-CAD rewards exclusion (e.g., Wealthsimple Visa Infinite, Home Trust)
  if (isForeignCurrency && card.excludeNonCadRewards) {
    return {
      card,
      accepted: true,
      rewardsMin: 0,
      rewardsMax: 0,
      fxFee,
      netMin: -fxFee,
      netMax: -fxFee,
      uncertain: false,
      effectiveRateMin: 0,
      effectiveRateMax: 0,
      formula: `${formatMoney(amount)} × 0% (non-CAD excluded per issuer terms) − ${formatMoney(fxFee)} FX = ${formatMoney(-fxFee)}`,
      applicableProtections,
      matchedRule: null,
      specialNote: 'Non-CAD purchases earn 0% cash back per terms, with 0% FX fee.',
    };
  }

  // Find best matching rule
  const matchingRules = (card.rules || []).filter((rule) => {
    if (!rule.categories.includes(category)) return false;
    if (rule.domesticOnly && !isDomestic) return false;
    if (rule.empireOnly && !isEmpireGrocery) return false;
    return true;
  });

  matchingRules.sort((a, b) => b.rate - a.rate);
  const bestRule = matchingRules[0] || null;
  const baseRate = card.baseRate;

  let rewardsMin = 0;
  let rewardsMax = 0;
  let uncertain = false;
  let formula = '';
  let capInfo = null;

  if (!bestRule || bestRule.rate <= baseRate) {
    const r = amount * baseRate * card.pointValue;
    rewardsMin = r;
    rewardsMax = r;
    formula = `${formatMoney(amount)} × ${baseRate} × $${card.pointValue.toFixed(2)} = ${formatMoney(r)} estimated rewards`;
  } else if (!bestRule.cap) {
    const r = amount * bestRule.rate * card.pointValue;
    rewardsMin = r;
    rewardsMax = r;
    formula = `${formatMoney(amount)} × ${bestRule.rate} × $${card.pointValue.toFixed(2)} = ${formatMoney(r)} estimated rewards`;
  } else {
    capInfo = bestRule.cap;
    const rawCap = remainingCaps[card.id];
    const hasExplicitCap = rawCap !== undefined && rawCap !== null && rawCap !== '' && Number.isFinite(Number(rawCap)) && Number(rawCap) >= 0;

    if (hasExplicitCap) {
      const rem = Math.max(0, Math.min(amount, bestRule.cap.defaultMax, Number(rawCap)));
      const overflow = Math.max(0, amount - rem);
      const total = (rem * bestRule.rate + overflow * baseRate) * card.pointValue;
      rewardsMin = total;
      rewardsMax = total;
      if (overflow > 0 && rem > 0) {
        formula = `${formatMoney(rem)} × ${bestRule.rate} × $${card.pointValue.toFixed(2)} + ${formatMoney(overflow)} × ${baseRate} × $${card.pointValue.toFixed(2)} = ${formatMoney(total)}`;
      } else if (rem === 0) {
        formula = `${formatMoney(amount)} × ${baseRate} × $${card.pointValue.toFixed(2)} (cap exhausted) = ${formatMoney(total)}`;
      } else {
        formula = `${formatMoney(amount)} × ${bestRule.rate} × $${card.pointValue.toFixed(2)} = ${formatMoney(total)}`;
      }
    } else {
      // Honest interval math: unknown remaining cap → [all at base rate, up to cap at bonus rate]
      const maxBonusSpend = Math.min(amount, bestRule.cap.defaultMax);
      const minOverflow = Math.max(0, amount - maxBonusSpend);
      rewardsMin = amount * baseRate * card.pointValue;
      rewardsMax = (maxBonusSpend * bestRule.rate + minOverflow * baseRate) * card.pointValue;
      uncertain = Math.abs(rewardsMax - rewardsMin) > 0.005;
      formula = `Base rate: ${formatMoney(amount)} × ${baseRate}% = ${formatMoney(rewardsMin)}. Up to ${bestRule.rate}% (${formatMoney(rewardsMax)}) if bonus room remains.`;
    }
  }

  if (card.id === 'scotia-passport-vi') {
    const cents = n => Math.round((n + Number.EPSILON) * 100) / 100;
    rewardsMin = cents(rewardsMin);
    rewardsMax = cents(rewardsMax);
    uncertain = rewardsMax !== rewardsMin;
  }
  const netMin = rewardsMin - fxFee;
  const netMax = rewardsMax - fxFee;

  if (isForeignCurrency && fxFee > 0) {
    formula += ` − ${formatMoney(fxFee)} FX (${(card.fxFeeRate * 100).toFixed(1)}%)`;
  }

  return {
    card,
    accepted: true,
    rewardsMin,
    rewardsMax,
    fxFee,
    netMin,
    netMax,
    uncertain,
    capInfo,
    matchedRule: bestRule,
    formula,
    applicableProtections,
    effectiveRateMin: amount > 0 ? (netMin / amount) * 100 : 0,
    effectiveRateMax: amount > 0 ? (netMax / amount) * 100 : 0,
  };
}

/**
 * Compares all cards in the user's wallet and computes ranking, verdict status, and advantage delta.
 */
export function compareWallet(walletItems, ctx) {
  const cards = walletItems
    .map((item) => {
      const card = typeof item === 'string' ? getCardById(item) : getCardById(item.cardId);
      return card ? { card, last4: typeof item === 'string' ? card.defaultLast4 : item.last4 } : null;
    })
    .filter(Boolean);

  const results = cards.map(({ card, last4 }) => ({
    ...evaluateCard(card, ctx),
    last4,
  }));

  // Sort: accepted first, then highest netMax, then highest netMin, then most protections
  results.sort((a, b) => {
    if (a.accepted !== b.accepted) return a.accepted ? -1 : 1;
    if (Math.abs(b.netMax - a.netMax) > 0.005) return b.netMax - a.netMax;
    if (Math.abs(b.netMin - a.netMin) > 0.005) return b.netMin - a.netMin;
    return b.applicableProtections.length - a.applicableProtections.length;
  });

  const accepted = results.filter((r) => r.accepted);
  const leader = accepted[0] || null;
  const runnerUp = accepted[1] || null;

  let status = 'best'; // 'best' | 'uncertain' | 'tie' | 'none'
  let headline = '';
  let subline = '';
  let minAdvantage = 0;

  if (!leader) {
    status = 'none';
    headline = 'No eligible card';
    subline = 'Enable Amex acceptance or add a Visa/Mastercard to compare.';
  } else if (!runnerUp) {
    status = leader.uncertain ? 'uncertain' : 'best';
    headline = leader.uncertain ? 'Top estimate (cap unknown)' : 'Best estimated return';
    subline = 'Add another card to compare side by side.';
  } else {
    const exactTie =
      !leader.uncertain &&
      !runnerUp.uncertain &&
      Math.abs(leader.netMax - runnerUp.netMax) < 0.005;

    const intervalsOverlap = leader.netMin < runnerUp.netMax - 0.005;

    if (exactTie) {
      status = 'tie';
      headline = 'Tied estimated return';
      subline = 'Two or more cards earn the same amount. Compare protections and acceptance.';
    } else if (intervalsOverlap) {
      status = 'uncertain';
      headline = 'Top estimate (cap unknown)';
      subline = 'Ranking depends on how much bonus cap you have left.';
    } else {
      status = 'best';
      minAdvantage = leader.netMin - runnerUp.netMax;
      headline = 'Best estimated return';
      subline = `${formatMoney(minAdvantage)} ahead of ${runnerUp.card.shortName}`;
    }
  }

  // Assign rank badges
  results.forEach((r, idx) => {
    if (!r.accepted) {
      r.badge = 'Not accepted';
    } else if (idx === 0) {
      if (status === 'tie') r.badge = 'Tied for 1st';
      else if (status === 'uncertain') r.badge = 'Possible best';
      else r.badge = 'Recommended';
    } else if (status === 'tie' && Math.abs(r.netMax - leader.netMax) < 0.005 && !r.uncertain) {
      r.badge = 'Tied for 1st';
    } else {
      r.badge = `Option ${idx + 1}`;
    }
  });

  // Compute scale for bar visualization
  const maxAbs = Math.max(
    1,
    ...accepted.map((r) => Math.max(Math.abs(r.netMax), Math.abs(r.netMin), r.rewardsMax, r.fxFee))
  );

  return {
    results,
    leader,
    runnerUp,
    status,
    headline,
    subline,
    minAdvantage,
    maxAbs,
  };
}
