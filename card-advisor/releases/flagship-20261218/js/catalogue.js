// Presentation only. Rates, conditions and sources come from app/catalogue.js.
// Deterministic, local-only data — zero external APIs.

export const CATEGORIES = [
  { id: 'groceries', label: 'Groceries', short: 'Groceries', icon: 'shopping-bag' },
  { id: 'dining', label: 'Restaurants / cafés', short: 'Dining', icon: 'utensils' },
  { id: 'electronics', label: 'Electronics', short: 'Electronics', icon: 'cpu' },
  { id: 'travel', label: 'Travel', short: 'Travel', icon: 'plane' },
  { id: 'transit', label: 'Transit', short: 'Transit', icon: 'train' },
  { id: 'gas', label: 'Gasoline', short: 'Gas', icon: 'fuel' },
  { id: 'ev', label: 'EV charging', short: 'EV', icon: 'zap' },
  { id: 'pharmacy', label: 'Pharmacy', short: 'Pharmacy', icon: 'heart-pulse' },
  { id: 'warehouse', label: 'Warehouse / superstore', short: 'Warehouse', icon: 'warehouse' },
  { id: 'streaming', label: 'Streaming subscription', short: 'Streaming', icon: 'play-circle' },
  { id: 'recurring', label: 'Recurring bills', short: 'Recurring', icon: 'repeat' },
  { id: 'entertainment', label: 'Entertainment', short: 'Entertainment', icon: 'ticket' },
  { id: 'online', label: 'Online shopping', short: 'Online', icon: 'globe' },
  { id: 'other', label: 'Something else', short: 'Other', icon: 'layers' },
];

for(const [id,label] of Object.entries(globalThis.CardSettings.additional)) CATEGORIES.push({id,label,short:label,icon:'shopping-bag'});
export const CATALOGUE_VERIFIED_DATE = 'Dec 20, 2026';

