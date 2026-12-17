const assert=require('node:assert/strict'),{audit,compare,parse,csvify}=require('./engine'),{records}=require('./data');
assert.equal(records.length,26);assert.equal(new Set(records.map(r=>r.id)).size,26);
let valid=0;
for(const a of records){
 assert(a.value>=0&&a.url.startsWith('https://'));
 if(a.share!==null)assert(a.share>=0&&a.share<=100&&a.target>0);
 for(const b of records){
 let {gap,reasons}=compare(a,b);
 assert.equal(gap,compare(b,a).gap);
 if(gap!==null){assert(a.s===b.s&&a.id!==b.id&&a.type===b.type&&a.stage===b.stage&&a.stat==='Mean'&&a.unit===b.unit);valid++}
 else assert(reasons.length)
 }}
// Keep the published coverage and the six independent comparison rules in sync.
assert.deepEqual([...new Set(records.map(r=>r.city))].sort(),['Calgary','Edmonton','Vancouver','Winnipeg']);
assert.equal(records.length*(records.length-1)/2,325);
assert.equal(valid/2,31);
const [left,right]=records;
assert.equal(compare(left,right).gap,16);
for (const field of ['s','period','type','stage','unit','stat']){
  const changed={...right,[field]:'different'};
  assert.equal(compare(left,changed).gap,null,'Must withhold when only '+field+' differs');
}
assert.equal(compare({...left,stat:'Reported'},{...right,stat:'Reported'}).gap,null);
assert.equal(compare(records[0],records[2]).gap,null);
assert.equal(compare(records[0],records[13]).gap,null);
let run=s=>audit('id,complete,decision\n'+s,30,'2024-04-01');
const a=run('"A,1",2024-02-01,2024-03-02\nB,2024-02-01,2024-03-03\nC,2024-03-02,\nD,2024-02-30,\nX,2024-01-01,\nX,2024-01-01,2024-01-02\nH,2024-01-03,2024-01-02\nY,2024-01-01,2024-04-02');
assert.deepEqual([a.median,a.p90,a.share,a.n,a.pending,a.errors,a.data[2].days],[30.5,31,50,2,1,5,30]);
assert.equal(run('z,2024-02-22,2024-02-22').median,0);
assert.equal(run('z,2024-02-22,').median,null);
assert.equal(run('q,2024-04-02,').errors,1);
assert.throws(()=>run('"A,2024-01-02,'));
assert.throws(()=>run(''));
assert.throws(()=>audit('id,date,decision\nx,1,2',1,'2023-01-01'));
assert.deepEqual(parse(csvify([['A"B','a,b','=1+1']])),[['A"B','a,b',"'=1+1"]]);
console.log('26 verified shapes. 676 ordered pairs including self. '+valid/2+' distinct eligible pairs. CSV tests passed.');
