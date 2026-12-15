import {toCSV} from './io.js';
import {money,checks} from './engine.js';

// Condense repeated examples into a short manual script. One representative per
// distinct precondition, checkpoint and outcome. The full report retains every ID.
function steps(c,t){
 const m=c.row;
 if(c.k==='pricing'){
   const phase=t.offset<0?'Before renewal':t.offset===0?'Renewal day':t.offset===m.grace?'First day after grace':t.offset===m.grace-1?'Last day of grace':'Day +'+t.offset;
   return [phase+' / '+m.grace+' days grace / '+m.legacy,
     'Set the sandbox date to '+t.date+'. Open event checkout as this member. Read the ticket price before taxes.',
     t.expected===null?'Confirm legacy payment first':money(t.expected)+' CAD'];
 }
 if(c.k==='billing'){
   const role=c.people.find(p=>p.id===t.id).role;
   return [c.people.length+' seats / '+role,
    'Preview one renewal invoice for '+c.row.group+'. Check the named recipient and amount without sending it.',
    t.expected===0?'No invoice for this seat':money(t.expected)+' CAD to the coordinator only'];
 }
 if(c.k==='renewal'){
   return [m.legacy+' / '+(m.group?'group':'individual'),
    'Review existing payments and scheduled retries for this term. Check the new collection queue without charging the account.',
    t.expected===null?'Confirm payment history manually':t.expected==='hold'?'No new collection':'One new collection of '+money(m.dues)+' CAD'];
 }
 return ['Newsletter consent / '+m.consent,'Open the recipient preview for a newsletter. Search for this ID without sending.',
    t.expected==='send'?'Included in preview':'Excluded from preview'];
}
export function walkthrough(run){
 const scenarios=new Map();
 for(const c of run.all)for(const t of c.tests){
   const [pre,action,result]=steps(c,t);
   const signature=JSON.stringify([c.k,pre,result,t.actual,t.status]);
   if(scenarios.has(signature)){scenarios.get(signature).n++;continue}
   scenarios.set(signature,{t,label:checks[c.k].label,pre,action,result,n:1,k:c.k});
 }
 const rank={mismatch:0,unknown:1,match:2};
 return [...scenarios.values()].sort((a,b)=>rank[a.t.status]-rank[b.t.status]);
}
export function scriptCSV(run,isObserved){
 const data=walkthrough(run).map(r=>[r.t.status,r.label,r.t.id,r.t.date,r.pre,r.action,r.result,
  r.t.actual==null?'Unknown':typeof r.t.actual==='number'?money(r.t.actual)+' CAD':r.t.actual,r.n,'','','']);
 return toCSV([['status','workflow','example_id','date','condition','test_step','expected',isObserved?'imported':'simulated','represented_tests','actual_in_staging','reviewer','notes'],...data]);
}
