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
    conditions: ["2% on eligible CAD purchases. Non-CAD purchases generally earn no cash back, with a temporary Quebec exception.", "$240 fee may be waived with qualifying assets or direct deposits"],
    benefits: ["No foreign transaction fee", "Mobile-device insurance may apply", "Purchase protection may apply", "Extended warranty may apply", "Travel coverage may apply"],
    sourceUrl: "https://www.wealthsimple.com/en-ca/wealthsimple-visa-infinite-card",
    sourceLabel: "Wealthsimple · retrieved Dec 17, 2026"
  },
  {
    id: "bmo-cashback-mastercard-ca", name: "BMO CashBack Mastercard", issuer: "BMO", network: "Mastercard", color: "linear-gradient(135deg,#225b91,#152c48)", annualFee: 0, fxFee: 2.5, pointValue: 0.01, foreignRewardEligible: true, canadaOnlyBonus: true,
    rewards: { groceries: 3, recurring_bills: 1, other: 0.5 },
    caps: { groceries: { amount: 500, period: "statement period" }, recurring_bills: { amount: 500, period: "statement period" } },
    conditions: ["Canadian eligible grocery merchants: 3% on the first $500 per statement period; 0.5% thereafter", "Canadian qualifying recurring bill payments: 1% up to $500 per statement period; 0.5% thereafter", "Welcome offers and merchant-specific offers are excluded"],
    benefits: [], sourceUrl: "https://www.bmo.com/main/personal/credit-cards/bmo-cashback-mastercard/", sourceLabel: "BMO product terms & cost of borrowing · retrieved Dec 17, 2026"
  },
  {
    id: "td-cashback-visa-infinite-ca", name: "TD Cash Back Visa Infinite", issuer: "TD", network: "Visa", color: "linear-gradient(135deg,#32683a,#153b22)", annualFee: 139, fxFee: 2.5, pointValue: 0.01, foreignRewardEligible: true,
    rewards: { groceries: 3, gas: 3, ev_charging: 3, transit: 3, recurring_bills: 3, streaming: 3, other: 1 },
    caps: Object.fromEntries(["groceries", "gas", "ev_charging", "transit", "recurring_bills", "streaming"].map(category => [category, { amount: 15000, period: category === "recurring_bills" || category === "streaming" ? "annual, shared recurring and streaming" : category === "gas" || category === "ev_charging" ? "annual, shared gas and EV" : "annual per category" }])),
    conditions: ["3% on eligible grocery, gas/EV, transit, recurring and streaming purchases up to $15,000 per annual group; 1% thereafter", "Recurring and streaming share one annual group", "First-year promotions may reduce the cap; use your actual remaining eligible spend"],
    benefits: ["Travel medical coverage may apply"], sourceUrl: "https://www.td.com/ca/en/personal-banking/products/credit-cards/cash-back/cash-back-visa-infinite-card", sourceLabel: "TD product terms & disclosure · retrieved Dec 17, 2026"
  },
  {"id":"td-cashback-visa-ca","name":"TD Cash Back Visa","issuer":"TD","network":"Visa","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#32683a,#153b22)","rewards":{"groceries":1,"gas":1,"ev_charging":1,"transit":1,"recurring_bills":1,"streaming":1,"other":0.5},"caps":{"groceries":{"amount":5000,"period":"annual per category"},"transit":{"amount":5000,"period":"annual per category"},"gas":{"amount":5000,"period":"annual, shared gas and EV"},"ev_charging":{"amount":5000,"period":"annual, shared gas and EV"},"recurring_bills":{"amount":5000,"period":"annual, shared recurring and streaming"},"streaming":{"amount":5000,"period":"annual, shared recurring and streaming"}},"conditions":["Eligible grocery, gas/EV, transit, recurring and streaming; $5,000 annual limit per group, then 0.5%.","Promotions and account-specific adjustments are excluded."],"benefits":[],"sourceUrl":"https://www.td.com/ca/en/personal-banking/products/credit-cards/cash-back/cash-back-visa-card","feeSourceUrl":"https://www.td.com/ca/en/personal-banking/solutions/student-advice/5-ways-to-make-shopping-in-the-states-easy","sourceLabel":"TD · retrieved Dec 17, 2026","effectiveFrom":"2026-09-01","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"scotia-momentum-no-fee-ca","name":"Scotia Momentum No-Fee Visa","issuer":"Scotiabank","network":"Visa","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#802a34,#441923)","rewards":{"groceries":1,"gas":1,"ev_charging":1,"transit":1,"recurring_bills":1,"streaming":1,"pharmacy":1,"other":0.5},"caps":{"groceries":{"amount":15000,"period":"annual, shared accelerated categories"},"gas":{"amount":15000,"period":"annual, shared accelerated categories"},"ev_charging":{"amount":15000,"period":"annual, shared accelerated categories"},"transit":{"amount":15000,"period":"annual, shared accelerated categories"},"recurring_bills":{"amount":15000,"period":"annual, shared accelerated categories"},"streaming":{"amount":15000,"period":"annual, shared accelerated categories"},"pharmacy":{"amount":15000,"period":"annual, shared accelerated categories"}},"conditions":["One $15,000 shared annual cap for qualifying accelerated purchases; 0.5% after cap.","Streaming must qualify as a recurring bill; selected delivery offers are excluded from estimate."],"benefits":[],"sourceUrl":"https://www.scotiabank.com/ca/en/personal/credit-cards/visa/momentum-no-fee-card.html","feeSourceUrl":"https://www.scotiabank.com/ca/en/personal/credit-cards/fees.html","sourceLabel":"Scotiabank · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"scotia-momentum-visa-ca","name":"Scotia Momentum Visa","issuer":"Scotiabank","network":"Visa","annualFee":49,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#802a34,#441923)","rewards":{"groceries":2,"gas":2,"ev_charging":2,"transit":2,"recurring_bills":2,"streaming":2,"pharmacy":2,"other":1},"caps":{"groceries":{"amount":25000,"period":"annual, shared accelerated categories"},"gas":{"amount":25000,"period":"annual, shared accelerated categories"},"ev_charging":{"amount":25000,"period":"annual, shared accelerated categories"},"transit":{"amount":25000,"period":"annual, shared accelerated categories"},"recurring_bills":{"amount":25000,"period":"annual, shared accelerated categories"},"streaming":{"amount":25000,"period":"annual, shared accelerated categories"},"pharmacy":{"amount":25000,"period":"annual, shared accelerated categories"}},"conditions":["One $25,000 shared annual cap for qualifying accelerated purchases; 1% after cap.","Streaming must qualify as a recurring bill; selected delivery offers are excluded."],"benefits":[],"sourceUrl":"https://www.scotiabank.com/ca/en/personal/credit-cards/visa/momentum-cash-back-card.html","feeSourceUrl":"https://www.scotiabank.com/ca/en/personal/credit-cards/fees.html","sourceLabel":"Scotiabank · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"scotia-momentum-infinite-ca","name":"Scotia Momentum Visa Infinite +","issuer":"Scotiabank","network":"Visa","annualFee":120,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#802a34,#441923)","rewards":{"groceries":4,"recurring_bills":4,"streaming":4,"gas":2,"ev_charging":2,"transit":2,"other":1},"caps":{"groceries":{"amount":25000,"period":"annual, shared 4% group"},"recurring_bills":{"amount":25000,"period":"annual, shared 4% group"},"streaming":{"amount":25000,"period":"annual, shared 4% group"},"gas":{"amount":25000,"period":"annual, shared 2% group"},"ev_charging":{"amount":25000,"period":"annual, shared 2% group"},"transit":{"amount":25000,"period":"annual, shared 2% group"}},"conditions":["Separate $25,000 shared annual caps for the 4% and 2% groups; 1% afterward.","Streaming must be recurring. Normal dining is not the selected food delivery bonus."],"benefits":[],"sourceUrl":"https://www.scotiabank.com/ca/en/personal/credit-cards/visa/momentum-infinite-card.html","feeSourceUrl":"https://www.scotiabank.com/ca/en/personal/credit-cards/fees.html","sourceLabel":"Scotiabank · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"simplii-cashback-visa-ca","name":"Simplii Cash Back Visa","issuer":"Simplii","network":"Visa","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#583b78,#312448)","rewards":{"dining":4,"groceries":1.5,"gas":1.5,"pharmacy":1.5,"recurring_bills":1.5,"streaming":1.5,"other":0.5},"caps":{"dining":{"amount":5000,"period":"calendar year, dining"},"groceries":{"amount":15000,"period":"calendar year, shared 1.5% group"},"gas":{"amount":15000,"period":"calendar year, shared 1.5% group"},"pharmacy":{"amount":15000,"period":"calendar year, shared 1.5% group"},"recurring_bills":{"amount":15000,"period":"calendar year, shared 1.5% group"},"streaming":{"amount":15000,"period":"calendar year, shared 1.5% group"}},"conditions":["Dining $5,000 annual cap; grocery, gas, pharmacy and recurring $15,000 shared cap; 0.5% afterward.","Gas does not include EV; streaming must be pre-authorized recurring."],"benefits":[],"sourceUrl":"https://www.simplii.com/en/credit-cards/cash-back-visa.html","feeSourceUrl":"https://www.simplii.com/content/dam/simplii-public-assets/documents/pdf/credit-cards/L12658EINT.pdf","sourceLabel":"Simplii · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"rbc-cashback-mastercard-ca","name":"RBC Cash Back Mastercard","issuer":"RBC","network":"Mastercard","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#225b91,#152c48)","rewards":{"groceries":2,"gas":1,"ev_charging":1,"transit":1,"other":0.5},"caps":{},"conditions":["Unlimited cash back from Oct 1, 2026, under current terms.","Costco and Walmart are not eligible grocery merchants; select warehouse/other instead."],"benefits":[],"sourceUrl":"https://www.rbcroyalbank.com/credit-cards/cardholders/cash-back-updates.html","feeSourceUrl":"https://www.rbcroyalbank.com/credit-cards/cash-back/rbc-cash-back-mastercard/rbc-cash-back-mastercard-co-application.pdf","sourceLabel":"RBC · retrieved Dec 17, 2026","effectiveFrom":"2026-10-01","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"rbc-cashback-preferred-we-ca","name":"RBC Cash Back Preferred World Elite Mastercard","issuer":"RBC","network":"Mastercard","annualFee":120,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#225b91,#152c48)","rewards":{"groceries":3,"dining":3,"gas":3,"ev_charging":3,"transit":3,"streaming":3,"other":1},"caps":{},"conditions":["Unlimited cash back from Oct 1, 2026.","Merchant classification determines category; ordinary retail purchases are base rate."],"benefits":[],"sourceUrl":"https://www.rbcroyalbank.com/credit-cards/cash-back/rbc-preferred-world-elite-mastercard.html","feeSourceUrl":"https://www.rbcroyalbank.com/credit-cards/cash-back/rbc-cash-back-preferred-world-elite-mastercard/rbc-cash-back-preferred-world-elite-mastercard-co-application.pdf","sourceLabel":"RBC · retrieved Dec 17, 2026","effectiveFrom":"2026-10-01","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"cibc-dividend-visa-ca","name":"CIBC Dividend Visa","issuer":"CIBC","network":"Visa","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#893c42,#4a2027)","rewards":{"groceries":2,"gas":1,"ev_charging":1,"transit":1,"dining":1,"recurring_bills":1,"streaming":1,"other":0.5},"caps":{"groceries":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"gas":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"ev_charging":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"transit":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"dining":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"recurring_bills":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"streaming":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"}},"conditions":["Bonus rates end when either $20,000 qualifying spend or $30,000 total annual spend is reached. Enter the smaller remaining balance.","Canadian transit only. Streaming must be recurring. CIBC by Expedia portal bonus is not modeled."],"benefits":[],"sourceUrl":"https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/dividend-visa-card.html","feeSourceUrl":"https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/documents/cibc-creditcard-annual-interest-rate-fees-11995-en.pdf","sourceLabel":"CIBC · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed","canadaOnlyCategories":["transit"]},
  {"id":"cibc-dividend-platinum-ca","name":"CIBC Dividend Platinum Visa","issuer":"CIBC","network":"Visa","annualFee":99,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#893c42,#4a2027)","rewards":{"groceries":3,"gas":3,"ev_charging":3,"transit":2,"dining":2,"recurring_bills":2,"streaming":2,"other":1},"caps":{"groceries":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"gas":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"ev_charging":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"transit":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"dining":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"recurring_bills":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"},"streaming":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $30,000 total spend"}},"conditions":["Bonus rates end when either $20,000 qualifying spend or $30,000 total annual spend is reached. Enter the smaller remaining balance.","Canadian transit only. Streaming must be recurring. CIBC by Expedia portal bonus is not modeled."],"benefits":[],"sourceUrl":"https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/dividend-visa-platinum-card.html","feeSourceUrl":"https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/documents/cibc-creditcard-annual-interest-rate-fees-11995-en.pdf","sourceLabel":"CIBC · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed","canadaOnlyCategories":["transit"]},
  {"id":"cibc-dividend-infinite-ca","name":"CIBC Dividend Visa Infinite","issuer":"CIBC","network":"Visa","annualFee":120,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#893c42,#4a2027)","rewards":{"groceries":4,"gas":4,"ev_charging":4,"transit":2,"dining":2,"recurring_bills":2,"streaming":2,"other":1},"caps":{"groceries":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"},"gas":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"},"ev_charging":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"},"transit":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"},"dining":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"},"recurring_bills":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"},"streaming":{"amount":20000,"period":"annual; enter smaller remaining balance of $20,000 bonus spend and $50,000 total spend"}},"conditions":["Bonus rates end when either $20,000 qualifying spend or $50,000 total annual spend is reached. Enter the smaller remaining balance.","Canadian transit only. Streaming must be recurring. CIBC by Expedia portal bonus is not modeled."],"benefits":[],"sourceUrl":"https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/dividend-visa-infinite-card.html","feeSourceUrl":"https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/documents/cibc-creditcard-annual-interest-rate-fees-11995-en.pdf","sourceLabel":"CIBC · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed","canadaOnlyCategories":["transit"]},
  {"id":"bmo-cashback-world-elite-ca","name":"BMO CashBack World Elite Mastercard","issuer":"BMO","network":"Mastercard","annualFee":139,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#225b91,#152c48)","rewards":{"groceries":5,"transit":4,"gas":3,"ev_charging":3,"recurring_bills":2,"streaming":2,"other":1},"caps":{"groceries":{"amount":500,"period":"statement period"},"transit":{"amount":300,"period":"statement period"},"gas":{"amount":300,"period":"statement period, shared gas and EV"},"ev_charging":{"amount":300,"period":"statement period, shared gas and EV"},"recurring_bills":{"amount":500,"period":"statement period, shared recurring bills"},"streaming":{"amount":500,"period":"statement period, shared recurring bills"}},"conditions":["Canadian merchants only for accelerated categories; statement caps apply.","Streaming must qualify as a recurring bill."],"benefits":[],"sourceUrl":"https://www.bmo.com/en-ca/main/personal/credit-cards/bmo-cashback-world-elite-mastercard/","feeSourceUrl":"https://www.bmo.com/pdf/cost-of-borrowing-en.pdf","sourceLabel":"BMO · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed","canadaOnlyBonus":true},
  {"id":"desjardins-cashback-visa-ca","name":"Desjardins Cash Back Visa","issuer":"Desjardins","network":"Visa","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#326b53,#193e32)","rewards":{"dining":2,"entertainment":2,"transit":2,"ev_charging":2,"recurring_bills":2,"streaming":2,"other":0.5},"caps":{"dining":{"amount":3600,"period":"calendar year, restaurants"},"recurring_bills":{"amount":3600,"period":"calendar year, shared pre-authorized payments"},"streaming":{"amount":3600,"period":"calendar year, shared pre-authorized payments"}},"conditions":["Restaurant and recurring spend each have separate $3,600 annual caps; bars are not restaurants.","Alternative transportation includes eligible EV charging, transit and taxis; regular gas is excluded.","Streaming must be pre-authorized."],"benefits":[],"sourceUrl":"https://www.desjardins.com/en/credit-cards/cash-back-visa.html","feeSourceUrl":"https://www.desjardins.com/content/dam/pdf/en/personal/credit-cards/terms-conditions-outside-quebec.pdf","sourceLabel":"Desjardins · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"desjardins-cashback-mastercard-ca","name":"Desjardins Cash Back Mastercard","issuer":"Desjardins","network":"Mastercard","annualFee":0,"fxFee":2.5,"pointValue":0.01,"foreignRewardEligible":true,"color":"linear-gradient(135deg,#326b53,#193e32)","rewards":{"dining":2,"entertainment":2,"transit":2,"ev_charging":2,"recurring_bills":2,"streaming":2,"other":0.5},"caps":{"dining":{"amount":3600,"period":"calendar year, restaurants"},"recurring_bills":{"amount":3600,"period":"calendar year, shared pre-authorized payments"},"streaming":{"amount":3600,"period":"calendar year, shared pre-authorized payments"}},"conditions":["Restaurant and recurring spend each have separate $3,600 annual caps; bars are not restaurants.","Alternative transportation includes eligible EV charging, transit and taxis; regular gas is excluded.","Streaming must be pre-authorized."],"benefits":[],"sourceUrl":"https://www.desjardins.com/en/credit-cards/cash-back-mastercard.html","feeSourceUrl":"https://www.desjardins.com/content/dam/pdf/en/personal/credit-cards/terms-conditions-outside-quebec.pdf","sourceLabel":"Desjardins · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed"},
  {"id":"home-trust-preferred-visa-ca","name":"Home Trust Preferred Visa","issuer":"Home Trust","network":"Visa","annualFee":0,"fxFee":0,"pointValue":0.01,"foreignRewardEligible":false,"color":"linear-gradient(135deg,#41586d,#25323f)","rewards":{"other":1},"caps":{},"conditions":["1% for eligible Canadian merchant purchases in CAD; foreign merchant purchases get zero even in CAD.","No foreign transaction fee; unavailable in Quebec."],"benefits":["No foreign transaction fee","Purchase protection may apply"],"sourceUrl":"https://hometrust.ca/credit-cards/preferred-visa-card/","feeSourceUrl":"https://www.hometrust.ca/content/dam/hometrust/pdfs/credit-cards/preferred-visa-card/HT-17X05127-Cardholder-Agreement-June2026-WEB.pdf","sourceLabel":"Home Trust · retrieved Dec 17, 2026","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","reviewStatus":"reviewed","domesticMerchantOnlyRewards":true},
  {"pointValue":0.01,"foreignRewardEligible":true,"reviewStatus":"reviewed","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","benefits":[],"id":"nbc-mycredit-mastercard-ca","name":"National Bank mycredit Mastercard","issuer":"National Bank","network":"Mastercard","annualFee":0,"fxFee":2.5,"color":"linear-gradient(135deg,#873a41,#4b2329)","rewards":{"dining":1,"recurring_bills":1,"streaming":1,"other":0.5},"caps":{},"conditions":["Eligible restaurant and pre-authorized recurring purchases; other purchases earn 0.5%.","Streaming must qualify as recurring."],"sourceUrl":"https://www.nbc.ca/personal/mastercard-credit-cards/my-credit.html","feeSourceUrl":"https://www.nbc.ca/personal/help-centre/credit-card/fees-rates-limits/fees-foreign-currency-credit-card.html","sourceLabel":"National Bank · retrieved Dec 17, 2026"},
  {"pointValue":0.01,"foreignRewardEligible":true,"reviewStatus":"reviewed","effectiveFrom":"2026-12-17","retrievedAt":"2026-12-17","benefits":[],"id":"desjardins-cashback-world-elite-ca","name":"Desjardins Cash Back World Elite Mastercard","issuer":"Desjardins","network":"Mastercard","annualFee":100,"fxFee":2.5,"color":"linear-gradient(135deg,#326b53,#193e32)","rewards":{"groceries":4,"dining":3,"entertainment":3,"transit":3,"ev_charging":3,"other":1},"caps":{"groceries":{"amount":10000,"period":"calendar year"},"dining":{"amount":6000,"period":"calendar year"}},"conditions":["4% grocery up to $10,000 and 3% restaurant up to $6,000 per calendar year, then 1%.","Eligible entertainment and alternative transportation (including EV and transit) earn 3%; ordinary gas does not."],"sourceUrl":"https://www.desjardins.com/en/credit-cards/cash-back-world-elite-mastercard.html","feeSourceUrl":"https://www.desjardins.com/content/dam/pdf/en/personal/credit-cards/terms-conditions-outside-quebec.pdf","sourceLabel":"Desjardins · retrieved Dec 17, 2026"}
];
for(const card of catalogue){
 card.points=['amex-cobalt-ca','scotia-passport-visa-infinite-ca'].includes(card.id);
 if(/^(rbc-|desjardins-|cibc-dividend-|td-cashback-visa-ca|scotia-momentum-(no-fee|visa))/.test(card.id)){
   card.retrievedAt='2026-12-20';
   Object.assign(card,{source_url:card.sourceUrl,source_title:card.name+' issuer terms',effective_from:card.id.startsWith('rbc-')?'2026-10-01':null,retrieved_at:'2026-12-20',review_status:'category and cap checked',sourceLabel:card.issuer+' · earn rules reviewed Dec 20, 2026'});
 }
}
// Standard, non-promotional rates. A null effective date means the issuer
// publishes current terms without identifying their original start date.
function product(id,name,issuer,network,annualFee,fxFee,color,rewards,sourceUrl,conditions,extra={}){
 const sourceLabel=issuer+' · checked Dec 20, 2026';
 catalogue.push({id,name,issuer,network,annualFee,fxFee,color:'linear-gradient(135deg,'+color+')',
  pointValue:.01,rewards,conditions,benefits:[],sourceUrl,sourceLabel,foreignRewardEligible:true,
  source_url:sourceUrl,source_title:name+' rewards and fees',retrieved_at:'2026-12-20',
  review_status:'standard rates reviewed',effective_from:null,wave:1,...extra});
}
const limit=(amount,period)=>({amount,period});
const rogers='https://www.rogersbank.com/';
for(const elite of [false,true]){
 const amount=elite?61000:16000;
 product(elite?'rogers-red-world-elite-ca':'rogers-red-ca',elite?'Rogers Red World Elite Mastercard':'Rogers Red Mastercard',
  'Rogers Bank','Mastercard',0,2.5,elite?'#82202b,#190a13':'#ec303d,#940d19',{other:elite?1.5:1},
  rogers+'en/'+(elite?'rogers_red_worldelite_mastercard_details':'rogers_red_mastercard_details'),
  ['Eligible Rogers bills and purchases earn 5% directly. Redeeming rewards against a bill adds no bonus.',
   'Eligible service earns 2% on ordinary spend. USD purchases earn '+(elite?3:2)+'%. After $'+amount.toLocaleString('en-CA')+' in annual spend, all purchases earn '+(elite?1.5:1)+'%.'],
  {rogers:true,usdRate:elite?3:2,annualCap:limit(amount,'annual, all spending'),effective_from:'2026-11-18',
   references:[rogers+'en/compare_cards',rogers+'en/help_centre_answers/upcoming_account_changes/']});
}
const choices={groceries:'Groceries',dining:'Restaurants',gas:'Gas',entertainment:'Entertainment',furniture:'Furniture',
 hotel:'Hotel / motel',pharmacy:'Drug stores',recurring_bills:'Recurring bills',home_improvement:'Home improvement',
 transit:'Public transit / parking',fitness:'Fitness & sports clubs',games:'E-games',foreign:'Foreign currency'};
for(const world of [false,true]){
 product(world?'tangerine-world-ca':'tangerine-money-back-ca',world?'Tangerine Money-Back World Mastercard':'Tangerine Money-Back Mastercard',
  'Tangerine','Mastercard',0,2.5,world?'#694121,#13100f':'#fb812f,#c84206',{other:.5},
  'https://www.tangerine.ca/en/personal/spend/credit-cards/'+(world?'world-credit-card':'money-back-credit-card'),
  ['2% in your active categories, 0.5% elsewhere. A third category requires automatic deposits to Tangerine Savings. Unset categories earn the baseline.'],
  {choices,references:['https://www.tangerine.ca/en/personal/spend/credit-cards/cash-back']});
}
const neo='https://www.neofinancial.com/';
const neoRefs=['https://support.neofinancial.com/en/articles/14009955-boost-your-card-s-cashback-rates','https://support.neofinancial.com/en/articles/14009958-how-neo-s-cashback-works','https://support.neofinancial.com/en/articles/14009843-fees-on-your-credit-card'];
product('neo-mastercard-ca','Neo Mastercard','Neo Financial','Mastercard',0,3,'#414751,#101215',{other:0},
 neo+'credit-cards/neo-mastercard',['Standard credit. No category cash back since Oct 1, 2026. Variable partner offers excluded.'],
 {effective_from:'2026-10-01',references:[...neoRefs,neo+'whats-changing-october-2026']});
for(const elite of [false,true]){
 const gas=limit(1000,'monthly, gas and EV'),bills=limit(500,'monthly, recurring payments');
 product(elite?'neo-world-elite-ca':'neo-world-ca','Neo World '+(elite?'Elite ':'')+'Mastercard · Gas & Grocery',
  'Neo Financial','Mastercard',elite?149:0,3,elite?'#424653,#08090b':'#236c72,#132731',
  {groceries:elite?5:2,gas:elite?3:2,ev_charging:elite?3:2,recurring_bills:elite?4:2,other:elite?1:.5},neo+'credit-cards/gas-and-grocery',
  ['Gas & Grocery plan only. Monthly limits are $1,000 groceries, $1,000 gas and EV, $500 recurring. Variable partner offers, boosts and membership reimbursements excluded. Check your plan in Neo.'],
  {caps:{groceries:limit(1000,'monthly, grocery'),gas,ev_charging:gas,recurring_bills:bills},references:neoRefs});
}
const amex='https://www.americanexpress.com/en-ca/';
const mr='Membership Rewards estimated at 1¢ per point for eligible purchase credits. Other redemptions vary.';
const mrDetails={points:true,references:[amex+'benefits/membership-rewards/the-platinum-card/']};
product('amex-gold-rewards-ca','American Express Gold Rewards','American Express','Amex',250,2.5,'#ba9455,#695130',
 {groceries:2,gas:2,pharmacy:2,travel:2,hotel:2,other:1},amex+'credit-cards/gold-rewards-card/',
 [mr,'2× at eligible Canadian grocery stores, gas stations and drugstores, and on eligible travel. Booking portal bonuses excluded.'],
 {...mrDetails,canadaOnlyCategories:['groceries','gas','pharmacy']});
product('amex-platinum-ca','American Express Platinum','American Express','Amex',799,2.5,'#8c939c,#363e48',
 {dining:2,travel:2,hotel:2,other:1},amex+'charge-cards/the-platinum-card/',
 [mr,'2× on eligible dining in Canada and eligible travel. Booking portal bonuses excluded.'],{...mrDetails,canadaOnlyCategories:['dining']});
for(const preferred of [false,true]){
 const bonus=preferred?4:2,base=preferred?2:1.25,amount=preferred?30000:15000;
 product(preferred?'amex-simplycash-preferred-ca':'amex-simplycash-ca','American Express SimplyCash'+(preferred?' Preferred':''),
  'American Express','Amex',preferred?119.88:0,2.5,preferred?'#454d58,#11151b':'#317caf,#173d65',
  {gas:bonus,groceries:bonus,other:base},amex+'credit-cards/simply-cash'+(preferred?'-preferred':'')+'/',
  [bonus+'% at eligible Canadian gas stations and on the first $'+amount.toLocaleString('en-CA')+' of annual eligible Canadian groceries. '+base+'% otherwise.'],
  {canadaOnlyBonus:true,caps:{groceries:limit(amount,'annual, groceries')},references:[amex+'services/ways-to-pay/recurring-bills/']});
}
const scotia='https://www.scotiabank.com/ca/en/personal/';
const goldRates={groceries:5,dining:5,entertainment:5,gas:3,transit:3,streaming:3,other:1};
product('scotia-gold-amex-ca','Scotiabank Gold American Express','Scotiabank','Amex',120,0,'#a3824a,#563311',
 goldRates,scotia+'credit-cards/american-express/gold-card.html',
 ['6× at participating Empire grocers, 5× at eligible grocery, dining and entertainment merchants, 3× on gas, transit and select streaming. First $50,000 combined each calendar year.',
  'Non-CAD earns 1× with no FX fee. Scene+ Travel estimate uses 100 points per $1 (1¢ each). Account credits may be worth less.'],
 {points:true,empireRate:6,cadBonus:true,caps:Object.fromEntries(Object.keys(goldRates).filter(k=>k!=='other').map(k=>[k,limit(50000,'calendar year, shared accelerated categories')])),
 references:[scotia+'programs-services/sceneplus-rewards/earn-redeem.html']});

for(const card of catalogue){
 // Preserve the date of the original rule snapshot where an issuer gives no change date.
 if(!card.source_url){
   Object.assign(card,{source_url:card.sourceUrl,source_title:card.name+' issuer terms',
     effective_from:card.effectiveFrom||null,retrieved_at:card.retrievedAt||'2026-12-17',review_status:card.reviewStatus||'prior catalogue'});
 }
}
if (typeof module !== "undefined" && module.exports) module.exports = catalogue;
else root.CardAdvisorCatalogue = catalogue;
})(typeof window !== "undefined" ? window : globalThis);
