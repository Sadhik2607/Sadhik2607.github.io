// Source snapshots, transcribed 2026-12-16. Each tuple ends with observed time, target and share within target.
const sources={
 cb:['Calgary','Q3 2026','calendar days','Mean','https://www.calgary.ca/development/safety-approval-timelines.html','Building safety','July–September 2026. The city separates permission to begin construction from permit issuance. Start point and pause rules are not specified in this table.'],
 cd:['Calgary','Q3 2026','calendar days','Mean','https://www.calgary.ca/development/development-approval-timelines.html','Development approvals','July–September 2026. Includes applicant response time. Averages are adjusted for files with custom timelines.'],
 e:['Edmonton','Q2 2026','calendar days','Mean','https://www.edmonton.ca/business_economy/processing-times','New home construction','April–June 2026. Complete application to decision. Some eligible greenfield applications can be reviewed automatically.'],
 w:['Winnipeg','Oct 2026','business days','Mean','https://www.winnipeg.ca/building-development/permits-applications/timelines-performance/building-permit-processing-times','Review · Part 9','Time to notify of a decision. City standards shown. Intake is measured separately. This excludes demolition, trades and occupancy.'],
 v:['Vancouver','2025','days','Reported','https://vancouver.ca/files/cov/fact-sheet-permitting-improvements-june%202026.pdf#page=1','Housing · June 9 fact sheet','City summary. The sheet does not specify the aggregation method, exact clock boundaries or how applicant delays are handled.']
};
const records=[
['infill','cb','Building','Permit issued','Infill homes',18,30,82],
['green','cb','Building','Permit issued','Greenfield homes',2,7,91],
['start-infill','cb','Building','Start permission','Infill homes',12,14,75],
['start-green','cb','Building','Start permission','Greenfield homes',0,1,99],
['row','cb','Building','Safety review','Rowhouses & townhouses',50,49,76],
['apt','cb','Building','Safety review','Apartment buildings',146,120,47],
['modify','cb','Building','Safety review','Multi-family improvements',12,28,88],
['deck','cb','Building','Safety review','Simple home improvements',16,7,49],
['addition','cb','Building','Safety review','Complex home improvements',18,21,77],
['develop','cd','Development','Decision','Homes in developed areas',79,90,72],
['complex','cd','Development','Decision','Multidisciplinary permits',114,120,65],
['ed-dev','e','Development','Decision','Infill homes',73,40,34],
['ed-green','e','Development','Decision','Greenfield homes',5,20,97],
['ed-infill','e','Building','Decision','Infill homes',37,35,63],
['ed-gb','e','Building','Decision','Greenfield homes',15,35,94],
['ed-rid','e','Development','Decision','Infill rows · 3–4 units',139,90,30],
['ed-rgd','e','Development','Decision','Greenfield rows · 3–4 units',28,20,42],
['ed-rib','e','Building','Decision','Infill rows · 3–4 units',38,35,63],
['ed-rgb','e','Building','Decision','Greenfield rows · 3–4 units',26,35,76],
['w-row','w','Building','Decision notice','Row housing',8.8,10,100],
['w-stack','w','Building','Decision notice','Stacked dwellings',11,15,100],
['w-house','w','Building','Decision notice','Construction & alterations',8,10,99.4],
['w-use','w','Building','Decision notice','Use changes & conversions',5.4,10,100],
['v-det','v','Housing','Processing','Detached homes',160,null,null,250,2022],
['v-lane','v','Housing','Processing','Laneway homes',100,null,null,200,2022],
['v-mid','v','Development','Processing','Multi-family & mid-rise',9.8,null,null,18.1,2023,'months']
].map(([id,s,type,stage,name,value,target,share,prior,year,u])=>{
 const [city,period,unit,stat,url,section,note]=sources[s];
 return {id,s,city,period,type,stage,name,value,unit:u||unit,stat,target,share,prior,year,url,section,note};
});
if(typeof module!=='undefined')module.exports={records,sources};
