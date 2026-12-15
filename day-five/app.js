import {walkthrough,scriptCSV} from './walkthrough.js';
import {checks,keys,sample,defaults,evaluate,datestr,money,optionName,parseObserved,exportTests} from './engine.js';
import {parseMembers,membersCSV} from './io.js';
import {sidebar,detail,details,getCase,tag,legacy} from './rehearsal.js';
import {btn,ib,ic,esc,heading,select,avatar,plural,saveFile} from './ui.js';

const $=q=>document.querySelector(q);
const main=$('#main'),modal=$('#modal'),mast=$('#mast'),toast=$('#toast');
const pages={rehearsal:['Rehearsal','workspace'],members:['Members','users'],report:['Report','report']};
const initial=()=>({rows:sample(),policy:{...defaults},k:'pricing',page:'rehearsal',q:'',filter:'all',start:0,custom:false,org:'Pacific Design Council',log:[],evidence:null});
let s=initial(),run=evaluate(s.rows,s.policy),timer,loading=0,uploadType,importCache;
const requested=location.hash.slice(1);
if(keys.includes(requested))s.k=requested;
const resetSelection=()=>Object.assign(s,{next:null,who:null,when:null,allCases:false});
const recalc=()=>{run=evaluate(s.rows,s.policy,s.evidence)};
function openDialog(content,wide=false){
  modal.className=wide?'wide':'';
  modal.innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function notify(text,undo=false){
  clearTimeout(timer);
  toast.innerHTML=ic('check')+'<span>'+esc(text)+'</span>'+(undo?btn('undo','Undo','','link'):'');
  toast.classList.add('show');
  timer=setTimeout(()=>toast.classList.remove('show'),4500);
}
function nav(){
 mast.innerHTML=`<div class="mastin"><button class="brand" data-act="page" data-key="rehearsal"><img src="assets/day.svg" alt="" width="33" height="33">Day Five</button><nav aria-label="Workspace">${Object.entries(pages).map(([key,[label,icon]])=>btn('page',label,icon,'tab',`data-key="${key}" ${key===s.page?'aria-current="page"':''}`)).join('')}</nav>
 <div class="tools">${ib('about','How it works','help')}<i></i>${btn('import','Import data','upload')}</div></div>`;
}
function top(){
 const title={rehearsal:'Migration rehearsal',members:'Member records',report:'Rehearsal report'}[s.page];
 return `<section class="masttitle"><div><h1>${title}</h1><div class="org">${ic('building',16)}<span>${esc(s.org)}</span><i>·</i>${plural(s.rows.length,'member')}<small>${s.evidence?.example?'Example':s.evidence?'Staging':s.custom?'Local CSV':'Sample data'}</small></div></div>
  <div class="actions">${s.log.length&&!s.evidence?ib('undo','Undo last rule','undo'):''}${btn('reset','Reset','reset','btn ghost')}${btn('export','Export report','download','btn')}</div></section>`
}
function render(anim=''){
 const focused=document.activeElement;
 const cmd=focused?.dataset?.act, key=focused?.dataset?.key;
 nav();
 main.innerHTML=top()+(s.evidence?`<div class="notice">${ic('eye')} ${s.evidence.example?'Simulated example. Editing rules is paused.':'Reviewing imported outcomes. Editing rules is paused.'} ${btn('simulate',s.evidence.example?'Exit example':'Exit staging','','link')}</div>`:'')+
 (s.page==='rehearsal'?`<div class="layout ${anim}">${sidebar(s,run)}${detail(s,run)}</div>`:s.page==='members'?members():report());
 if(cmd&&document.activeElement===document.body&&/^(apply|check|page|prev|next|continue|undo|suggest)$/.test(cmd)){
   const target=main.querySelector('[data-act="'+cmd+'"]'+(key?'[data-key="'+key+'"]':''))||document.querySelector(cmd==='page'?'[aria-current=page]':'.cta button');
   target?.focus({preventScroll:true});
 }
 if(s.page==='rehearsal'&&matchMedia('(max-width:850px)').matches){
  const tab=$('.qrow.sel'),list=$('.qlist');
  list.scrollLeft=tab.offsetLeft-list.offsetLeft-(list.clientWidth-tab.offsetWidth)/2;
 }
}
function go(page){
 Object.assign(s,{page,start:0,filter:'all',q:''});
 render('arrive');window.scrollTo(0,0);
}
function switchCase(k,id=null){
 resetSelection();s.k=k;s.who=id;s.allCases=!!id;
 if(s.page!=='rehearsal')go('rehearsal');else {render('arrive');if(id)window.scrollTo(0,0)}
}
function move(dir){
 const {idx,pool}=getCase(s,run);
 s.who=pool[(idx+dir+pool.length)%pool.length].row.id;s.when=null;
 render(dir===1?'forward':'backward')
}
function apply(){
 const {c,t}=getCase(s,run),k=s.k;
 if(s.evidence||!c)return;
 const value=$('#fix').value;
 if(value===s.policy[k])return;
 const step={k,before:s.policy[k],after:value,old:run.summary[k].issues,id:c.row.id,date:t.date};
 s.policy[k]=value;recalc();
 step.count=run.summary[k].issues;s.log.push(step);
 resetSelection();
 if(!step.count||run.summary[k].bad.some(a=>a.row.id===step.id)){s.who=step.id;if(!step.count)s.when=step.date}
 render('rerun');notify(`${checks[k].label} · ${step.count?step.count+' to review':step.old?step.old+' resolved':'All matched'}`,true)
}
function undo(){
 if(!s.log.length||s.evidence)return;
 const {k,before,id}=s.log.pop();s.policy[k]=before;recalc();s.k=k;
 resetSelection();if(run.summary[k].bad.some(c=>c.row.id===id))s.who=id;
 render('rerun');notify('Last change undone');
}
function members(){
 return `<section class="box records"><div class="recordtools"><label class="search">${ic('search')}<input id="query" type="search" aria-label="Search members" placeholder="Search name, ID or group" value="${esc(s.q)}"></label>
 ${select('filter',[['all','All members'],['affected','Needs review'],['matched','Matched'],...keys.map(k=>[k,checks[k].label+' issues'])],s.filter,'Filter members')}
 ${btn('roster','Download roster','download','btn')}</div><div id="results">${resultList()}</div></section>`;
}
function resultList(){
 const q=s.q.toLowerCase().trim(),filtered=s.rows.filter(m=>{
   const bad=run.byMember.get(m.id);
   return (s.filter==='all'||(s.filter==='affected'?bad.size:s.filter==='matched'?!bad.size:bad.has(s.filter)))&&[m.name,m.id,m.group].some(f=>f.toLowerCase().includes(q))
 });
 const count=filtered.length; if(!count)return `<div class="empty">${ic('search',28)}<h2>No matching members</h2>${btn('clear','Clear filters')}</div>`;
 const size=12;
 s.start=Math.min(s.start,Math.floor((count-1)/size)*size);
 const lines=filtered.slice(s.start,s.start+size).map(m=>{
   const issues=run.byMember.get(m.id);
   return `<button class="record" data-act="member" data-index="${s.rows.indexOf(m)}"><span class="identity">${avatar(m)}<span>${esc(m.name)}<small>${esc(m.id)}</small></span></span>
    <span>${esc(m.group||'Individual')}${m.group?'<small>'+m.role+'</small>':''}</span>
    <span>${datestr(m.due)}</span><span>${legacy[m.legacy]}</span><span>${issues.size?`<span class="status bad">${plural(issues.size,'issue')}</span>`:tag('match')}</span>${ic('right',16)}</button>`;
 }).join('');
 return `<div class="record colnames"><span>Member</span><span>Plan</span><span>Renewal</span><span>Legacy payment</span><span>Result</span></div>${lines}<div class="rfoot">${s.start+1}–${Math.min(s.start+size,count)} of ${count}<div>${ib('earlier','Previous page','left',!s.start)}${ib('later','Next page','right',s.start+size>=count)}</div></div>`;
}
function member(m){
 const items=run.all.filter(c=>c.people.includes(m));
 openDialog(`${heading(esc(m.name),esc(m.id)+' · '+esc(m.group||'Individual')+' · '+m.role)}
  <div class="factlist"><p>Renewal date<b>${datestr(m.due)}</b></p><p>${m.group?'Group fee':'Annual fee'}<b>${money(m.dues)}</b></p><p>Legacy payment<b>${legacy[m.legacy]}</b></p><p>Grace period<b>${plural(m.grace,'day')}</b></p><p>Newsletter<b>${m.consent==='yes'?'Subscribed':'Opted out'}</b></p></div>
  <h3>Workflow checks</h3>${items.map(c=>`<button data-act="inspect" data-key="${c.k}" data-id="${esc(m.id)}" class="drill">${ic(checks[c.k].icon)}<span>${checks[c.k].label}</span>${tag(c.status)}${ic('right',16)}</button>`).join('')}`);
}
function report(){
 const sums=Object.values(run.summary),count=field=>sums.reduce((a,b)=>a+b[field],0);
 const issues=run.affected.length;
 return `<div class="box summary"><div class="reviewhead"><div><span class="kicker">${s.evidence?.example?'Simulated example':s.evidence?'Imported outcomes':'Simulated outcomes'}</span><h2>${issues?plural(issues,'member')+(issues===1?' needs':' need')+' review':s.evidence?.example?'All example outcomes match':s.evidence?'All imported outcomes match':'Ready to test in staging'}</h2>
 <p>${count('passed')} of ${count('tests')} tests matched · ${count('mismatches')} ${count('mismatches')===1?'mismatch':'mismatches'} · ${count('unknown')} unknown</p></div>
 ${btn('staging','Check staging results','table','btn')}</div>
 <div class="scroller"><table><thead><tr><th>Workflow</th><th>${s.evidence?.example?'Source':s.evidence?'Evidence':'Proposed rule'}</th><th>Matched</th><th>Mismatch</th><th>Unknown</th><th>Result</th></tr></thead><tbody>${keys.map(k=>{
 const d=run.summary[k];return `<tr><td>${btn('inspect',checks[k].label,checks[k].icon,'link','data-key="'+k+'"')}</td><td>${s.evidence?.example?'Simulated CSV':s.evidence?'Staging CSV':optionName(k,s.policy[k])}</td><td>${d.passed}</td><td>${d.mismatches}</td><td>${d.unknown}</td><td>${!d.total?'N/A':d.issues?'<span class="status bad">Review</span>':tag('match')}</td></tr>`
 }).join('')}</tbody></table></div>
 <div class="others"><h3>${s.evidence?.example?'Example coverage':s.evidence?'Evidence coverage':'Changes this session'}</h3>${s.evidence?`<p>${plural(s.evidence.size,'imported value')} for ${count('tests')} checkpoints. Missing results and unknown payment decisions require review.</p>`:
 s.log.length?s.log.map(x=>`<div class="change"><b>${checks[x.k].label}</b><span>${optionName(x.k,x.before)} ${ic('arrow',15)} ${optionName(x.k,x.after)}</span><small>${x.old} to ${x.count} open</small></div>`).join(''):'<p>No rule changes yet. Choose a workflow in Rehearsal to test a different setup.</p>'}
 <div class="manual"><div><h3>Client walkthrough</h3><p>Review ${plural(walkthrough(run).length,'representative case')} covering ${count('tests')} test results. The checklist groups repeated scenarios and puts mismatches first.</p></div>${btn('walk','UAT checklist','download','btn')}</div>
 <h3>Before sign-off</h3>
 <p>${s.evidence?.example?'These results come from the simulation. Use the blank template with independent observations before sign-off.':s.evidence?'Confirm the results came from the correct workspace and term. Sample files only demonstrate the comparison.':'Run the same checkpoints in a test workspace. Record observed values in the staging template, then compare them here.'} Check invoice recipients as well as totals. Confirm that any pending retry is settled or cancelled before collecting again.</p>
 <p class="minor">CAD, before taxes. Group billing tests who receives an invoice independently from whether a collection is due. No live platform connection. ${s.custom?'Imported member data.':'Fictional association and members.'}</p>
 <div class="linebuttons">${btn('template','Staging template','download')}${btn('tests','All test results','download')}${btn('print','Print report','print')}</div></div></div>`
}
function about(){
 openDialog(`${heading('How Day Five works','Rehearse the first renewal after a membership migration, before approving the switch.')}
 <div class="steps"><h3>Compare member outcomes</h3><p>Check what each member should see against what the proposed settings would do. This independent prototype uses a fictional association. The demo rules illustrate possible configuration mistakes. All prices are in Canadian dollars, before tax.</p>
 <h3>Try the event pass</h3><p>On January 8, Maya is still inside her 30-day grace period. The proposed setup loses her $80 discount. Apply the suggested rule to rerun the roster, then open the timeline to check when the discount ends.</p>
 <h3>Look past the total</h3><p>Open Group billing. The totals match even when five people get bills instead of one coordinator. Check Duplicate renewals for payments that could be collected twice.</p>
 <h3>Verify in staging</h3><p>Use Report to download test cases and compare results from a test environment. Rules are simulated. No messages or payments are sent. Refreshing clears this session.</p>
 </div><div class="modalend">${btn('close','Got it','','btn primary')}</div>`);
}
function exporter(){
 openDialog(`${heading('Export report',esc(s.org)+' · '+(s.evidence?.example?'Simulated example':s.evidence?'Imported outcomes':'Simulation'))}
 ${[['print','print','Print or save PDF','Summary, current rules and review status'],['walk','list','Client walkthrough · CSV','Representative cases with steps and space for sign-off'],['tests','table','Test results · CSV','Every checkpoint, expected value and outcome'],['template','report','Staging template · CSV','Blank results to fill from your test workspace'],['fixture','layers','Example results · CSV','Try importing the current simulation as a test file'],['roster','users','Member roster · CSV','Download the current source records']].map(([id,icon,label,sub])=>`<button class="download" data-act="${id}">${ic(icon,22)}<span><b>${label}</b><small>${sub}</small></span>${ic('right',17)}</button>`).join('')}
 <p class="minor">Downloads contain member identifiers. Use de-identified records.</p>`)
}
function importer(type='members'){
 uploadType=type;importCache=null;loading++;
 const obs=type==='staging';
 openDialog(`${heading('Import data','Files stay in this tab. Use de-identified records. Refreshing clears imported data.')}
 <div class="seg">${btn('import','Members','','segbtn '+(!obs?'active':''))}${btn('staging','Staging results','','segbtn '+(obs?'active':''))}</div>
 <p class="hint">${obs?'Compare observed results against this roster’s expectations. Leave missing values blank to mark them unknown.':'Use the nine columns in the sample. Importing replaces the roster and starts a fresh rehearsal.'}</p>
 <label class="drop" id="drop">${ic('upload',24)}<b>Choose a CSV or drop it here</b><small>UTF-8 · ${obs?'3 MB maximum':'Up to 2,000 members · 2 MB maximum'}</small><input id="file" type="file" accept=".csv,text/csv"></label>
 <p id="message" role="status"></p>
 <div class="linebuttons">${obs?btn('template','Blank template','download','link')+btn('fixture','Example results','download','link'):btn('sample','Sample roster','download','link')}</div>
 <details><summary>Column guide</summary><div class="guide">${obs?`<p>Keep <b>check, id, date, actual</b> in order. Each row represents a single member checkpoint. Use the exact ID and date from the template.</p><p>For pricing and billing, enter a CAD amount such as 160.00 or 0 for no invoice. For renewal, enter hold or collect. For email, enter send or skip. An absent row or blank value stays unknown.</p><p>Example results are simulated. Use independently collected observations for sign-off.</p>`:`<p><b>id, name</b> · Unique identifier and display name.</p><p><b>group, role</b> · Leave group empty for individual. A named group needs one coordinator and at least one seat.</p><p><b>due, legacy</b> · Use YYYY-MM-DD and a verified status for this term. Use paid for settled, retry for pending, clear when nothing was paid or pending, or unknown if unconfirmed.</p><p><b>dues, grace, consent</b> · CAD fee for the whole plan, 0–90 days, and yes or no for newsletters. Share the same fee, grace, date and status across group seats. Event prices are fixed at $160 and $240.</p>`}</div></details>
 <div class="modalend">${btn('close','Cancel','','btn ghost')}${btn('import-now',obs?'Compare results':'Start rehearsal','','btn primary','disabled')}</div>`);
 const drop=$('#drop');
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');readFile(e.dataTransfer.files[0])};
}
async function readFile(file){
 if(!file)return;
 const turn=++loading,obs=uploadType==='staging',msg=$('#message'),b=modal.querySelector('[data-act="import-now"]');
 importCache=null;b.disabled=true;msg.textContent='Checking file…';
 try{
  if(!/\.csv$/i.test(file.name)||file.size>(obs?3000000:2097152))throw Error('Use a CSV within the size limit.');
  const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
  if(loading!==turn||!modal.open)return;
  importCache=obs?parseObserved(text,run):parseMembers(text);
  if(obs&&/^day-five-simulated-example( *\(\d+\))?\.csv$/i.test(file.name))importCache.example=true;
  msg.className='ok';msg.textContent=importCache.example?'Simulated example ready to compare.':obs?plural(importCache.size,'outcome')+' ready to compare.':plural(importCache.length,'member')+' ready to import.';
  b.disabled=false;
 }catch(err){if(loading===turn){msg.className='red';msg.textContent=err.message}}
}
function startImport(){
 if(!importCache)return;
 if(uploadType==='staging'){s.evidence=importCache;recalc();resetSelection();s.k=keys.find(k=>run.summary[k].mismatches)||keys.find(k=>run.summary[k].issues)||'pricing';go('report')}
 else{s={...initial(),rows:importCache,custom:true,org:'Imported roster'};recalc();go('rehearsal')}
 modal.close();importCache=null;notify('Import complete');
}
function reset(){
 openDialog(`${heading('Reset rehearsal?',s.custom?'Keep your imported roster and reset the rules, or load the original sample data. Staging results and changes will be cleared.':'Restore the original sample rules and clear this session’s changes and staging results.')}
 <div class="modalend">${btn('close','Cancel','','btn ghost')}${s.log.length&&!s.evidence?btn('undo','Undo last rule'):''}${s.custom?btn('restore','Load sample'):''}${btn('reset-now','Reset rules','','btn primary')}</div>`);
}
function download(action){
 if(action==='walk'){saveFile('day-five-walkthrough.csv',scriptCSV(run,!run.simulated));return}
 const file={template:'staging-template',fixture:'simulated-example',tests:s.evidence?.example?'example-results':s.evidence?'staging-results':'simulation-results',sample:'sample',roster:'roster'}[action];
 const body=action==='sample'?membersCSV(sample()):action==='roster'?membersCSV(s.rows):action==='fixture'?exportTests(evaluate(s.rows,s.policy),'fixture'):exportTests(run,action==='template'?'blank':'report');
 saveFile('day-five-'+file+'.csv',body);
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
 const {act,key,index,id}=el.dataset;
 if(!['apply','undo'].includes(act))toast.classList.remove('show');
 switch(act){
 case 'page':go(key);break;
 case 'check':switchCase(key);break;
 case 'inspect':modal.close();switchCase(key,id);break;
 case 'member':member(s.rows[+index]);break;
 case 'affected':go('members');break;
 case 'prev':case 'next':move(act==='prev'?-1:1);break;
 case 'date':{
  const {c}=getCase(s,run);s.when=c.tests[+index].date;
  render('tick');main.querySelector('.point[aria-pressed="true"]')?.focus({preventScroll:true});break}
 case 'apply':apply();break;
 case 'suggest':s.next=null;render();break;
 case 'undo':if(modal.open)modal.close();undo();break;
 case 'continue':{
  const order=keys.slice(keys.indexOf(s.k)+1).concat(keys.slice(0,keys.indexOf(s.k)+1));
  const next=order.find(k=>run.summary[k].issues);
  if(next)switchCase(next);else go('report');break}
 case 'case-details':{const {c,t}=getCase(s,run);openDialog(details(c,t,s),true);break}
 case 'about':about();break;
 case 'close':modal.close();break;
 case 'reset':reset();break;
 case 'reset-now':case 'restore':{
   modal.close();const {rows,custom,org}=s;
   s=act==='restore'?initial():{...initial(),rows,custom,org};recalc();go('rehearsal');notify('Rehearsal reset');break}
 case 'earlier':case 'later':s.start+=act==='earlier'?-12:12;render();window.scrollTo(0,0);break;
 case 'clear':go('members');break;
 case 'export':exporter();break;
 case 'print':modal.close();go('report');requestAnimationFrame(()=>window.print());break;
 case 'import':case 'staging':importer(act==='staging'?'staging':'members');break;
 case 'import-now':startImport();break;
 case 'simulate':s.evidence=null;recalc();resetSelection();render('arrive');break;
 case 'walk':case 'tests':case 'template':case 'roster':case 'sample':case 'fixture':download(act);break;
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){s.q=e.target.value;s.start=0;$('#results').innerHTML=resultList()}
});
document.addEventListener('change',e=>{
 const {id,value,files}=e.target;
 if(id==='filter'){s.filter=value;s.start=0;$('#results').innerHTML=resultList()}
 if(id==='file'){readFile(files[0]);e.target.value=''}
 if(id==='fix'){s.next=value;render();$('#fix')?.focus({preventScroll:true})}
});
document.addEventListener('keydown',e=>{
 if(e.target.closest('.clockline')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const pts=[...main.querySelectorAll('.point')];pts[(pts.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+pts.length)%pts.length].click();return}
 if(modal.open||s.page!=='rehearsal'||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&getCase(s,run).pool.length>1){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
});
modal.addEventListener('click',e=>{
 const rect=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))modal.close();
});
modal.addEventListener('close',()=>{importCache=null;loading++});
render('arrive');
