import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate,defaults,recommended,sample,parseObserved,exportTests,checks,keys} from './engine.js';
import {detail,details} from './rehearsal.js';
import {parseCSV} from './io.js';

const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const rows=sample(), policy=defaults, base=evaluate(rows,policy);
const header='check,id,date,actual\n';

test('paid term retains the member rate after grace, even on a partial import',()=>{
 const evidence=parseObserved(header+'pricing,PC-1052,2027-04-01,240.00',base);
 const s={k:'pricing',rows,policy,evidence}, run=evaluate(rows,policy,evidence);
 const c=run.summary.pricing.bad[0];
 assert.equal(c.row.id,'PC-1052');
 assert.equal(c.focus.expected,16000);
 assert.equal(c.focus.actual,24000);
 assert.match(text(detail(s,run)),/paid for the term and keeps the member rate. This pass costs \$80 too much/);
 assert.match(text(details(c,c.focus,s)),/paid for this term/);
 assert.equal(Object.values(run.summary).reduce((n,d)=>n+d.unknown,0),927);
 assert.equal(run.pass,0);
});

test('a simulated file stays visibly simulated through comparison and export',()=>{
 const clean=evaluate(rows,recommended);
 const evidence=parseObserved(exportTests(clean,'fixture'),base);
 const replay=evaluate(rows,policy,evidence);
 assert.equal(replay.pass,4);
 assert.equal(evidence.example,true);
 assert.equal(parseCSV(exportTests(replay))[0][4],'simulated');
 assert.equal(parseCSV(exportTests(clean,'blank'))[0][3],'actual');
 assert.match(text(detail({k:'pricing',rows,policy,evidence},replay)),/Example results/);
});

test('missing legacy history cannot be fixed with a collection setting',()=>{
 const rows=[{...sample()[0],legacy:'unknown'}];
 const html=text(detail({rows,k:'renewal',policy},evaluate(rows,policy)));
 assert.match(html,/Review source data/);
 assert.doesNotMatch(html,/Suggested fix|Apply &amp; rerun/);
});

test('correct recipient with incorrect amount shows both amounts',()=>{
 const seats=rows.filter(m=>m.group===rows[80].group);
 const evidence=parseObserved(header+seats.map(m=>'billing,'+m.id+','+m.due+','+(m.role==='coordinator'?940:0)).join('\n'),base);
 const html=text(detail({rows,k:'billing',policy,evidence},evaluate(rows,policy,evidence)));
 assert.match(html,/total \$940.*\$950 invoice/);
});

test('each of 108 policies preserves every checkpoint and isolates unrelated rules',()=>{
 const reference={};
 let combinations=[{}];
 for(const k of keys){
   const opts=checks[k].options.map(([v])=>v);
   combinations=combinations.flatMap(p=>opts.map(v=>({...p,[k]:v})));
   for(const v of opts)reference[k+v]=evaluate(rows,{...recommended,[k]:v}).summary[k].mismatches;
 }
 assert.equal(combinations.length,108);
 const expected=base.all.flatMap(c=>c.tests.map(t=>[t.ref,t.expected]));
 assert.equal(expected.length,928);
 for(const p of combinations){
   const run=evaluate(rows,p);
   assert.deepEqual(run.all.flatMap(c=>c.tests.map(t=>[t.ref,t.expected])),expected);
   for(const k of keys){
     const d=run.summary[k];
     assert.equal(d.mismatches,reference[k+p[k]]);
     assert.equal(d.passed+d.mismatches,d.tests);
   }
 }
});
