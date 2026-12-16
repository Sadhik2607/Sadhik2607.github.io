'use strict';
const round=n=>Math.round(n*10)/10;
function compare(a,b){
 const reasons=[];
 for(const [key,label] of Object.entries({type:'Permit type',stage:'Milestone',period:'Period',unit:'Unit',stat:'Statistic'})){
   if(a[key]!==b[key])reasons.push(label+' differs ('+a[key]+' vs '+b[key]+').');
 }
 if(a.s!==b.s)reasons.push('Different reports may count applicant time or start the clock differently.');
 if(a.stat==='Reported'||b.stat==='Reported')reasons.push('The source leaves the statistic undefined.');
 if(a.id===b.id)reasons.push('Choose two distinct measures.');
 return {reasons,gap:reasons.length?null:round(Math.abs(a.value-b.value))};
}
// Read a strict two-dimensional CSV, including quoted fields and escaped quotes.
function parse(input){
 if(input.length>2000000)throw Error('Choose a file under 2 MB.');
 const rows=[]; let row=[],field='',quoted=false,closed=false;
 input=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
 for(let i=0;i<input.length;i++){
   const c=input[i];
   if(quoted){
    if(c!=='"')field+=c;
    else if(input[i+1]==='"'){field+='"';i++}
    else{quoted=false;closed=true}
   }else if(c===','||c==='\n'){
    row.push(field.trim());field='';closed=false;
    if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
   }else if(c==='"'&&!field&&!closed)quoted=true;
   else if(closed||c==='"')throw Error('Check CSV quotes near record '+(rows.length+1)+'.');
   else field+=c;
 }
 if(quoted)throw Error('Unclosed quotation mark.');
 return rows;
}
function day(s){
 if(!/^\d{4}-\d\d-\d\d$/.test(s))return NaN;
 const n=Date.parse(s);
 return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n/86400000:NaN;
}
function audit(csv,threshold,asOf){
 const today=day(asOf);
 if(!Number.isFinite(today)||!Number.isInteger(threshold)||threshold<1||threshold>9999)throw Error('Choose a valid cutoff date and a target of 1–9999 days.');
 const [header,...rows]=parse(csv);
 if(!rows.length)throw Error('Include a header and at least one record.');
 const keys=['id','complete','decision'], cols=keys.map(k=>header.map(h=>h.toLowerCase()).indexOf(k));
 if(cols.includes(-1)||header.length!==3)throw Error('Use exactly three columns named id, complete, decision.');
 const counts=new Map();
 for(const row of rows){let key=row[cols[0]];counts.set(key,(counts.get(key)||0)+1)}
 let data=rows.map((row,i)=>{
   const [id,start,end]=cols.map(c=>row[c]||''),a=day(start),b=day(end);
   const error=row.length!==3?'Wrong column count':!id?'Missing ID':counts.get(id)>1?'Duplicate ID':!Number.isFinite(a)?'Invalid start':a>today?'Future start':end&&!Number.isFinite(b)?'Invalid decision':b<a?'Reversed dates':b>today?'Future decision':'';
   const days=error?null:(end?b:today)-a;
   return {row:i+2,id,start,end,days,result:error||(!end?'Pending':days>threshold?'Over target':'Within target'),invalid:!!error};
 });
 const closed=data.filter(r=>!r.invalid&&r.end).map(r=>r.days).sort((a,b)=>a-b),n=closed.length;
 return {data,n,pending:data.filter(r=>r.result==='Pending').length,errors:data.filter(r=>r.invalid).length,
 median:n?(closed[Math.floor((n-1)/2)]+closed[Math.floor(n/2)])/2:null,
 p90:n?closed[Math.ceil(.9*n)-1]:null,share:n?round(100*closed.filter(d=>d<=threshold).length/n):null};
}
function csvify(rows){
 return rows.map(row=>row.map(v=>{let s=String(v??'');if(/^\s*[=+@\-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')
}
if(typeof module!=='undefined')module.exports={compare,audit,csvify,parse};
