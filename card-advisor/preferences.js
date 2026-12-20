// Card settings stay on this origin. A purchase choice is never persisted.
(function(root){
 const key='ca.bonus.v1';
 const additional={hotel:'Hotel / motel',furniture:'Furniture',home_improvement:'Home improvement',fitness:'Fitness clubs',games:'E-games'};
 function panel(host,persist=true){
  let previous,service=false,plans={},storage=true;
  function reset(remember=persist){
   persist=remember;
   previous=null;plans={};service=false;host.replaceChildren();
   if(persist)try{
    const saved=JSON.parse(localStorage.getItem(key)||'{}');
    service=saved.service===true;
    for(const card of root.CardAdvisorCatalogue.filter(c=>c.choices)){
     const p=saved.plans?.[card.id];
     if(p && Array.isArray(p.categories)){
      const savings=p.savings===true;
      plans[card.id]={savings,categories:Object.keys(card.choices).filter(k=>p.categories.includes(k)).slice(0,savings?3:2)};
     }
    }
   }catch{storage=false}
  }
  reset();
  const checked=value=>value?' checked':'';
  function update(cards,foreign=false){
   const rogers=cards.some(c=>c.rogers);
   const tang=cards.filter(c=>c.choices);
   const signature=[rogers,...tang.map(c=>c.id)].join('/');
   host.hidden=!rogers&&!tang.length;
   if(signature!==previous){
    previous=signature;
    host.innerHTML=(rogers?'<details><summary>Rogers rewards</summary>'+
     '<label><input type="checkbox" data-service'+checked(service)+'> Eligible Rogers, Fido, Shaw or Comwave service</label>'+
     '<label data-bill><input type="checkbox" data-purchase> Paying an eligible Rogers bill or purchase</label>'+
     '<p>5% on eligible Rogers purchases before the annual limit. Redeeming against your bill no longer increases your rewards.</p></details>':'')+
     tang.map(c=>{
      const plan=plans[c.id]||{categories:[]};
      return '<details data-plan="'+c.id+'"><summary>'+c.name+' · <span></span></summary>'+
       '<p>Match the active 2% categories on your statement. Other purchases earn 0.5%.</p>'+
       '<label><input type="checkbox" data-savings'+checked(plan.savings)+'> Rewards go to Tangerine Savings (third category)</label>'+
       Object.entries(c.choices).map(([k,label])=>'<label><input type="checkbox" value="'+k+'" data-choice'+checked(plan.categories.includes(k))+'> '+label+'</label>').join('')+'</details>';
     }).join('')+'<small></small>';
   }
   const bill=host.querySelector('[data-bill]');
   if(bill){bill.hidden=foreign;if(foreign)bill.querySelector('input').checked=false}
   for(const group of host.querySelectorAll('[data-plan]')){
    const max=group.querySelector('[data-savings]').checked?3:2;
    const count=group.querySelectorAll('[data-choice]:checked').length;
    group.querySelector('span').textContent=count+' of '+max;
    for(const box of group.querySelectorAll('[data-choice]'))box.disabled=!box.checked&&count>=max;
   }
   host.querySelector('small').textContent=persist&&storage?'Service and category choices stay in this browser.':'These settings last for this tab.';
  }
  host.addEventListener('input',e=>{
   const group=e.target.closest('[data-plan]');
   if(group){
    const savings=group.querySelector('[data-savings]').checked;
    const chosen=[...group.querySelectorAll('[data-choice]:checked')];
    if(!savings&&chosen.length>2)chosen.pop().checked=false;
    plans[group.dataset.plan]={savings,categories:chosen.map(c=>c.value)};
   }
   if(e.target.hasAttribute('data-service'))service=e.target.checked;
   if(persist)try{localStorage.setItem(key,JSON.stringify({service,plans}))}catch{storage=false}
  });
  return {update,reset,clear(){if(persist)try{localStorage.removeItem(key)}catch{} reset()},
   clearPurchase(){const box=host.querySelector('[data-purchase]');if(box)box.checked=false},
   input:()=>({rogersService:service,rogersPurchase:!!host.querySelector('[data-purchase]:checked'),tangerine:plans})};
 }
 root.CardSettings={panel,additional};
})(globalThis);
