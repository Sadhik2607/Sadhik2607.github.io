// Same policy for the browser and the batch CLI. Never render an agent's prose.
(function(root){
'use strict'
const fields=['measure','metric','value','unit','period']
const keys=['mean','target','within','reported','gap']
function build(records,compare){
 const index=new Map(records.map(r=>[r.id,r]))
 const get=id=>{
  if(typeof id!=='string'||!index.has(id))throw Error('Choose a measure ID from the source register.')
  return index.get(id)
 }
 function check(c){
  if(!c||Array.isArray(c)||typeof c!=='object'||!keys.includes(c.metric))throw Error('Unknown claim type.')
  const gap=c.metric==='gap', allowed=gap?[...fields,'against']:fields
  if(Object.keys(c).length!==allowed.length||!allowed.every(k=>Object.hasOwn(c,k)))throw Error('Claim fields must match the template exactly.')
  if(!Number.isFinite(c.value)||c.value<0||c.value>100000||!['calendar days','business days','days','months','%'].includes(c.unit)||typeof c.period!=='string'||!/^([A-Za-z0-9 ]{1,20})$/.test(c.period))throw Error('Check the value, unit and reporting period.')
  const a=get(c.measure), b=gap?get(c.against):null
  const title=r=>r.city+' · '+r.name+' · '+r.type+' / '+r.stage
  const label=gap?'Absolute gap in averages':({mean:'Average',reported:'Reported time',within:'Within target',target:'Target'})[c.metric]
  const subject=title(a)+(gap?' vs '+title(b):'')
  const reasons=[]
  const result=gap?compare(a,b):null
  if(gap)reasons.push(...result.reasons)
  if(c.metric==='mean'&&a.stat!=='Mean')reasons.push('The report does not define this as an average.')
  if(['target','within'].includes(c.metric)&&a.target==null)reasons.push('No service target is listed in this snapshot.')
  const blocked=reasons.length>0
  const value=gap?result.gap:c.metric==='within'?a.share:c.metric==='target'?a.target:a.value
  const unit=c.metric==='within'?'%':a.unit
  const fmt=(v,u)=>v+(u==='%'?'':' ')+u
  const expected=blocked?null:{...c,period:a.period,value,unit}
  let alt=null
  if(!blocked){
   if(c.period!==a.period)reasons.push('The cited period is '+a.period+'. Verify the intended period before replacing it.')
   if(c.unit!==unit)reasons.push('The source uses '+unit+'. No conversion was applied.')
   if(c.value!==value){
    if(c.metric==='mean')alt=records.find(r=>r.s===a.s&&r.name===a.name&&r.stage!==a.stage&&r.value===c.value&&r.unit===c.unit)
    reasons.push(alt?'The draft number matches a different milestone. Both figures appear in the same report.':'The draft value differs from the cited measure.')
   }
  }
  const status=blocked?'hold':reasons.length?'edit':'match'
  const describe=r=>r.name.toLowerCase()+' ('+r.type.toLowerCase()+' / '+r.stage.toLowerCase()+')'
  let text=null
  if(!blocked){
   const context=a.city+' reported ', time=fmt(value,unit)
   if(gap){
    const [high,low]=a.value>=b.value?[a,b]:[b,a]
    text='In '+a.period+', '+context+'an average of '+fmt(high.value,unit)+' for '+describe(high)+' and '+fmt(low.value,unit)+' for '+describe(low)+'. The difference was '+time+'. The figures alone cannot explain why.'
   }else if(c.metric==='within'){
    text='In '+a.period+', '+context+'that '+time+' of decisions for '+describe(a)+' met its target of '+fmt(a.target,a.unit)+'.'
   }else{
    const prefix={mean:'an average of ',target:'a target of ',reported:'a time of '}[c.metric]
    text='In '+a.period+', '+context+prefix+time+' for '+describe(a)+'.'
   }
  }
  if(!blocked&&c.metric==='mean'&&a.s==='cb'&&['Permit issued','Start permission'].includes(a.stage)){
   text='In '+a.period+', Calgary reported an average of '+fmt(value,unit)+(a.stage==='Permit issued'?' to issue building permits':' to grant permission to start construction')+' for '+a.name.toLowerCase()+'.'
  }
  if(!blocked&&c.metric==='within'&&a.id==='apt')text='In '+a.period+', Calgary met its target of '+fmt(a.target,a.unit)+' for '+value+'% of apartment building safety decisions.'
  if(!blocked&&gap&&a.stage==='Permit issued'&&a.s==='cb'){
   text='In '+a.period+', Calgary issued building permits in an average of '+fmt(a.value,unit)+' for '+a.name.toLowerCase()+' and '+fmt(b.value,unit)+' for '+b.name.toLowerCase()+'. The figures alone cannot explain the difference of '+fmt(value,unit)+'.'
  }
  return {status,subject,label,draft:fmt(c.value,c.unit),correct:blocked?null:fmt(value,unit),expected,reasons,text,sources:[...new Set([a.url,b?.url].filter(Boolean))],rows:[a,b||alt].filter(Boolean)}
 }
 function batch(list){
  if(!Array.isArray(list)||!list.length||list.length>50)throw Error('Provide an array of 1–50 claims.')
  return list.map((claim,i)=>{try{return check(claim)}catch(e){throw Error('Row '+(i+1)+' — '+e.message)}})
 }
 return {batch,check}
}
if(typeof module!=='undefined'){
 module.exports=build
 if(require.main===module){
  const fs=require('node:fs'), {records}=require('../data'), {compare}=require('../engine')
  try{
   const file=process.argv[2]
   if(!file||fs.statSync(file).size>200000)throw Error('Pass a claims JSON file up to 200 KB.')
   const results=build(records,compare).batch(JSON.parse(fs.readFileSync(file,'utf8')))
   console.log(JSON.stringify(results,null,2))
   if(results.some(r=>r.status!=='match'))process.exitCode=1
  }catch(e){console.error(e.message);process.exitCode=2}
 }
}else root.makeChecker=build
})(globalThis)
