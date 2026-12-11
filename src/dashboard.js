import {profile,voiceState} from './personality.js';
export function mountDashboard(getData,getConversation){
 const $=id=>document.getElementById(id),key='jarvis-profile-v1';let p=profile();try{p=profile(JSON.parse(localStorage.getItem(key)||'{}'));}catch{}
 $('profile-name').value=p.name;$('profile-tone').value=p.tone;
 $('profile-save').onclick=()=>{p=profile({name:$('profile-name').value,tone:$('profile-tone').value});try{localStorage.setItem(key,JSON.stringify(p));$('profile-status').textContent='Preferências salvas.';}catch{$('profile-status').textContent='Preferências apenas nesta sessão.';}};
 const sections=[...document.querySelectorAll('main > section')];const nav=$('module-nav');const loaders=new Map(),buttons=new Map();let active=sections[0];
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const filter=()=>{const terms=fold($('module-search').value).split(/\s+/).filter(Boolean);let count=0;for(const b of buttons.values()){b.hidden=!terms.every(t=>fold(b.textContent).includes(t));if(!b.hidden)count++;}$('module-search-status').textContent=count+' de '+buttons.size+' módulos';};
 sections.forEach((s,i)=>{s.id='module-'+i;const b=document.createElement('button');b.textContent=s.querySelector('h2').textContent;b.onclick=async()=>{active=s;$('workspace-title').textContent=i===0?'':b.textContent;sections.forEach(x=>x.hidden=x!==s);for(const x of nav.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));if(i===0)$('message').focus({preventScroll:true});else s.querySelector('h2').focus({preventScroll:true});const load=loaders.get(s),banner=$('module-load-status');banner.textContent='';if(!load)return;banner.textContent='Carregando '+b.textContent+'…';s.inert=true;try{await load();if(active===s)banner.textContent='';}catch(e){if(active===s)banner.textContent='Falha ao carregar '+b.textContent+': '+e.message+'. Tente reabrir ou recarregar a página.';}finally{s.inert=false;}};s.querySelector('h2').tabIndex=-1;nav.append(b);buttons.set(s,b);if(i===0)b.setAttribute('aria-pressed','true');else{s.hidden=true;b.setAttribute('aria-pressed','false');}});
 $('module-search').oninput=filter;$('module-search-clear').onclick=()=>{$('module-search').value='';filter();$('module-search').focus();};filter();
 $('home-chat').onclick=()=>buttons.get(sections[0]).onclick();
 function update(){const d=getData(),c=getConversation();$('dash-facts').textContent=d.facts.length;$('dash-rules').textContent=d.rules.length;$('dash-turns').textContent=c.turns.length;$('dash-topic').textContent=c.topic||'Sem assunto';}
 const observer=new MutationObserver(()=>{$('core').dataset.state=voiceState($('voice-status').textContent);$('core-status').textContent=$('voice-status').textContent;});
 observer.observe($('voice-status'),{childList:true,subtree:true,characterData:true});
 update();return {update,getProfile:()=>p,async open(id){const s=$(id)?.closest('main > section'),b=buttons.get(s);if(!b)throw Error('Módulo não encontrado');await b.onclick();},onOpen(id,load){const s=$(id)?.closest('main > section');if(!s)throw Error('Seção não encontrada: '+id);loaders.set(s,load);}};
}
