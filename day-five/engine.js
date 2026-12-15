// Day Five. All amounts in integer CAD cents. Dates are civil days, never local timestamps.
import {parseCSV, toCSV} from './io.js';

export const version='1.0';
export const defaults={pricing:'0', billing:'split', renewal:'paid', email:'preserve'};
export const recommended={pricing:'policy', billing:'coordinator', renewal:'guard', email:'preserve'};
export const keys=Object.keys(defaults);
export const checks={
  pricing:{label:'Event pricing',icon:'ticket',unit:'member',field:'Grace period',options:[
    ['policy','Use each plan’s grace period'],['0','No grace period'],['7','7 days'],['14','14 days'],['30','30 days'],['60','60 days']]},
  billing:{label:'Group billing',icon:'users',unit:'group',field:'Invoice recipient',options:[
    ['coordinator','Bill the coordinator only'],['split','Split across seats'],['first','Bill the first record']]},
  renewal:{label:'Duplicate renewals',icon:'repeat',unit:'account',field:'Collection policy',options:[
    ['guard','Hold paid and pending accounts'],['paid','Skip paid accounts only'],['all','Collect on all accounts']]},
  email:{label:'Email preferences',icon:'mail',unit:'member',field:'Newsletter audience',options:[
    ['preserve','Respect opt-outs'],['all','Include every member']]}
};
export const optionName=(k,v)=>checks[k].options.find(f=>f[0]===v)?.[1]||'';
export const day=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+86400000*n).toISOString().slice(0,10);
const whole=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0,minimumFractionDigits:0});
const cents=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:2,minimumFractionDigits:2});
export const money=c=>c==null?'Unknown':(c%100?cents:whole).format(c/100);
const dateFormat=year=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',...(year?{year:'numeric'}:{})});
const longDate=dateFormat(true),shortDate=dateFormat(false);
export const datestr=(iso,year=true)=>(year?longDate:shortDate).format(new Date(iso+'T12:00:00Z'));
export function ticketPrice(r,offset,grace){
  if(r.legacy==='paid'||offset<grace)return 16000;
  return r.legacy==='unknown'?null:24000;
}

