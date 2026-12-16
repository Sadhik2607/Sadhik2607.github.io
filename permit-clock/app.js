'use strict';
const $=id=>document.getElementById(id),get=id=>records.find(r=>r.id===id);
const mobile=matchMedia('(max-width:760px)'),cities=[...new Set(records.map(x=>x.city))];
let city='All',selected=records[0],pair=[],summary='',timer,show=false;
function toast(s){$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2900)}
function save(file,content,mime='text/csv;charset=utf-8'){
 const a=document.createElement('a');a.href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:mime}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
async function copy(s){
 try{await navigator.clipboard.writeText(s);toast('Copied to clipboard')}catch{prompt('Copy this text',s)}
}
function rowsCSV(data){let keys=Object.keys(data[0]);return csvify([keys,...data.map(x=>keys.map(k=>x[k]))])}
const bar=p=>'<span class="track"><span style="width:'+p+'%"></span></span>';
function note(r){
 if(['infill','green','start-infill','start-green','develop'].includes(r.id))return 'Single, semi-detached and duplex dwellings. '+r.note;
 if(r.s==='e'&&!r.id.startsWith('ed-r'))return 'Low-density new construction. '+r.note;
 return r.note
}
function card(r){
 return '<h3>'+r.name+'</h3><div class="muted">'+r.city+' · '+r.period+' · '+r.type+' / '+r.stage+'</div><div class="number">'+r.value+' <span>'+r.unit+' · '+r.stat.toLowerCase()+'</span></div>';
}
const source=r=>'<p>'+note(r)+'</p><a target="_blank" rel="noopener" href="'+r.url+'">'+r.city+' · '+r.section+' ↗</a>';
function info(r){
 return '<dl>'+(r.target!=null?'<dt>Target</dt><dd>'+r.target+' '+r.unit+'</dd><dt>Within target</dt><dd>'+r.share+'%</dd>':'<dt>In '+r.year+'</dt><dd>'+r.prior+' '+r.unit+'</dd><dt>Reduction</dt><dd>'+round(100*(1-r.value/r.prior))+'%</dd>')+'</dl>'
}
function drawDetail(){
 $('detail').hidden=!selected||mobile.matches&&!show;
 if(!selected)return;
 let r=selected,b=records.find(t=>!compare(r,t).reasons.length)||records.find(t=>t.id!==r.id&&t.s===r.s)||records[0];
 $('detail').innerHTML='<button class="close" aria-label="Close report">Close ×</button><small>Report detail</small>'+card(r)+info(r)+source(r)+'<div class="actions"><a class="btn" href="#compare/'+r.id+'/'+b.id+'">Compare →</a><button class="share">Copy link</button></div>';
 if(mobile.matches&&show)$('detail').querySelector('button').focus({preventScroll:true})
}
function draw(){
 let filtered=records.filter(r=>(city==='All'||r.city===city)&&$('q').value.trim().toLowerCase().split(/\s+/).every(w=>[r.city,r.type,r.name,r.stage,r.period,r.unit,r.section].join(' ').toLowerCase().includes(w)));
 if($('sort').value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name));
 if($('sort').value==='share')filtered.sort((a,b)=>(a.share??101)-(b.share??101));
 if(!filtered.includes(selected))selected=filtered[0];
 $('coverage').textContent=filtered.length+' of '+records.length+' measures · Dec 2026 edition';
 $('cities').innerHTML=['All',...cities].map(c=>'<button data-city="'+c+'" aria-pressed="'+(city===c)+'">'+c+'</button>').join('');
 $('rows').innerHTML=filtered.map(r=>'<button class="row" data-rec="'+r.id+'" aria-pressed="'+(r===selected)+'"><span><strong>'+r.name+'</strong><i>'+r.city+' · '+r.period+'</i><i>'+r.type+' / '+r.stage+'</i></span><span><b>'+r.value+'</b> <i>'+r.unit+'</i></span><span>'+(r.share==null?'—':r.share+'%'+bar(r.share))+'</span></button>').join('')||'<p style="padding:20px">No matching permits. <button id="reset">Reset filters</button></p>';
 drawDetail();
}
function compareView(a,b){
 pair=[a,b];let {gap,reasons}=compare(a,b),ok=gap!==null;
 $('pair').innerHTML=pair.map((r,i)=>'<div class="card"><label>Report '+(i?'B':'A')+'<select data-pick="'+i+'">'+cities.map(c=>'<optgroup label="'+c+'">'+records.filter(t=>t.city===c).map(t=>'<option '+(r===t?'selected ':'')+'value="'+t.id+'">'+t.city+' · '+t.name+' / '+t.type+' / '+t.stage+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+card(r)+(ok?bar(r.value/Math.max(1,a.value,b.value)*100):'')+info(r)+source(r)+'</div>').join('');
 let title=ok?gap+' '+(gap===1?a.unit.slice(0,-1):a.unit)+' apart':'Different clocks';
 let msg=ok?'In '+a.city+' ('+a.period+'), '+a.name.toLowerCase()+' averaged '+a.value+' '+a.unit+' and '+b.name.toLowerCase()+' averaged '+b.value+' for the same milestone ('+a.stage.toLowerCase()+'). The difference describes these groups. It does not explain why they differ.':reasons.join(' ')+' No time difference calculated.';
 $('verdict').className=ok?'':'warn';$('verdict').innerHTML='<div class="meta">'+(ok?'Same reporting basis':'Comparison withheld')+'</div><h3>'+title+'</h3><p>'+msg+'</p>';
 summary=[title,msg,...pair.map(r=>r.city+' · '+r.name+' · '+r.period+' · '+r.type+' / '+r.stage+' · '+r.value+' '+r.unit+' ('+r.stat+')'+(r.share!=null?' · '+r.share+'% within '+r.target+' '+r.unit:'')+'\n'+note(r)+'\n'+r.url),location.href].join('\n\n');
}
function graphic(){
 const c=document.createElement('canvas');c.width=1400;c.height=920;const ctx=c.getContext('2d');
 ctx.fillStyle='#f0f5ff';ctx.fillRect(0,0,1400,920);
 function line(s,x,y,size,col='#122342',width=1260){ctx.fillStyle=col;ctx.font='600 '+size+'px Arial';ctx.fillText(s,x,y,width)}
 line('PERMIT CLOCK    /    CANADA                                      MUNICIPAL REPORTS    •    DEC 2026',65,82,25,'#164ed5');
 line($('verdict').querySelector('h3').textContent,65,195,80);
 pair.forEach((r,i)=>{
 let x=65+i*650;ctx.fillStyle='white';ctx.fillRect(x,250,620,385);
 const put=(s,y,n,col)=>line(s,x+30,y,n,col,555);
 put(r.city+'    /    '+r.period,309,28,'#164ed5');put(r.name,378,38);put(r.value+' '+r.unit,464,53,'#164ed5');put(r.type+' · '+r.stage+' · '+r.stat,530,25);put(r.share==null?'Source does not define the statistic':r.share+'% within '+r.target+' '+r.unit,586,24)
 });
 line(compare(...pair).gap==null?'Do not rank these figures. Check definitions in the linked brief.':'Same reporting basis. Different groups. The cause is not established.',65,720,31);
 line('Sources     '+pair.map(r=>new URL(r.url).hostname+' / '+r.section).join('     •     '),65,808,22);
 line('sadhik.dev/permit-clock/'+location.hash,65,860,24,'#164ed5');c.toBlob(b=>save('permit-clock.png',b))
}
function route(){
 const [tab,x,y]=location.hash.slice(1).split('/'),page=['audit','compare','method'].includes(tab)?tab:'explore';
 document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==page);
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(page==='compare')compareView(get(x)||records[0],get(y)||records[1]);
 if(page==='explore'){show=!!get(x);if(show){selected=get(x);city='All';$('q').value=''}draw()}
 window.scrollTo(0,0);
 if(show&&page==='explore'&&!mobile.matches)document.querySelector('[aria-pressed=true][data-rec]')?.scrollIntoView({block:'center'})
}
window.onhashchange=route;
function closeDetail(){show=false;$('detail').hidden=true;document.querySelector('[data-rec][aria-pressed=true]')?.focus({preventScroll:true});history.replaceState(null,'','#explore')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&show&&mobile.matches)closeDetail()});
document.addEventListener('click',e=>{
 let t=e.target.closest('button');if(!t)return;const {city:c,rec,pair:p}=t.dataset;
 if(c||t.id==='reset'){city=c||'All';if(!c)$('q').value='';show=false;history.replaceState(null,'','#explore');draw();document.querySelector('[data-city="'+city+'"]').focus({preventScroll:true})}
 if(rec){selected=get(rec);show=true;history.replaceState(null,'','#explore/'+rec);document.querySelectorAll('[data-rec]').forEach(x=>x.setAttribute('aria-pressed',x===t));drawDetail()}
 if(p)location.hash='compare/'+p;
 if(t.classList.contains('share'))copy(location.href.split('#')[0]+(!$('compare').hidden?'#compare/'+pair.map(r=>r.id).join('/'):'#explore/'+selected.id));
 if(t.classList.contains('close'))closeDetail()
});
$('pair').onchange=e=>{let i=Number(e.target.dataset.pick);pair[i]=get(e.target.value);history.replaceState(null,'','#compare/'+pair.map(r=>r.id).join('/'));compareView(...pair);document.querySelector('[data-pick="'+i+'"]').focus({preventScroll:true})};
$('export').onclick=()=>save('permit-clock-2026-12.csv',rowsCSV(records));
$('brief').onclick=()=>copy(summary);$('graphic').onclick=graphic;$('print').onclick=()=>window.print();
$('q').oninput=$('sort').onchange=()=>{show=false;history.replaceState(null,'','#explore');draw()};
mobile.onchange=()=>{show=false;drawDetail()};
$('register').innerHTML=Object.entries(sources).map(([s,[city,period,,,url,section,note]])=>'<div><a href="'+url+'" target="_blank" rel="noopener">'+city+' · '+section+' ↗</a> · '+period+' · '+records.filter(r=>r.s===s).length+' measures<p>'+note+'</p></div>').join('');
route();
