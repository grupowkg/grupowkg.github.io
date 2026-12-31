(() => {
  'use strict';
  const config = window.__WKG_PLAYER_CONFIG;
  const slug = config?.clientKey;
  const stationId = config?.stationId;
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !Number.isSafeInteger(stationId) || stationId<1) return;
  const pagePath = slug === 'corpoemente-play' && stationId === 45 ? 'corpoemente_play' : slug;
  if (location.pathname !== '/'+pagePath+'/' && location.pathname !== '/'+pagePath+'/index.html') return;

  const base = 'https://usvhihmcmmuvqrhievnl.supabase.co/functions/v1/';
  const key = 'wkg_'+slug.replaceAll('-','_')+'_operator_v1';
  const tokenFormat = /^[a-f0-9]{64}$/;
  const qs = s => document.querySelector(s);
  const anchor=qs('.player-actions');
  const entry = qs('#playlist-bank-choice');
  const step = qs('[data-playlist-step="3"]');
  const oldBank = qs('#playlist-bank-options');
  const oldApply = qs('#playlist-bank-next');
  if (!anchor || !entry || !step || !oldBank || !oldApply || typeof entry.onclick !== 'function') return;
  const openStep = entry.onclick;
  const heading = step.querySelector('h2');
  const intro = step.querySelector('p');
  if (!heading || !intro) return;

  function element(tag, attrs = {}, text) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, cls) {return element('button',{type:'button',class:cls},label);}
  const bank = oldBank.cloneNode(false);
  const apply = button('Aplicar na rádio','request-next');
  apply.id = oldApply.id;
  oldBank.replaceWith(bank);
  oldApply.replaceWith(apply);
  const confirmedLabel=element('strong',{},'Última seleção confirmada no Azura');
  const confirmedList=element('ul',{'aria-label':'Última seleção confirmada no Azura'});
  const active = element('div', {class:'playlist-bank', 'aria-label':'Seleção para aplicar'});
  const activeLabel = element('strong',{},'Seleção para aplicar');
  const feedback = element('p', {role:'status','aria-live':'polite'});
  const refresh = button('Atualizar lista','request-back');
  const lock = button('Bloquear modo operador','request-back');
  const auth = element('form', {'aria-label':'Desbloquear modo operador'});
  const pinLabel = element('label', {for:'fitness-operator-pin'},'PIN de operador');
  const pin = element('input',{id:'fitness-operator-pin',type:'password',inputmode:'numeric',autocomplete:'off',pattern:'[0-9]{6}',maxlength:'6',minlength:'6',required:''});
  const rememberLabel = element('label');
  const remember = element('input',{type:'checkbox'});
  rememberLabel.append(remember,' Lembrar neste dispositivo por até 30 dias');
  const unlock = element('button',{type:'submit',class:'request-next'},'Desbloquear');
  remember.checked=true;
  auth.append(pinLabel,pin,rememberLabel,unlock);
  const panel=element('section',{class:'fitness-operator-panel','aria-label':'Modo Operador'});
  const toggle=button('Modo Operador','request-next');
  const topFeedback=element('p',{role:'status','aria-live':'polite'});
  panel.append(toggle,auth,topFeedback);
  anchor.before(panel);
  bank.before(feedback,confirmedLabel,confirmedList,activeLabel,active);
  apply.before(refresh,lock);
  heading.textContent = 'Personalize a programação';
  heading.tabIndex = -1;
  intro.textContent = 'Escolha as pastas de música disponíveis no Azura.';
  
  const dialog=element('dialog',{id:'fitness-playlist-success','aria-labelledby':'fitness-success-title'});
  const dialogClose=button('Entendi','request-next');
  dialog.append(element('h2',{id:'fitness-success-title'},'Programação atualizada'),element('p',{},'A música atual e as faixas já na fila podem terminar antes da troca.'),dialogClose);
  document.body.append(dialog);
  dialogClose.onclick=()=>dialog.close();
  dialog.addEventListener('cancel',event=>event.stopPropagation());
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  function success(){
    const detail='Programação atualizada. A música atual e as faixas já na fila podem terminar antes da troca.';
    if(typeof dialog.showModal==='function' && qs('#playlist-modal')?.classList.contains('open') && step.classList.contains('active')){
      msg(detail);dialog.showModal();dialogClose.focus();
    }else msg(detail);
  }

  let panelOpen=false, expiryTimer=0;
  let token='', expires=0, revision=null, catalog=[], saved=[], selected=new Set(), busy=false, writable=false, unavailable=false, requiresReview=false, confirmed=null;
  function forget() {
    for(const s of ['sessionStorage','localStorage']) try{window[s].removeItem(key);}catch{}
  }
  function restored() {
    for(const s of ['sessionStorage','localStorage']) try{
      const v = window[s].getItem(key);
      if (tokenFormat.test(v??'')) return v;
    }catch{}
    return '';
  }
  function clearData() {revision=null;catalog=[];saved=[];selected.clear();writable=false;unavailable=false;requiresReview=false;}
  function clearSession() {token='';expires=0;panelOpen=true;clearTimeout(expiryTimer);forget();clearData();confirmed=null;document.documentElement.classList.remove('fitness-operator-on');}
  function rememberConfirmed(ids, review=false){
    const labels=new Map(catalog.map(f=>[f.id,f.name]));
    const names=ids.map(id=>labels.get(id)).filter(name=>name!==undefined);
    confirmed={names,unknown:review||names.length!==ids.length};
  }
  const authorized = () => tokenFormat.test(token) && Date.now()<expires;
  function setSession(t, date) {
    const ts=Date.parse(date);
    if (!tokenFormat.test(t) || !Number.isFinite(ts) || ts <= Date.now()) return false;
    token=t;expires=ts;panelOpen=false;clearTimeout(expiryTimer);
    document.documentElement.classList.add('fitness-operator-on');
    const expire=()=>{if(!authorized()){clearSession();topFeedback.textContent='Sessão expirada. Desbloqueie novamente.';controls();}else expiryTimer=setTimeout(expire,Math.min(expires-Date.now(),2147483000));};
    expiryTimer=setTimeout(expire,Math.min(expires-Date.now(),2147483000));
    return true;
  }
  function msg(text){feedback.textContent=text;}
  const sorted = a => [...a].sort();
  const same = (a,b) => a.length===b.length && sorted(a).every((x,i)=>x===sorted(b)[i]);
  function controls() {
    const access=authorized();
    auth.hidden=access||!panelOpen;
    toggle.textContent=access?'Bloquear controles':'Modo Operador';
    toggle.disabled=busy;
    if(!access)document.documentElement.classList.remove('fitness-operator-on');
    unlock.disabled=busy;
    pin.disabled=busy;
    remember.disabled=busy;
    lock.hidden=!access;lock.disabled=busy;
    refresh.hidden=!access;refresh.disabled=busy;
    bank.hidden=!access||revision===null;
    active.hidden=bank.hidden||!writable;
    activeLabel.hidden=active.hidden;
    confirmedLabel.hidden=!access||confirmed===null;
    confirmedList.hidden=confirmedLabel.hidden;
    confirmedList.replaceChildren();
    if(!confirmedList.hidden){
      for(const name of confirmed.names)confirmedList.append(element('li',{},name));
      if(confirmed.unknown)confirmedList.append(element('li',{},'Há pastas indisponíveis no seletor.'));
      else if(!confirmed.names.length)confirmedList.append(element('li',{},'Nenhuma pasta selecionada.'));
    }
    apply.hidden=!access;
    apply.disabled=busy||!writable||revision===null||!selected.size||same([...selected],saved);
    bank.replaceChildren();
    active.replaceChildren();
    for(const f of catalog) {
      const c=button(f.name,'');
      const chosen=selected.has(f.id);
      c.setAttribute('aria-pressed',String(chosen));
      c.classList.toggle('selected',chosen);
      c.disabled=busy||!writable;
      c.onclick=()=>{chosen?selected.delete(f.id):selected.add(f.id);controls();
        [...bank.children].find(i=>i.dataset.folderId===f.id)?.focus();};
      c.dataset.folderId=f.id;
      bank.append(c);
      if(chosen){
        const remove=button(f.name+' ×','selected');
        remove.setAttribute('aria-label','Remover '+f.name);
        remove.disabled=busy||!writable;
        remove.onclick=()=>{selected.delete(f.id);controls();[...bank.children].find(i=>i.dataset.folderId===f.id)?.focus();};
        active.append(remove);
      }
    }
    if (!catalog.length && revision!==null) bank.append(element('p',{},'Nenhuma pasta de música disponível.'));
    if (!selected.size && revision!==null) active.append(element('p',{},'Selecione pelo menos uma pasta.'));
  }
  const networkFetch=window.fetch.bind(window);
  const protectedURLs=new Set([base+'submit-player-request',base+'instant-player-voice',base+'skip-player-track']);
  window.fetch=async function(input,options) {
    const url=typeof input==='string'?input:input instanceof URL?input.href:input instanceof Request?input.url:'';
    if(!protectedURLs.has(url))return networkFetch(input,options);
    if(!authorized()){clearSession();panelOpen=true;topFeedback.textContent='Desbloqueie o Modo Operador.';controls();return Response.json({error:'Ative o Modo Operador.'},{status:401});}
    const headers=new Headers(options?.headers??(input instanceof Request?input.headers:undefined));
    headers.set('x-wkg-operator',token);
    const route=new Map([[base+'submit-player-request',base+'wkg-client-player-request'],[base+'instant-player-voice',base+'wkg-protected-player-voice'],[base+'skip-player-track',base+'wkg-protected-player-skip']]);
    const target=route.get(url);
    const response=await networkFetch(target,{...options,headers,cache:'no-store'});
    if(response.status===401){clearSession();panelOpen=true;topFeedback.textContent='Sessão bloqueada. Informe o PIN novamente.';controls();}
    if(url===base+'submit-player-request' && response.ok){
      const result=await response.clone().json().catch(()=>null);
      if(!['queued','crm_moved'].includes(result?.status) || typeof result.id!=='string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(result.id)){
        return Response.json({error:'Não foi possível confirmar o recebimento. Verifique com a WKG antes de reenviar.'},{status:502});
      }
      const prefix='Protocolo: '+result.id+'.';
      const expected=prefix+' A equipe responsável dará sequência ao atendimento.';
      const message=result.status==='queued'
        ? 'Recebemos seu pedido. '+prefix+' Aguardando encaminhamento; não é preciso enviar de novo.'
        : 'Recebemos seu pedido. '+prefix+' Encaminhado ao CRM.';
      const update=()=>{
        for(const node of document.querySelectorAll('[data-request-step="8"] .request-summary,[data-playlist-step="5"] .request-summary')){
          if(node.textContent!==expected)continue;
          const step=node.parentElement;
          for(const fixed of step.querySelectorAll(':scope > .request-kicker,:scope > h2,:scope > p:not(.request-summary)')) fixed.style.display='none';
          node.textContent=message;
          node.setAttribute('role','status');
          observer.disconnect();
          break;
        }
      };
      const observer=new MutationObserver(update);
      observer.observe(document.body,{childList:true,subtree:true,characterData:true});
      setTimeout(()=>observer.disconnect(),15000);
      update();
    }
    return response;
  };
  async function post(endpoint, data, accessToken='', timeout=12000) {
    const res=await networkFetch(base+endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
      headers:{'Content-Type':'application/json',...(accessToken?{'x-wkg-operator':accessToken}:{})},
      body:JSON.stringify(data),signal:AbortSignal.timeout(timeout)});
    return {status:res.status,ok:res.ok,data:await res.json().catch(()=>null)};
  }
  const operator=(op,data={},t=token)=>post('wkg-radio-operator',{op,slug,...data},t);
  const music=(action,data={},timeout)=>post('wkg-client-playlist-control',{action,radio_slug:slug,station_id:stationId,...data},token,timeout);
  function parseCatalog(data) {
    if (!data || typeof data.revision!=='string'||!data.revision||!Array.isArray(data.folders)||!Array.isArray(data.activeIds)) return false;
    if(data.folders.some(f=>!f||typeof f.id!=='string'||!f.id||typeof f.name!=='string'||!f.name))return false;
    const ids=new Set(data.folders.map(x=>x.id));
    if(ids.size!==data.folders.length||new Set(data.activeIds).size!==data.activeIds.length||data.activeIds.some(x=>typeof x!=='string'||!x))return false;
    catalog=[...data.folders].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    revision=data.revision;
    saved=[...data.activeIds];
    selected=new Set(saved.filter(id=>ids.has(id)));
    unavailable=selected.size!==saved.length;
    requiresReview=data.requiresManualReview===true;
    writable=data.writable===true&&!requiresReview;
    rememberConfirmed(saved,requiresReview);
    return true;
  }
  async function readCatalog(){
    clearData();msg('Consultando as pastas no Azura…');controls();
    try {
      const r=await music('folders',{},25000);
      if(r.status===401){clearSession();msg('Desbloqueie o modo operador para continuar.');return;}
      if(!r.ok||!parseCatalog(r.data)){msg('Não foi possível carregar as pastas do Azura. Atualize a lista para tentar novamente.');return;}
      if(requiresReview)msg('Há pastas da programação que não estão mais disponíveis no seletor. Confira a playlist Músicas no Azura antes de alterar.');
      else if(!writable)msg('A troca de pastas ainda não está liberada nesta rádio.');
      else if(unavailable)msg('Uma ou mais pastas da programação não estão mais disponíveis. Selecione as substitutas e aplique para salvar.');
      else msg('Selecione as pastas desejadas e aplique para salvar.');
    }catch{msg('Não foi possível carregar as pastas do Azura. Atualize a lista para tentar novamente.');}
  }
  async function open(){
    if(busy)return;
    busy=true;clearData();controls();
    try{
      const existing=authorized()?token:restored();
      if(!existing){clearSession();panelOpen=true;msg('Desbloqueie o modo operador para ver as pastas.');topFeedback.textContent='Desbloqueie o Modo Operador.';return;}
      msg('Verificando o modo operador…');
      const r=await operator('check',{},existing);
      if(r.ok&&r.data?.ok&&setSession(existing,r.data.expires_at))await readCatalog();
      else if(r.status===401){clearSession();msg('Desbloqueie o modo operador para continuar.');}
      else{clearData();msg('Não foi possível verificar o modo operador. Tente novamente.');}
    } catch {msg('Não foi possível verificar o modo operador. Tente novamente.');}
    finally {busy=false;controls();}
  }
  entry.onclick = function(e) {
    // The base handler activates step 3 and attempts to focus its first button.
    // The legacy button list is detached; keep that focus target available solely
    // during the synchronous base handler, then render only the dynamic catalog.
    if(!bank.firstElementChild)bank.append(button('Carregando…',''));
    openStep.call(this,e);
    heading.focus();
    void open();
  };
  auth.onsubmit=async e=>{
    e.preventDefault();if(busy||!/^[0-9]{6}$/.test(pin.value))return;
    const input=pin.value, keep=remember.checked;
    pin.value='';busy=true;controls();topFeedback.textContent='Verificando o PIN…';
    try{
      const r=await operator('unlock',{pin:input,remember:keep},'');
      if(!r.ok||!r.data?.ok||!setSession(r.data.token,r.data.expires_at)){
        clearSession();panelOpen=true;topFeedback.textContent=r.status===401?'PIN inválido ou modo operador indisponível nesta rádio.':'Não foi possível desbloquear agora.';return;
      }
      forget();try{window[keep?'localStorage':'sessionStorage'].setItem(key,token);}catch{}
      topFeedback.textContent='Controles desbloqueados.';
      if(step.classList.contains('active'))await readCatalog();
    }catch{topFeedback.textContent='Não foi possível desbloquear agora.';}
    finally{busy=false;controls();}
  };
  const block=async()=>{
    if(busy)return;
    const t=token;busy=true;clearSession();panelOpen=false;topFeedback.textContent='Bloqueando o modo operador…';controls();
    try{
      const r=await operator('lock',{},t);
      topFeedback.textContent=r.ok||r.status===401?'Modo operador bloqueado.':'Bloqueado neste dispositivo; não foi possível confirmar o encerramento no servidor.';
    }catch{topFeedback.textContent='Bloqueado neste dispositivo; não foi possível confirmar o encerramento no servidor.';}
    finally{busy=false;controls();}
  };
  lock.onclick=()=>void block();
  toggle.onclick=()=>{if(authorized()){void block();return;}panelOpen=!panelOpen;topFeedback.textContent='';controls();if(panelOpen)pin.focus();};
  refresh.onclick=()=>void open();
  apply.onclick=async()=>{
    if(busy||!authorized()||!writable||revision===null||!selected.size||same([...selected],saved))return;
    const targets=sorted(selected),last=revision;
    busy=true;controls();msg('Atualizando a programação no Azura…');
    try{
      const r=await music('apply_set',{targets,revision:last},65000);
      if(r.status===401){clearSession();msg('A sessão expirou. Desbloqueie novamente para conferir a programação.');return;}
      if(r.status===422){
        msg('Uma das pastas está vazia, contém subpastas ou tem áudio incompatível. A programação não mudou. Revise a seleção.');
        return;
      }
      if(r.status===423){
        clearData();
        msg('A troca de pastas está bloqueada nesta rádio. Atualize a lista para conferir a programação.');
        return;
      }
      if(r.status===409){await readCatalog();if(revision!==null&&writable&&!unavailable)msg('A programação mudou. Confira as pastas atuais antes de tentar de novo.');return;}
      if(!r.ok||!['changed','unchanged'].includes(r.data?.status)||
        !Array.isArray(r.data.activeIds)||!same(r.data.activeIds,targets)||
        typeof r.data.revision!=='string'||!r.data.revision){
        clearData();msg('A resposta não confirmou a troca. Atualize a lista e confira o que ficou salvo antes de tentar novamente.');return;
      }
      saved=[...targets];revision=r.data.revision;rememberConfirmed(saved);
      if(r.data.status==='changed')success();else msg('A programação já estava com essa seleção.');
    }catch{clearData();msg('A resposta não confirmou a troca. Atualize a lista e confira o que ficou salvo antes de tentar novamente.');}
    finally{busy=false;controls();}
  };
  controls();
  entry.disabled=false;
  // Restore only after server verification; controls remain hidden until then.
  const existing=restored();
  if(existing){
    busy=true;controls();
    void (async()=>{try{
      const r=await operator('check',{},existing);
      if(!(r.ok&&r.data?.ok&&setSession(existing,r.data.expires_at)))clearSession();
    }catch{topFeedback.textContent='Não foi possível verificar o Modo Operador.';}
    finally{busy=false;controls();}})();
  }
})();
