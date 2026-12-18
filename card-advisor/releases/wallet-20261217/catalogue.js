(function (root) {
const catalogue = [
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
    canadaOnlyBonus: true,
    caps: { groceries: { amount: 2500, period: "monthly, shared with dining" }, dining: { amount: 2500, period: "monthly, shared with groceries" } },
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
    caps: Object.fromEntries(["groceries", "dining", "entertainment", "transit"].map(category => [category, { amount: 50000, period: "calendar year, shared accelerated categories" }])),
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
  },
  {
    id: "bmo-cashback-mastercard-ca", name: "BMO CashBack Mastercard", issuer: "BMO", network: "Mastercard", color: "linear-gradient(135deg,#225b91,#152c48)", annualFee: 0, fxFee: 2.5, pointValue: 0.01, foreignRewardEligible: true,
    rewards: { groceries: 3, recurring_bills: 1, other: 0.5 },
    caps: { groceries: { amount: 500, period: "statement period" }, recurring_bills: { amount: 500, period: "statement period" } },
    conditions: ["3% at eligible grocery merchants on the first $500 per statement period; 0.5% thereafter", "1% on qualifying recurring bill payments up to $500 per statement period; 0.5% thereafter", "Welcome offers and merchant-specific offers are excluded"],
    benefits: [], sourceUrl: "https://www.bmo.com/main/personal/credit-cards/bmo-cashback-mastercard/", sourceLabel: "BMO product terms & cost of borrowing · retrieved Dec 17, 2026"
  },
  {
    id: "td-cashback-visa-infinite-ca", name: "TD Cash Back Visa Infinite", issuer: "TD", network: "Visa", color: "linear-gradient(135deg,#32683a,#153b22)", annualFee: 139, fxFee: 2.5, pointValue: 0.01, foreignRewardEligible: true,
    rewards: { groceries: 3, gas: 3, transit: 3, recurring_bills: 3, streaming: 3, other: 1 },
    caps: Object.fromEntries(["groceries", "gas", "transit", "recurring_bills", "streaming"].map(category => [category, { amount: 15000, period: category === "recurring_bills" || category === "streaming" ? "annual, shared recurring and streaming" : "annual per category" }])),
    conditions: ["3% on eligible grocery, gas/EV, transit, recurring and streaming purchases up to $15,000 per annual group; 1% thereafter", "Recurring and streaming share one annual group", "First-year promotions may reduce the cap; use your actual remaining eligible spend"],
    benefits: ["Travel medical coverage may apply"], sourceUrl: "https://www.td.com/ca/en/personal-banking/products/credit-cards/cash-back/cash-back-visa-infinite-card", sourceLabel: "TD product terms & disclosure · retrieved Dec 17, 2026"
  }
];
if (typeof module !== "undefined" && module.exports) module.exports = catalogue;
else root.CardAdvisorCatalogue = catalogue;
})(typeof window !== "undefined" ? window : globalThis);
