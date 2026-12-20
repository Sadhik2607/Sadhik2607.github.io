// 100% Deterministic Canadian Credit Card Calculation Engine
// Zero black-box AI, zero external APIs, exact interval math under spend-cap uncertainty.

import { getCardById } from './catalogue.js?v=wave1';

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


// Normalize legacy showcase IDs and UI labels at the boundary.
function inputFor(card,ctx){
 const {category,amount,location,isForeignCurrency,isEmpireGrocery,acceptsAmex,remainingCaps}=ctx;
 return {...ctx,amount:Number(amount)||0.01,category:({ev:'ev_charging',recurring:'recurring_bills'})[category]||category,
   merchantCountry:location==='foreign'?'other':'CA',foreignCurrency:!!isForeignCurrency,empire:!!isEmpireGrocery,
   acceptsAmex,remaining:{[card.product.id]:remainingCaps?.[card.id]}};
}
export function evaluateCard(card,ctx){
 const input=inputFor(card,ctx);
 const r=globalThis.CardAdvisorEngine.calculate([card.product],input)[0];
 const {accepted,fxCost,net,minNet,rewards,minRewards,cap,capKnown}=r;
 const applicableProtections=card.protections.filter(p=>p.id==='no-fx'?input.foreignCurrency:p.categories.includes(ctx.category));
 const pct=n=>Number((100*n*r.pointValue).toFixed(4))+'%';
 const capText=cap?(capKnown?' on '+formatMoney(r.accelerated):' while bonus room remains')+', then '+pct(r.fallback):'';
 const formula=formatMoney(input.amount)+' × '+pct(r.multiplier)+capText+' − '+formatMoney(fxCost)+' FX. '+card.conditions.join(' ');
 return {card,estimate:r,accepted,reason:accepted?'':'Merchant does not accept Amex',capInfo:cap,applicableProtections,
   rewardsMin:minRewards,rewardsMax:rewards,fxFee:fxCost,netMin:minNet,netMax:net,uncertain:minNet!==net,
   formula,effectiveRateMin:100*minNet/input.amount,effectiveRateMax:100*net/input.amount,
   specialNote:input.foreignCurrency&&card.product.foreignRewardEligible===false?'Non-CAD purchases earn no rewards under standard terms.':''};
}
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

  const engine=globalThis.CardAdvisorEngine;
  results.sort((a,b)=>engine.compare(a.estimate,b.estimate));
  const {kind,advantage}=engine.verdict(results.map(r=>r.estimate));
  const accepted=results.filter(r=>r.accepted);
  const [leader=null,runnerUp=null]=accepted;
  const status=kind==='conditional'?'uncertain':kind==='only'?'best':kind;
  const minAdvantage=advantage??0;
  const headline={none:'No eligible card',uncertain:'Top estimate (cap unknown)',tie:'Tied estimated return',best:'Best estimated return'}[status];
  const subline={none:'Check network acceptance.',uncertain:'Remaining bonus room can affect this comparison.',
    tie:'Two or more cards have the same net estimate.',best:runnerUp?formatMoney(minAdvantage)+' ahead of '+runnerUp.card.shortName:'Only one eligible card.'}[status];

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
