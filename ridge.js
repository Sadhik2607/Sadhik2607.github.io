(function(){
'use strict'
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),header=$('header'),menu=$('#menu')
$('#year').textContent=new Date().getFullYear()
const zone=new Intl.DateTimeFormat('en-US',{timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit',hour12:true})
function timeUpdate(){$('#time').textContent=zone.format(new Date())}
timeUpdate();setInterval(timeUpdate,10000)
function toggleMenu(on){header.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}})
let reduce=matchMedia('(prefers-reduced-motion: reduce)'),still=reduce.matches
const motion=$('#motion'),frame=$('.frame'),intro=$('.intro'),sky=$('#mist'),fog=sky.getContext('2d')
let showing=false;let tick,pointer=0,dx=0,sec=0,lastTime=0
function size(){sky.width=Math.min(1800,innerWidth*1.3);sky.height=Math.round(sky.width*frame.offsetHeight/frame.offsetWidth)}
size();addEventListener('resize',size)
addEventListener('pointermove',e=>{pointer=(e.clientX/innerWidth-.5)*10},{passive:true})
function animate(t){
 tick=0
 if(still||showing||scrollY>=frame.offsetHeight)return
 let dt=Math.min(.05,(t-lastTime)/1000);lastTime=t;sec+=dt
 dx+=(pointer-dx)*dt*3
 frame.style.transform='translate3d('+dx+'px,'+Math.max(0,scrollY)*.36+'px,0) scale('+(1.022+.012*Math.sin(.26*sec)+.043*scrollY/frame.offsetHeight)+')'
 intro.style.translate='0 '+scrollY*.13+'px'
 intro.style.opacity=Math.max(0,1-1.65*scrollY/frame.offsetHeight)
 let w=sky.width,h=sky.height,m=w/h<.81
 fog.clearRect(0,0,w,h)
 fog.save();fog.scale(w,h)
 for(let i=0;i<7;i++){
 let x=(i*.33+sec*.012)%1.44-.24,y=(m?.7:.51)+.08*Math.sin(4*i+.22*sec)
 fog.save();fog.translate(x,y);fog.scale(.25,.055);let grad=fog.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'rgba(217,230,248,.07)');grad.addColorStop(1,'rgba(217,230,248,0)');fog.fillStyle=grad;fog.fillRect(-1,-1,2,2);fog.restore()
 }
 fog.restore()
 for(let i=0;i<5;i++){
 let x=w*(.47+((sec*.024+.18)%1.44)-.018*i),y=h*((m?.563:.255)+.013*Math.sin(i*2.73)+.017*Math.sin(sec*.6+i*.41))
 let r=Math.min(w,h)*(.008+i*.0006),d=r*(.45+.43*Math.cos(sec*4.6+i*3.3))
 fog.beginPath();fog.moveTo(x-r,y-d);fog.quadraticCurveTo(x-r*.38,y-d*.77,x,y);fog.quadraticCurveTo(x+r*.33,y-d*.83,x+r,y-d);fog.strokeStyle='#0a1927a3';fog.lineWidth=Math.max(1,r*.16);fog.stroke()
 }
 tick=requestAnimationFrame(animate)
}
function wake(){if(!tick&&!still)tick=requestAnimationFrame(animate)}
function setMotion(value){
 still=value;document.body.classList.toggle('paused',still)
 motion.title=still?'Enable motion':'Pause motion';motion.setAttribute('aria-label',motion.title)
 if(still){frame.style.transform='';intro.style.translate='';intro.style.opacity='';fog.clearRect(0,0,sky.width,sky.height)}
 else wake()
}
motion.onclick=()=>setMotion(!still);setMotion(still);addEventListener('scroll',wake,{passive:true});reduce.addEventListener('change',e=>setMotion(e.matches))
const projects=$('#projects'),views=all('.views button')
views.forEach((v,i)=>v.onclick=()=>{
 projects.classList.toggle('list',i===1);views.forEach(b=>b.setAttribute('aria-pressed',b===v))
 if(!still)all('.project').forEach((b,j)=>b.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:380,delay:45*j,fill:'backwards'}))
})
let origin
all('[data-id]').forEach(b=>b.onclick=()=>{
 const d=$('#'+b.dataset.id),old=b.closest('dialog')
 if(old)old.close();else origin=b
 d.showModal();d.scrollTop=0;placeSoundControl()
 if(!still){
 const r=d.getBoundingClientRect(),q=b.getBoundingClientRect()
 const x=old?0:q.x+q.width/2-r.x-r.width/2,y=old?28:q.y+q.height/2-r.y-r.height/2
 d.animate([{opacity:.3,transform:'translate('+x+'px,'+y+'px) scale('+(old ? .97 : .59)+')'},{opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.16,.85,.2,1)'})
 }
})
all('dialog').forEach(d=>{
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
 d.onclose=()=>{if(!$('dialog[open]')){placeSoundControl();origin?.focus({preventScroll:true})}}
})
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 reveal.unobserve(e.target)
 if(!still)e.target.animate([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],{duration:760,easing:'cubic-bezier(.17,.86,.21,1)'})
 }),{threshold:.04})
 all('.project,.split>h2,.split>div').forEach(b=>reveal.observe(b))
}


const policies=['Eager','Static','Dynamic','Selective'];
const metrics=[[7.07,3.59,3.69,4.53],[.172,.162,.162,.161],[.278,.533,.607,.404]];
const notes=['95th percentile latency in seconds for valid responses. Lower is faster.','Estimated USD per 1,000 valid images when the worker is warm.','Estimated USD per 1,000 valid images including worker startup, warm-up and shutdown. Excludes provider boot and initial model download.'];
const bars=document.querySelector('#bars');
const tabs=document.querySelectorAll('[data-stat]');
function metric(k){
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(k===i)));
  const values=metrics[k], max=Math.max(...values);
  bars.replaceChildren(...values.map((v,i)=>{
    const row=document.createElement('div');
    row.className='bar';
    const bar=document.createElement('i');
    bar.style.width=v/max*100+'%';
    const number=document.createElement('b');
    number.textContent=k?'$'+v.toFixed(3):v.toFixed(2)+' s';
    row.append(policies[i],bar,number);
    return row;
  }));
  document.querySelector('#note').textContent=notes[k];
}
tabs.forEach((tab,i)=>tab.onclick=()=>metric(i));
metric(0);
let reset;
document.querySelector('#copy').onclick=async()=>{
  const label=document.querySelector('output');
  const address=document.querySelector('.email a');
  try{await navigator.clipboard.writeText(address.textContent);label.textContent='Copied'}
  catch{
    const range=document.createRange();
    range.selectNodeContents(address);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    label.textContent='Selected';
  }
  clearTimeout(reset);reset=setTimeout(()=>label.textContent='',2200);
};
const volume=document.getElementById('volume');
function projection(){
  const n=Number(volume.value),delta=27.08-.05506*n;
  document.getElementById('count').textContent=n.toLocaleString('en-CA');
  document.getElementById('estimate').textContent=Math.abs(delta)<.05?'Near break-even for these two strategies.':(delta>0?'Eager':'Selective')+' would save about '+Math.abs(delta).toFixed(1)+' GPU seconds per worker.';
}
volume.oninput=projection;
projection();