export const sample=()=>{
  const first='Maya Noah Priya Alex Elena Lucas Hana Theo Nina Sam Asha Liam Ava Kai Jordan Riley Alya Grace Oliver Mateo Zain Inez Daniel Chloe'.split(' ');
  const last='Chen Park Singh Williams Patel Dubois Kim Walker Brooks Roy Okafor Alvarez Yusuf Wong Evans Costa Green Lim Scott Ahmed Young Chan Woods Wilson Iyer Murphy Parkes Kaur Garcia Taylor Chang Lee Smith Silva Diaz Lewis'.split(' ');
  const org=['Arbutus Studio','Cedar & Field','Harbour Works','Northline Design','Alder Press','Beacon Office','Cove Projects','Ellis Studio'];
  return Array.from({length:120},(_,i)=>{
    const g=Math.floor((i-80)/5), individual=i<80;
    const legacy=individual?(i<8?'clear':i<11?'retry':i<14?'paid':i<34?'clear':'paid'):(g<2?'clear':'paid');
    return {id:'PC-'+(1041+i), name:first[i%first.length]+' '+last[(i*7+Math.floor(i/24)*5)%last.length],group:individual?'':org[g],
      role:individual?'individual':i%5===1?'coordinator':'seat',due:i>=14&&i<34?'2027-02-01':'2027-01-01',
      legacy,dues:individual?19500:95000,grace:(i>=14&&i<34)?0:30,consent:i%6===2?'no':'yes'};
  });
};
export function accounts(rows){
  const list=[],byGroup=new Map();
  for(const r of rows){
    if(!r.group){list.push({leader:r,seats:[r]});continue}
    let g=byGroup.get(r.group);
    if(!g){g={leader:null,seats:[]};list.push(g);byGroup.set(r.group,g)}
    if(r.role==='coordinator')g.leader=r;
    g.seats.push(r);
  }
  return list;
}
export const stages=['pricing','billing','renewal','email'];
// Fixed checkpoints make the same evidence file comparable across reruns.
// A grace window of N civil days starts on the due date and excludes day N.
export function evaluate(rows,policy,observed=null){
  const results=Object.fromEntries(keys.map(k=>[k,[]]));
  const membership=accounts(rows);
  const byMember=new Map(rows.map(m=>[m.id,new Set()]));
  function add(k,row,people,tests,detail={}){
    for(const t of tests){
      t.ref=[k,t.id,t.date].join('|');
      if(observed)t.actual=observed.get(t.ref)??null;
      t.status=t.expected===null||t.actual===null?'unknown':t.actual===t.expected?'match':'mismatch';
    }
    const failed=tests.filter(t=>t.status==='mismatch'),missing=tests.filter(t=>t.status==='unknown');
    const status=failed.length?'mismatch':missing.length?'unknown':'match';
    const focus=failed.find(t=>t.offset===7)||failed[0]||missing[0]||tests.find(t=>t.offset===7)||tests[0];
    const item={k,row,people,tests,status,focus,...detail};
    if(status!=='match')for(const p of people)byMember.get(p.id).add(k);
    results[k].push(item);
  }
  for(const m of rows){
    const grace=policy.pricing==='policy'?m.grace:Number(policy.pricing);
    const offsets=[...new Set([-1,0,7,m.grace-1,m.grace,90])].sort((a,b)=>a-b);
    add('pricing',m,[m],offsets.map(n=>({id:m.id,date:day(m.due,n),offset:n,
      expected:ticketPrice(m,n,m.grace),actual:ticketPrice(m,n,grace)})),{grace});
    add('email',m,[m],[{id:m.id,date:m.due,expected:m.consent==='yes'?'send':'skip',
      actual:policy.email==='all'||m.consent==='yes'?'send':'skip'}]);
  }
  for(const {leader:m,seats} of membership){
    if(m.group){
      // Invoice routing is a separate hypothetical test for the next billable term.
      const q=Math.floor(m.dues/seats.length), remainder=m.dues%seats.length;
      add('billing',m,seats,seats.map((p,i)=>({id:p.id,date:m.due,expected:p.id===m.id?m.dues:0,
        actual:policy.billing==='split'?q+(i<remainder?1:0):policy.billing==='first'?(i===0?m.dues:0):(p.id===m.id?m.dues:0)})));
    }
    // Never infer payment completion from a contact export. Unknown remains unknown.
    const expected=m.legacy==='unknown'?null:m.legacy==='clear'?'collect':'hold';
    const act=policy.renewal==='all'?'collect':policy.renewal==='paid'&&m.legacy==='retry'?'collect':m.legacy==='clear'?'collect':'hold';
    add('renewal',m,seats,[{id:m.id,date:m.due,expected,actual:act}]);
  }
  const summary={};
  for(const k of keys){
    const a=results[k], bad=a.filter(i=>i.status==='mismatch').concat(a.filter(i=>i.status==='unknown')),tests=a.flatMap(i=>i.tests);
    summary[k]={total:a.length,issues:bad.length,bad,unknown:tests.filter(t=>t.status==='unknown').length,
      tests:tests.length,passed:tests.filter(t=>t.status==='match').length,
      mismatches:tests.filter(t=>t.status==='mismatch').length};
  }
  return {simulated:!observed||!!observed.example,results,summary,byMember,affected:rows.filter(r=>byMember.get(r.id).size>0),membership,
    pass:keys.filter(k=>summary[k].total&&summary[k].issues===0).length,
    count:keys.filter(k=>summary[k].total>0).length,all:keys.flatMap(k=>results[k])};
}
function rawValue(value,k){return value==null?'':k==='pricing'||k==='billing'?(value/100).toFixed(2):value}
export function exportTests(run,type='report'){
  const report=type==='report';
  const out=[['check','id','date',...(report?['expected',run.simulated?'simulated':'actual','result']:[type==='blank'?'actual':'simulated'])]];
  for(const c of run.all)for(const t of c.tests)out.push([c.k,t.id,t.date,...(report?[rawValue(t.expected,c.k),rawValue(t.actual,c.k),t.status]:[type==='blank'?'':rawValue(t.actual,c.k)])]);
  return toCSV(out);
}
export function parseObserved(text,run){
  if(text.length>3000000||new TextEncoder().encode(text).length>3000000)throw Error('Use a CSV smaller than 3 MB.');
  const [h,...rest]=parseCSV(text);
  const header=h?.map(x=>x.trim().toLowerCase()).join(',');
  if(h?.length!==4||!['check,id,date,actual','check,id,date,simulated'].includes(header))throw Error('Use the four columns in the staging template in order: check, id, date, actual.');
  const valid=new Set(run.all.flatMap(c=>c.tests.map(t=>t.ref))),seen=new Set(),out=new Map();
  if(header==='check,id,date,simulated')out.example=true;
  for(const [ix,line] of rest.entries()){
    const [k,id,date,raw]=line.map(x=>x.trim()),ref=[k,id,date].join('|');
    const error=msg=>{throw Error('Row '+(ix+2)+' · '+msg)};
    if(line.length===1&&!k)continue;
    if(line.length!==4||!valid.has(ref))error('The check, member or date is outside this rehearsal.');
    if(seen.has(ref))error('This check, member and date appear twice.');
    seen.add(ref);
    if(!raw)continue;
    if(k==='pricing'||k==='billing'){
      if(!/^\d{1,6}(\.\d{1,2})?$/.test(raw))error('Enter a CAD amount like 160.00, without a dollar sign.');
      out.set(ref,Math.round(Number(raw)*100));
    }else{
      const opts=k==='renewal'?['hold','collect']:['send','skip'];
      if(!opts.includes(raw))error('Use '+opts.join(' or ')+'.');
      out.set(ref,raw);
    }
  }
  if(!out.size)throw Error('Add at least one observed outcome in the actual column.');
  return out;
}
