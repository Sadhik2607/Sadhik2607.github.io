import {account} from './account.js';
import config from './beta.js';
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
const cloud=account(config,new Set(cards.map(c=>c.id)),window.fetch.bind(window),location.origin);
let online=false, busy=false, device=saved;
$('account').hidden=!cloud;
function switchWallet(rows,active){
 online=active; saved=rows; demo=!online&&!rows.length; remaining={};
 $('caps').replaceChildren();
 $('account').textContent=online?'Sign out':'Sign in';
 render();
}
$('account').onclick=async()=>{
 if(busy)return;
 if(!online){$('access').showModal();return}
 busy=true;
 switchWallet(device,false);
 try{await cloud.end()}catch{$('status').textContent='Signed out here. Server sign-out could not be confirmed.'}
 finally{busy=false}
};
$('cancelLogin').onclick=()=>$('access').close();
$('access').oncancel=e=>{if(busy)e.preventDefault()};
$('access').onclose=()=>{
 $('address').value=$('code').value=$('authNote').textContent='';
 $('address').disabled=false;$('codeRow').hidden=true;$('proceed').textContent='Send sign-in code';
};
$('proceed').onclick=async()=>{
 if(busy||!cloud||!$('address').reportValidity())return;
 busy=$('proceed').disabled=$('cancelLogin').disabled=true;
 try{
  if($('codeRow').hidden){
   $('address').disabled=true;
   await cloud.start($('address').value);
   $('codeRow').hidden=false;$('proceed').textContent='Verify and open wallet';
   $('authNote').textContent='Check your invited email for the code.';$('code').focus();
  }else{
   await cloud.verify($('code').value.trim());
   const rows=await cloud.load();
   switchWallet(rows,true);$('access').close();
  }
 }catch{
  await cloud.end().catch(()=>{});
  $('address').disabled=false;$('code').value='';$('codeRow').hidden=true;
  $('proceed').textContent='Send sign-in code';
  $('authNote').textContent='Could not open your wallet. Check the invited address and request a new code.';
 }finally{busy=$('proceed').disabled=$('cancelLogin').disabled=false}
};
window.addEventListener('pagehide',()=>{if(online){switchWallet(device,false);$('picker').close();picker();cloud.end().catch(()=>{})}});
const categories={groceries:'Groceries',dining:'Restaurants & cafés',electronics:'Electronics',travel:'Travel',gas:'Gas',ev_charging:'EV charging',pharmacy:'Pharmacy',warehouse:'Warehouse',streaming:'Streaming',recurring_bills:'Recurring bills',entertainment:'Entertainment',transit:'Transit',online:'Online shopping',other:'Other'};
for(const [v,t] of Object.entries(categories)) $('category').add(new Option(t,v));
const money=v=>v.toLocaleString('en-CA',{style:'currency',currency:'CAD'});
const range=(a,b)=>money(a)+(a===b?'':' – '+money(b));
const row=(a,b)=>`<div class="line"><span>${a}</span><strong>${b}</strong></div>`;
function render(reset=true){
 const wallet=demo?cards.slice(0,3):saved.map(x=>get(x.id));
 $('mode').textContent=online?'Account wallet':demo?'Demo data':local?'On this device':'This tab only';
 $('status').textContent=(online?'Product IDs and labels are saved to your account.':local?'Only product IDs and optional labels are saved in this browser.':'Storage unavailable. Changes may be lost on refresh.')+' Purchase details stay in memory.';
 const amount=Number($('amount').value),category=$('category').value,merchantCountry=$('place').value,foreignCurrency=$('currency').value!=='CAD';
 $('conversion').hidden=!foreignCurrency;
 $('partner').hidden=category!=='groceries'||merchantCountry!=='CA'||!wallet.some(c=>c.id.startsWith('scotia-passport'));
 const out=$('results');
 if(!wallet.length){$('caps').replaceChildren();out.textContent='Add a card to start comparing.';return}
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
 $('actions').hidden=!saved.length;
 $('clear').hidden=online;
 $('instructions').textContent=online?'Changes apply to your account wallet. Device cards stay separate.':saved.length?'Saved cards replace the examples.':'Your first card starts a separate wallet without the sample cards.';
 $('saved').innerHTML=saved.map(x=>row(get(x.id).name+(x.label?' · '+x.label:''),`<button data-remove="${x.id}">Remove</button>`)).join('');
 const q=$('search').value.trim().toLowerCase();
 $('choices').innerHTML=cards.filter(c=>!saved.some(x=>x.id===c.id)&&(c.issuer+' '+c.name).toLowerCase().includes(q)).map(c=>row(c.name,`<button data-add="${c.id}">Add</button>`)).join('')||'No more matches';
}
$('export').onclick=()=>{
 if(busy||!saved.length||!confirm('Download product IDs and optional labels for this wallet as a JSON file to this device?'))return;
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(saved.map(({id,label})=>({id,label})),null,2)],{type:'application/json'}));
 a.download='card-advisor-wallet.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('clear').onclick=()=>{
 if(online||busy||!confirm('Remove all '+saved.length+' wallet cards and labels from this browser? Account cards will stay unchanged.'))return;
 try{localStorage.removeItem(key)}catch{$('feedback').textContent='Could not clear browser storage.';return}
 device=[];switchWallet(device,false);picker();$('feedback').textContent='Device wallet cleared. Showing demo data.';
};
$('picker').oncancel=e=>{if(busy)e.preventDefault()};
$('picker').onclick=async e=>{
 if(busy)return;
 const {add,remove}=e.target.dataset;
 if(!add&&!remove)return;
 const label=$('label').value;
 if(add&&label&&!/^\d{4}$/.test(label)){$('feedback').textContent='Use four digits or leave the label blank.';return}
 if(online){
  if(!confirm((add?'Save ':'Remove ')+get(add||remove).name+(add&&label?' · '+label:'')+(add?' in':' and its label from')+' your Supabase account wallet in Canada?'))return;
  busy=$('close').disabled=true;
  try{
   await cloud.change(add||remove,add?label:'',!!remove);
   const rows=await cloud.load();
   if(!online)return;
   switchWallet(rows,true);
   $('feedback').textContent=add?'Card saved to account.':'Card removed from account.';
  }catch{
   switchWallet(device,false);
   $('feedback').textContent='Account change unconfirmed. Sign in again to check. Showing device cards.';
   await cloud.end().catch(()=>{});
  }finally{busy=$('close').disabled=false;$('label').value=$('search').value='';picker()}
  return;
 }
 if(remove&&!confirm('Remove '+get(remove).name+' and its label from this browser?'))return;
 saved=add?[...saved,{id:add,label}]:saved.filter(x=>x.id!==remove);
 try{localStorage.setItem(key,JSON.stringify(saved));local=true}catch{local=false}
 device=saved;demo=!saved.length;remaining={};
 $('label').value=$('search').value='';
 $('feedback').textContent=local?(add?'Card added.':demo?'Last card removed. Showing demo data.':'Card removed.'):'Browser storage unavailable. Changes only apply to this tab.';
 picker();render();
};
$('manage').onclick=$('add').onclick=()=>{ if(busy)return; $('feedback').textContent=$('search').value=$('label').value=''; picker();$('picker').showModal() };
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

