import {checks,keys,money,day,datestr,recommended,optionName} from './engine.js';
import {ic,esc,btn,ib,plural,select,heading,avatar} from './ui.js';

const tag=s=>s==='match'?'<span class="status good">Matched</span>':s==='unknown'?'<span class="status warn">Unknown</span>':'<span class="status bad">Mismatch</span>';
const term=(s,alt='Unknown')=>s==null?alt:({send:'Send',skip:'Skip',hold:'Hold',collect:'Collect'}[s]||money(s));
const legacy={paid:'Already paid',clear:'No collection pending',retry:'Retry pending',unknown:'Unconfirmed'};
const groups=(c,side)=>{
 const list=c.tests.map(t=>t[side]);
 if(list.some(x=>x==null))return ['Incomplete','Missing entries'];
 const paid=list.filter(x=>x>0);
 const text=paid.length===1?esc(c.people[list.findIndex(x=>x>0)].name):new Set(paid).size===1?money(paid[0])+' each':money(list.reduce((a,b)=>a+b,0))+' total';
 return [plural(paid.length,'invoice'),paid.length?text:'No recipients'];
};
const total=(c,side)=>c.tests.some(t=>t[side]==null)?null:c.tests.reduce((sum,t)=>sum+t[side],0);
function pass(c,t){
 const v=t.actual,r=c.row;
 return `<div class="art ticketart"><div class="pass">
  <div class="landscape">
   <div class="pass-brand"><svg aria-hidden="true" viewBox="0 0 40 24" width="34" height="24" fill="currentColor"><path d="M0 22 13 2l5 8-8 12ZM14 22 26 2l14 20H30l-4-7-4 7Z"/></svg> PACIFIC SUMMIT</div>
   <div class="pass-title">Coastline ’${t.date.slice(2,4)}</div>
   <div class="pass-person" title="${esc(r.name)}">${esc(r.name)}</div>
   <div class="pass-meta">${datestr(t.date)} &nbsp; / &nbsp; Victoria, BC</div>
  </div>
  <div class="stub"><div>${v===16000?'Member':v===24000?'Standard':v==null?'Unchecked':'Observed'}</div><strong class="${money(v).length>6?'tiny':''}">${money(v)}</strong><div class="barcode"></div><small>${esc(r.id)}</small></div>
 </div></div>`;
}
function invoice(c){
 const a=groups(c,'actual'), amt=total(c,'actual');
 return `<div class="art invart"><div class="invoice">
   <div class="paperhead"><span>${ic('layers',18)} Group renewal</span><b>${datestr(c.row.due)}</b></div>
   <div class="invmid"><div><strong>${esc(c.row.group)}</strong><small>${plural(c.people.length,'seat')}</small></div><b>${money(amt)}</b></div>
   <div class="invbottom"><div class="faces">${c.people.slice(0,5).map(avatar).join('')}</div><b>${a[0]}</b></div>
 </div></div>`;
}
function timeline(c,t){
 const r=c.row;
 return `<div class="art renewart"><div class="retries">
   <div class="paperhead"><span>${ic('card',19)} Annual renewal</span><b>${money(r.dues)}</b></div>
   <div class="ledger"><span>Legacy system</span><strong>${legacy[r.legacy]}</strong></div>
   <div class="ledger"><span>New system</span><strong class="${t.status==='mismatch'?'red':''}">${term(t.actual)}</strong></div>
   <div class="ruleline"></div><div class="minor">${esc(r.group||r.name)} · ${datestr(r.due)}</div>
 </div></div>`
}
function letter(c,t,s){
 return `<div class="art letterart"><div class="envelope">
   <div class="paperhead"><span>${ic('mail',18)} Monthly newsletter</span><b>${term(t.actual)}</b></div>
   <h3>Field notes</h3><p>${esc(s.custom?'Member update':s.org)}</p>
   <div class="mailname">${esc(c.row.name)} · ${c.row.consent==='yes'?'Subscribed':'Opted out'}</div>
 </div></div>`
}
function visual(c,t,s){
 const r=c.row,missing=t.status==='unknown';
 let e,a,desc,delta='';
 const i=c.k;
 if(i==='pricing'){
   const x=t.actual-t.expected;
   e=[money(t.expected),t.expected==null?'Verify payment':t.expected===16000?'Member rate':'Standard rate'];
   a=[money(t.actual),t.actual==null?'No result':t.actual===16000?'Member rate':t.actual===24000?'Standard rate':'Other price'];
   if(x&&!missing)delta=(x>0?'+':'−')+money(Math.abs(x));
   const range=r.grace?`The ${r.grace}-day grace period keeps the member rate through ${datestr(day(r.due,r.grace-1),false)}.`:'The plan has no grace period.';
   desc=r.legacy==='unknown'?'Confirm the legacy payment status to verify pricing after the grace period.':r.legacy==='paid'?'This member paid for the term and keeps the member price.':t.offset<0?'The plan is still active before its renewal date.':range;
   if(!missing&&x&&t.offset>=0)desc=x>0&&t.expected===16000?
     `The member rate should last through ${datestr(day(r.due,r.grace-1),false)}. This pass costs ${money(x)} too much.`:
     x<0&&t.expected===24000?`Member pricing ended on ${datestr(day(r.due,r.grace-1),false)}. This pass costs ${money(-x)} too little.`:desc;
   if(!missing&&!x&&r.legacy!=='paid'&&r.legacy!=='unknown'&&t.offset>=r.grace)desc=`The grace period is over. Standard pricing applies from ${datestr(day(r.due,r.grace),false)}.`;
   if(!missing&&!x&&r.legacy==='paid') desc='This member already paid for the term and keeps the member price.';
 }else if(i==='billing'){
   e=groups(c,'expected');a=groups(c,'actual');
   desc=`Only ${esc(r.name)}, the coordinator, should receive the ${money(r.dues)} invoice.`;
   if(total(c,'actual')===r.dues&&c.status==='mismatch')desc='The total balances, but the recipients differ. '+desc;
   if(total(c,'actual')==null)desc='Some recipient amounts are missing. '+desc;
 }else if(i==='renewal'){
   e=[term(t.expected),t.expected==null?'Check legacy':money(r.dues)];a=[term(t.actual),t.actual==null?'No result':money(r.dues)];
   desc=({retry:'The old processor still has a retry pending. Collecting now risks a second payment for the same term.',paid:'The old system shows payment for this term. A second collection would charge the member twice.',unknown:'Payment history is missing. Confirm the status with the old processor before approving this account.',clear:'No payment or retry exists for this term. The new system should collect the dues.'})[r.legacy];
 }else{
   e=[term(t.expected),'Newsletter'];a=[term(t.actual),t.actual==null?'No result':'Newsletter'];
   desc=`${esc(r.name)} ${r.consent==='yes'?'opted into newsletters.':'opted out of newsletters.'} Transactional receipts are separate.`;
 }
 if(s.evidence&&i!=='billing'&&t.actual==null)desc='No imported result for this case. '+desc;
 return {e,a,desc,delta,art:({pricing:pass,billing:invoice,renewal:timeline,email:letter})[i](c,t,s)};
}
export function sidebar(s,run){
 const n=s.rows.length-run.affected.length;
 const grid=s.rows.length<=144;
 return `<aside>
  <section class="box queue">
   <div class="qtitle"><h2>Workflow checks</h2><span class="mini">${run.pass}/${run.count} passed</span></div>
   <div class="qlist">${keys.map(k=>{
    const d=run.summary[k],v=checks[k],ok=d.total&&!d.issues;
    return `<button class="qrow ${k===s.k?'sel':''}" aria-pressed="${k===s.k}" data-act="check" data-key="${k}">
     <span class="qico">${ic(v.icon,21)}</span><span class="qcopy"><strong>${v.label}</strong>
     <small>${d.issues?plural(d.issues,v.unit)+' to review':d.total?'All '+d.total+' matched':'No groups'}</small></span>
     <span class="qstatus ${ok?'green':d.issues?'orange':'muted'}">${ic(ok?'check':d.issues?'alert':'dots',17)}</span></button>`
   }).join('')}</div>
  </section>
  <section class="box matrix">
   <div class="qtitle"><h2>Member impact</h2>${btn('affected','View all','','link')}</div>
   ${grid?`<div class="membergrid">${s.rows.map((m,j)=>`<button data-act="member" data-index="${j}" class="dot ${run.byMember.get(m.id).size?'flag':''}" title="${esc(m.name)} · ${run.byMember.get(m.id).size?'Review':'Matched'}" aria-label="View ${esc(m.name)}" tabindex="-1"></button>`).join('')}</div>`:`<div class="impactbar"><span style="width:${n/s.rows.length*100}%"></span></div>`}
   <div class="legend"><span>${n} matched</span><span>${run.affected.length} to review</span></div>
  </section>
 </aside>`;
}
export function getCase(s,run){
 const full=run.results[s.k],bad=run.summary[s.k].bad;
 const pool=bad.length&&!s.allCases?bad:full;
 const idx=Math.max(0,pool.findIndex(c=>c.people.some(m=>m.id===s.who)));
 const c=pool[idx],t=c?.tests.find(t=>t.date===s.when)||c?.focus;
 return {c,t,pool,idx};
}
export function detail(s,run){
 const {c,t,idx,pool}=getCase(s,run),k=s.k,d=run.summary[k],check=checks[k];
 if(!c)return `<div class="box empty">${ic('users',32)}<h2>No group accounts</h2><p>This roster contains only individual members. Group billing is excluded from coverage.</p>${btn('import','Import data','upload')}</div>`;
 const r=c.row,{e,a,desc,delta,art}=visual(c,t,s);
 const missing=d.unknown>0,pass=!d.issues;
 const name=k==='billing'?r.group:r.name;
 const meta=k==='billing'?plural(c.people.length,'seat')+' · '+r.id:r.id+' · '+(r.role==='individual'?'Individual':r.role==='seat'?'Group seat':'Coordinator');
 const opts=check.options.map(([key,label])=>[key,key==='policy'&&new Set(s.rows.map(m=>m.grace)).size===1?`Plan grace (${r.grace} days)`:label]);
 const next=s.next??(pass?s.policy[k]:recommended[k]);
 const changed=next!==s.policy[k];
 const cell=(label,data,extra)=>`<div class="metric"><span>${label}</span><div><b>${data[0]}</b>${extra?`<em class="delta">${extra}</em>`:''}</div><small>${data[1]}</small></div>`;
 const label=changed?(next===recommended[k]?'Suggested fix':'Test another rule'):missing&&s.policy[k]===recommended[k]?'Review source data':'Current rule';
 const action=changed?btn('apply','Apply & rerun','play','btn primary')
  :d.issues&&s.policy[k]!==recommended[k]?btn('suggest','Suggest a fix','sliders','btn primary')
  :d.issues&&missing?btn('import','Import data','upload')
  :btn('continue',run.affected.length?'Next issue':'View report',run.affected.length?'list':'report','btn primary');
 return `<article class="box detail">
  <div class="personrow"><button class="person" data-act="case-details" title="View case details">${avatar(r)}<span><strong>${esc(name)}</strong><small>${esc(meta)}</small></span></button>
    <div class="pager">${ib('prev','Previous case','left',pool.length<=1)}<span>${idx+1} of ${pool.length}</span>${ib('next','Next case','right',pool.length<=1)}</div></div>
  <div class="stage ${k}" data-pass="${c.status==='match'}">
   ${art}
   ${k==='pricing'?`<div class="clockline" aria-label="Rehearsal dates">${c.tests.map((v,j)=>`<button data-act="date" data-index="${j}" class="point ${v.status}" aria-pressed="${v===t}" aria-label="${datestr(v.date)} · ${v.status}" title="${datestr(v.date)} · ${v.status}">${datestr(v.date,false)}</button>`).join('')}</div>`:''}
  </div>
  <div class="compare">${cell('Expected',e)}<span class="vs">${ic('arrow',18)}</span>${cell(s.evidence?'Imported':'Proposed',a,delta)}
   <div class="reason"><p>${desc}</p>${btn('case-details',k==='pricing'?'View timeline':'View details',k==='pricing'?'clock':'list','link')}</div>
  </div>
  ${s.evidence?`<div class="controls"><div><strong>Staging results</strong><p>${d.passed} of ${d.tests} tests match. ${d.unknown} unknown.</p></div>${btn('simulate','Back to simulation','reset')}</div>`:`<div class="controls">
    <div class="rule"><label for="fix">${pass&&!changed?ic('check',17):ic('sliders',17)} ${label}</label>
    ${select('fix',opts,next,check.field)}</div>
    <div class="cta">${action}</div>
  </div>`}
 </article>`
}
export function details(c,t,s){
 const m=c.row,k=c.k,price=k==='pricing',bill=k==='billing';
 const tests=c.tests.map((test,i)=>`<tr class="${test===t&&!bill?'focusrow':''}"><td>${price?datestr(test.date,false):bill?esc(c.people[i].name):datestr(test.date,false)}${price?`<small>${test.offset===-1?'Before renewal':test.offset===0?'Renewal day':'Day +'+test.offset}</small>`:bill?`<small>${c.people[i].role}</small>`:''}</td><td>${term(test.expected)}</td><td class="${test.status==='mismatch'?'red':''}">${term(test.actual)}</td><td>${tag(test.status)}</td></tr>`).join('');
 const explanation={
 pricing:`Member tickets are $160 CAD. Standard tickets are $240. A paid term keeps benefits. For an unpaid term, the due date starts day one of grace. The standard rate begins on day +${m.grace}.${m.legacy==='unknown'?' Unconfirmed payments leave prices after grace unknown.':''}`,
 billing:'This test routes one hypothetical renewal invoice for the group. The renewal check separately decides whether to collect this term.',
 renewal:'A paid term or pending retry blocks collection. Unknown payment history requires manual confirmation, even when collection is on hold.',
 email:'Consent applies only to the sample newsletter. The check does not cover receipts or other transactional messages.'}[k];
 return `${heading(checks[k].label,esc(m.group&&bill?m.group:m.name)+' · '+esc(m.id))}<div class="factlist"><p>Renewal date <b>${datestr(m.due)}</b></p><p>${s.evidence?'Source':'Current rule'} <b>${s.evidence?'Staging CSV':optionName(k,s.policy[k])}</b></p><p>${price?'Plan grace period':bill?'Coordinator':k==='email'?'Consent':'Legacy status'} <b>${price?plural(m.grace,'day'):bill?esc(m.name):k==='email'?m.consent:legacy[m.legacy]}</b></p></div>
 <div class="scroller"><table class="smalltable"><thead><tr><th>${bill?'Recipient':'Date'}</th><th>Expected</th><th>${s.evidence?'Imported':'Proposed'}</th><th>Result</th></tr></thead><tbody>${tests}</tbody></table></div>
 <p class="hint">${explanation}</p><div class="modalend">${btn('close','Done','','btn primary')}</div>`;
}
export {tag,term,legacy};
