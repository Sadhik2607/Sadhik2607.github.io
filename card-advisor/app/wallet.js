import {renderHardwareCard,attachCardTilt} from '../releases/flagship-20261218/js/cards3d.js';
const $=id=>document.getElementById(id), cards=window.CardAdvisorCatalogue, engine=window.CardAdvisorEngine;
const get=id=>cards.find(c=>c.id===id), key='ca.wallet.local.v1';
let saved=[], local=true, demo=true, remaining={};
try {
 const data=JSON.parse(localStorage.getItem(key));
 if(Array.isArray(data)){
  saved=data.filter(x=>get(x?.id)&&typeof x.label==='string'&&/^(\d{4})?$/.test(x.label)).map(({id,label})=>({id,label}));
  demo=!saved.length;
 }
} catch {local=false}
const categories={groceries:'Groceries',dining:'Restaurants & cafés',electronics:'Electronics',travel:'Travel',gas:'Gas',ev_charging:'EV charging',pharmacy:'Pharmacy',warehouse:'Warehouse',streaming:'Streaming',recurring_bills:'Recurring bills',entertainment:'Entertainment',transit:'Transit',online:'Online shopping',other:'Other'};
for(const [v,t] of Object.entries(categories)) $('category').add(new Option(t,v));
const money=v=>v.toLocaleString('en-CA',{style:'currency',currency:'CAD'});
const range=(a,b)=>money(a)+(a===b?'':' – '+money(b));
const row=(a,b)=>`<div class="line"><span>${a}</span><strong>${b}</strong></div>`;
function render(reset=true){
 const wallet=demo?cards.slice(0,3):saved.map(x=>get(x.id));
 $('mode').textContent=demo?'Demo data':local?'On this device':'This tab only';
 $('status').textContent=(local?'Only product IDs and optional labels are saved in this browser.':'Storage unavailable. Changes may be lost on refresh.')+' Purchase details stay in memory.';
 const amount=Number($('amount').value),category=$('category').value,merchantCountry=$('place').value,foreignCurrency=$('currency').value!=='CAD';
 $('conversion').hidden=!foreignCurrency;
 $('partner').hidden=category!=='groceries'||merchantCountry!=='CA'||!wallet.some(c=>c.id.startsWith('scotia-passport'));
 const out=$('results');
 if(!wallet.length){out.textContent='Add a card to start comparing.';return}
 if(!/^\d{1,6}(\.\d{0,2})?$/.test($('amount').value)||amount<=0){out.textContent='Enter a positive CAD amount below $1,000,000 with up to two decimals.';return}
 const ranked=engine.calculate(wallet,{amount,category,merchantCountry,foreignCurrency,remaining,empire:!$('partner').hidden&&$('empire').checked,acceptsAmex:$('amex').checked});
 const {kind,winner,advantage}=engine.verdict(ranked);
 const capped=ranked.filter(x=>x.accepted&&x.cap);
 if(reset){
 $('caps').innerHTML=capped.length?`<details><summary>Remaining bonus spend (${capped.length})</summary><p>Leave blank if unknown. Enter 0 if the cap is exhausted.</p>${capped.map(r=>`<label>${r.name} · ${money(r.cap.amount)} ${r.cap.period}<input type="number" min="0" max="${r.cap.amount}" step=".01" data-cap="${r.id}" placeholder="Unknown" value="${remaining[r.id]??''}"></label>`).join('')}</details>`:'';
 }
 const headline={tie:'Tied for first',conditional:'Depends on remaining caps',best:'Best estimated return',only:'Only eligible card'};
 out.innerHTML=(winner?'':'<p>No wallet card accepted. Check merchant acceptance.</p>')+ranked.map(r=>{
 const c=get(r.id),top=r===winner,label=saved.find(x=>x.id===r.id)?.label;
 if(!r.accepted)return `<article>${c.name} · Amex excluded</article>`;
 const art={issuer:c.issuer,shortName:c.name.replace(c.issuer,'').trim()||c.name,network:c.network.toLowerCase(),networkLabel:c.network,fxFeeRate:c.fxFee/100,design:{bg:c.color,accent:'#fff',chip:'gold'}};
 return `<article>${top?`<small>${headline[kind]}</small>${renderHardwareCard(art,{last4:label||'••••'})}`:''}
 <h2>${r.name}${label?' · '+label:''}</h2>
 <div class="value">${range(r.minNet,r.net)}</div><small>Estimated net value · CAD</small>
 ${top&&kind==='conditional'?'<p>Ranked by potential return. Enter remaining bonus spend to narrow the range.</p>':''}
 ${top&&kind==='best'&&advantage>0?`<p>At least ${money(advantage)} ahead of the next card.</p>`:''}
 ${row('Rewards',range(r.minRewards,r.rewards))}${row('Foreign exchange fee',money(r.fxCost))}
 <details><summary>How this was calculated</summary>
 <p>${money(amount)} × ${Number((r.multiplier*r.pointValue*100).toFixed(3))}% estimated earn rate${r.cap?' up to the remaining cap, then '+Number((r.fallback*r.pointValue*100).toFixed(3))+'%':''}. FX fee applied at ${foreignCurrency?c.fxFee:0}%.</p>
 <p>${c.conditions.join(' ')}</p><p>Protections may apply · ${r.protections.join(' · ')||'No matching protection recorded'}. Check the current certificate with your insurer.</p>
 <a href="${c.sourceUrl}" target="_blank" rel="noopener noreferrer">${c.sourceLabel}</a>
 ${c.feeSourceUrl?`<a href="${c.feeSourceUrl}" target="_blank" rel="noopener noreferrer"> · Fee terms</a>`:''}</details></article>`
 }).join('')+'<p>Demo data · Dec 17, 2026 catalogue. Merchant coding, rounding and redemption value can change the result. Annual fees are excluded.</p>';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)attachCardTilt(out);
}
function picker(){
 $('instructions').textContent=saved.length?'Saved cards replace the examples.':'Your first card starts a separate wallet without the sample cards.';
 $('saved').innerHTML=saved.map(x=>row(get(x.id).name+(x.label?' · '+x.label:''),`<button data-remove="${x.id}">Remove</button>`)).join('');
 const q=$('search').value.trim().toLowerCase();
 $('choices').innerHTML=cards.filter(c=>!saved.some(x=>x.id===c.id)&&(c.issuer+' '+c.name).toLowerCase().includes(q)).map(c=>row(c.name,`<button data-add="${c.id}">Add</button>`)).join('')||'No more matches';
}
$('picker').onclick=e=>{
 const {add,remove}=e.target.dataset;
 if(!add&&!remove)return;
 const label=$('label').value;
 if(add&&label&&!/^\d{4}$/.test(label)){$('feedback').textContent='Use four digits or leave the label blank.';return}
 if(remove&&!confirm('Remove '+get(remove).name+' and its label from this browser?'))return;
 saved=add?[...saved,{id:add,label}]:saved.filter(x=>x.id!==remove);
 try{localStorage.setItem(key,JSON.stringify(saved));local=true}catch{local=false}
 demo=!saved.length;remaining={};
 $('label').value=$('search').value='';
 $('feedback').textContent=local?(add?'Card added.':demo?'Last card removed. Showing demo data.':'Card removed.'):'Browser storage unavailable. Changes only apply to this tab.';
 picker();render();
};
$('manage').onclick=$('add').onclick=()=>{ $('feedback').textContent=$('search').value=$('label').value=''; picker();$('picker').showModal() };
$('close').onclick=()=>$('picker').close();
$('search').oninput=picker;
$('entry').oninput=e=>{
 const id=e.target.dataset.cap;
 if(id){
 if(e.target.value&&!e.target.validity.valid){delete remaining[id];$('results').textContent='Check the remaining amount against the listed cap.';return}
 remaining[id]=e.target.value===''?undefined:Number(e.target.value);
 }else if(e.target.id==='category')remaining={};
 render(!id);
};
render();

