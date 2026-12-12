/* The studio cut. Each shot is a function of the same transport time so
   scrubbing and resuming always reproduce the same frame. */
(() => {
  const dialog=$('#cinema'), film=$('#film'), c=film.getContext('2d',{alpha:false});
  const toggle=$('#toggle'), sound=$('#sound'), seek=$('#seek'), clock=$('#clock');
  const [helmet,ruby,pace]=all('.frame img');
  const ride=$('.road img');
  const ink='#161210', orange='#ff4b1c', cream='#fff4de', lime='#e6ec21', red='#a20e21', blue='#1038ae';
  const clamp=v=>Math.max(0,Math.min(1,v));
  const out=v=>1-(1-clamp(v))**4;
  const inOut=v=>(1-Math.cos(Math.PI*clamp(v)))/2;
  const logo=new Path2D('M14 13h28l24 19v16L42 67H14v-6l12-12v5h11l15-12v-4L37 26H26v13L14 51zM14 54l12-12v3L14 57z');
  function box(fill,x=0,y=0,w=1600,h=900){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  }
  function mask(x,y,w,h,draw){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore();
  }
  function photo(img,x=0,y=0,w=1600,h=900,scale=1,ax=.5,ay=.5){
    if(!img.naturalWidth)return;
    const k=Math.max(w/img.naturalWidth,h/img.naturalHeight)*scale;
    const a=img.naturalWidth*k,b=img.naturalHeight*k;
    mask(x,y,w,h,()=>c.drawImage(img,x+(w-a)*ax,y+(h-b)*ay,a,b));
  }
  function mark(x,y,size,fill){
    c.save();c.fillStyle=fill;c.translate(x,y);c.scale(size/54,size/54);c.translate(-40,-40);c.fill(logo);c.restore();
  }
  function type(word,x,y,width,height,color,font='bold 200px Arial',line=false){
    c.save();c.translate(x,y);c.font=font;c.textAlign='center';c.textBaseline='alphabetic';
    c.letterSpacing='-10px';
    const m=c.measureText(word);
    c.scale(width/m.width,height/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||150));
    const baseline=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    if(line){c.lineWidth=1.4;c.strokeStyle=color;c.strokeText(word,0,baseline)}
    else{c.fillStyle=color;c.fillText(word,0,baseline)}
    c.restore();
  }
  function circle(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function shutter(t,color,reverse=false){
    for(let i=0;i<8;i++){
      const v=inOut((t-i*.036)*4.4);
      box(color,reverse?1600*(1-v):0,i*112.5,1600*v,113);
    }
  }
  const fast='italic 900 200px Arial',sweet='italic bold 200px Georgia,serif';
  function render(t){
    c.save();box(ink);
    if(t<1.5){
      box(orange);
      for(let i=5;i>=0;i--){
        const x=800-(1-out((t-i*.042)*1.18))*1190;
        mark(x,450,364+60*t,i?i%2?'#c32d11':'#f56732':ink);
      }
      shutter(t-1,ink);
    }else if(t<3.5){
      const v=t-1.5;
      photo(helmet,0,0,1600,900,1.03+.65*(1-out(v*.64)),.8,.34);
      const dx=790*(1-out(v*2.2));
      type('First',370-dx,347,510,209,cream,fast);
      type('Ride',398-900*(1-out((v-.16)*2.2)),563,570,209,cream,fast);
      for(let j=0;j<3;j++)box(orange,92,705+j*15,520*out((v-.4-.08*j)*2.3),6);
    }else if(t<5.5){
      const v=t-3.5;
      for(let i=0;i<3;i++){
        const x=i*536;
        photo(ride,x,0,529,900,1.03+Math.abs(i-1)*.74+v*.085,.54,[.12,.54,.91][i]);
        box(orange,x,0,529,900*(1-out((v-i*.12)*2.2)));
      }
      shutter(v-1.5,lime,true);
    }else if(t<7.5){
      const v=t-5.5;
      box(lime);
      for(let i=0;i<5;i++)circle(800,450,Math.max(0,(v-.18*i)*960),i%2?lime:red);
      const d=470*out(v*1.55)+18*v;
      c.save();c.beginPath();c.arc(800,450,d,0,Math.PI*2);c.clip();
      photo(ruby,290,-60,1020,1020,1.75-.74*out(v*.6),.49,.26);c.restore();
      for(let i=0;i<20;i++){
        const a=i*2.39996+v*.46,r=(560+i%6*55)*out(v);
        circle(800+Math.cos(a)*r,450+Math.sin(a)*r,5+i%7*3,cream);
      }
    }else if(t<10.5){
      const v=t-7.5;
      box(red);photo(ruby,700,0,900,900,1+.034*v);
      for(let i=0;i<13;i++){
        const s=(i*173+v*70)%1030;
        circle(40+(i*277)%644,940-s,4+i%4*3,'#da2634');
      }
      c.save();c.translate(345,420);c.rotate(-.15);
      type('Ruby',0,-99+610*(1-out(v*2.2)),542,250,cream,sweet);
      type('Rush',0,113+610*(1-out((v-.11)*2.2)),550,207,cream,sweet);c.restore();
      type('Pomegranate soda',350,767,390,43,lime);
      if(v>2.46)circle(1120,465,1290*inOut((v-2.46)/.54),blue);
    }else if(t<12){
      const v=t-10.5;
      box(blue);
      c.save();c.translate(800,450);c.rotate(-.14);
      for(let i=-3;i<=3;i++)type('LAST LAP',(i%2?1:-1)*1500*(1-out(v*1.45)),i*192,1560,170,i===0?orange:cream,fast,i!==0);
      c.restore();
    }else if(t<15){
      const v=t-12;
      const width=740+860*inOut(v*.83);
      box(orange);photo(pace,(1600-width)/2,0,width,900,1.1,.53,.27+.52*inOut(v*.36));
      if(v>.69){
        const w=1450*out((v-.69)*1.8);
        type('LAST LAP',800,466,w,230+95*Math.exp(-3*(v-.69))*Math.sin(v*10),cream,fast);
      }
      shutter(v-2.5,orange);
    }else if(t<16.5){
      const i=Math.floor((t-15)*2);
      photo([helmet,ruby,pace][i],0,0,1600,900,1.12,.58,.36);
      mark(800,450,250+100*((t*2)%1),cream);
    }else{
      box(orange);
      const v=t-16.5;
      mark(800-572*out(v*1.9),450,163,ink);
      mask(344,295,1180,300,()=>type('Deccan Ad House',894,450+252*(1-out(v*1.8)),1090,125,ink));
    }
    c.restore();
    seek.value=String(t);clock.textContent='00:'+String(Math.floor(t)).padStart(2,'0');
  }

  // Generate a short 120 BPM bass, kick, percussion and plucked melody stem locally.
  let audio,track,player,enabled=false;
  function score(){
    const rate=32000,b=audio.createBuffer(1,rate*18,rate),data=b.getChannelData(0);
    const bass=[55,55,65.406,49,55,73.416,65.406,49,55];
    const notes=[0,7,12,15,10,7,3,7,0,7,10,12,15,19,17,12];
    let noise=77;
    for(let i=0;i<data.length;i++){
      const t=i/rate,beat=Math.floor(2*t),bar=Math.floor(t/2),q=t%.5,s=t%.25;
      const f=bass[bar],tau=Math.PI*2;
      const kick=.49*Math.sin(tau*(49*q+2.3*(1-Math.exp(-q*51))))*Math.exp(-q*16);
      noise=noise*16807%2147483647;
      const hiss=noise/1073741824-1;
      const perc=hiss*((beat%2?.19:0)*Math.exp(-q*22)+.082*Math.exp(-s*65));
      const low=.26*(Math.sin(tau*f*q)+.34*Math.sin(tau*f*2*q))*Math.exp(-q*5)*Math.min(1,q*90);
      const pitch=220*2**(notes[Math.floor(t*4)%16]/12);
      const bell=(Math.sin(tau*pitch*s)+.2*Math.sin(tau*pitch*2.01*s))*Math.min(1,s*200)*Math.exp(-s*17);
      data[i]=(kick+perc+low+bell*(bar>1?.105:.045))*clamp((18-t)*1.6);
    }
    return b;
  }
  function stopSound(){
    if(player){player.stop();player.disconnect();player=null}
  }
  function syncSound(){
    stopSound();
    if(!playing||!enabled||pos>=18)return;
    player=audio.createBufferSource();player.buffer=track;player.connect(audio.destination);player.start(0,pos);
  }
  let playing=false,pos=0,start=0,raf=0;
  function tick(){
    if(!playing)return;
    pos=clamp((performance.now()-start)/18000)*18;
    render(pos);
    if(pos>=18){setPlay(false);return}
    raf=requestAnimationFrame(tick);
  }
  function setPlay(on){
    cancelAnimationFrame(raf);
    if(on && pos>=18)pos=0;
    playing=on;
    toggle.setAttribute('aria-label',on?'Pause':'Play');
    toggle.querySelector('use').setAttribute('href',on?'#pause':'#play');
    start=performance.now()-pos*1000;
    syncSound();
    if(on)tick();
  }
  toggle.onclick=film.onclick=()=>setPlay(!playing);
  seek.oninput=()=>{
    pos=Number(seek.value);
    if(pos===18)setPlay(false);
    start=performance.now()-pos*1000;render(pos);syncSound();
  };
  if(!window.AudioContext&&!window.webkitAudioContext)sound.hidden=true;
  sound.onclick=async()=>{
    try{
      if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();track=score()}
      if(audio.state==='suspended')await audio.resume();
      enabled=!enabled;
      sound.setAttribute('aria-pressed',String(enabled));sound.textContent=enabled?'Sound on':'Sound off';
      syncSound();
    }catch{sound.hidden=true}
  };
  all('[data-watch]').forEach(btn=>btn.onclick=()=>{
    pos=0;dialog.showModal();toggle.focus();setPlay(true);
  });
  dialog.addEventListener('close',()=>setPlay(false));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)setPlay(false)});
  dialog.addEventListener('keydown',e=>{
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();setPlay(!playing)}
  });
})();
