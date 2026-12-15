// Run in this directory with node --test *.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate, defaults, recommended, sample, accounts, keys, checks, day,
  datestr, money, ticketPrice, exportTests, parseObserved, optionName} from './engine.js';
import {membersCSV, parseMembers, parseCSV} from './io.js';

const roster=sample();
const live=evaluate(roster,defaults);
const fixed=evaluate(roster,recommended);
const member=(overrides={})=>({...roster[0],...overrides});
const perCheck=(run,prop)=>keys.map(k=>run.summary[k][prop]);

test('sample is a valid, unique roster with repeatable coverage and no mutation',()=>{
  assert.deepEqual(parseMembers(membersCSV(roster)),sample());
  assert.equal(new Set(roster.map(r=>r.name)).size,120);
  assert.deepEqual(perCheck(live,'total'),[120,8,88,120]);
  assert.deepEqual(perCheck(live,'tests'),[680,40,88,120]);
  assert.deepEqual(perCheck(live,'issues'),[21,8,3,0]);
  assert.deepEqual(perCheck(live,'mismatches'),[63,40,3,0]);
  assert.equal(live.pass,1);
  assert.equal(live.count,4);
  assert.equal(live.affected.length,51); // People in multiple workflows count once.
  assert.deepEqual([...live.byMember.get('PC-1049')],['pricing','renewal']);
  const payment=live.results.pricing[0].focus;
  assert.deepEqual([payment.expected,payment.actual,payment.date],[16000,24000,'2027-01-08']);
  assert.equal(fixed.affected.length,0);
  assert.equal(fixed.pass,4);
  assert.deepEqual(perCheck(fixed,'passed'),perCheck(live,'tests'));
});

test('each rule change preserves the other checks and stable evidence keys',()=>{
  for(const k of keys){
    for(const [value,label] of checks[k].options){
      assert.equal(optionName(k,value),label);
      const edited=evaluate(roster,{...defaults,[k]:value});
      assert.deepEqual(exportTests(edited,'blank'),exportTests(live,'blank'));
      for(const other of keys.filter(x=>x!==k)){
        assert.deepEqual(edited.summary[other],live.summary[other]);
      }
    }
  }
  // A blanket 30-day fix would extend benefits for zero-grace members.
  const override=evaluate(roster,{...defaults,pricing:'30'});
  assert.equal(override.summary.pricing.issues,20);
  assert.equal(override.summary.pricing.bad[0].focus.expected,24000);
  assert.equal(override.summary.pricing.bad[0].focus.actual,16000);
});

test('grace interval uses civil days, exact boundaries and unique checkpoints',()=>{
  assert.equal(day('2027-01-01',-1),'2026-12-31');
  assert.equal(day('2028-02-28',1),'2028-02-29');
  assert.equal(day('2027-03-13',2),'2027-03-15');
  assert.equal(datestr('2027-01-01'),'Jan 1, 2027');
  assert.equal(datestr('2028-02-29',false),'Feb 29');
  for(const grace of [0,1,7,8,14,30,60,90]){
    const r=member({grace});
    const run=evaluate([r],recommended);
    assert.equal(run.count,3);
    assert.equal(run.pass,3);
    assert.equal(run.summary.billing.tests,0);
    const offsets=run.results.pricing[0].tests.map(t=>t.offset);
    assert.equal(offsets.length,new Set(offsets).size);
    assert.ok(offsets.includes(grace-1)&&offsets.includes(grace));
    assert.equal(ticketPrice(r,grace-1,grace),16000);
    assert.equal(ticketPrice(r,grace,grace),24000);
    assert.equal(ticketPrice({...r,legacy:'paid'},grace,grace),16000);
    assert.equal(ticketPrice({...r,legacy:'retry'},grace,grace),24000);
  }
});

test('group totals can reconcile while the wrong people are invoiced',()=>{
  const group=roster.slice(80,85);
  const [account]=accounts(group);
  assert.equal(account.leader.id,group[1].id);
  const split=evaluate(group,defaults).results.billing[0];
  assert.deepEqual(split.tests.map(t=>t.actual),Array(5).fill(19000));
  assert.deepEqual(split.tests.map(t=>t.expected),[0,95000,0,0,0]);
  const first=evaluate(group,{...defaults,billing:'first'});
  assert.equal(first.summary.billing.mismatches,2);
  assert.equal(first.affected.length,5); // Review the entire account.
  assert.equal(first.summary.renewal.tests,1);
  const cents=evaluate(group.map(r=>({...r,dues:95003})),defaults);
  assert.deepEqual(cents.results.billing[0].tests.map(t=>t.actual),[19001,19001,19001,19000,19000]);
  assert.equal(money(19001),'$190.01');
  assert.equal(money(95000),'$950');
  assert.equal(money(null),'Unknown');
});

