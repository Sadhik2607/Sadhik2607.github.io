// Invitation-only email codes. Tokens stay in this tab's memory.
export function account(config, products, request, origin) {
  const url = 'https://welifbtgeyssuvtmrfuo.supabase.co';
  if (!config?.enabled || config.origin !== origin || !/^https:\/\/[a-z0-9.-]+$/.test(origin)
      || ['https://sadhik.dev','https://www.sadhik.dev','https://sadhik2607.github.io'].includes(origin)
      || !config.publicKey) return null;
  let session, email, refresh, generation=0;
  async function send(path, body, token, method=body?'POST':'GET') {
    const headers = {apikey:config.publicKey, 'Content-Type':'application/json'};
    if(token) headers.Authorization='Bearer '+token;
    if(method==='DELETE'||path.startsWith('/rest/')&&body) headers.Prefer='return=representation';
    const response=await request(url+path,{method,headers,cache:'no-store',credentials:'omit',
      referrerPolicy:'no-referrer',redirect:'error',body:body?JSON.stringify(body):undefined});
    if(!response.ok) throw Error('Request failed');
    return response.status===204?null:response.json();
  }
  const clear=()=>{generation++;session=email=refresh=null};
  async function accept(data,gen) {
    const user=await send('/auth/v1/user',null,data.access_token);
    if(gen!==generation||!user.email_confirmed_at||user.is_anonymous||!user.id||
        user.email?.toLowerCase()!==email||session&&session.id!==user.id||
        !data.access_token||!data.refresh_token||!(data.expires_in>0)) throw Error('Invalid session');
    session={id:user.id,access:data.access_token,renew:data.refresh_token,until:Date.now()+data.expires_in*1000};
  }
  async function current(){
    if(!session) throw Error('Sign in required');
    if(session.until-Date.now()<60000){
      const gen=generation;
      if(!refresh) refresh=send('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.renew})
        .then(data=>accept(data,gen)).catch(error=>{if(gen===generation)clear();throw error})
        .finally(()=>{if(gen===generation)refresh=null});
      await refresh;
    }
    if(!session) throw Error('Expired session');
    return session;
  }
  const table='/rest/v1/user_wallet_cards';
  function checked(rows){
    if(!Array.isArray(rows)||rows.some(x=>!products.has(x.card_id)||
        !(x.last4===null||typeof x.last4==='string'&&/^\d{4}$/.test(x.last4)))) throw Error('Unexpected wallet data');
    return rows.map(x=>({id:x.card_id,label:x.last4||''}));
  }
  return {
    async start(address){
      clear();
      const value=address.trim().toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))throw Error('Invalid email');
      await send('/auth/v1/otp',{email:value,create_user:false});
      email=value;
    },
    async verify(code){
      if(!email||!/^\d{6,10}$/.test(code))throw Error('Invalid code');
      const gen=generation;
      await accept(await send('/auth/v1/verify',{email,token:code,type:'email'}),gen);
    },
    async load(){
      const s=await current();
      const rows=await send(table+'?select=card_id,last4&user_id=eq.'+encodeURIComponent(s.id)+'&order=added_at.asc',null,s.access);
      if(s!==session)throw Error('Session changed');
      return checked(rows);
    },
    async change(id,label,remove){
      if(!products.has(id)||typeof label!=='string'||! /^(\d{4})?$/.test(label))throw Error('Invalid card');
      const s=await current();
      const rows=remove?await send(table+'?user_id=eq.'+encodeURIComponent(s.id)+'&card_id=eq.'+encodeURIComponent(id)+'&select=card_id,last4',null,s.access,'DELETE'):
        await send(table+'?select=card_id,last4',{user_id:s.id,card_id:id,last4:label||null},s.access);
      if(s!==session||checked(rows).length!==1||rows[0].card_id!==id)throw Error('Check the wallet again');
    },
    async end(){
      const token=session?.access;
      clear();
      if(token)await send('/auth/v1/logout?scope=local',null,token,'POST');
    }
  };
}
