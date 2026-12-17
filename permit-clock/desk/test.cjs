const assert=require('node:assert/strict')
const {records}=require('../data'), {compare}=require('../engine')
const {check,batch}=require('./check')(records,compare)
const sample=require('./sample.json')
const checks=batch(sample)
assert.deepEqual(checks.map(r=>r.status),['edit','hold','match','match'])
assert.equal(checks[0].rows[1].id,'start-infill')
assert.equal(checks[0].expected.value,18)
assert.equal(checks[1].text,null)
assert.equal(checks[1].expected,null)
assert.match(checks[3].text,/16 calendar days/)
for(const bad of [[],Array(51).fill(sample[0]),{},[null],['untrusted']])assert.throws(()=>batch(bad))
for(const bad of [{metric:'median'},{value:-1},{value:Infinity},{value:'18'},{measure:'constructor'},{measure:'__proto__'},{unit:'weeks'},{period:'<b>'},{extra:1},{against:'infill'}]){
 assert.throws(()=>check({...sample[0],...bad}))
}
let matched=0,blocked=0
for(const a of records){
 const claim={measure:a.id,period:a.period,metric:'mean',value:a.value,unit:a.unit}
 assert.equal(check(claim).status,a.stat==='Mean'?'match':'hold')
 assert.equal(check({...claim,metric:'reported'}).status,'match')
 for(const metric of ['target','within']){
  const value=metric==='target'?a.target:a.share
  assert.equal(check({...claim,metric,value:value??0,unit:metric==='within'?'%':a.unit}).status,value==null?'hold':'match')
 }
 for(const b of records){
  const allowed=a.id!==b.id&&a.s===b.s&&a.type===b.type&&a.stage===b.stage&&a.stat==='Mean'&&a.unit===b.unit&&a.period===b.period
  const gap={...claim,metric:'gap',against:b.id,value:Math.round(Math.abs(a.value-b.value)*10)/10}
  const result=check(gap)
  if(allowed){
   matched++
   assert.equal(result.status,'match')
   for(const edit of [{value:gap.value+1},{unit:'months'},{period:'2023'}]){
    const mismatch=check({...gap,...edit})
    assert.equal(mismatch.status,'edit')
    assert.deepEqual(mismatch.expected,gap)
   }
  }else{
   blocked++
   assert.equal(result.status,'hold');assert.equal(result.text,null);assert.equal(result.expected,null)
  }
 }
}
console.log({matched,blocked})
