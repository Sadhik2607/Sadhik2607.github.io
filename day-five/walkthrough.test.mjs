import test from 'node:test';
import assert from 'node:assert/strict';
import {walkthrough,scriptCSV} from './walkthrough.js';
import {parseCSV} from './io.js';
import {sample,defaults,evaluate,recommended} from './engine.js';
test('manual walkthrough includes all test outcomes and keeps mismatches first',()=>{
 const run=evaluate(sample(),defaults);
 const list=walkthrough(run);
 assert.equal(list.reduce((n,v)=>n+v.n,0),928);
 assert.equal(list.filter(v=>v.t.status==='mismatch').reduce((n,v)=>n+v.n,0),106);
 assert.equal(list[0].t.status,'mismatch');
 assert.ok(list.length<50);
 assert.ok(list.some(v=>v.result==='No invoice for this seat'));
 assert.ok(list.some(v=>v.pre.startsWith('First day after grace')));
 assert.ok(parseCSV(scriptCSV(run,false)).every(v=>v.length===12));
 assert.ok(walkthrough(evaluate(sample(),recommended)).every(v=>v.t.status==='match'));
});
test('partial staging evidence never disappears in a condensed script',()=>{
 const run=evaluate(sample(),defaults,new Map([['pricing|PC-1041|2027-01-01',24000]]));
 const list=walkthrough(run);
 assert.equal(list[0].t.status,'mismatch');
 assert.equal(list.filter(v=>v.t.status==='unknown').reduce((n,v)=>n+v.n,0),927);
});
