import {activities,activityTopic} from './activity-navigation.js';
import {mountVault} from './conversation-vault-view.js';
import {searchConversations} from './chat-history-search.js';
import {CHAT_KEY,emptyArchive,validateArchive,saveConversation,removeConversation,formatConversation,exportConversation,importConversation} from './chat-archive.js';
export function mountChat(conversation,{onChange,onSwitch=()=>{},onNavigate=()=>{},isBusy=()=>false,hasAttachment=()=>false}={}){
 const $=id=>document.getElementById(id),status=s=>$('chat-save-status').textContent=s;
 let archive=emptyArchive(),id=crypto.randomUUID(),enabled=false,expectedRaw=null,storageValid=true,visibleTurns=30,filter='';
 try{const raw=localStorage.getItem(CHAT_KEY);expectedRaw=raw;if(raw!==null){archive=validateArchive(JSON.parse(raw));enabled=true;const c=archive.chats.find(x=>x.id===archive.active);if(c){id=c.id;conversation.restore(c);$('chat-result').textContent=c.turns.at(-1)?.answer||'';}}}catch(e){storageValid=false;status('Histórico local indisponível; não sobrescrito automaticamente. Exporte a conversa atual e recarregue antes de tentar salvar.');}
 $('chat-save-local').checked=enabled;
 function assertCurrent(){if(!storageValid||localStorage.getItem(CHAT_KEY)!==expectedRaw)throw Error('Histórico alterado em outra aba ou indisponível. Exporte sua conversa e recarregue a página.');}
 function persist(s){assertCurrent();const raw=JSON.stringify(validateArchive(s));localStorage.setItem(CHAT_KEY,raw);expectedRaw=raw;archive=s;}
 function mayLeave(){if($('message').value.trim()&&!confirm('Descartar o rascunho não enviado?'))return false;if(enabled&&!save()&&!confirm('A conversa não foi salva. Exporte-a antes de sair. Continuar e descartar alterações não salvas?'))return false;return true;}
 window.addEventListener('storage',e=>{if(e.key===CHAT_KEY||e.key===null)status('Histórico pode ter mudado em outra aba. Exporte sua conversa e recarregue antes de salvar.');});
 function focusTurn(index){
 if(!Number.isInteger(index)||!conversation.transcript[index])return;
 const needed=conversation.transcript.length-index;
 if(needed>visibleTurns){visibleTurns=needed;render();}
 const message=$('chat-history').querySelector('[data-turn="'+index+'"]');
 if(message){message.scrollIntoView({block:'center'});message.focus({preventScroll:true});}
 }
 async function openChat(targetId,index){
 if(isBusy())return;
 try{
 if(targetId!==id){
 if(!mayLeave())return;
 const target=archive.chats.find(chat=>chat.id===targetId);
 if(!target)throw Error('Conversa não encontrada');
 persist({...archive,active:target.id});visibleTurns=30;onSwitch();id=target.id;
 conversation.restore(target);$('chat-result').textContent=target.turns.at(-1)?.answer||'';
 $('message').value='';onChange();
 }
 await onNavigate();
 if(targetId===id)focusTurn(index);
 }catch(e){status(e.message);}
 }
 function history(){
 const root=$('chat-sessions'),feedback=$('chat-filter-status');
 root.replaceChildren();feedback.textContent='';
 let rows=archive.chats;
 if(filter){
  try{if(enabled)assertCurrent();rows=searchConversations(archive.chats,filter);}
  catch(e){feedback.textContent=e.message;return;}
  feedback.textContent=rows.length?(rows.length===1?'1 conversa encontrada.':rows.length+' conversas encontradas.'):'Nenhuma conversa salva encontrada.';
 }
 for(const c of rows){
  const row=document.createElement('div'),b=document.createElement('button'),del=document.createElement('button');
  b.type=del.type='button';b.textContent=c.title;b.className='chat-session';
  b.setAttribute('aria-pressed',String(id===c.id));b.onclick=()=>openChat(c.id,c.index);
  del.textContent='Excluir';del.setAttribute('aria-label','Excluir '+c.title);
  del.onclick=()=>{
   if(isBusy()||!confirm('Excluir conversa salva?'))return;
   try{
    persist(removeConversation(archive,c.id));
    if(id===c.id){visibleTurns=30;onSwitch();conversation.clear();id=crypto.randomUUID();$('chat-result').textContent='';$('message').value='';onChange();}
    history();
   }catch(e){status(e.message);}
  };
  row.append(b,del);root.append(row);
 }
 }
 $('chat-filter-form').onsubmit=e=>{e.preventDefault();filter=$('chat-filter').value.trim();history();};
 $('chat-filter-clear').onclick=()=>{filter='';$('chat-filter').value='';history();$('chat-filter').focus();};
 function recall(query){
 if(enabled)assertCurrent();
 const current={id,title:archive.chats.find(chat=>chat.id===id)?.title||'Conversa atual',turns:conversation.transcript};
 return searchConversations([current,...archive.chats.filter(chat=>chat.id!==id)],query,4);
 }
 function showRecall(hits,onReview){
 if(!hits.length)return;
 const target=$('chat-next'),list=document.createElement('div');
 list.className='chat-history-matches';
 for(const hit of hits){
  const entry=document.createElement('article'),user=document.createElement('p'),assistant=document.createElement('p'),button=document.createElement('button');
  user.textContent='Você: '+hit.input;
  assistant.textContent='Jarvis na conversa: '+hit.answer;
  button.type='button';button.textContent='Abrir trecho de '+hit.title;
  button.onclick=()=>openChat(hit.id,hit.index);
  entry.append(user,assistant,button);
  if(onReview){
   const review=document.createElement('button');
   review.type='button';review.textContent='Revisar resposta antiga';
   review.onclick=async()=>{
    if(isBusy())return;
    try{
     if(enabled)assertCurrent();
     const turns=hit.id===id?conversation.transcript:archive.chats.find(c=>c.id===hit.id)?.turns;
     if(!turns?.[hit.index])throw Error('Trecho indisponível. Repita a busca.');
     await onReview(turns.slice(Math.max(0,hit.index-29),hit.index+1));
    }catch(e){status(e.message);}
   };
   entry.append(review);
  }
  list.append(entry);
 }
 target.append(list);target.hidden=false;
 $('chat-scroll').scrollTop=$('chat-scroll').scrollHeight;
 }
 let rendered=[];
 const scroll=$('chat-scroll'),field=$('message');
 const resume=document.createElement('button');
 resume.id='chat-resume';resume.type='button';resume.className='sidebar-link';
 resume.textContent='Retomar atividades';
 $('home-chat').after(resume);
 resume.onclick=async()=>{
  if(isBusy())return;
  await onNavigate();
  if(isBusy()||field.value.trim()||hasAttachment()){field.focus();return;}
  field.value='Retomar atividades';
  $('chat').requestSubmit();
 };
 const shortcuts=document.createElement('div');
 shortcuts.className='chat-followups chat-next';
 shortcuts.setAttribute('role','group');
 shortcuts.setAttribute('aria-label','Continuar a conversa');
 $('chat-next').before(shortcuts);
 function suggest(t,previous){
  shortcuts.replaceChildren();
  if(!t)return;
  function offer(label,prompt){
   const button=document.createElement('button');
   button.type='button';button.textContent=label;
   button.onclick=()=>{
    if(isBusy()||conversation.turns.at(-1)!==t)return;
    if(field.value.trim()||hasAttachment()){field.focus();return;}
    field.value=prompt;
    $('chat').requestSubmit();
   };
   shortcuts.append(button);
  }
  if(t.topic===activityTopic){
   for(const row of activities(conversation.transcript))offer(row.label,'Retomar '+row.id);
  }else if(t.topic?.startsWith('Checklist · ')){
   const step=t.answer.match(/Próxima tarefa — (\d+)\./);
   if(step)offer('Concluir '+step[1],'Concluí '+step[1]);
   offer('Encerrar','Encerrar checklist');
  }else if(t.topic==='Orçamento de compras'){
   offer('Ver total','Total');
   offer('Desfazer','Desfazer');
   offer('Refazer','Refazer');
   offer('Encerrar','Encerrar orçamento');
  }else if(t.topic==='Calcular piso'){
   offer('Checklist','Checklist de piso');
  }else if(t.topic==='Conserto · Computador lento'){
   offer('Continua lento','Já fiz isso e continua lento');
   offer('Só no navegador','Só no navegador');
   offer('Checklist','Checklist de computador');
  }else if(t.topic?.startsWith('Trilha · ')){
   if(!t.topic.endsWith(' · 1'))offer('Anterior','Etapa anterior');
   if(!t.answer.includes('Resposta comentada'))offer('Ver resposta','Ver resposta');
   offer(t.topic.endsWith(' · 4')?'Concluir':'Próxima etapa','Próxima etapa');
  }else if(t.topic==='Escolher simulado'){
   for(const [i,line] of t.answer.split('\n').slice(2,13).entries()){
    if(line.startsWith((i+1)+'. '))offer(line.slice(line.indexOf(' ')+1,48),String(i+1));
   }
  }else if(t.topic?.startsWith('Simulado · ')){
   for(const letter of ['A','B','C'])offer(letter,letter);
   offer('Pular','Pular questão');
   offer('Encerrar','Encerrar simulado');
  }else if(t.topic?.startsWith('Resultado do simulado · ')){
   if(t.answer.includes('Para revisar'))offer('Refazer erros','Refazer erros');
   offer('Nova rodada','Nova rodada');
   offer('Trocar matéria','Trocar matéria');
  }else if(t.topic==='Busca de conhecimentos'){
   for(const [i,line] of t.answer.split('\n').slice(2,7).entries()){
    if(line.startsWith((i+1)+'. '))offer('Opção '+(i+1),String(i+1));
   }
   const page=t.answer.match(/Página (\d+) de (\d+)/);
   if(page&&Number(page[1])>1)offer('Voltar','Página anterior');
   if(page&&Number(page[1])<Number(page[2]))offer('Mais opções','Mais opções');
  }else if(t.topic?.startsWith('Estudo · ')){
   offer('Ver exemplo','Ver exemplo');
   offer('Praticar','Me faça uma pergunta');
   offer('Mais simples','Mais simples');
  }else if(t.topic?.startsWith('Prática · ')){
   offer('Dica','Me dê uma dica');
   offer('Gabarito','Mostrar resposta');
   offer('Rever aula','Rever aula');
  }else if(t.topic?.startsWith('Gabarito · ')){
   offer('Rever aula','Rever aula');
  }else if(t.topic==='Como posso ajudar'){
   offer('Construção','Quero construir uma casa');
   offer('Consertos','Consertos');
   offer('Receitas','Receitas');
   offer('Arquivos','Converter arquivos');
  }else if(t.topic==='Planejar a casa'){
   offer('Orçamento','Quanto vou gastar?');
   offer('Checklist','Checklist de casa');
   offer('Documentos','Documentos da obra');
   offer('Etapas','Etapas da obra');
  }else if(t.topic==='Consertos em casa'){
   offer('Torneira','Torneira pingando');
   offer('Pia','Pia entupida');
   offer('Porta','Porta raspando');
  }else if(t.topic==='Conserto · Internet'){
   offer('Só no celular','Só no celular');
   offer('Todos os aparelhos','Em todos os aparelhos');
  }else if(t.topic==='Conserto · Torneira'){
   offer('No bico','No bico');
   offer('Na base','Na base');
   offer('Embaixo da pia','Embaixo da pia');
  }else if(t.topic==='Receitas'){
   offer('Salgado','Receita de panqueca simples');
   offer('Doce','Receita de bolo de cenoura');
   offer('Lanche','Receita de crepioca');
  }else if(t.topic?.startsWith('Receita · ')){
   offer('Lista de compras','Lista de compras');
   offer('O que falta?','O que falta comprar?');
   offer('Preparo','Modo de preparo');
   offer('Outra ideia','Outra receita');
  }else if(t.topic==='Leitura do texto'||t.topic==='Resumo de texto'){
   if(t.answer.startsWith('Trechos selecionados'))offer('Em uma frase','Em uma frase');
   else offer('Resumir','Resuma esse texto');
   offer('Ver prazo','No texto, qual o prazo?');
   offer('Encerrar leitura','Sair da leitura');
  }else if(t.topic==='Cálculo'&&!t.answer.startsWith('Para chegar ao resultado')){
   offer('Mostrar conta','Mostre o cálculo');
  }else if(/^(Hipótese|Como testar|Como aplicar|Exemplo|Cuidados) · /.test(t.answer)){
   if(!t.answer.startsWith('Como aplicar'))offer('Como aplicar','Como resolvo isso?');
   if(!t.answer.startsWith('Como testar'))offer('Como testar','Como testar isso?');
   if(!t.answer.startsWith('Exemplo'))offer('Ver exemplo','Me mostra um exemplo');
  }
  if(/^(?:Resolver · |Checklist · |Calcular piso$|Calcular tinta$|Planejar a casa$|Orçamento de compras$|Cálculo$)/.test(t.topic||'')){
   offer('Conferir resposta','Confira sua resposta');
   if(t.topic!=='Cálculo')offer('O que falta?','O que falta?');
  }
  if(previous?.topic==='Busca de conhecimentos'&&t.topic!=='Busca de conhecimentos'&&/^(?:[1-5]|(?:a |o )?(?:primeir|segund|terceir|quart|quint)[ao])$/i.test(t.input.trim()))offer('Voltar à lista','Voltar à lista');
 }
 const pending=document.createElement('article');
 pending.className='chat-message user-message';
 pending.hidden=true;
 $('chat-working').before(pending);
 function messageRow(role,content,index){
  const row=document.createElement('article'),name=document.createElement('strong'),p=document.createElement('div');
  row.className=role==='Você'?'chat-message user-message':'chat-message assistant-message';
  if(role==='Você'){row.dataset.turn=String(index);row.tabIndex=-1;}
  name.textContent=role;
  p.textContent=content;
  row.append(name,p);
  if(role==='JARVIS'){
   const b=document.createElement('button');
   b.type='button';b.className='chat-copy';b.textContent='Copiar';
   b.onclick=async()=>{
    try{await navigator.clipboard.writeText(content);b.textContent='Copiado';}
    catch{b.textContent='Selecione o texto para copiar';}
   };
   row.append(b);
  }
  return row;
 }
 function render({keepScroll=false}={}){
  const root=$('chat-history'),height=scroll.scrollHeight,top=scroll.scrollTop;
  pending.hidden=true;
  $('chat-welcome').hidden=conversation.turns.length>0;
  const first=Math.max(0,conversation.transcript.length-visibleTurns);
  $('chat-older').hidden=first===0;
  const current=conversation.transcript.slice(first);
  // Reuse the visible rows on append. A switch or import changes object identity.
  const start=rendered.indexOf(current[0]);
  if(start<0||!rendered.slice(start).every((t,i)=>t===current[i])){
   root.replaceChildren();rendered=[];
  }else if(start>0){
   for(let i=0;i<start*2;i++)root.firstElementChild.remove();
   rendered=rendered.slice(start);
  }
  for(let i=rendered.length;i<current.length;i++){
   const t=current[i];
   root.append(messageRow('Você',t.input,first+i),messageRow('JARVIS',t.answer,first+i));
  }
  rendered=current;
  suggest(current.at(-1),current.at(-2));
  scroll.scrollTop=keepScroll?top+scroll.scrollHeight-height:scroll.scrollHeight;
  if(!keepScroll&&root.lastElementChild?.offsetHeight>scroll.clientHeight){
   root.lastElementChild.scrollIntoView({block:'start'});
  }
  if(!isBusy())history();
 }
 $('chat-older').onclick=()=>{visibleTurns+=30;render({keepScroll:true});};
 function save(){if(!enabled||!conversation.turns.length)return true;try{persist(saveConversation(archive,{id,turns:conversation.transcript,topic:conversation.topic,at:new Date().toISOString()}));status('Conversa salva somente neste navegador.');history();return true;}catch(e){status('Não salva: '+e.message+'. Exclua conversas antigas ou exporte.');return false;}}
 $('chat-save-local').onchange=()=>{if(isBusy()){$('chat-save-local').checked=enabled;return;}if($('chat-save-local').checked){if(!confirm('Salvar mensagens neste navegador? Não inclua senhas ou tokens. O histórico não entra no backup geral.')){$('chat-save-local').checked=false;return;}try{persist(archive);enabled=true;save();history();}catch(e){enabled=false;$('chat-save-local').checked=false;status(e.message);}}else{if(!confirm('Desativar e apagar todas as conversas do histórico ativo? As cópias no arquivo IndexedDB são separadas.')){$('chat-save-local').checked=true;return;}try{assertCurrent();localStorage.removeItem(CHAT_KEY);expectedRaw=null;archive=emptyArchive();enabled=false;history();status('Histórico persistente desativado. Conversa atual apenas na sessão.');}catch(e){$('chat-save-local').checked=enabled;status(e.message);}}};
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
 for(const b of document.querySelectorAll('[data-chat-prompt]'))b.onclick=()=>{if(!isBusy()){if(!field.value.trim())field.value=b.dataset.chatPrompt;field.focus();}};
 mountVault({getActive:()=>({id,title:conversation.transcript[0]?.input.trim().slice(0,80)||'Conversa',turns:conversation.transcript,topic:conversation.topic,at:new Date().toISOString()}),getSaved:()=>{if(enabled)assertCurrent();return archive.chats;},download,isBusy,async restore(snapshot,index){
 if(isBusy()||!mayLeave())return false;
 const restored={...snapshot,id:crypto.randomUUID(),at:new Date().toISOString()};
 if(enabled)persist(saveConversation(archive,restored));
 visibleTurns=30;onSwitch();id=restored.id;conversation.restore(restored);$('message').value='';$('chat-result').textContent=restored.turns.at(-1)?.answer||'';onChange();await onNavigate();focusTurn(index);return true;
 }});
 function setBusy(v,input=''){
  for(const b of shortcuts.children)b.disabled=v;
  resume.disabled=v;
  $('chat-send').disabled=v;
  $('chat-clear').disabled=v;
  $('chat-save-local').disabled=v;
  $('chat-working').hidden=!v;
  $('chat-history').setAttribute('aria-busy',String(v));
  pending.hidden=!v||!input;
  pending.textContent=v?input:'';
  if(v&&input){
   $('chat-welcome').hidden=true;
   scroll.scrollTop=scroll.scrollHeight;
  }
 }
 render();
 function offerFile({name,type,content}){
  const owner=conversation.turns.at(-1),button=document.createElement('button');
  button.type='button';button.textContent='Baixar '+name;
  button.onclick=()=>{
   if(!isBusy()&&conversation.turns.at(-1)===owner)download(content,type+';charset=utf-8',name);
  };
  shortcuts.append(button);
 }
 return {render,save,recall,showRecall,setBusy,offerFile};
}
