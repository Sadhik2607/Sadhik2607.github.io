"use strict";
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const header = $('header');
const nav = $('#burger');
const sections = all('#menu a').map(a => [a,$(a.hash)]);
function syncNav(){
  header.classList.toggle('compact',scrollY>60);
  sections.forEach(([link,el])=>{
    const r=el.getBoundingClientRect();
    if(r.top<innerHeight*.4 && r.bottom>innerHeight*.4) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
syncNav();
addEventListener('scroll',syncNav,{passive:true});
function menu(open){
  header.classList.toggle('menu-open',open);
  nav.setAttribute('aria-expanded',String(open));
}
nav.onclick=()=>menu(!header.classList.contains('menu-open'));
document.addEventListener('click',e=>{if(!nav.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('menu-open')){menu(false);nav.focus()}
});
matchMedia('(min-width:761px)').addEventListener('change',()=>menu(false));
$('#year').textContent = new Date().getFullYear();
const shots=all('.stills button'),frames=all('.frame');
shots.forEach((btn,i)=>btn.onclick=()=>{
  if(btn.getAttribute('aria-pressed')==='true')return;
  shots.forEach((b,k)=>{
    b.setAttribute('aria-pressed',String(k===i));
    frames[k].classList.toggle('current',k===i);
  });
});
all('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
all('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close();
}));
const briefs={
 ride:['Short-form video','What does the first minute of owning a motorcycle feel like? Open on the key turning. Catch the rider’s face in the mirror. Hold the last shot as they leave the showroom for the first time.','One vertical film for the rider. The showroom can share the approved edit with the rider’s permission.'],
 ruby:['Outdoor','A cold glass of pomegranate soda at the hottest hour of the day. The splash fills the poster, with just two words for someone passing on a bus to read.','A roadside billboard and a street-level poster. Near the shop, the second version adds walking directions.'],
 pace:['Digital outdoor','A shoe lands just above the viewer. The words LAST LAP stretch across the screen on impact, then snap back as the foot lifts.','A six-second silent loop for digital displays near a running route. The final frame holds the name long enough to read in passing.']
};
const project=$('#project'),format=$('#channel');
all('[data-case]').forEach(b=>b.onclick=()=>{
  const [channel,story,delivery]=briefs[b.dataset.case];
  $('#case-title').textContent=b.closest('article').querySelector('h3').textContent;
  $('#case-art').replaceChildren(b.querySelector('.poster').cloneNode(true));
  $('#story').textContent=story;
  $('#deliverable').textContent=delivery;
  $('#use').dataset.format=channel;
  project.showModal();
  project.scrollTop=0;
});
const form=$('#brief-form'),result=$('#result'),out=$('#output'),note=$('#status');
function edit(){
  result.hidden=true;
  form.hidden=false;
  note.textContent='';
}
$('#use').onclick=()=>{
  project.close();
  const next={'Short-form video':'film','Outdoor':'street','Digital outdoor':'digital'}[$('#use').dataset.format];
  $('[data-media='+next+']').click();
};
let plan=null;
function setPlan(data){
  plan=data;
  $('#selection').hidden=!plan;
  $('#selection span').textContent=plan?plan.label:'';
}
$('#remove-plan').onclick=()=>{setPlan(null);format.focus()};
format.onchange=()=>{if(plan&&format.value!==plan.format)setPlan(null)};
$('#edit').onclick=()=>{edit();$('#business').focus()};
form.addEventListener('submit',e=>{
  e.preventDefault();
  const val=id=>$(id).value.trim();
  for (const input of [$('#area'),$('#goal')]){
    if(!input.value.trim()){note.textContent='Add your campaign area and goal.';input.focus();return}
  }
  const questions={
    'Short-form video':'Shoot location, filming permissions, delivery date and publishing rights.',
    'Digital outdoor':'Screen dimensions, spot length, rotations and proof of play.',
    'Outdoor':'Locations, viewing distance, print deadlines and installation.',
    'Multiple channels':'Channel mix, artwork sizes, production dates and placement availability.',
    'Not sure yet':'Which places does the audience visit, and which platforms do they use?'
  };
  out.value=['DECCAN AD HOUSE  /  CAMPAIGN BRIEF','',
    'Business: '+(val('#business')||'To confirm'),'Area: '+val('#area'),
    'Format: '+format.selectedOptions[0].textContent,'Timing: '+(val('#timing')||'To confirm'),
    ...(plan?['','DRAFT MEDIA PLAN',plan.body]:[]),'','GOAL',val('#goal'),'','TO DISCUSS','Audience, budget and how we’ll measure the result.',questions[format.value]].join('\n');
  form.hidden=true;
  result.hidden=false;
  out.focus();out.setSelectionRange(0,0);out.scrollTop=0;
  note.textContent='Your brief is ready. Nothing has been sent.';
});
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(out.value);note.textContent='Brief copied.'}
  catch{out.select();note.textContent='Brief selected. Use Copy on your device.'}
};
$('#download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([out.value],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='deccan-campaign-brief.txt';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  note.textContent='Download started.';
};
if(navigator.share){
  $('#share').hidden=false;
  $('#share').onclick=async()=>{
    try{await navigator.share({title:'Campaign brief',text:out.value})}
    catch(e){if(e.name!=='AbortError')note.textContent='Use Copy or Download to share this brief.'}
  }
}
$('fieldset').disabled=false;
