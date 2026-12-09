import {profile,voiceState} from './personality.js';
export function mountDashboard(getData,getConversation){
 const $=id=>document.getElementById(id),key='jarvis-profile-v1';let p=profile();try{p=profile(JSON.parse(localStorage.getItem(key)||'{}'));}catch{}
 $('profile-name').value=p.name;$('profile-tone').value=p.tone;
 $('profile-save').onclick=()=>{p=profile({name:$('profile-name').value,tone:$('profile-tone').value});try{localStorage.setItem(key,JSON.stringify(p));$('profile-status').textContent='Preferências salvas.';}catch{$('profile-status').textContent='Preferências apenas nesta sessão.';}};
 const sections=[...document.querySelectorAll('main > section')];const nav=$('module-nav');
 const groups=['Conversação','Conhecimento','Ferramentas','Laboratórios'];
 const category=[0,1,1,1,1,1,2,2,2,2,2,3,3,3];
 sections.forEach((s,i)=>{s.id='module-'+i;const b=document.createElement('button');b.textContent=s.querySelector('h2').textContent;b.onclick=()=>{sections.forEach(x=>x.hidden=x!==s);for(const x of nav.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));s.querySelector('h2').focus();};s.querySelector('h2').tabIndex=-1;nav.append(b);if(i===0)b.setAttribute('aria-pressed','true');else{s.hidden=true;b.setAttribute('aria-pressed','false');}});
 function update(){const d=getData(),c=getConversation();$('dash-facts').textContent=d.facts.length;$('dash-rules').textContent=d.rules.length;$('dash-turns').textContent=c.turns.length;$('dash-topic').textContent=c.topic||'Sem assunto';}
 const observer=new MutationObserver(()=>{$('core').dataset.state=voiceState($('voice-status').textContent);$('core-status').textContent=$('voice-status').textContent;});
 observer.observe($('voice-status'),{childList:true,subtree:true,characterData:true});
 update();return {update,getProfile:()=>p};
}