// One glass surface carries a browser test through release automation into a secured stack.
function draw(ctx,t){
 const {sin,cos,PI}=Math,tau=2*PI
 const ramp=(a,b)=>{const v=Math.min(1,Math.max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
 const turn=ramp(3.04,4.78),cloud=ramp(6.94,8.98),arrive=ramp(0,1.2)
 const ice='#d5efff',amber='#ff793c',teal='#89f2dc'
 const shape=(x,y,w,h,r,c,edge,weight=1.5)=>{
  ctx.beginPath();ctx.roundRect(x,y,w,h,r)
  if(c){ctx.fillStyle=c;ctx.fill()}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke()}
 }
 const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill()}
 const path=(pts,c,w,close=false)=>{
  ctx.beginPath();pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y))
  if(close){ctx.closePath();ctx.fillStyle=c;ctx.fill()}
  else{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 }
 const gleam=(x,y,r,c)=>{
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#142e4a00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 const gradient=(colors,x=-250,y=-175,X=238,Y=172)=>{
  const g=ctx.createLinearGradient(x,y,X,Y)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 const tick=(x,y,s)=>path([[x-10*s,y],[x-3*s,y+7*s],[x+11*s,y-8*s]],'#092436',4*s)
 ctx.clearRect(0,0,960,960)
 ctx.save();ctx.translate(480,480);ctx.lineCap='round';ctx.lineJoin='round'
 gleam(0,0,472,'#3577b699')
 // A subtle field of surrounding contours keeps the horizon moving across beats.
 for(let i=0;i<26;i++){
  ctx.beginPath()
  for(let j=0;j<=130;j++){
   const u=j*tau/130,r=305+5.6*i+18*sin(3*u+t*.45+i*.08)+10*sin(6*u-t*.4)
   ctx.lineTo(r*cos(u),r*sin(u)*.84)
  }
  ctx.strokeStyle='rgba(111,168,216,'+(.065+.065*cos(i*.21-t))+')';ctx.lineWidth=1.3;ctx.stroke()
 }
 ctx.translate(0,(1-arrive)*50+sin(t*1.7)*6)
 const scale=.94+.06*arrive+.06*turn-.06*cloud
 ctx.scale(scale,scale)
 const a=-.087+.037*sin(t*.84)+turn*.07+cloud*(.76+.09*sin(t*.83))
 const w=565-44*turn-84*cloud,h=388-84*turn+133*cloud
 const gap=turn*(40+71*cloud),tilt=.98-.23*turn-.24*cloud
 const pane=(layer)=>{
  ctx.save()
  ctx.translate(0,(layer-1.5)*gap)
  ctx.scale(1,tilt);ctx.rotate(a)
 }
 const border=gradient(['#e3f7ff','#568aae','#79afda','#d4f2ff'])
 for(let i=3;i>=0;i--){
  if(i>0&&turn===0)continue
  pane(i)
  const left=-w/2,top=-h/2
  ctx.globalAlpha=i?turn:1
  ctx.save();ctx.translate(0,9+8*cloud)
  shape(left,top,w,h,28,gradient(['#295d80','#072339','#3788bc','#113c58']),'#5892bc',1.8)
  ctx.restore()
  shape(left,top,w,h,28,gradient(['#427392','#1f415d','#10273b','#244862']),border,2.8)
  shape(left+6,top+6,w-12,h-12,24,null,'#acdfff40',1.3)
  if(i){
   const active=i===2
   for(let n=0;n<9;n++)dot(left+40+n*15,-top-19,3.4,active?amber:ice)
   shape(-left-119,-top-23,80,7,4,active?amber:'#88b9db')
  }
  ctx.restore()
 }
 pane(0)
 const ui=1-ramp(3.1,3.96)
 if(ui>0){
  ctx.globalAlpha=ui
  for(let i=0;i<3;i++)dot(-239+24*i,-152,6,i===0?amber:'#86a8bd')
  shape(-139,-165,327,26,13,'#10283c80')
  path([[-278,-116],[278,-116]],'#7babcc80',2)
  for(let i=0;i<3;i++){
   const y=-56+i*86,v=ramp(.36+i*.64,1.05+i*.64)
   shape(-241,y-34,482,68,13,'#0c213599','#95bee238')
   shape(-211,y-9,244-i*35,10,5,'#628ba5')
   shape(-211,y+10,110+i*33,5,3,'#446882')
   shape(-211,y-9,(244-i*35)*v,10,5,ice)
   dot(193,y,20,'#2f516c')
   if(v>.001){dot(193,y,20*v,i===2?amber:teal);if(v>.94)tick(193,y,1)}
  }
  let u=ramp(.3,2.65)
  if(u>0&&u<1){gleam(-262+u*524,0,112,'#ff733135');path([[-262+524*u,-98],[-262+524*u,165]],amber,2)}
 }
 const release=ramp(3.75,4.54)*(1-ramp(6.95,7.8))
 if(release>0){
  ctx.globalAlpha=release
  const xs=[-172,0,172],y=0
  path([[-172,y],[172,y]],'#567691',8)
  const pos=-172+344*ramp(4.36,6.49)
  path([[-172,y],[pos,y]],amber,8)
  gleam(pos,y,78,'#ff8044cc')
  xs.forEach((x,i)=>{
   const hit=ramp(4.02+i*1.04,4.5+i*1.04)
   dot(x,y,50,'#0d253c');dot(x,y,45,'#385773');dot(x,y,41,'#102c42')
   if(hit){dot(x,y,43*hit,i===2?amber:teal);if(hit>.92)tick(x,y,1.8)}
   ctx.textAlign='center';ctx.font='600 28px Arial, sans-serif';ctx.fillStyle=ice
   ctx.fillText(['Build','Check','Release'][i],x,101)
  })
 }
 const seal=ramp(7.58,8.94)
 if(seal>0){
  ctx.globalAlpha=seal
  for(let i=-4;i<=4;i++){
   path([[-196,i*43],[196,i*43]],'#96c6e52e',1.5)
   path([[i*43,-196],[i*43,196]],'#96c6e52e',1.5)
  }
  shape(-160,-160,320,320,45,'#0e2943bb','#8ac5e0',3)
  shape(-142,-142,284,284,34,'#16344a','#8ac5e080',2)
  for(let i=0;i<4;i++){ctx.rotate(PI/2);for(let n=-4;n<=4;n++)shape(-3+29*n,168,6,30,3,n===0?amber:'#b2d3ea')}
 }
 ctx.restore()
 if(seal>0){
  ctx.save();ctx.translate(0,-gap*1.5-68*seal);ctx.scale(seal,seal)
  gleam(0,15,186,'#ff733168')
  const lock=ramp(8.85,9.55)
  ctx.save();ctx.translate(0,-32*(1-lock));ctx.beginPath()
  ctx.moveTo(-50,0);ctx.lineTo(-50,-30);ctx.arc(0,-30,50,PI,2*PI);ctx.lineTo(50,0)
  ctx.lineWidth=19;ctx.strokeStyle=gradient(['#729bbb','#ffffff','#98cbe5'],-60,-68,50,0);ctx.stroke();ctx.restore()
  shape(-87,-12,174,118,24,'#a03919')
  shape(-87,-21,174,118,24,gradient(['#ffb172','#ff6a2a','#e14917'],-50,-20,90,90),'#ffb984',2)
  dot(0,27,15,'#452014');shape(-6,29,12,34,5,'#452014')
  ctx.restore()
 }
 ctx.restore()
}
// Request the soundtrack on entry. Only show it as playing once Web Audio is running.
const sound=$('#sound'),dock=sound.cloneNode(true)
dock.id='soundDock'
dock.type='button'
dock.lastElementChild.remove()
dock.hidden=true
document.body.append(dock)
let heroControlVisible=true,played=false
function placeSoundControl(){
 const modal=$('dialog[open]')
 const host=modal||document.body
 if(dock.parentElement!==host)host.append(dock)
 dock.hidden=!played||(!modal&&heroControlVisible)
}
new IntersectionObserver(entries=>{
 heroControlVisible=entries[entries.length-1].isIntersecting
 placeSoundControl()
}).observe(sound)
let engine,bus,ambient=true,nextBeat=0,ambientStart=0
try{ambient=sessionStorage.getItem('sadhik:muted')!=='yes'}catch{}
function silence(){
 if(!bus)return
 const old=bus;bus=null;old.gain.setTargetAtTime(0,engine.currentTime,.017);setTimeout(()=>old.disconnect(),165)
}
function syncSound(){
 const live=ambient&&!document.hidden&&engine?.state==='running'
 if(!live)silence()
 else if(!bus){
  bus=engine.createGain();bus.gain.value=.45;bus.connect(engine.destination)
  ambientStart=engine.currentTime+.02
  nextBeat=0;played=true;musicTick()
 }
 for(const b of [sound,dock]){
  b.setAttribute('aria-pressed',live?'true':'false')
  b.setAttribute('aria-label','Sound')
  b.title=live?'Mute sound':'Turn sound on'
 }
 sound.lastElementChild.textContent=live?'Sound on':'Sound off'
 placeSoundControl()
}
function startSound(){
 if(!ambient||document.hidden){syncSound();return}
 try{
  if(!engine||engine.state==='closed'){
   engine=new (window.AudioContext||window.webkitAudioContext)()
   engine.onstatechange=syncSound
  }
  if(engine.state!=='running')engine.resume().then(syncSound,syncSound)
 }catch{ /* The next user gesture can retry a blocked start. */ }
 syncSound()
}
function note(at,pitch,seconds,level,attack=.004,drop=0,kind='sine'){
 let osc=engine.createOscillator(),gain=engine.createGain(),f=440*2**((pitch-69)/12)
 osc.type=kind;osc.frequency.setValueAtTime(f,at)
 if(drop)osc.frequency.exponentialRampToValueAtTime(f/drop,at+.11)
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(level,at+attack);gain.gain.exponentialRampToValueAtTime(.0001,at+seconds)
 osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+seconds+.02)
}
function musicTick(){
 if(!bus||document.hidden)return
 if(!ambient)return
 let t=engine.currentTime-ambientStart
 nextBeat=Math.max(nextBeat,Math.floor(t*4))
 while(nextBeat*.25<t+.2){
 let i=nextBeat++,s=i*.25
 
 let time=engine.currentTime+Math.max(0,s-t),bar=Math.floor(i/8)%8,beat=i%8,hit=showing
 let chord=[[38,57,60,64,65],[34,53,57,60,62],[41,57,60,65,67],[36,55,59,62,64],[38,57,60,64,69],[34,53,57,60,65],[43,55,58,62,69],[36,55,60,62,67]][bar]
 if(!beat){
 note(time,chord[0],3.35,.175,.04)
 for(let j=1;j<5;j++)note(time+j*.009,chord[j],4,.067,.24)
 }
 if(beat===0||beat===5||(hit&&beat%2)){
 let n=chord[[4,1,3,2,1,3,4,2][beat]]+12
 note(time,n,1.85,.099);note(time,n+12,.61,.022);note(time,n+19,.22,.011);note(time+.375,n,1.4,.026)
 }
 if(hit){
 if(beat%2===0){note(time,52,.47,.32,.003,3.48);note(time,86,.04,.052,.001,2)}
 if(beat===2||beat===6){note(time,62,.16,.081,.001,1.23,'triangle');note(time,95,.06,.026,.001,2,'triangle')}
 if(beat%2)note(time,104,.055,.017,.001,1.25,'triangle')
 }
 }
}
setInterval(musicTick,60)
sound.onclick=dock.onclick=()=>{
 ambient=!bus
 try{sessionStorage.setItem('sadhik:muted',ambient?'no':'yes')}catch{}
 if(ambient)startSound()
 else syncSound()
}
// WebKit and Chrome can leave resume() pending until a real user gesture.
// Ignore the controls' own events so a first tap never toggles twice.
function unlockSound(e){
 if(!e.isTrusted||!ambient||bus||sound.contains(e.target)||dock.contains(e.target))return
 if(e.type==='keydown'&&(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.key==='Escape'))return
 startSound()
}
for(const type of ['click','keydown','touchend'])document.addEventListener(type,unlockSound,{capture:true,passive:true})
// The opening plays in the hero. Links, scrolling and motion controls remain available.
const opening=$('#opening'),screen=$('#film'),pen=screen.getContext('2d'),credit=$('#credit')
const chapters=[
 ['Amazon','I started by testing software.'],
 ['BC Pension Corporation','Then I automated how teams ship it.'],
 ['Absolute Security','Now I secure the cloud it runs on.']
]
const sceneLength=3900, duration=chapters.length*sceneLength
let shot=-1,ran=0,prev=0,anim=0
function finish(){
 if(!showing)return
 showing=false
 cancelAnimationFrame(anim)
 if(document.activeElement===$('#skipIntro'))$('.explore').focus({preventScroll:true})
 opening.hidden=true
 wake()
}
function reel(t){
 if(!showing)return
 if(prev)ran+=Math.max(0,t-prev)
 prev=t
 const part=Math.floor(ran/sceneLength),u=ran/sceneLength-part
 if(part>=chapters.length){finish();return}
 if(shot!==part){
  shot=part
  credit.children[0].textContent=chapters[part][0]
  credit.children[1].textContent=chapters[part][1]
 }
 const fade=Math.min(1,u*7,(1-u)*9)
 opening.style.opacity=Math.min(1,(duration-ran)/850)
 credit.style.opacity=part===2?Math.min(1,u*7):fade
 credit.style.translate='0 '+(18*(1-Math.min(1,u*4))**3)+'px'
 $('#progress').style.transform='scaleX('+ran/duration+')'
 draw(pen,ran/1000)
 anim=requestAnimationFrame(reel)
}
if(!still&&!location.hash&&scrollY<5){
 opening.hidden=false
 showing=true
 anim=requestAnimationFrame(reel)
}
$('#skipIntro').onclick=finish
addEventListener('scroll',()=>{if(scrollY>15)finish()},{passive:true})
addEventListener('hashchange',finish)
document.addEventListener('keydown',e=>{if(e.key==='Escape')finish()})
motion.addEventListener('click',finish)
reduce.addEventListener('change',finish)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){prev=0;syncSound()}
 else startSound()
})
startSound()
// Kubernetes project artwork.
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
$('.sentryArt').innerHTML='<svg viewBox="0 0 600 375" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lit"><stop stop-color="#70cec6"/><stop offset="1" stop-color="#d1fff7"/></linearGradient></defs>'+many(14,i=>many(9,j=>{
 const x=j*104+(i%2)*52-122,y=i*30-9,focus=i===7&&j===4
 const height=focus?80:18+14*Math.sin(i+j*6.6)
 return '<g transform="translate('+x+','+y+')"><path d="M-48 0L0 27 48 0 0 -27Z" fill="#10242c" stroke="#7fbfc577"/><g transform="translate(0,-'+height+')"><path d="M-48 0L0 27 48 0V'+height+'l-48 27 -48 -27Z" fill="'+(focus?'#f1531e':'#25636c')+'"/><path d="M0 27L48 0V'+height+'l-48 27Z" fill="#061c2b66"/><path d="M-48 0L0 27 48 0 0 -27Z" fill="'+(focus?'#ffb285':'url(#lit)')+'" stroke="#efffff"/></g></g>'
}))+'</svg>'

