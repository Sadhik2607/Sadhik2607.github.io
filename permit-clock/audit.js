'use strict';
const sample=['id,complete,decision',...[0,4,8,14,21,25,30,35,42,60].map((v,i)=>'A'+i+',2025-01-01,'+new Date(Date.UTC(2025,0,1+v)).toISOString().slice(0,10)),'B1,2025-01-02,','B2,2025-04-03,2025-04-01','B3,2025-01-02,2025-01-09','B3,2025-01-02,2025-01-10'].join('\n');
const now=new Date().toLocaleDateString('sv-SE');
$('cutoff').value=now;
let demo=false;
const output=$('results');
function run(){
 output.replaceChildren();
 try{
  const r=audit($('raw').value,+$('goal').value,$('cutoff').value),m=r.n?' days':'';
  output.innerHTML='<small>'+(demo?'Fictional example':'Local report')+'</small><h2>Decision times</h2><p>'+r.n+' of '+r.data.length+' records contribute to these figures. '+(r.n&&r.n<30?'Small sample. Tail estimates may be unstable.':'')+'</p><div class="stats">'+[['Median',(r.median??'—')+m],['90th percentile',(r.p90??'—')+m],['Within target',r.n?r.share+'%':'—'],['Pending',r.pending],['Excluded',r.errors]].map(([s,n])=>'<div class="stat">'+s+'<b>'+n+'</b></div>').join('')+'</div><div class="actions"><select id="filter" aria-label="Filter audit"><option>All records</option><option>Excluded</option><option>Pending</option><option>Over target</option><option>Within target</option></select><button id="out">Export audit ↓</button></div><p id="count"></p><div class="scroll"><table><thead><tr><th>ID</th><th>Complete</th><th>Decision</th><th>Days / age</th><th>Result</th></tr></thead><tbody id="body"></tbody></table></div>';
  function render(){
   const f=$('filter').value,rows=r.data.filter(x=>f==='All records'||(f==='Excluded'?x.invalid:x.result===f));
   $('count').textContent='Showing '+Math.min(rows.length,200)+' of '+rows.length+' matching records. Export includes every record.';
   $('body').replaceChildren();
   rows.slice(0,200).forEach(x=>{const t=$('body').insertRow();if(x.invalid)t.className='bad';[x.id||'Record '+x.row,x.start,x.end||'—',x.days??'—',x.result].forEach(v=>t.insertCell().textContent=v)})
  }
  $('filter').onchange=render;render();
  $('out').onclick=()=>save(demo?'fictional-audit.csv':'permit-audit.csv',rowsCSV(r.data.map(x=>({...x,cutoff:$('cutoff').value,target:$('goal').value,example:demo}))));
 }catch(err){output.textContent=err.message}
 output.scrollIntoView({block:'start'})
}
$('example').onclick=()=>{$('file').value='';$('raw').value=sample;$('goal').value=30;$('cutoff').value='2025-04-30';demo=true;run()};
$('sample').onclick=()=>save('fictional-permits.csv',sample);
$('run').onclick=run;
$('clear').onclick=()=>{demo=false;$('raw').value=$('file').value='';$('cutoff').value=now;$('goal').value=30;output.replaceChildren()};
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;
 demo=false;$('raw').value='';output.replaceChildren();
 if(f.size>2000000){toast('Choose a file under 2 MB');return}
 try{const csv=await f.text();if($('file').files[0]===f){$('raw').value=csv;run()}}catch{toast('Could not read this file')}
};
for(const id of ['raw','goal','cutoff'])$(id).oninput=()=>{output.replaceChildren();if(id==='raw'){$('file').value='';demo=false}};