test('pending retries, settled payments and missing evidence are distinct',()=>{
  const rows=['clear','paid','retry','unknown'].map((legacy,i)=>member({id:String(i),legacy}));
  const ops=rule=>evaluate(rows,{...recommended,renewal:rule}).results.renewal.map(c=>c.focus.actual);
  assert.deepEqual(ops('all'),['collect','collect','collect','collect']);
  assert.deepEqual(ops('paid'),['collect','hold','collect','hold']);
  assert.deepEqual(ops('guard'),['collect','hold','hold','hold']);
  const guarded=evaluate(rows,recommended);
  assert.equal(guarded.summary.renewal.unknown,1);
  assert.equal(guarded.results.renewal.at(-1).focus.expected,null);
  assert.equal(guarded.summary.pricing.unknown,2);
  assert.equal(guarded.results.pricing.at(-1).focus.offset,30);
  assert.equal(guarded.affected.length,1);
  const supplied=parseObserved('check,id,date,actual\nrenewal,3,2027-01-01,hold\npricing,3,2027-01-31,160',guarded);
  const observed=evaluate(rows,recommended,supplied);
  assert.equal(observed.results.renewal.at(-1).status,'unknown');
  const t=observed.results.pricing.at(-1).tests.find(t=>t.offset===30);
  assert.deepEqual([t.expected,t.actual,t.status],[null,16000,'unknown']);
});

test('opt-outs block newsletters even for paid accounts',()=>{
  const r=member({legacy:'paid',consent:'no'});
  const on=evaluate([r],{...recommended,email:'all'});
  assert.deepEqual([on.results.email[0].focus.expected,on.results.email[0].focus.actual],['skip','send']);
  assert.equal(on.summary.email.mismatches,1);
  assert.equal(evaluate([r],recommended).summary.email.mismatches,0);
});

test('observations override the simulator, including zero and partial evidence',()=>{
  const staging='check,id,date,actual\r\npricing,PC-1041,2027-01-08,219.95\r\nbilling,PC-1121,2027-01-01,0\r\nrenewal,PC-1041,2027-01-01,hold\r\nemail,PC-1041,2027-01-01,send\r\n';
  const evidence=parseObserved(staging,fixed);
  const observed=evaluate(roster,recommended,evidence);
  assert.deepEqual(perCheck(observed,'passed'),[0,1,0,1]);
  assert.deepEqual(perCheck(observed,'unknown'),[679,39,87,119]);
  assert.deepEqual(perCheck(observed,'mismatches'),[1,0,1,0]);
  assert.equal(observed.results.pricing[0].focus.actual,21995);
  assert.equal(observed.results.pricing[0].status,'mismatch');
  assert.equal(observed.results.billing[0].tests[0].actual,0);
  assert.equal(observed.results.billing[0].status,'unknown');
  assert.equal(observed.pass,0);
  assert.equal(observed.affected.length,120);
  const report=parseCSV(exportTests(observed));
  assert.deepEqual(report[0],['check','id','date','expected','actual','result']);
  assert.equal(report.length,929);
  assert.deepEqual(report.find(r=>r[0]==='pricing'&&r[4]==='219.95').slice(3),['160.00','219.95','mismatch']);
  const replay=parseObserved(exportTests(live,'sample'),fixed);
  assert.equal(replay.size,928);
  assert.equal(exportTests(evaluate(roster,recommended,replay)),exportTests(live));
});

test('a blank template cannot pass, and ambiguous or invalid observations fail explicitly',()=>{
  const hdr='check,id,date,actual\n';
  const line='pricing,PC-1041,2027-01-08,160.00\n';
  assert.throws(()=>parseObserved(exportTests(live,'blank'),live),/at least one/);
  assert.throws(()=>parseObserved(exportTests(live),live),/four columns/);
  assert.throws(()=>parseObserved(hdr+line+line,live),/twice/);
  assert.throws(()=>parseObserved(hdr+line.replace('PC-1041','missing'),live),/outside/);
  assert.throws(()=>parseObserved(hdr+line.replace('2027','2028'),live),/outside/);
  assert.throws(()=>parseObserved(hdr+line.replace('160.00','160.009'),live),/CAD/);
  assert.throws(()=>parseObserved(hdr+'email,PC-1041,2027-01-01,yes',live),/send or skip/);
  assert.throws(()=>parseObserved(hdr+'renewal,PC-1041,2027-01-01,charged',live),/hold or collect/);
  assert.throws(()=>parseObserved('a'.repeat(3000001),live),/3 MB/);
});
