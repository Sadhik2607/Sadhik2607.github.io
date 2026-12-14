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
let tick,pointer=0,dx=0,sec=0,lastTime=0
function size(){sky.width=Math.min(1800,innerWidth*1.3);sky.height=Math.round(sky.width*frame.offsetHeight/frame.offsetWidth)}
size();addEventListener('resize',size)
addEventListener('pointermove',e=>{pointer=(e.clientX/innerWidth-.5)*10},{passive:true})
function animate(t){
 tick=0
 if(still||theater.open||scrollY>=frame.offsetHeight)return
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
all('dialog:not(#theater)').forEach(d=>{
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
 for(let j=0;j<64;j++){
 let u=j/64,pts=[]
 for(let x=-4;x<1290;x+=6){
 let k=x/640+u*.36+t*.08,y=403+432*u+69*sin(k*4+u*2)+23*cos(k*13+u*4)+14*cos(21*k+u*8)+6*sin(k*53+u*3)
 pts.push([x,y])
 }
 line([...pts,[1300,940],[-10,940]],ink,1,true)
 line(pts,j===14?fire:'rgba(166,202,225,'+(.32+.28*sin(u*5-t))+')',j===14?3:1.2)
 }
 let word=p?'sadhik.dev':'Sadhik Ahamed',b=out((a-.1)/.98)
 ctx.globalAlpha=b;label(word,640,238+90*(1-b),120,paper,'center')
 let v=out((a-.6)/.65);ctx.globalAlpha=v
 label(p?'SADHIK AHAMED   /   VICTORIA, BC':'CLOUD & SECURITY ENGINEER',640,307+19*(1-v),24,paper,'center',true)
 ctx.globalAlpha=1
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
 for(let j=0;j<116;j++){
 let pts=[],n=j/115-.5
 for(let k=0;k<=100;k++){
 let u=k*.01,angle=6*u+a*1.34+1.7*n
 pts.push([u*1340-670,96*Math.sin(angle)+n*(520-450*smooth(u*1.1))+30*Math.sin(n*12+a+4*u)])
 }
 let hit=j%15===0||j>54&&j<60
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
 let fade=ctx.createLinearGradient(0,346,0,640),c=dark?'9,23,37':'230,237,243'
 fade.addColorStop(0,'rgba('+c+',0)');fade.addColorStop(1,'rgba('+c+',1)');box(0,346,1280,374,fade)
 let titles=['','36% lower P95 latency','5 regions verified','500+ issues linked','15 parcels mapped']
 let tags=['','FLUX.2   /   SELECTIVE COMPILATION VS EAGER','ABSOLUTE SECURITY   /   AZURE IMAGE PIPELINE','BC PENSION CORPORATION   /   GITHUB APP','ASK VICTORIA 2050   /   CITY PLANNING']
 let u=out((a-.33)/.6),v=out((a-.49)/.77)
 box(67,517,61*u,5,fire);ctx.globalAlpha=u
 label(tags[p],66,564+(1-u)*28,21,fg,'left',true);ctx.globalAlpha=v
 label(titles[p],62,652+(1-v)*80,83,fg);ctx.globalAlpha=1
 }
 if(p!==5&&a>3.74)box(1280*(1-smooth((a-3.74)/.26)),0,1280,720,fire)
 if(p&&a<.4)box(0,0,1280*(1-out(a/.4)),720,fire)
 ctx.restore()
}

const theater=$('#theater'),film=$('#film'),ctx=film.getContext('2d'),play=$('#play'),pause=$('#pause'),sound=$('#sound'),audio=$('#audio'),seek=$('#seek')
let engine,bus,elapsed=0,start=0,playing=false,ambient=false,muted=false,reelRAF,nextBeat=0,ambientStart=0
function silence(){
 if(!bus)return
 const old=bus;bus=null;old.gain.setTargetAtTime(0,engine.currentTime,.017);setTimeout(()=>old.disconnect(),165)
}
function prepare(){
 silence()
 try{
 engine??=new (window.AudioContext||window.webkitAudioContext)()
 engine.resume().catch(()=>{})
 bus=engine.createGain();bus.gain.value=theater.open ? .84 : .45;bus.connect(engine.destination)
 ambientStart=engine.currentTime+.02
 nextBeat=playing?Math.ceil(elapsed*4):0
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
 let live=theater.open;if(live?(!playing||muted):!ambient)return
 let t=live?(performance.now()-start)/1000:engine.currentTime-ambientStart
 nextBeat=Math.max(nextBeat,Math.floor(t*4))
 while(nextBeat*.25<t+.2){
 let i=nextBeat++,s=i*.25
 if(live&&s>=23)return
 let time=engine.currentTime+Math.max(0,s-t),bar=Math.floor(i/8)%8,beat=i%8,hit=live&&s>=4&&s<19.5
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
function paintReel(){
 draw(ctx,elapsed)
 seek.value=elapsed
 $('#pos').textContent='0:'+String(Math.floor(elapsed)).padStart(2,'0')
}
function update(){
 elapsed=Math.min(24,(performance.now()-start)/1000)
 paintReel()
 if(elapsed>=24){stop();return}
 reelRAF=requestAnimationFrame(update)
}
function stop(){
 playing=false;cancelAnimationFrame(reelRAF);silence();pause.textContent=elapsed>=24?'Replay':'Play'
}
function begin(){
 if(elapsed>=24)elapsed=0
 start=performance.now()-elapsed*1000;playing=true;pause.textContent='Pause'
 if(!muted){prepare();musicTick()}
 update()
}
play.onclick=()=>{
 theater.showModal();elapsed=0;silence();begin()
}
pause.onclick=()=>playing?stop():begin()
audio.onclick=()=>{
 muted=!muted;audio.textContent=muted?'Unmute':'Mute'
 if(muted)silence();else if(playing)prepare()
}
seek.oninput=()=>{
 elapsed=+seek.value;start=performance.now()-elapsed*1000;paintReel()
 if(playing&&!muted)prepare();else if(!playing)pause.textContent=elapsed>=24?'Replay':'Play'
}
film.onclick=pause.onclick
theater.onclose=()=>{stop();wake();if(ambient)prepare();play.focus({preventScroll:true})}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(playing)stop();else silence()}else if(ambient&&!theater.open)prepare()
})

})();