const artwork = {
  "amex-cobalt-ca": {
    "id": "amex-cobalt",
    "shortName": "Amex Cobalt",
    "design": {
      "bg": "linear-gradient(135deg, #27348B 0%, #1C2566 48%, #0F153E 100%)",
      "accent": "#7C93FF",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "cobalt-metal"
    },
    "defaultLast4": "2048",
    "featured": true,
    "protections": [
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Up to $1,000 coverage when charged in full to card (conditions apply)."
      },
      {
        "id": "purchase",
        "label": "Purchase protection",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day theft & damage coverage on eligible items."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online",
          "warehouse"
        ],
        "detail": "Doubles manufacturer warranty up to 1 additional year."
      },
      {
        "id": "travel-med",
        "label": "Emergency travel medical",
        "categories": [
          "travel"
        ],
        "detail": "Up to 15 days coverage for eligible cardholders under 65."
      }
    ]
  },
  "scotia-passport-visa-infinite-ca": {
    "id": "scotia-passport-vi",
    "shortName": "Passport Visa Infinite",
    "design": {
      "bg": "linear-gradient(135deg, #1E2229 0%, #111419 55%, #090B0E 100%)",
      "accent": "#E11D48",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "obsidian-matte"
    },
    "defaultLast4": "7812",
    "featured": true,
    "protections": [
      {
        "id": "no-fx",
        "label": "No foreign transaction fee",
        "categories": [
          "travel",
          "online",
          "electronics",
          "dining",
          "groceries",
          "other"
        ],
        "detail": "0% FX markup on foreign currency purchases worldwide."
      },
      {
        "id": "lounge",
        "label": "Six lounge visits after enrollment",
        "categories": [
          "travel"
        ],
        "detail": "6 complimentary Visa Airport Companion passes per year."
      },
      {
        "id": "purchase",
        "label": "Purchase protection",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day coverage against theft, loss, or damage."
      },
      {
        "id": "travel-med",
        "label": "Travel emergency medical",
        "categories": [
          "travel"
        ],
        "detail": "Up to 25 days of emergency travel medical coverage."
      }
    ]
  },
  "wealthsimple-visa-infinite-plus-ca": {
    "id": "wealthsimple-vi",
    "shortName": "Wealthsimple Visa",
    "design": {
      "bg": "linear-gradient(135deg, #194335 0%, #0E2B22 52%, #071913 100%)",
      "accent": "#C8F169",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "pine-titanium"
    },
    "defaultLast4": "4410",
    "featured": true,
    "protections": [
      {
        "id": "no-fx",
        "label": "No foreign transaction fee",
        "categories": [
          "travel",
          "online",
          "electronics",
          "dining",
          "groceries",
          "other"
        ],
        "detail": "0% FX fee on international spend (non-CAD purchases excluded from cash back)."
      },
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Coverage for eligible smartphones & tablets."
      },
      {
        "id": "purchase",
        "label": "Purchase protection",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day purchase security on eligible goods."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online",
          "warehouse"
        ],
        "detail": "Extends eligible manufacturer warranty up to 1 year."
      }
    ]
  },
  "bmo-cashback-world-elite-ca": {
    "id": "bmo-cashback-we",
    "shortName": "BMO CashBack WE",
    "design": {
      "bg": "linear-gradient(135deg, #102A4C 0%, #0A1B33 55%, #061020 100%)",
      "accent": "#38BDF8",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "navy-brushed"
    },
    "defaultLast4": "8821",
    "protections": [
      {
        "id": "roadside",
        "label": "Roadside assistance",
        "categories": [
          "gas",
          "ev",
          "travel"
        ],
        "detail": "Basic BMO Roadside Assistance included."
      },
      {
        "id": "purchase",
        "label": "Purchase protection",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day protection against theft or damage."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online",
          "warehouse"
        ],
        "detail": "Up to 1 additional year on eligible warranties."
      }
    ]
  },
  "td-cashback-visa-infinite-ca": {
    "id": "td-cashback-vi",
    "shortName": "TD Cash Back VI",
    "design": {
      "bg": "linear-gradient(135deg, #0D6E32 0%, #084C22 55%, #042E14 100%)",
      "accent": "#4ADE80",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "emerald-satin"
    },
    "defaultLast4": "3319",
    "protections": [
      {
        "id": "deluxe-auto",
        "label": "Deluxe TD Auto Club",
        "categories": [
          "gas",
          "ev",
          "travel"
        ],
        "detail": "24/7 roadside assistance across Canada & US."
      },
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day coverage for eligible purchases."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online",
          "warehouse"
        ],
        "detail": "Doubles manufacturer warranty up to 1 year."
      }
    ]
  },
  "scotia-momentum-infinite-ca": {
    "id": "scotia-momentum-vi",
    "shortName": "Momentum Visa Infinite",
    "design": {
      "bg": "linear-gradient(135deg, #991B1B 0%, #6B1115 55%, #3B080B 100%)",
      "accent": "#FCA5A5",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "crimson-metal"
    },
    "defaultLast4": "6104",
    "protections": [
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Up to $1,000 coverage on financed or paid phones."
      },
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day theft & damage coverage."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online",
          "warehouse"
        ],
        "detail": "Up to 1 extra year of manufacturer warranty."
      }
    ]
  },
  "cibc-dividend-infinite-ca": {
    "id": "cibc-dividend-vi",
    "shortName": "CIBC Dividend VI",
    "design": {
      "bg": "linear-gradient(135deg, #7E192E 0%, #520D1C 55%, #2D060F 100%)",
      "accent": "#FBBF24",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "burgundy-satin"
    },
    "defaultLast4": "9052",
    "protections": [
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Up to $1,000 mobile device protection."
      },
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day protection on eligible items."
      }
    ]
  },
  "simplii-cashback-visa-ca": {
    "id": "simplii-cashback-visa",
    "shortName": "Simplii Cash Back",
    "design": {
      "bg": "linear-gradient(135deg, #D93829 0%, #A72217 55%, #6A120C 100%)",
      "accent": "#FDE047",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "coral-matte"
    },
    "defaultLast4": "1120",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day coverage on eligible items."
      }
    ]
  },
  "rbc-cashback-preferred-we-ca": {
    "id": "rbc-cashback-preferred-we",
    "shortName": "RBC Cash Back WE",
    "design": {
      "bg": "linear-gradient(135deg, #0B3B75 0%, #06254C 55%, #04152E 100%)",
      "accent": "#FACC15",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "royal-blue"
    },
    "defaultLast4": "5501",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day protection against theft or damage."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online",
          "warehouse"
        ],
        "detail": "Doubles manufacturer warranty up to 1 year."
      }
    ]
  },
  "desjardins-cashback-world-elite-ca": {
    "id": "desjardins-cashback-we",
    "shortName": "Desjardins CB WE",
    "design": {
      "bg": "linear-gradient(135deg, #007A4D 0%, #005435 55%, #00311F 100%)",
      "accent": "#6EE7B7",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "forest-satin"
    },
    "defaultLast4": "7240",
    "protections": [
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Up to $1,000 coverage for eligible mobile devices."
      },
      {
        "id": "travel-med",
        "label": "Travel insurance",
        "categories": [
          "travel"
        ],
        "detail": "Up to 60 days emergency travel medical coverage."
      }
    ]
  },
  "home-trust-preferred-visa-ca": {
    "id": "home-trust-preferred-visa",
    "shortName": "Home Trust Preferred",
    "design": {
      "bg": "linear-gradient(135deg, #334155 0%, #1E293B 55%, #0F172A 100%)",
      "accent": "#94A3B8",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "slate-metal"
    },
    "defaultLast4": "4088",
    "protections": [
      {
        "id": "no-fx",
        "label": "No foreign transaction fee",
        "categories": [
          "travel",
          "online",
          "electronics",
          "dining",
          "groceries",
          "other"
        ],
        "detail": "0% FX fee with $0 annual fee."
      },
      {
        "id": "roadside",
        "label": "Free roadside assistance",
        "categories": [
          "gas",
          "ev",
          "travel"
        ],
        "detail": "24/7 roadside assistance included."
      }
    ]
  },
  "bmo-cashback-mastercard-ca": {
    "id": "bmo-cashback-mc",
    "shortName": "BMO CashBack MC",
    "design": {
      "bg": "linear-gradient(135deg, #0075BE 0%, #005187 55%, #003154 100%)",
      "accent": "#7DD3FC",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "cerulean-gloss"
    },
    "defaultLast4": "2911",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase protection",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day coverage on eligible items."
      }
    ]
  },
  "td-cashback-visa-ca": {
    "id": "td-cashback-visa",
    "shortName": "TD Cash Back Visa",
    "design": {
      "bg": "linear-gradient(135deg, #16A34A 0%, #15803D 55%, #14532D 100%)",
      "accent": "#BBF7D0",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "emerald-matte"
    },
    "defaultLast4": "1405",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day purchase security."
      }
    ]
  },
  "scotia-momentum-no-fee-ca": {
    "id": "scotia-momentum-nofee",
    "shortName": "Momentum No-Fee",
    "design": {
      "bg": "linear-gradient(135deg, #B91C1C 0%, #7F1D1D 55%, #450A0A 100%)",
      "accent": "#FECACA",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "ruby-matte"
    },
    "defaultLast4": "5018",
    "protections": []
  },
  "scotia-momentum-visa-ca": {
    "id": "scotia-momentum-visa",
    "shortName": "Momentum Visa",
    "design": {
      "bg": "linear-gradient(135deg, #DC2626 0%, #991B1B 55%, #5B0F0F 100%)",
      "accent": "#FCA5A5",
      "text": "#FFFFFF",
      "chip": "gold",
      "finish": "crimson-satin"
    },
    "defaultLast4": "7741",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day purchase coverage."
      }
    ]
  },
  "rbc-cashback-mastercard-ca": {
    "id": "rbc-cashback-mc",
    "shortName": "RBC Cash Back MC",
    "design": {
      "bg": "linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 55%, #172554 100%)",
      "accent": "#FDE047",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "royal-satin"
    },
    "defaultLast4": "3902",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day coverage against loss or damage."
      }
    ]
  },
  "cibc-dividend-visa-ca": {
    "id": "cibc-dividend-visa",
    "shortName": "CIBC Dividend",
    "design": {
      "bg": "linear-gradient(135deg, #9F1239 0%, #6D0C27 55%, #420617 100%)",
      "accent": "#FDA4AF",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "ruby-satin"
    },
    "defaultLast4": "6231",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day purchase security."
      }
    ]
  },
  "cibc-dividend-platinum-ca": {
    "id": "cibc-dividend-platinum",
    "shortName": "CIBC Dividend Plat",
    "design": {
      "bg": "linear-gradient(135deg, #52525B 0%, #3F3F46 55%, #18181B 100%)",
      "accent": "#E4E4E7",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "platinum-brush"
    },
    "defaultLast4": "8422",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase security",
        "categories": [
          "electronics",
          "online",
          "warehouse",
          "other"
        ],
        "detail": "90-day protection."
      },
      {
        "id": "warranty",
        "label": "Extended warranty",
        "categories": [
          "electronics",
          "online"
        ],
        "detail": "Up to 1 extra year of warranty."
      }
    ]
  },
  "desjardins-cashback-visa-ca": {
    "id": "desjardins-cashback-visa",
    "shortName": "Desjardins CB Visa",
    "design": {
      "bg": "linear-gradient(135deg, #059669 0%, #047857 55%, #064E3B 100%)",
      "accent": "#A7F3D0",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "jade-matte"
    },
    "defaultLast4": "4180",
    "protections": [
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Up to $1,000 coverage on eligible phones."
      }
    ]
  },
  "desjardins-cashback-mastercard-ca": {
    "id": "desjardins-cashback-mc",
    "shortName": "Desjardins CB MC",
    "design": {
      "bg": "linear-gradient(135deg, #0F766E 0%, #115E59 55%, #134E4A 100%)",
      "accent": "#5EEAD4",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "teal-matte"
    },
    "defaultLast4": "2015",
    "protections": [
      {
        "id": "mobile",
        "label": "Mobile-device insurance",
        "categories": [
          "electronics"
        ],
        "detail": "Up to $1,000 coverage on eligible phones."
      }
    ]
  },
  "nbc-mycredit-mastercard-ca": {
    "id": "nbc-mycredit-mc",
    "shortName": "NBC mycredit MC",
    "design": {
      "bg": "linear-gradient(135deg, #C8102E 0%, #8C0B20 55%, #4A0510 100%)",
      "accent": "#FCA5A5",
      "text": "#FFFFFF",
      "chip": "silver",
      "finish": "scarlet-brush"
    },
    "defaultLast4": "9913",
    "protections": [
      {
        "id": "purchase",
        "label": "Purchase insurance",
        "categories": [
          "electronics",
          "online",
          "other"
        ],
        "detail": "90-day coverage on eligible items."
      }
    ]
  }
};
const aliases = {ev_charging:'ev',recurring_bills:'recurring'};
export const CARDS=globalThis.CardAdvisorCatalogue.map(product=>{
 const {id,name,issuer,annualFee,network,pointValue,rewards,conditions,sourceUrl,color,fxFee,caps}=product;
 const rules=Object.keys(rewards).filter(k=>rewards[k]>rewards.other).map(k=>{
   const cap=caps?.[k], category=aliases[k]||k;
   return {categories:[category],rate:rewards[k],cap:cap&&{...cap,defaultMax:cap.amount,label:cap.period},
    note:category.replaceAll('_',' ')+ ' · '+rewards[k]+(product.points?'×':'%')+(cap?' up to $'+cap.amount.toLocaleString('en-CA')+' ('+cap.period+')':'')};
 });
 return {id,product,name,issuer,annualFee,annualFeeLabel:'$'+annualFee+'/yr',network:network.toLowerCase(),networkLabel:network,
   fxFeeRate:fxFee/100,pointValue,currencyUnit:product.points?' pts':'%',baseRate:rewards.other,rules,conditions,issuerUrl:sourceUrl,
   shortName:name,defaultLast4:'0000',protections:[],design:{bg:color,accent:'#eee',text:'#fff',chip:'silver',finish:'matte'},...artwork[id]};
});
export const DEFAULT_WALLET_IDS = ['amex-cobalt', 'scotia-passport-vi', 'wealthsimple-vi'];
export function getCardById(id){return CARDS.find(c=>c.id===id)}
