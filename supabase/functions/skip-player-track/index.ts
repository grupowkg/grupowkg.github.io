const origin='https://player.wkgplay.com.br';
const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type','vary':'Origin','cache-control':'no-store'};
const reply=(status:number,data:unknown)=>Response.json(data,{status,headers:cors});
let lastSkipAt=0;
const stations: Record<string, number>={'wkg-play-fitness':42,tecfit:137,'ad-fintess':3,vidativa:41,atittude:68,'ct-ruy-bouchardet':9,'dark-gym':10,endurance:63,'fenix-academia':89,'greyce-clinica-de-performance':58,'house-fitness':13,khiper:18,'lets-prime':19,'belo-gym':127,'level-up':20,'nova-fitness':57,stetica:34,'studio-dez':35,'espaco-fitness':12,'studio-fitness':36,'total-fit':39,'world-fitness':43,'irece-fitness':132,'ct-brucutus-paixao':126,corpoemente_play:45,mais:24,'placidio-team-jiu-jitsu':69,'corpo-perfeito':6,movimento:28,'iron-pagani':108};

Deno.serve(async request=>{
  if(request.headers.get('origin')!==origin) return new Response(null,{status:403,headers:{vary:'Origin'}});
  if(request.method==='OPTIONS') return new Response(null,{status:204,headers:cors});
  if(request.method!=='POST') return reply(405,{error:'method_not_allowed'});
  try {
    const body=await request.json();
    const stationId=typeof body?.radio_slug==='string'?stations[body.radio_slug]:undefined;
    if(!stationId||body?.station_id!==stationId) return reply(400,{error:'invalid_request'});
    const azuraBase=Deno.env.get('AZURA_VERONE_BASE_URL'),azuraKey=Deno.env.get('AZURA_VERONE_API_KEY');
    if(!azuraBase||!azuraKey) return reply(503,{error:'temporarily_unavailable'});
    if(Date.now()-lastSkipAt<3000) return reply(429,{error:'Aguarde alguns segundos para avançar novamente.'});
    const skip=await fetch(azuraBase+`/api/station/${stationId}/backend/skip`,{method:'POST',headers:{Authorization:'Bearer '+azuraKey},signal:AbortSignal.timeout(7000)});
    if(!skip.ok) { console.error('azura_skip_status',skip.status); return reply(503,{error:'Não foi possível avançar agora.'}); }
    lastSkipAt=Date.now();
    return reply(200,{status:'skipped'});
  } catch { return reply(503,{error:'temporarily_unavailable'}); }
});
