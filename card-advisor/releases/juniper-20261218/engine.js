/* Pure, deterministic estimate engine. No UI, network, or stored credentials. */
(function (root) {
  const cents = value => Math.round((value + Number.EPSILON) * 100) / 100;

  function calculate(cards, input) {
    const { amount, category, foreignCurrency = false, merchantCountry = "CA", acceptsAmex = true, empire = false, remaining = {} } = input;
    if (!Number.isFinite(amount) || amount <= 0 || amount > 9999999999) throw new Error("Enter a valid purchase amount in CAD.");
    const ranked = cards.map(card => {
      const base = card.rewards.other;
      let rate = card.rewards[category] ?? base;
      if (card.id === "scotia-passport-visa-infinite-ca" && category === "groceries" && empire && merchantCountry === "CA") rate = 3;
      if ((card.canadaOnlyBonus || card.canadaOnlyCategories?.includes(category)) && merchantCountry !== "CA") rate = base;
      if (card.domesticMerchantOnlyRewards && merchantCountry !== "CA") rate = 0;
      if (foreignCurrency && card.foreignRewardEligible === false) rate = 0;
      const fallback = rate === 0 ? 0 : base;
      const cap = rate > fallback ? card.caps?.[category] : undefined;
      const specified = remaining[card.id];
      const known = typeof specified === "number" && Number.isFinite(specified) && specified >= 0;
      const accelerated = cap ? Math.min(amount, cap.amount, known ? specified : cap.amount) : amount;
      const rewards = cents((accelerated * rate + (amount - accelerated) * fallback) * card.pointValue);
      const minRewards = cap && !known ? cents(amount * fallback * card.pointValue) : rewards;
      const fxCost = cents(foreignCurrency ? amount * card.fxFee / 100 : 0);
      const protections = category === "electronics" ? card.benefits.filter(p => /device|purchase|warranty|shopping/i.test(p)) : category === "travel" ? card.benefits.filter(p => /travel/i.test(p)) : card.benefits.filter(p => /purchase|shopping/i.test(p));
      return { id: card.id, name: card.name, sourceUrl: card.sourceUrl, sourceLabel: card.sourceLabel, multiplier: rate, pointValue: card.pointValue, rewards, minRewards, fxCost, net: cents(rewards - fxCost), minNet: cents(minRewards - fxCost), accelerated, fallback, cap, capKnown: known, protections, accepted: acceptsAmex || card.network !== "Amex" };
    });
    return ranked.sort((a, b) => Number(b.accepted) - Number(a.accepted) || b.net - a.net || b.minNet - a.minNet || a.id.localeCompare(b.id));
  }

  function verdict(cards) {
    const eligible = cards.filter(card => card.accepted);
    if (!eligible.length) return { kind: "none", winner: null, advantage: null };
    const winner = eligible[0];
    if (eligible.length === 1) return { kind: "only", winner, advantage: null };
    const next = eligible[1];
    if (winner.net === next.net && winner.minNet === winner.net && next.minNet === next.net) return { kind: "tie", winner, advantage: 0 };
    if (eligible.slice(1).some(card => card.net >= winner.minNet)) return { kind: "conditional", winner, advantage: cents(winner.net - next.net) };
    return { kind: "best", winner, advantage: cents(winner.minNet - next.net) };
  }

  const api = { calculate, verdict };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CardAdvisorEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
