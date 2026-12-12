(() => {
  const caption=$('#preview-name'),stage=$('.stage'),cut=$('#cut'),play=$('#motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const names={
    digital:'6-second loop · Vertical display',
    street:'Roadside billboard · Static',
    film:'28-second storyboard · 9:16'
  };
  const storyboard=[
    [0,'The key'],[3,'The reveal'],[9,'The reaction'],[17,'The handover'],[24,'The ride home']
  ];
  const scenes=all('.vertical img'),art=$('.screen-ad'),title=$('.screen-type'),brand=$('.screen-brand');
  let mode='digital',running=!reduced.matches,inView=false,elapsed=0,last=0,request,previous=-1;
  const limit=v=>Math.min(1,Math.max(0,v));
  const ease=v=>1-(1-limit(v))**4;
  function draw(t){
    if(mode==='digital'){
      const hold=ease((t-.35)*1.35),end=ease((t-4.1)*1.75);
      const energy=Math.sin(Math.PI*limit((t-.74)*1.85));
      art.firstElementChild.style.transform='scale('+(1.03+.12*end+.05*energy)+') translateY('+(-2*end)+'%)';
      title.style.transform='translateY('+((1-hold)*150-end*145)+'%) skewX(-7deg) scaleY('+(1.25+.52*energy)+')';
      title.style.opacity=hold*(1-end);
      brand.style.opacity=end;
      art.style.setProperty('--wash',String(end*.87));
    }else if(mode==='film'){
      const index=storyboard.findLastIndex(([when])=>t>=when);
      if(previous!==index){
        previous=index;
        scenes.forEach((img,i)=>img.classList.toggle('shown',i===index));
        $('.super').hidden=index!==0&&index!==4;
        $('#scene-name').textContent=storyboard[index][1];
      }
      $('.scene-info time').textContent='00:'+String(Math.floor(t)).padStart(2,'0')+' / 00:28';
      const length=(storyboard[index+1]?.[0]||28)-storyboard[index][0];
      scenes[index].style.transform='scale('+(1+.08*(t-storyboard[index][0])/length)+')';
    }
    cut.value=t;
  }
  function animate(now){
    if(last)elapsed=(elapsed+Math.max(0,now-last)/1000)%Number(cut.max);
    last=now;draw(elapsed);
    request=requestAnimationFrame(animate);
  }
  function refresh(){
    cancelAnimationFrame(request);last=0;
    play.setAttribute('aria-label',running?'Pause preview':'Play preview');
    play.querySelector('use').setAttribute('href',running?'#pause':'#play');
    if(inView&&running&&mode!=='street'&&!document.hidden&&!$('dialog[open]'))request=requestAnimationFrame(animate);
  }
  play.onclick=()=>{running=!running;refresh()};
  cut.oninput=()=>{elapsed=Number(cut.value);draw(elapsed);last=0};
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(stage);
  document.addEventListener('visibilitychange',refresh);
  all('dialog').forEach(d=>new MutationObserver(refresh).observe(d,{attributes:true,attributeFilter:['open']}));
  const buttons=all('[data-media]');
  function select(next){
    mode=next;
    stage.dataset.view=mode;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.media===mode)));
    all('[data-settings]').forEach(el=>el.hidden=el.dataset.settings!==mode);
    all('.placement').forEach(el=>el.hidden=el.dataset.scene!==mode);
    caption.textContent=names[mode];
    cut.max=mode==='film'?28:6;
    $('.controls').hidden=mode==='street';
    elapsed=reduced.matches&&mode==='digital'?2:0;previous=-1;
    draw(elapsed);refresh();
  }
  buttons.forEach(btn=>btn.onclick=()=>select(btn.dataset.media));
  reduced.addEventListener('change',()=>{running=!reduced.matches;select(mode)});
  select('digital');
  const num=id=>Number($('#'+id).value);
  const fmt=n=>n.toLocaleString('en-IN');
  const headline=()=>$('#headline').value.trim()||'Ruby Rush';
  const plays=()=>Math.floor(num('hours')*3600/num('rotation'))*num('screens');
  const units=(id,noun)=>num(id)+' '+noun+(num(id)===1?'':'s');
  const days=()=>num('boards')*num('weeks')*7;
  function update(){
    all('.sliders input').forEach(i=>{
      const name=i.id,value=i.value+(name==='rotation'?' sec':'');
      i.previousElementSibling.value=value;
      i.setAttribute('aria-valuetext',value);
      i.style.setProperty('--fill',100*(Number(i.value)-Number(i.min))/(Number(i.max)-Number(i.min))+'%');
    });
    $('#plays').textContent=fmt(plays());
    $('#days').textContent=fmt(days());
    const copy=$('.bill-type');
    copy.textContent=headline();
    const longest=Math.max(...headline().split(/\s+/).map(w=>w.length));
    copy.style.fontSize=Math.min(14,156/headline().length,65/longest)+'cqw';
  }
  all('.sliders input,#headline').forEach(i=>i.oninput=update);
  update();
  $('#use-plan').onclick=()=>{
    const draft={
      digital:{
        format:'Digital outdoor',label:fmt(plays())+' scheduled plays per day',
        body:[units('screens','screen')+', '+units('hours','hour')+' per day. One 6-second spot per '+num('rotation')+'-second rotation.',
          fmt(plays())+' estimated plays per day. This counts scheduled slots only, not audience reach. Confirm inventory, playback logs and costs.'].join('\n')
      },
      street:{
        format:'Outdoor',label:fmt(days())+' billboard days',
        body:units('boards','billboard')+' for '+units('weeks','week')+', '+days()+' billboard days in total. Confirm sites, availability, installation and quote.'+($('#headline').value.trim()?'\nWorking headline: '+headline():'')
      },
      film:{
        format:'Short-form video',label:'Delivery-day pilot · 20–30 seconds',
        body:'One car or bike handover. Proposed 30-minute shoot, 9:16 edit, one revision and a first-cut target of two business days subject to availability. Confirm filming, private delivery, showroom publishing and any other use separately. Approve the preview and music before posting. Review saves, shares and enquiries after seven days.'
      }
    }[mode];
    edit();format.value=draft.format;setPlan(draft);
  };
})();
