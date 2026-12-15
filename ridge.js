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
 d.showModal();d.scrollTop=0
 if(!still){
 const r=d.getBoundingClientRect(),q=b.getBoundingClientRect()
 const x=old?0:q.x+q.width/2-r.x-r.width/2,y=old?28:q.y+q.height/2-r.y-r.height/2
 d.animate([{opacity:.3,transform:'translate('+x+'px,'+y+'px) scale('+(old ? .97 : .59)+')'},{opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.16,.85,.2,1)'})
 }
})
all('dialog').forEach(d=>{
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
 d.onclose=()=>{if(!$('dialog[open]'))origin?.focus({preventScroll:true})}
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

function draw(ctx,t){
 const clip=x=>Math.min(1,Math.max(0,x)),smooth=x=>clip(x)**2*(3-2*clip(x)),out=x=>1-(1-clip(x))**4,
 {sin,cos,PI}=Math,ink='#091725',paper='#f2f5f4',fire='#ff6129',line=(points,color,w=1,fill=false)=>{
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=color;ctx.fillStyle=color;fill?ctx.fill():ctx.stroke()
 },dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()},
 box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},
 label=(s,x,y,px,col,align='left',mono=false)=>{
 ctx.fillStyle=col;ctx.textAlign=align;ctx.font=(mono?'400 ':'700 ')+px+'px '+(mono?'monospace':'Inter,Arial,sans-serif');ctx.letterSpacing=(mono?1:-.058*px)+'px';ctx.fillText(s,x,y)
 }
 let p=Math.min(5,Math.floor(t/4)),a=t-4*p,dark=p!==2&&p!==4,fg=dark?paper:ink
 ctx.save()
 box(0,0,1280,720,dark?ink:'#dde8f1')
 if(p===0||p===5){
 for(let j=0;j<64;j+=2){
 let u=j/64,pts=[]
 for(let x=-4;x<1290;x+=6){
 let k=x/640+u*.36+t*.08,y=326+432*u+69*sin(k*4+u*2)+23*cos(k*13+u*4)+14*cos(21*k+u*8)+6*sin(k*53+u*3)
 pts.push([x,y])
 }
 line([...pts,[1300,940],[-10,940]],ink,1,true)
 line(pts,j===14?fire:'rgba(166,202,225,'+(.32+.28*sin(u*5-t))+')',j===14?3:1.2)
 }
 }else{
 ctx.save();ctx.translate(640,278)
 if(p===1){
 let enter=out(a/1.7);ctx.scale(1.52-.52*enter,1.52-.52*enter);ctx.scale(1,.61+.1*enter);ctx.rotate(.24+a*.14)
 for(let j=-17;j<=17;j++)for(let side=0;side<4;side++){
 ctx.rotate(PI/2)
 let x=j*10,y=244+Math.abs(j)*5,pt=[[x,194],[x,y],[2*x,y+Math.abs(x)],[2*x,1450]]
 line(pt,'#415163',2)
 let r=((a*1.6+j*.09+side*.27)%1+1)%1
 line([[2*x,y+Math.abs(x)+r*360],[2*x,y+Math.abs(x)+r*360+62]],j%4===0?fire:'#899fb5',3)
 }
 for(let j=0;j<9;j++)box(-201,201-j*3-402,402,402,j===6?fire:'#263748')
 box(-188,-211,376,376,ink)
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
 let b=sin(i*.37+a*3)+cos(j*.27+a*2.5)
 box(i*17-7,j*17-29,14,14,b>1.42?fire:'hsl(211,28%,'+(25+b*7)+'%)')
 }
 }else if(p===2){
 for(let n=4;n>=0;n--){
 let spread=out((a-.1*(4-n))/1.4),y=(n-2)*(14+53*spread),phi=.15+a*.22+.105*n*(1-smooth(a/2.3))
 let layer=[]
 for(let i=0;i<4;i++){
 let angle=phi+i*PI*.5;layer.push([323*cos(angle),y+114*sin(angle)])
 }
 let grad=ctx.createLinearGradient(-230,0,200,0)
 grad.addColorStop(0,'#6eaff5');grad.addColorStop(.42,'#c0edff');grad.addColorStop(1,'#4387f5')
 line(layer.map(([x,y])=>[x,y+12]),'#235294',1,true);ctx.globalAlpha=.89;line(layer,grad,1,true);ctx.globalAlpha=1;line([...layer,layer[0]],'#f9fdff',3)
 dot(layer[0][0],layer[0][1],7*spread,fire)
 }
 }else if(p===3){
 for(let j=0;j<116;j+=2){
 let pts=[],n=j/115-.5
 for(let k=0;k<=100;k++){
 let u=k*.01,angle=6*u+a*1.34+1.7*n
 pts.push([u*1340-670,96*Math.sin(angle)+n*(520-450*smooth(u*1.1))+30*Math.sin(n*12+a+4*u)])
 }
 let hit=j%14===0||j>54&&j<60
 line(pts,hit?fire:'rgba(175,201,225,.43)',hit?2:1)
 let index=Math.floor(100*((a*.52+j*.371)%1));dot(...pts[index],hit?4:2,hit?'#ffae74':paper)
 }
 }else{
 ctx.scale(1+out(a/3)*.18,1+out(a/3)*.18)
 let angle=.56+.11*a
 function map(x,y,z){return [(x*cos(angle)-y*sin(angle))*125,(x*sin(angle)+y*cos(angle))*64-z]}
 for(let sum=-14;sum<=14;sum++)for(let x=-7;x<=7;x++){
 let y=sum-x;if(y< -7||y>7)continue
 let [cx,cy]=map(x,y,0);if(Math.abs(cx)>840||Math.abs(cy)>680)continue
 let h=x===0&&y===0?1:0,z=47+13*cos(x*5+y)+h*90*out((a-.3)/1.35)
 const face=(points,c)=>line(points.map(([i,j,k])=>map(x+i,y+j,k)),c,1,true)
 let r=.39,b=z+32
 face([[r,-r,0],[r,r,0],[r,r,z],[r,0,b],[r,-r,z]],h?'#e95315':'#b3c2d1')
 face([[-r,r,z],[-r,r,0],[r,r,0],[r,r,z]],h?'#c63c0a':'#8e9cae')
 face([[-r,-r,z],[r,-r,z],[r,0,b],[-r,0,b]],h?'#ffb36b':'#ffffff')
 face([[-r,0,b],[r,0,b],[r,r,z],[-r,r,z]],h?fire:'#e6ebf0')
 }
 }
 ctx.restore()
 }
 ctx.restore()
}
const sound=$('#sound')
let engine,bus,ambient=false,nextBeat=0,ambientStart=0
function silence(){
 if(!bus)return
 const old=bus;bus=null;old.gain.setTargetAtTime(0,engine.currentTime,.017);setTimeout(()=>old.disconnect(),165)
}
function prepare(){
 silence()
 try{
 engine??=new (window.AudioContext||window.webkitAudioContext)()
 engine.resume().catch(()=>{})
 bus=engine.createGain();bus.gain.value=.45;bus.connect(engine.destination)
 ambientStart=engine.currentTime+.02
 nextBeat=0
 }catch{bus=null}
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
sound.onclick=()=>{
 ambient=!ambient;sound.setAttribute('aria-pressed',ambient);sound.lastElementChild.textContent=ambient?'Sound on':'Sound off'
 if(ambient){prepare();musicTick()}else silence()
}
// The opening plays in the hero. Links, scrolling and motion controls remain available.
const opening=$('#opening'),screen=$('#film'),pen=screen.getContext('2d'),credit=$('#credit')
const chapters=[
 ['Cloud & Security Engineer','Sadhik Ahamed'],
 ['FLUX.2  /  GPU inference','36% lower P95 latency'],
 ['Absolute Security  /  Azure','5 regions verified'],
 ['BC Pension  /  GitHub','500+ issues linked'],
 ['Ask Victoria 2050','15 parcels mapped']
]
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
 const part=Math.floor(ran/2750),u=ran/2750-part
 if(part>=chapters.length){finish();return}
 if(shot!==part){
  shot=part
  credit.children[0].textContent=chapters[part][0]
  credit.children[1].textContent=chapters[part][1]
 }
 const fade=Math.min(1,(1-u)*8,part?u*8:1)
 opening.style.opacity=part===4?Math.min(1,(1-u)*4):1
 screen.style.opacity=fade
 credit.style.opacity=Math.min(fade,u*6)
 credit.style.translate='0 '+(18*(1-Math.min(1,u*4))**3)+'px'
 $('#progress').style.transform='scaleX('+ran/13750+')'
 draw(pen,(part+u)*4)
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
 if(document.hidden)prev=0
 if(document.hidden)silence()
 else if(ambient)prepare()
})
// Kubernetes project artwork.
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
$('.sentryArt').innerHTML='<svg viewBox="0 0 600 375" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lit"><stop stop-color="#70cec6"/><stop offset="1" stop-color="#d1fff7"/></linearGradient></defs>'+many(14,i=>many(9,j=>{
 const x=j*104+(i%2)*52-122,y=i*30-9,focus=i===7&&j===4
 const height=focus?80:18+14*Math.sin(i+j*6.6)
 return '<g transform="translate('+x+','+y+')"><path d="M-48 0L0 27 48 0 0 -27Z" fill="#10242c" stroke="#7fbfc577"/><g transform="translate(0,-'+height+')"><path d="M-48 0L0 27 48 0V'+height+'l-48 27 -48 -27Z" fill="'+(focus?'#f1531e':'#25636c')+'"/><path d="M0 27L48 0V'+height+'l-48 27Z" fill="#061c2b66"/><path d="M-48 0L0 27 48 0 0 -27Z" fill="'+(focus?'#ffb285':'url(#lit)')+'" stroke="#efffff"/></g></g>'
}))+'</svg>'

