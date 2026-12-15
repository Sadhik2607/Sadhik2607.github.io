const paths={
  play:'M9 7 17 12 9 17Z M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  workspace:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M3 9h18M9 9v12',
  table:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M3 9h18M3 14.5h18M10 9v11',
  report:'M14 2H5v20h14V7ZM14 2v5h5M9 12h6M9 16h6',
  upload:'M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .35-1 1.7M12 17h.01',
  reset:'M3 4v6h6M3.5 10A9 9 0 1 1 5 18',
  ticket:'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6zM15 5v2m0 4v2m0 4v2',
  users:'M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4a4 4 0 0 1 0 7m1 4a5 5 0 0 1 4 5',
  repeat:'M6 2 3 5l3 3M3 5h13a5 5 0 0 1 5 5v1M18 22l3-3-3-3m3 3H8a5 5 0 0 1-5-5v-1',
  mail:'M4 4.5h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1M3.5 6l8.5 7L20.5 6',
  click:'M4 4l6 16 3-7 7-3zM14 14l6 6',
  check:'M5 12l4 4L19 6', cross:'M6 6l12 12M6 18 18 6',
  right:'m9 6 6 6-6 6', left:'m15 6-6 6 6 6', down:'m6 9 6 6 6-6',
  lock:'M6 10h12q2 0 2 2v8q0 1-2 1H6q-2 0-2-1v-8q0-2 2-2M7 10V7a5 5 0 0 1 10 0v3M12 14v3',
  calendar:'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1M7 3v4m10-4v4M3 10h18',
  building:'M3 21h18M5 21V4l10-2v19m0-13h5v13M9 7h2m-2 4h2m-2 4h2',
  sliders:'M3 7h3m5 0h10M3 17h9m5 0h4M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m6 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  alert:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v6m0 4h.01',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  arrow:'M3 12h17m-6-6 6 6-6 6',eye:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  undo:'M4 5v6h6M4 11q4-4 9-4a8 8 0 0 1 7 11',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  card:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M3 9h18M7 15h4',
  dots:'M5 12h.01M12 12h.01M19 12h.01',
  list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1'
};
export const ic=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const btn=(act,label,icon='',style='btn',attr='')=>`<button class="${style}" data-act="${act}" ${attr}>${icon?ic(icon):''}${label?`<span>${label}</span>`:''}</button>`;
export const ib=(act,label,icon,disabled=false)=>btn(act,'',icon,'ib',`aria-label="${label}" title="${label}" ${disabled?'disabled':''}`);
export const plural=(n,word)=>`${n.toLocaleString('en-CA')} ${word}${n===1?'':'s'}`;
export function select(id,options,value,label){
 return `<span class="select"><select aria-label="${label}" id="${id}">${options.map(([val,title])=>`<option value="${val}" ${val===value?'selected':''}>${esc(title)}</option>`).join('')}</select>${ic('down',16)}</span>`
}
export const heading=(title,sub='')=>`<div class="modalhead"><h2 id="dialog-title">${title}</h2>${ib('close','Close','cross')}</div>${sub?`<p class="hint">${sub}</p>`:''}`;
export const avatar=m=>`<span class="av" style="--av:${(m.name.codePointAt(0)*47+m.id.length*7)%360}">${esc(m.name.split(/\s+/).slice(0,2).map(x=>Array.from(x)[0]).join('').toUpperCase())}</span>`;
export function saveFile(name,text,type='text/csv;charset=utf-8'){
 const url=URL.createObjectURL(new Blob([text],{type}));
 const a=document.createElement('a'); a.download=name; a.href=url;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