const stories={
 clock:['Calgary · Q3 2026',['Source','Draft','Correction'],
 ['For infill homes, Calgary recorded two different averages. Both are in calendar days, but the clock stops at a different milestone.',
 'This sample draft cites the right report. The checker flags 12 days because that number measures permission to start work.',
 'I can accept the 18-day figure for permit issuance or leave the claim out. The exported brief keeps the source and my decision.']],
 schools:['School capacity · Example',['School','High-rise','Townhouses'],
 ['Imagine a school with 450 students and 500 seats. Each dot stands for five seats. What happens if 500 new homes are built nearby?',
 'At 0.05 students per high-rise home, the estimate is 25 more students. That leaves 25 seats free.',
 'Switch those same 500 homes to townhouses. At 0.18 students per home, the estimate rises to 90 more students, or 40 above capacity. This is an illustration.']],
 study:['FLUX.2 · RTX A6000',
 ['Requests','Routing','Latency'],
 ['In each trial, 30 requests were square and 10 were wide. Compiling both sizes would mean paying for two shapes.',
 'I compiled the denoiser for squares. Wide images took the original PyTorch path without waiting for a new compile.',
 'P95 fell by 36%. The faster path added 27 seconds of preparation, so short runs still cost more than eager execution.']],
 azure:['Azure · Image delivery',['Job status','Guardrails','Replicas'],
 ['The job showed success even when an Azure CLI command failed. The gallery had no new image.',
 'I made a failed command or blank version stop the job before it could publish an invalid image.',
 'With a valid version, I checked the image in all five regions. A green job alone could never prove that.']],
 boards:['GitHub · Issue routing',['Repositories','Webhook','Project'],
 ['One release can involve several repositories. Issues stay with the code, scattered across teams.',
 'A webhook tells my app about an issue. The app uses GraphQL to link it to the right project.',
 'The app handled 200+ webhook events a week across 15 repositories. Removing a label also removed the issue from the board.']],
 town:['Victoria · Example parcel',['Choose','Match','Check'],
 ['Select a property. Two homes on the same street can fall under different planning rules.',
 'The prototype matches the parcel to its zoning and planning designation, then looks up the relevant rules.',
 'The answer links back to the source section and page. It explains the policy without granting a building permit.']],
 billing:['Day Five · Fictional group',['Expected','Mistake','Rerun'],
 ['Five people share one account. Only the coordinator should receive the group invoice for $950.',
 'Five invoices of $190 still total $950. Checking each recipient reveals four people who should never have been billed.',
 'Route the full charge to the coordinator. Rerun the group check to verify the recipient as well as the amount.']],
 sentry:['K8sSentry · Demo snapshot',['Git','Cluster','Readiness'],
 ['The manifest in Git asks Kubernetes to run three copies of the payments worker.',
 'The deployment requests two copies. Comparing the cluster with Git reveals a missing replica.',
 'Only one of the two is available. The report also flags a restarting worker, so the next check is its previous logs.']]
}
const orange='#ff8756',white='#f3f7f9',blue='#9ac6ee',muted='#a5bdce',green='#78ddc2',slate='#213949'
function diagram(key,k){
 const text=(x,y,t,size=24,col=white,mono=false)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+col+'" '+(mono?'class="mono"':'')+'>'+t+'</text>'
 const rect=(x,y,w,h,c=slate,r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 const line=(d,c=muted,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const show=(obj,delay=0,effect='rise')=>'<g data-fx="'+effect+'" data-wait="'+delay+'">'+obj+'</g>'
 const badge=(x,y,w,t,c=white)=>rect(x-w/2,y-26,w,52,slate,10)+text(x,y+8,t,23,c)
 const check=(x,y,c=green)=>dot(x,y,17,c)+line('M'+(x-7)+' '+y+'l5 6 10 -12','#10202a',3)
 const cross=(x,y)=>dot(x,y,17,orange)+line('M'+(x-6)+' '+(y-6)+'l12 12m0 -12l-12 12','#10202a',3)
 const bridge=(a,b,y,delay=0,col=blue)=>show(line('M'+a+' '+y+'H'+b+'m-9 -8 9 8 -9 8',col,3),delay,'draw')
 const bar=(y,l,v,n,c)=>text(111,y,l,23)+show(rect(215,y-22,280*v,26,c,4),150,'bar')+text(559,y,n,23,c)
 const cube=(x,y,c)=>'<g transform="translate('+x+','+y+')"><path d="M-40 -22L0 -44 40 -22V22L0 44 -40 22Z" fill="'+c+'"/><path d="M-40 -22L0 0 40 -22V22L0 44 -40 22Z" fill="#06172844"/><path d="M40 -22L0 0V44L40 22Z" fill="#06172855"/></g>'
 let art=''
 if(key==='clock'){
  if(k===0){
   art=text(320,37,'Infill homes · Average calendar days',24,muted)
    +many(2,i=>{
     const y=105+i*86,width=i?284:189,c=i?green:blue
     return text(117,y+9,i?'Permit issued':'Start allowed',25,white)
      +rect(218,y-13,284,26,slate,5)
      +show(rect(218,y-13,width,26,c,5),180+i*470,'bar')
      +show(text(568,y+9,i?'18 days':'12 days',26,c),650+i*470)
    })
  }else if(k===1){
   art=text(320,40,'Sample claim · Permit issuance',25,muted)
    +many(2,i=>{
     const x=i?470:170,c=i?green:orange
     return show(rect(x-118,66,236,113,slate,15)+text(x,102,i?'City report':'Draft',23,muted)
      +text(x,153,i?'18 days':'12 days',37,c),i*640)
    })+show(line('M304 110h32m-32 18h32m-26 12 20 -42',orange,4),1250,'draw')
    +show(cross(206,220)+text(351,229,'Wrong milestone',26,orange),1780,'pop')
  }else{
   art=rect(61,21,518,212,slate,16)+text(320,65,'Average time to issue a permit',25)
    +show(text(186,138,'12 days',34,muted),80)
    +show(line('M119 128H252',orange,4),480,'draw')
    +bridge(278,351,128,870,blue)
    +show(text(447,140,'18 days',39,green),1260,'pop')
    +show(check(162,192)+text(346,200,'Calgary · Q3 2026 · Infill',24,green),1690)
  }
 }else if(key==='schools'){
  const added=[0,5,18][k],c=k===2?orange:green
  art=text(320,34,['Example school','500 high-rise homes','500 townhouses'][k],25,white)
   +many(100,i=>{
    const x=53+28*(i%20),y=65+26*Math.floor(i/20)
    const occupied=i<90,newSeat=!occupied&&i<90+added
    const seat=dot(x,y,9,occupied?blue:newSeat?green:slate)
    return k===0?show(seat,9*i,'pop'):newSeat?show(seat,260+75*(i-90),'pop'):seat
   })
   +show(text(159,226,(450+added*5)+' / 500 seats',25,white),950)
   +(k===2?many(8,i=>show(dot(354+i*28,218,9,orange),1190+i*92,'pop'))
    :show(text(455,226,k?'25 seats free':'50 seats free',25,c),1250))
 }else if(key==='study'){
  if(k===0){
   art=many(40,i=>show(rect(60+(i%10)*53+(i<30?5:0),20+Math.floor(i/10)*43,i<30?30:40,30,i<30?blue:orange,3),i*26,'pop'))
    +text(175,235,'30 × 512²',26,blue,true)+text(450,235,'10 × 768×512',24,orange,true)
  }else if(k===1){
   art=many(2,i=>{let y=74+i*109,c=i?orange:blue
    return rect(39,y-22,i?66:44,44,c,4)+bridge(125,211,y,120,c)+show(badge(315,y,175,i?'Eager':'Compiled',c),400)+bridge(420,484,y,690,c)+show(check(530,y),1000)})
  }else art=text(320,40,'P95 latency',25,muted)+bar(111,'Eager',1,'7.07 s',blue)+bar(191,'Selective',4.53/7.07,'4.53 s',green)
 }else if(key==='providence'&&k===0){
  // An illustrative validation state and its correction.
  const field=(x,valid)=>{
   const c=valid?green:orange
   return rect(x,40,248,176,slate,15)+text(x+124,79,'Email',23,muted)
    +rect(x+13,98,222,55,'#10202a',9)
    +show(text(x+124,133,valid?'ria@example.org':'ria@',23,white),valid?1480:180)
    +show(line('M'+(x+22)+' 152h204',c,3),valid?1830:470,'draw')
    +show((valid?check:cross)(x+44,184)+text(x+148,192,valid?'Looks good':'Add a domain',22,c),valid?2110:740,'pop')
  }
  art=field(22,false)+bridge(286,354,126,1030)+field(370,true)
 }else if(key==='providence'&&k===1){
  // Sample fields only. The response follows the selection in the query.
  art=text(116,36,'Fields',23,muted)+text(320,36,'GraphQL',23,blue)+text(525,36,'Response',23,muted)
   +many(3,i=>show(badge(116,86+i*66,166,['Name','Email','Status'][i],i===1?muted:blue),110*i))
   +show(rect(252,70,136,159,slate,14)+text(320,119,'name',23,blue,true)+text(320,191,'status',23,blue,true),370)
   +many(2,i=>{
     const y=86+i*132,q=112+i*72
     return show(line('M207 '+y+'C231 '+y+' 222 '+q+' 250 '+q,blue,3),670+160*i,'draw')
      +bridge(395,449,q,1160+230*i,green)
      +show(badge(532,q,146,i?'Active':'Ria',green),1510+380*i)
   })
 }else if(key==='providence'&&k===2){
  art=show(badge(110,122,170,'Build',blue))+bridge(202,238,122,400)
   +show(badge(320,122,154,'Test API'),770)+bridge(404,446,122,1230)
   +show(badge(532,122,154,'Deploy',green),1570)
   +show(text(320,206,'Azure Pipelines',24,muted),1810)
 }else if(key==='sentry'){
  art=text(320,38,['3 requested in Git','2 configured in Kubernetes','1 available to serve'][k],28)
  +many(3,i=>{let x=145+i*175,missing=k>0&&i===2,failed=k===2&&i===1
   return show(cube(x,129,missing?slate:failed?orange:k===2?green:blue)+text(x,221,missing?'Missing':failed?'Restarting':k===2?'Ready':'Worker '+(i+1),23,missing||failed?orange:white),i*180,'pop')})
 }else if(key==='billing'){
  art=text(320,40,k===1?'5 × $190 = $950':'1 × $950',31)
  +many(5,i=>{let x=84+118*i,c=i===0?green:k===1?orange:muted
   return show(dot(x,94,16,c)+rect(x-26,115,52,34,c,14)+text(x,193,k===1?'$190':i?'$0':'$950',26,c)+text(x,230,i?'Member':'Lead',21,muted),i*150,'pop')})
 }else if(key==='uvic'){
  if(k===0){
   art=badge(320,38,340,'Facilities Management',white)
    +show(line('M320 64V90M111 110V90H529V110M320 90V110',blue,2),150,'draw')
    +many(6,i=>show(badge(111+209*(i%3),137+Math.floor(i/3)*68,196,['Finance','Maintenance','Grounds','Custodial','Health &amp; Safety','CDD'][i],i===5?orange:blue),240+i*110,'pop'))
  }else if(k===2){
   art=many(17,i=>{let x=56+(i<9?i:17-i)*66,y=i<9?54:124,c=i===6?orange:slate
    return show(rect(x-28,y-25,56,50,c)+text(x,y+7,'A'+(i+1),20,c===orange?'#132535':white,true),i*42,'pop')})
   art+=show(line('M452 80V89H485V166H320V180',orange,3)+badge(320,207,525,'A7    /    Guidance    ·    Forms    ·    Templates',white),800)
  }else if(k===1){
   art=rect(42,15,556,230,slate,16)+text(166,60,'Departments',24)
   +many(3,i=>show(rect(60,78+i*52,202,44,i===1?blue:'#112635')+text(161,108+i*52,['Finance','Maintenance','Grounds'][i],22,i===1?'#0c2032':white),200*i))
   +bridge(267,328,152,840)+many(3,i=>show(badge(458,72+i*57,230,['Documents','Calendar','Dashboard'][i],i===1?green:white),1180+240*i))
  }else{
   art=show(badge(118,112,198,'Staff testing',blue))+bridge(222,253,112,350)
    +show(badge(330,112,138,'Guides',white),610)+bridge(405,438,112,920)
    +show(badge(536,112,180,'Team editors',green),1190)
    +show(text(320,200,'50+ daily users',30,green),1440)
  }
 }else if(key==='town'){
  art=many(15,i=>{let x=43+i%5*49,y=48+Math.floor(i/5)*62
   return show(rect(x,y,43,55,i===7?orange:i%4===0?'#51788c':'#36546a',3),i*45,'pop')})
  art+=bridge(299,349,132,580)+show(badge(482,130,230,['One parcel','Zoning + plan','Policy citation'][k],blue)+text(482,199,['15 mapped','Match the rules','Section + page'][k],23),860)
 }else if(key==='boards'){
  art=many(3,i=>{let y=55+i*76
   return show(badge(115,y,158,'Repo '+['A','B','C'][i]),i*110)+ (k?show(line('M200 '+y+'C275 '+y+' 225 131 310 131',blue,3),250+i*120,'draw'):show(dot(240,y,10,orange)+dot(278,y,10,blue),320+i*110))})
  if(k)art+=show(dot(320,131,19,orange)+text(320,187,'App',22),600)
  if(k===1)art+=show(text(491,123,'Webhook',27)+text(491,161,'GraphQL',25,blue),830)
  if(!k)art+=text(466,121,'15 repos',32)+text(466,161,'Separate issues',22,muted)
  if(k===2)art+=bridge(353,412,131,800)+show(rect(430,30,162,154)+many(6,i=>rect(445+80*(i%2),45+Math.floor(i/2)*44,52,30,i%3?blue:orange,4))+text(510,225,'Board synced',24),1110)
 }else if(key==='amazon'&&k===1){
  art=many(3,i=>show(badge(109+i*210,45,159,['Edit','Save','Confirm'][i],i===2?orange:blue),i*370)
   +(i<2?bridge(194+i*210,232+i*210,45,210+370*i):''))
   +show(text(139,132,'Expected',23,muted)+check(288,124)+text(445,132,'Saved message',24,green),1170)
   +show(text(139,206,'Actual',23,muted)+cross(288,198)+text(445,206,'No message',24,orange),1990)
 }else if(key==='amazon'&&k===2){
  art=text(320,37,'Same steps, after the fix',24,muted)
   +many(3,i=>show(dot(135+i*185,122,42,slate)+text(135+i*185,206,['Edit field','Save','Confirm'][i],23),i*170)
    +show(check(135+i*185,122),i*680+490,'pop')
    +(i<2?bridge(185+i*185,267+i*185,122,720+i*680,green):''))
 }else if(key==='amazon'){
  art=rect(94,12,452,231,slate,13)+many(3,i=>dot(118+18*i,34,5,muted))+line('M95 54H545','#587386')
  +rect(130,80,380,43,'#0f2332')+show(rect(147,97,204,9,blue,4),60,'bar')
  +show(rect(130,152,124,58,blue)+text(192,189,'Save',25,'#0a2030'),210)
  +show(line('M200 184l9 32 6 -10 12 2Z',white,3),490,'pop')
  art+=show(text(408,188,'Check result',23,blue),1400)

 }else if(key==='absolute'){
  if(k===0){
   art=many(2,i=>{
    const y=64+i*128
    return show(badge(108,y,156,i?'AWS':'Azure',blue),i*260)+show(line('M188 '+y+' C245 '+y+' 235 128 290 128',blue,3),400+i*190,'draw')
   })+show(cube(320,128,blue),950,'pop')+text(320,220,'Workload',22,muted)
   +many(3,i=>{const y=55+73*i
    return show(line('M362 128 Q395 '+y+' 430 '+y,green,2),1150+i*390,'draw')+show(badge(517,y,160,['Routes','Access','Logs'][i],green),1580+i*390)})
  }else if(k===1){
   art=text(320,34,'Map shared dependencies',25,white)
   +many(2,i=>{let x=34+i*360
    return rect(x,58,212,146,slate,14)+text(x+106,237,i?'Destination':'Source',23)
     +many(3,n=>show(rect(x+22+n*58,88,46,67,i?'#365266':blue,6)+dot(x+45+n*58,169,6,i?muted:green),i*1720+n*235,'pop'))})
   +show(line('M255 130H385m-14 -12 14 12 -14 12',orange,3),1040,'draw')
   +show(text(320,104,'In stages',23,orange),1340)
  }else if(k===2){
   const activity=[4,8,4,10,25,32,20,5,8,16,54,20,11,5,6,13,25,53,29,15,10,4]
   art=text(111,75,'Spend',25,muted)+text(111,164,'Requests',25,muted)
    +many(22,i=>show(rect(205+i*17,50,11,29,blue,2),i*35,'bar'))
    +many(22,i=>show(rect(205+i*17,176-activity[i],11,activity[i],orange,2),840+i*46,'pop'))
    +show(text(320,230,'Traffic found · Keep running',25,green),2050)
  }else if(k===3){
   art=show(badge(107,121,160,'Bicep',blue))+text(107,202,'Encrypt',22,muted)+bridge(195,244,121,420)
    +many(15,i=>show(rect(253+i%5*30,77+Math.floor(i/5)*32,23,24,green,5),680+i*85,'pop'))
    +text(324,202,'15 subscriptions',22,muted)+bridge(409,478,121,2010)
    +show(cube(533,121,blue)+check(568,145),2450,'pop')+text(533,202,'Test VM',22,muted)
  }else{
   art=many(2,i=>{let x=137+i*366
    return rect(x-103,41,206,144,slate,15)+text(x,224,i?'New pool':'Old pool',24)+many(3,n=>show(cube(x+(n-1)*55,112+(n%2)*15,i?green:blue),i*1910+n*170,'pop'))})
    +show(text(320,66,'Capacity',22,muted),630)+bridge(254,386,113,1250,orange)+show(text(320,168,'Routes',22,muted),940)
  }
 }else if(key==='pension'){
  if(k===0){
   art=many(3,i=>show(badge(110,52+i*76,158,'Repo '+['A','B','C'][i]),i*120)
    +show(line('M190 '+(52+i*76)+'C250 '+(52+i*76)+' 247 128 298 128',blue,3),490+i*290,'draw'))
    +show(dot(320,128,24,orange)+text(320,66,'Webhook',22)+text(320,195,'GraphQL',22),1380)
    +bridge(354,414,128,1570)+show(rect(430,29,171,151),1810)
    +many(6,i=>show(rect(447+i%2*76,43+Math.floor(i/2)*44,61,31,i%3?blue:orange),1950+i*145,'pop'))
    +show(text(513,221,'Board synced',24,green),2790)
  }else if(k===1){
   art=badge(115,128,182,'Request')+text(115,198,'Version tag',22,muted)
    +many(2,i=>{let y=67+i*122
     return show(line('M208 128Q246 '+y+' 303 '+y,blue,3),i*720,'draw')+show(badge(389,y,166,i?'Production':'Test',white),i*720+400)
     +show(text(546,y+8,i?'Pending':'Approved',22,i?orange:green),i*720+990)})
  }else if(k===2){
   art=text(155,37,'Text keys',25)+text(480,37,'Numeric IDs',25)
    +many(2,i=>show(badge(155,88+68*i,185,i?'ab7':'AB7',orange),i*250)
     +bridge(258,375,88+68*i,810+i*360)+show(badge(480,88+68*i,177,i?'102':'101',green),1320+i*360))
    +show(text(320,232,'4 tables · 3 stored procedures',24,blue),2200)
  }else{
   art=badge(116,63,186,'Issues')+badge(116,191,186,'Pull requests')
    +show(line('M212 63Q257 63 257 128M212 191Q257 191 257 128H310',blue,3),290,'draw')
    +show(dot(308,128,36,blue)+text(308,136,'SQL',22,'#10202a'),910,'pop')+bridge(348,384,128,1180)
    +many(3,i=>show(badge(500,59+69*i,211,['Deploy frequency','Lead time','Defect rate'][i],green),1650+350*i))
  }
 }else if(key==='providence'){
  if(k===3){
   art=show(badge(111,129,170,'Terraform',blue))+bridge(205,251,129,460)
    +show(badge(319,129,126,'Plan'),810)+many(3,i=>{let y=53+i*76
     return show(line('M386 129Q417 '+y+' 458 '+y,blue,2),1120+i*330,'draw')
     +show(badge(538,y,151,['Dev','Staging','Production'][i],green),1480+i*330)})
  }else{
   art=text(166,44,'API response time',23,muted)
    +line('M40 187H599','#527183')+show(line('M40 166L82 160 120 167 151 147 185 160 211 149 244 155 285 54 322 92 351 74 398 120',orange,4),50,'draw')
    +show(dot(285,54,10,orange)+text(360,43,'Alert',23,orange),610)
    +show(line('M398 120L430 152 463 165 512 151 559 164 600 161',green,4),1860,'draw')
    +many(3,i=>show(text(111+208*i,231,['Detect','Trace logs','Apply fix'][i],24,[orange,white,green][i]),520+740*i))
  }
 }else if(key==='azure'&&k===2){
  art=text(320,42,'Image replication',27)+many(5,i=>show(cube(94+i*113,124,blue)+check(94+i*113,203),i*185,'pop'))
 }else{
  const path=[['CLI error','Job passed','No image'],['CLI error','Exit check','Stop run']][k]
  art=many(3,i=>show(badge(106+i*214,129,172,path[i],i===2?(key==='azure'?orange:green):white),i*510)+(i<2?bridge(197+i*214,229+i*214,129,210+i*510):''))
  if(key==='azure')art+=show(k?check(533,207):cross(533,207),1320)

 }
 return '<svg aria-hidden="true" class="scene" viewBox="0 0 640 260">'+art+'</svg>'
}
// Each figure runs once in view. A step can also be inspected without animation.
function makeStory(root){
 const key=root.dataset.story,dialog=root.closest('dialog'),role=root.closest('details')
 const copy=root.querySelector('.role-copy')
 const items=copy?[...copy.querySelectorAll('p')]:[]
 const [name,labels,captions]=role?[role.querySelector('summary b').textContent,items.map(p=>p.dataset.topic)]:stories[key]
 const pad=n=>String(n).padStart(2,'0')
 root.setAttribute('role','group')
 root.setAttribute('aria-label',name+' walkthrough')
 const buttons=labels.map(t=>'<button type="button"><i></i>'+t+'</button>').join('')
 root.insertAdjacentHTML('afterbegin','<div class="storytop"><span></span><button type="button"></button></div><div class="drawing"></div><div class="keys">'+buttons+'</div>'+(role?'':'<div class="explain"></div>'))
 const control=root.querySelector('.storytop button'),heading=root.querySelector('.storytop span'),pages=[...root.querySelectorAll('.keys button')],explain=root.querySelector('.explain'),drawing=root.querySelector('.drawing')
 let step=0,visible=false,held=false,complete=false,reading=false,tracks=[],meter,more
 const reduced=()=>still||!root.animate
 const available=()=>visible&&!document.hidden&&(!role||role.open)&&(!dialog? !$('dialog[open]'):dialog.open)
 if(role){
  copy.classList.add('stack')
  more=document.createElement('button')
  more.type='button';more.className='read-role';more.textContent='Read all topics'
  more.setAttribute('aria-expanded','false')
  root.append(more)
  more.onclick=()=>{
   reading=!reading
   more.setAttribute('aria-expanded',reading)
   more.textContent=reading?'Back to walkthrough':'Read all topics'
   root.classList.toggle('reading',reading)
   copy.classList.toggle('stack',!reading)
   sync()
   if(!reading&&root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start',behavior:'instant'})
  }
 }
 function mount(n){
  step=n
  if(meter)meter.onfinish=null
  tracks.forEach(a=>a.cancel())
  tracks=[];meter=null
  drawing.innerHTML=diagram(key,n)
  if(role){
   heading.textContent=pad(n+1)+' / '+pad(labels.length)+(items[n].dataset.status?' · '+items[n].dataset.status:'')
   items.forEach((p,i)=>p.classList.toggle('current',i===n))
  }else{
   heading.textContent=name
   explain.textContent=captions[n]
  }
  pages.forEach((b,j)=>{
   b.setAttribute('aria-pressed',String(j===n))
   b.firstChild.style.transform='scaleX('+(j<n?1:0)+')'
  })
  if(reduced()){
   pages[n].firstChild.style.transform='scaleX(1)'
   return
  }
  const duration=role?Math.max(9500,items[n].textContent.split(/\s+/).length*300):6500
  meter=pages[n].firstChild.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'both'})
  tracks.push(meter)
  if(role){
   tracks.push(drawing.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:340,fill:'both'}))
   tracks.push(items[n].animate([{opacity:.25},{opacity:1}],{duration:330,fill:'both'}))
  }
  drawing.querySelectorAll('[data-fx]').forEach(g=>{
   const fx=g.dataset.fx,delay=Number(g.dataset.wait)
   g.style.transformBox='fill-box'
   g.style.transformOrigin=fx==='bar'?'left':'center'
   let frames=[{opacity:0,transform:({pop:'scale(.65)',bar:'scaleX(.01)',rise:'translateY(14px)'})[fx]||'none'},{opacity:1,transform:'none'}]
   if(fx==='draw'){
    const p=g.querySelector('path')
    p.setAttribute('pathLength','1');p.style.strokeDasharray=1
    g=p;frames=[{strokeDashoffset:1},{strokeDashoffset:0}]
   }
   tracks.push(g.animate(frames,{duration:fx==='bar'?1050:590,delay:role?delay*1.4:delay,easing:'cubic-bezier(.18,.8,.18,1)',fill:'both'}))
  })
  tracks.forEach(a=>a.pause())
  meter.onfinish=()=>{
   if(step===labels.length-1){complete=true;sync()}
   else if(available()&&!held&&!reading&&!reduced())go(step+1)
  }
 }
 function sync(){
  const active=available()&&!reduced()&&!held&&!complete&&!reading
  control.hidden=reduced()||reading
  control.dataset.action=complete?'restart':held?'resume':'pause'
  control.textContent=complete?'Replay':held?'Resume':'Pause'
  if(active&&meter?.playState==='finished'&&step<labels.length-1){go(step+1);return}
  tracks.forEach(a=>{if(a.playState!=='finished')active?a.play():a.pause()})
 }
 function go(n){
  held=false;complete=false
  mount(n);sync()
 }
 pages.forEach((b,n)=>b.onclick=()=>go(n))
 control.onclick=()=>{if(complete)go(0);else{held=!held;sync()}}
 mount(0);sync()
 const io=new IntersectionObserver(entries=>{
  visible=entries[entries.length-1].isIntersecting
  sync()
 },{threshold:0})
 io.observe(drawing)
 document.addEventListener('visibilitychange',sync)
 if(role)role.addEventListener('toggle',sync)
 new MutationObserver(()=>{if(dialog?.open)go(0);else sync()}).observe(dialog||document.body,{attributes:true,subtree:!dialog,attributeFilter:['open']})
 new MutationObserver(()=>{complete=false;mount(step);sync()}).observe(document.body,{attributes:true,attributeFilter:['class']})
}
all('[data-story]').forEach(makeStory)

})();