const stories={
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
 'The project board brings those issues together. The app linked over 500 issues across more than 115 repositories.']],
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
 'Only one of the two is available. The report also flags a restarting worker, so the next check is its previous logs.']],
 cost:['Absolute · Cost review (illustration)',['Spend','Traffic','Decision'],
 ['A resource keeps appearing on the bill. Low activity makes it worth checking, but the bill alone cannot show who needs it.',
 'I traced the connected service and checked its request logs. A resource that looked idle was still serving traffic.',
 'I kept the active service off the retirement list. For an idle candidate, I confirm ownership and dependencies before recommending removal.']],
 release:['BC Pension · Release approval',['Request','Review','Release'],
 ['A change request records the release version and whether it is headed to testing or production.',
 'Power Automate routes the request for approval. A test approval only applies to that environment.',
 'The workflow links the approved version to its GitHub tag so reviewers can trace a release back to the request.']],
 roadmap:['UVic · Facilities Management',['Intranet','CDD','Handover'],
 ['I designed one SharePoint home for Facilities Management. Each team had its own pages and a common way to find documents and tools.',
 'For CDD, I built a 17-stage project roadmap. Opening a stage brought its forms, templates and guidance together.',
 'I tested the intranet with staff and wrote guides for local editors, so teams could keep their own pages current.']],
 deploy:['Providence · Delivery',['Build','Deploy','Timing'],
 ['I automated the build in Azure Pipelines and published the Docker image to Azure Container Registry.',
 'The pipeline deployed container images to Azure Kubernetes Service and Azure Container Instances across 12 services.',
 'Release time dropped from 45 minutes to under 10. The short bar marks the 10-minute upper bound.']],
 test:['Amazon · Example test flow',['Automate','Reproduce','Verify'],
 ['I used Java and Selenium to replay user actions in a browser. In this example, a user saves a change.',
 'The confirmation is missing. I isolated the sequence of steps so the developer could reproduce the failure.',
 'After a fix, I reran the same flow and checked the expected result. The automated test can catch a repeat regression.']]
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
 if(key==='study'){
  if(k===0){
   art=many(40,i=>show(rect(60+(i%10)*53+(i<30?5:0),20+Math.floor(i/10)*43,i<30?30:40,30,i<30?blue:orange,3),i*26,'pop'))
    +text(175,235,'30 × 512²',26,blue,true)+text(450,235,'10 × 768×512',24,orange,true)
  }else if(k===1){
   art=many(2,i=>{let y=74+i*109,c=i?orange:blue
    return rect(39,y-22,i?66:44,44,c,4)+bridge(125,211,y,120,c)+show(badge(315,y,175,i?'Eager':'Compiled',c),400)+bridge(420,484,y,690,c)+show(check(530,y),1000)})
  }else art=text(320,40,'P95 latency',25,muted)+bar(111,'Eager',1,'7.07 s',blue)+bar(191,'Selective',4.53/7.07,'4.53 s',green)
 }else if(key==='deploy'&&k===2){
  art=text(320,40,'Release time',25,muted)+bar(111,'Before',1,'45 min',blue)+bar(191,'After',10/45,'&lt;10 min',green)
 }else if(key==='sentry'){
  art=text(320,38,['3 requested in Git','2 configured in Kubernetes','1 available to serve'][k],28)
  +many(3,i=>{let x=145+i*175,missing=k>0&&i===2,failed=k===2&&i===1
   return show(cube(x,129,missing?slate:failed?orange:k===2?green:blue)+text(x,221,missing?'Missing':failed?'Restarting':k===2?'Ready':'Worker '+(i+1),23,missing||failed?orange:white),i*180,'pop')})
 }else if(key==='billing'){
  art=text(320,40,k===1?'5 × $190 = $950':'1 × $950',31)
  +many(5,i=>{let x=84+118*i,c=i===0?green:k===1?orange:muted
   return show(dot(x,94,16,c)+rect(x-26,115,52,34,c,14)+text(x,193,k===1?'$190':i?'$0':'$950',26,c)+text(x,230,i?'Member':'Lead',21,muted),i*150,'pop')})
 }else if(key==='roadmap'){
  if(k===0){
   art=badge(320,38,340,'Facilities Management',white)
    +show(line('M320 64V90M111 110V90H529V110M320 90V110',blue,2),150,'draw')
    +many(6,i=>show(badge(111+209*(i%3),137+Math.floor(i/3)*68,196,['Finance','Maintenance','Grounds','Custodial','Health &amp; Safety','CDD'][i],i===5?orange:blue),240+i*110,'pop'))
  }else if(k===1){
   art=many(17,i=>{let x=56+(i<9?i:17-i)*66,y=i<9?54:124,c=i===6?orange:slate
    return show(rect(x-28,y-25,56,50,c)+text(x,y+7,'A'+(i+1),20,c===orange?'#132535':white,true),i*42,'pop')})
   art+=show(line('M452 81V164H320V182',orange,3)+badge(320,207,525,'A7    /    Guidance    ·    Forms    ·    Templates',white),800)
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
  if(!k)art+=text(466,121,'115+ repos',32)+text(466,161,'Separate issues',22,muted)
  if(k===2)art+=bridge(353,412,131,800)+show(rect(430,30,162,154)+many(6,i=>rect(445+80*(i%2),45+Math.floor(i/2)*44,52,30,i%3?blue:orange,4))+text(510,225,'500+ linked',24),1110)
 }else if(key==='test'){
  art=rect(94,12,452,231,slate,13)+many(3,i=>dot(118+18*i,34,5,muted))+line('M95 54H545','#587386')
  +rect(130,80,380,43,'#0f2332')+show(rect(147,97,204,9,blue,4),60,'bar')
  +show(rect(130,152,124,58,blue)+text(192,189,'Save',25,'#0a2030'),210)
  +show(line('M200 184l9 32 6 -10 12 2Z',white,3),490,'pop')
  if(k)art+=show((k===1?cross(304,181):check(304,181))+text(419,189,k===1?'No message':'Saved',23,k===1?orange:green),900)
 }else if(key==='cost'){
  art=text(320,37,['Recurring spend','Request activity','Keep in service'][k],28)
  +many(22,i=>{let h=k?[13,12,36,18,60,98,46,37,12,8,29,65,45,22,46,75,44,11,56,92,42,20][i]:68
    return show(rect(63+i*24,171-h,16,h,k===2?green:k?blue:orange,3),i*40,'rise')})
  +text(320,225,['Billing history','Connected service still active','Owner review before retirement'][k],23,muted)
 }else if(key==='azure'&&k===2){
  art=text(320,42,'Image replication',27)+many(5,i=>show(cube(94+i*113,124,blue)+check(94+i*113,203),i*185,'pop'))
 }else{
  const path=({azure:[['CLI error','Job passed','No image'],['CLI error','Exit check','Stop run']],
  release:[['Version','Request','Target'],['Test','Approved','Test only'],['Production','Approval','Git tag']],
  deploy:[['Build','Docker','Registry'],['Registry','Deploy','AKS + ACI']]})[key][k]
  art=many(3,i=>show(badge(106+i*214,129,172,path[i],i===2?(key==='azure'?orange:green):white),i*510)+(i<2?bridge(197+i*214,229+i*214,129,210+i*510):''))
  if(key==='azure')art+=show(k?check(533,207):cross(533,207),1320)
  if(key==='deploy'&&k===1)art+=many(12,i=>show(rect(141+i*31,198,20,20,blue,4),1150+i*35,'pop'))
 }
 return '<svg aria-hidden="true" class="scene" viewBox="0 0 640 260">'+art+'</svg>'
}
// Each figure runs once in view. A step can also be inspected without animation.
function makeStory(root){
 const key=root.dataset.story,[name,labels,captions]=stories[key]
 const dialog=root.closest('dialog')
 root.setAttribute('role','group')
 root.setAttribute('aria-label',name)
 root.innerHTML='<div class="storytop"><span>'+name+'</span><button type="button"></button></div><div class="drawing"></div><div class="keys">'+labels.map(t=>'<button type="button"><i></i>'+t+'</button>').join('')+'</div><div class="explain"></div>'
 const control=root.querySelector('.storytop button'),pages=[...root.querySelectorAll('.keys button')],explain=root.querySelector('.explain'),drawing=root.querySelector('.drawing')
 let step=0,active=false,visible=false,held=false,complete=false,tracks=[],meter
 function mount(n){
  step=n
  tracks.forEach(a=>a.cancel())
  tracks=[]
  drawing.innerHTML=diagram(key,n)
  explain.textContent=captions[n]
  pages.forEach((b,j)=>{
    b.setAttribute('aria-pressed',j===n)
    b.firstChild.style.transform='scaleX('+(j<n?1:0)+')'
  })
  if(still||!root.animate){
   pages[n].firstChild.style.transform='scaleX(1)'
   meter=null
   return
  }
  meter=pages[n].firstChild.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:6500,fill:'both'})
  tracks.push(meter)
  drawing.querySelectorAll('[data-fx]').forEach(g=>{
   g.style.transformBox='fill-box'
   g.style.transformOrigin=g.dataset.fx==='bar'?'left':'center'
   let frames=[{opacity:0,transform:({pop:'scale(.65)',bar:'scaleX(.01)',rise:'translateY(14px)'})[g.dataset.fx]||'none'},{opacity:1,transform:'none'}]
   if(g.dataset.fx==='draw'){
    let p=g.querySelector('path'),l=1;p.setAttribute('pathLength','1')
    p.style.strokeDasharray=l
    g=p;frames=[{strokeDashoffset:l},{strokeDashoffset:0}]
   }
   tracks.push(g.animate(frames,{duration:g.dataset.fx==='bar'?1050:590,delay:+g.dataset.wait||0,easing:'cubic-bezier(.18,.8,.18,1)',fill:'both'}))
  })
  tracks.forEach(a=>a.pause())
  meter.onfinish=()=>{
   if(!active)return
   if(step===2){complete=true;sync()}
   else {mount(step+1);sync()}
  }
 }
 function sync(){
  const canSee=visible&&!document.hidden&&(dialog?dialog.open:!$('dialog[open]'))
  active=canSee&&!still&&!held&&!complete
  control.hidden=still||!meter
  control.dataset.action=complete?'restart':held?'resume':'pause'
  control.textContent=complete?'Replay':held?'Resume':'Pause'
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
  visible=entries.at(-1).intersectionRatio>=.28
  sync()
 },{threshold:0.28})
 io.observe(root)
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(()=>{if(dialog?.open)go(0);else sync()}).observe(dialog||document.body,{attributes:true,subtree:!dialog,attributeFilter:['open']})
 new MutationObserver(()=>{mount(step);sync()}).observe(document.body,{attributes:true,attributeFilter:['class']})
}
all('[data-story]').forEach(makeStory)

})();
