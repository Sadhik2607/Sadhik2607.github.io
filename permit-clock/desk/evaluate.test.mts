import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {extract, score, validate} from './evaluate.mts'
const require=createRequire(import.meta.url)
const samples: Parameters<typeof score>[0][] = require('./cases.js')
const raw={...samples[0].claim,against:null}
test('only exact fields and known IDs reach the checker',()=>{
  for(const c of [{...raw,measure:'unknown'},{...raw,against:'green'},{...raw,metric:'gap'},
    {...raw,unit:'weeks'},{...raw,value:'12'},{...raw,source:'invented'},{...raw,period:'<>'},null]){
    assert.throws(()=>validate({claims:[c]}))
  }
  assert.throws(()=>validate({claims:Array(51).fill(raw)}))
  assert.throws(()=>validate({claims:[],extra:true}))
  assert.deepEqual(validate({claims:[]}),[])
})
test('measures extraction separately from checker decisions',()=>{
  const c=samples[0].claim!
  assert.equal(score(samples[0],[c]).pass,true)
  assert.equal(score(samples[0],[{...c,value:14}]).pass,false)
  assert.equal(score(samples[0],[{...c,measure:'green'}]).idsCorrect,false)
  assert.equal(score(samples[0],[c,c]).pass,false)
  assert.equal(score(samples.at(-1)!,[]).pass,true)
  assert.equal(score(samples.at(-1)!,[c]).pass,false)
})
test('mock transport, no API call or real key',async t=>{
  const old=process.env.OPENAI_API_KEY
  t.after(()=>{ if(old===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old })
  process.env.OPENAI_API_KEY='mock'
  const result=await extract(samples[0].draft,'mock',async (_url,init)=>{
    const request=JSON.parse(String(init?.body))
    assert.equal(request.store,false)
    assert.equal(request.text.format.strict,true)
    assert.equal(request.input,samples[0].draft)
    assert.ok(!request.instructions.includes('18 calendar days'))
    return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({claims:[raw]})}]}],usage:{input_tokens:40,output_tokens:10}})
  })
  assert.deepEqual(result.claims,[samples[0].claim])
  assert.equal(result.inputTokens,40)
  for(const response of [new Response('',{status:429}),Response.json({status:'incomplete'}),Response.json({status:'completed',output:[{type:'message',content:[{type:'refusal'}]}]})]){
    await assert.rejects(extract('draft','mock',async()=>response))
  }
  delete process.env.OPENAI_API_KEY
  await assert.rejects(extract('draft','mock'),/No request sent/)
})

test('every labelled case has an explicit expected outcome',()=>{
  const outcomes=samples.map(item=>score(item,item.claim?[item.claim]:[]))
  assert.equal(outcomes.length,12)
  assert.equal(outcomes.filter(item=>item.decision==='abstain').length,2)
  assert.ok(outcomes.every(item=>item.pass))
})
