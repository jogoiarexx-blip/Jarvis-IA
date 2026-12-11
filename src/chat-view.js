import {CHAT_KEY,emptyArchive,validateArchive,saveConversation,removeConversation,formatConversation,exportConversation,importConversation} from './chat-archive.js';
export function mountChat(conversation,{onChange,onSwitch=()=>{},isBusy=()=>false}={}){
 const $=id=>document.getElementById(id),status=s=>$('chat-save-status').textContent=s;
 let archive=emptyArchive(),id=crypto.randomUUID(),enabled=false,expectedRaw=null,storageValid=true,visibleTurns=30;
 try{const raw=localStorage.getItem(CHAT_KEY);expectedRaw=raw;if(raw!==null){archive=validateArchive(JSON.parse(raw));enabled=true;const c=archive.chats.find(x=>x.id===archive.active);if(c){id=c.id;conversation.restore(c);$('chat-result').textContent=c.turns.at(-1)?.answer||'';}}}catch(e){storageValid=false;status('Histórico local indisponível; não sobrescrito automaticamente. Exporte a conversa atual e recarregue antes de tentar salvar.');}
 $('chat-save-local').checked=enabled;
 function assertCurrent(){if(!storageValid||localStorage.getItem(CHAT_KEY)!==expectedRaw)throw Error('Histórico alterado em outra aba ou indisponível. Exporte sua conversa e recarregue a página.');}
 function persist(s){assertCurrent();const raw=JSON.stringify(validateArchive(s));localStorage.setItem(CHAT_KEY,raw);expectedRaw=raw;archive=s;}
 function mayLeave(){if($('message').value.trim()&&!confirm('Descartar o rascunho não enviado?'))return false;if(enabled&&!save()&&!confirm('A conversa não foi salva. Exporte-a antes de sair. Continuar e descartar alterações não salvas?'))return false;return true;}
 window.addEventListener('storage',e=>{if(e.key===CHAT_KEY||e.key===null)status('Histórico pode ter mudado em outra aba. Exporte sua conversa e recarregue antes de salvar.');});
 function history(){const root=$('chat-sessions');root.replaceChildren();for(const c of archive.chats){const row=document.createElement('div'),b=document.createElement('button'),del=document.createElement('button');b.type=del.type='button';b.textContent=c.title;b.className='chat-session';b.setAttribute('aria-pressed',String(id===c.id));b.onclick=()=>{if(isBusy()||id===c.id||!mayLeave())return;try{const target=archive.chats.find(x=>x.id===c.id);if(!target)throw Error('Conversa não encontrada');persist({...archive,active:c.id});visibleTurns=30;onSwitch();id=target.id;conversation.restore(target);$('chat-result').textContent=target.turns.at(-1)?.answer||'';$('message').value='';onChange();}catch(e){status(e.message);}};del.textContent='Excluir';del.setAttribute('aria-label','Excluir '+c.title);del.onclick=()=>{if(isBusy()||!confirm('Excluir conversa salva?'))return;try{persist(removeConversation(archive,c.id));if(id===c.id){visibleTurns=30;onSwitch();conversation.clear();id=crypto.randomUUID();$('chat-result').textContent='';$('message').value='';onChange();}history();}catch(e){status(e.message);}};row.append(b,del);root.append(row);}}
 function render({keepScroll=false}={}){const root=$('chat-history');root.replaceChildren();$('chat-welcome').hidden=conversation.turns.length>0;
 const scroll=$('chat-scroll'),height=scroll.scrollHeight,top=scroll.scrollTop;
 $('chat-older').hidden=conversation.transcript.length<=visibleTurns;
 for(const t of conversation.transcript.slice(-visibleTurns)){for(const [role,content] of [['Você',t.input],['JARVIS',t.answer]]){const row=document.createElement('article'),name=document.createElement('strong'),p=document.createElement('div');row.className=role==='Você'?'chat-message user-message':'chat-message assistant-message';name.textContent=role;p.textContent=content;row.append(name,p);if(role==='JARVIS'){const b=document.createElement('button');b.type='button';b.className='chat-copy';b.textContent='Copiar';b.onclick=async()=>{try{await navigator.clipboard.writeText(content);b.textContent='Copiado';}catch{status('Não foi possível copiar; selecione o texto.');}};row.append(b);}root.append(row);}}
 scroll.scrollTop=keepScroll?top+scroll.scrollHeight-height:scroll.scrollHeight;history();}
 $('chat-older').onclick=()=>{visibleTurns+=30;render({keepScroll:true});};
 function save(){if(!enabled||!conversation.turns.length)return true;try{persist(saveConversation(archive,{id,turns:conversation.transcript,topic:conversation.topic,at:new Date().toISOString()}));status('Conversa salva somente neste navegador.');history();return true;}catch(e){status('Não salva: '+e.message+'. Exclua conversas antigas ou exporte.');return false;}}
 $('chat-save-local').onchange=()=>{if(isBusy()){$('chat-save-local').checked=enabled;return;}if($('chat-save-local').checked){if(!confirm('Salvar mensagens neste navegador? Não inclua senhas ou tokens. O histórico não entra no backup geral.')){$('chat-save-local').checked=false;return;}try{persist(archive);enabled=true;save();history();}catch(e){enabled=false;$('chat-save-local').checked=false;status(e.message);}}else{if(!confirm('Desativar e apagar todas as conversas salvas neste navegador?')){$('chat-save-local').checked=true;return;}try{assertCurrent();localStorage.removeItem(CHAT_KEY);expectedRaw=null;archive=emptyArchive();enabled=false;history();status('Histórico persistente desativado. Conversa atual apenas na sessão.');}catch(e){$('chat-save-local').checked=enabled;status(e.message);}}};
 function download(content,type,name){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $('chat-export').onclick=()=>download(formatConversation(conversation.transcript),'text/plain;charset=utf-8','jarvis-conversa.txt');
 $('chat-export-json').onclick=()=>{
 try{const json=exportConversation({id,turns:conversation.transcript,topic:conversation.topic,at:new Date().toISOString()});download(json,'application/json','jarvis-conversa.json');}
 catch(e){status(e.message);}
 };
 $('chat-import').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file||isBusy())return;
 const originalId=id;
 try{
 if(file.size>12000000)throw Error('Arquivo de conversa acima do limite');
 const restored=importConversation(await file.text(),{id:crypto.randomUUID(),at:new Date().toISOString()});
 if(isBusy()||id!==originalId||!mayLeave())return;
 if(enabled)persist(saveConversation(archive,restored));
 visibleTurns=30;onSwitch();id=restored.id;conversation.restore(restored);$('message').value='';
 $('chat-result').textContent=restored.turns.at(-1).answer;onChange();
 status(enabled?'Conversa importada e salva neste navegador.':'Conversa importada para esta sessão.');
 }catch(e){status('Importação recusada: '+e.message);}
 };
 $('chat-clear').onclick=()=>{if(isBusy()||!mayLeave())return;visibleTurns=30;onSwitch();conversation.clear();id=crypto.randomUUID();$('chat-result').textContent='';$('message').value='';if(enabled)try{persist({...archive,active:null});}catch(e){status(e.message);}onChange();};
 $('message').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!isBusy()){e.preventDefault();$('chat').requestSubmit();}};
 for(const b of document.querySelectorAll('[data-chat-prompt]'))b.onclick=()=>{if(!isBusy()){$('message').value=b.dataset.chatPrompt;$('message').focus();}};
 render();return {render,save,setBusy(v){$('chat-send').disabled=v;$('chat-clear').disabled=v;$('chat-save-local').disabled=v;$('chat-working').hidden=!v;}};
}
