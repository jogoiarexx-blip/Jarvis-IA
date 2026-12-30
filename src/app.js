import {conversationRequest,safetyNotice} from './conversation-requests.js';
import {navigateActivity} from './activity-navigation.js';
import {schoolMath} from './school-math.js';
import {readingChat} from './reading-chat.js';
import {measureChat} from './measure-chat.js';
import {chatHelp,summarizeInput} from './conversation-text.js';
import {conversationMath} from './conversation-math.js';
import {guideChat,personalChat,followupMode,studyMenu,studyChoice} from './conversation-guide.js';
import {parseVideoChat,requestVideoDownload} from './video-download.js';
import {fileLane,gameLane} from './chat-lanes.js';
import {applyChatTrace,listChatTraces} from './experience-traces.js';
import {classifyChatToolCommand} from './chat-tool-commands.js';
import {mountLocalGeneration} from './local-generation-view.js';
import {generationRequest} from './local-generation.js';
import {mountLearningGaps} from './learning-gaps-view.js';
import {historySearchRequest,summarizeHistoryMatches} from './chat-history-search.js';
import {dialogueSequence} from './dialogue-sequence.js';
import {unsafeAction} from './portuguese.js';
import {basicDialogue,dialogueFollowup,dialogueCorrection,voiceCommand,preferenceRequest} from './local-dialogue.js';
import {socialIntent,socialReply,lastMeaningfulTurn} from './social-dialogue.js';
import {mountWorkspace} from './workspace-view.js';
import {dailyPlan,dailyCombined,localWeather} from './daily.js';
import {conversationalRoute,keywords,retrieveFacts} from './chat-conversation.js';
import {mountReviewedReplies} from './chat-replies-view.js';
import {correctionTurn,followupPrefix,teachingDraft} from './review-context.js';
import {neuralSuggestion,correctionRequest,questionFrame} from './chat-replies.js';
import {mountAttachments} from './chat-attachments-view.js?v=anexos-20261230';
import {mountChat} from './chat-view.js';
import {createLazyRegistry} from './runtime-cache.js';
import {assess} from './cognition.js';
import {mountCognition} from './cognition-view.js';
import {mountAudit} from './audit-view.js';
import {audit,critique} from './audit.js';
import {mountPerformance} from './performance-view.js';
import {mountDashboard} from './dashboard.js';
import {styleReply} from './personality.js';
import {mountParticles} from './particles.js';
import {mountVoice} from './voice-view.js';
import {mountProgram} from './program-view.js';
import {mountSkills} from './skills-view.js';
import {mountDocuments} from './documents-view.js';
import {mountSemantic} from './semantic-view.js';
import {mountTasks} from './task-view.js';
import {Conversation} from './context.js';
import {renderGraph,missingText} from './graph-view.js';
import {infer,explain} from './core.js';
import {validate,merge} from './memory.js';
const $=id=>document.getElementById(id), key='jarvis-memory-v1';
let data={facts:[],rules:[]};
const conversation=new Conversation();
const modules=createLazyRegistry();
const dashboard=mountDashboard(()=>data,()=>conversation);
const semantic=mountSemantic(()=>data);
const documents=mountDocuments(k=>commit(merge(data,validate(k))));
const status=s=>$('result').textContent=s;
try{const raw=localStorage.getItem(key);if(raw)data=validate(JSON.parse(raw));}catch{status('Memória anterior inválida ou indisponível.');}
function commit(next){const valid=validate(next);localStorage.setItem(key,JSON.stringify(valid));data=valid;render();status('Conhecimento salvo.');}
function run(fn){try{fn();}catch(e){status('Operação não concluída: '+e.message);}}
function render(){
 dashboard.update();
 semantic.query();
 renderGraph($('graph'),data,$('graph-filter').value);
 const root=$('memory');root.replaceChildren();
 for(const kind of ['facts','rules'])data[kind].forEach((item,i)=>{
 const row=document.createElement('div'),label=document.createElement('span');
 label.textContent=kind==='facts'?item:item.premises.join(' + ')+' → '+item.conclusion;row.append(label,' ');
 for(const action of ['Editar','Excluir']){const b=document.createElement('button');b.textContent=action;b.onclick=()=>run(()=>{
 const next=JSON.parse(JSON.stringify(data));
 if(action==='Excluir'){if(!confirm('Excluir conhecimento?'))return;next[kind].splice(i,1);}
 else if(kind==='facts'){const v=prompt('Fato',item);if(v===null)return;next.facts[i]=v;}
 else{const p=prompt('Condições separadas por vírgula',item.premises.join(', '));if(p===null)return;const c=prompt('Conclusão',item.conclusion);if(c===null)return;next.rules[i]={premises:p.split(','),conclusion:c};}
 commit(next);});row.append(b);}root.append(row);
 });$('count').textContent=data.facts.length+' fatos · '+data.rules.length+' regras';
}
$('teach').onsubmit=e=>{e.preventDefault();run(()=>{commit(merge(data,{facts:[$('fact').value],rules:[]}));e.target.reset();});};
$('rules').onsubmit=e=>{e.preventDefault();run(()=>{commit(merge(data,{facts:[],rules:[{premises:$('premises').value.split(','),conclusion:$('conclusion').value}]}));e.target.reset();});};
$('ask').onsubmit=e=>{e.preventDefault();run(()=>status(audit(data,$('goal').value).status==='conflict'?critique(data,$('goal').value):explain(infer(data.facts,data.rules),$('goal').value)+missingText(data,$('goal').value)+'\n'+critique(data,$('goal').value)));};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='jarvis-memory.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('import').onchange=async e=>{const file=e.target.files[0];try{if(!file)return;if(file.size>2000000)throw Error('Arquivo excede 2 MB.');const incoming=validate(JSON.parse(await file.text()));commit(merge(data,incoming));}catch(err){status('Importação recusada: '+err.message);}finally{e.target.value='';}};
$('graph-filter').oninput=()=>renderGraph($('graph'),data,$('graph-filter').value);
let chatBusy=false, pendingVideoDownload=null;
let routine={city:'',tasks:[]};try{const p=JSON.parse(localStorage.getItem('jarvis-daily-v1')||'{}');routine={city:typeof p.city==='string'?p.city.slice(0,100):'',tasks:Array.isArray(p.tasks)?p.tasks.filter(x=>typeof x==='string').slice(0,30):[]};}catch{}
$('daily-city').value=routine.city;$('daily-tasks').value=routine.tasks.join('\n');$('daily-save').onclick=()=>{try{const p={city:$('daily-city').value.trim().slice(0,100),tasks:$('daily-tasks').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30)};localStorage.setItem('jarvis-daily-v1',JSON.stringify(p));routine=p;$('daily-status').textContent='Rotina salva. A cidade será enviada ao Open-Meteo ao consultar o clima.';}catch(e){$('daily-status').textContent=e.message;}};
const chatUI=mountChat(conversation,{hasAttachment:()=>chatFiles.hasFile(),onChange:showConversation,onNavigate:()=>dashboard.open("message"),onSwitch:()=>{pendingVideoDownload=null;clearNext();programmingPanel?.reset();reviewedReplies.clearReview();voiceUI?.stop();chatFiles.reset();localGeneration.resetContext();},isBusy:()=>chatBusy});
let voiceUI;
const reviewedReplies=mountReviewedReplies({conversation,isBusy:()=>chatBusy});
const learningGaps=mountLearningGaps({prepareCorrection:reviewedReplies.prepareCorrection,isBusy:()=>chatBusy});
const localGeneration=mountLocalGeneration();
let javaGamePanel,webDesktopPanel,nativeGamePanel,developmentPanel,programmingPanel,modularPanel,repairPanel,polyPanel,technicalPanel;
async function openJavaGame(){javaGamePanel??=(await import('./java-game-view.js')).mountJavaGame();javaGamePanel.prepare();}
function clearNext(){const root=$('chat-next');root.replaceChildren();root.hidden=true;}
function nextModule(id,label,prepare=null){const root=$('chat-next'),b=document.createElement('button');root.replaceChildren();b.type='button';b.textContent=label;b.onclick=async()=>{try{if(prepare)await prepare();await dashboard.open(id);}catch(e){root.append(document.createTextNode(e.message));}};root.append(b);root.hidden=false;}
const chatFiles=mountAttachments({async onRoadmap(roadmap){const {draftGddTracking}=await import('./gdd-understanding.js');const draft=draftGddTracking(roadmap);const {readPlan}=await import('./dynamic-plan.js');if(readPlan(localStorage))throw Error('Já existe um plano local. Exporte e arquive antes de preparar outro.');await modules.get('dynamic-create');if(!confirm('Preencher o editor de planejamento com o roadmap proposto? Revise critérios e referências no relatório original. Nenhuma tarefa será executada.'))return;if(readPlan(localStorage))throw Error('Já existe um plano local.');$('dynamic-goal').value=draft.goal;$('dynamic-revision').value=draft.revision;$('dynamic-tasks').value=draft.draft;await dashboard.open('dynamic-create');},isBusy:()=>chatBusy,setBusy(v){chatBusy=v;chatUI.setBusy(v);chatFiles.setBusy(v);if(v)voiceUI?.beforeSend();voiceUI?.refresh();},onAnswer(input,answer){$('chat-result').textContent=answer;conversation.remember(input,{kind:'tool'},answer);showConversation();chatUI.save();voiceUI?.onReply(answer);}});
function showConversation(){dashboard.update();$('chat-topic').textContent='Assunto: '+(conversation.topic||'nenhum');chatUI.render();}
$('chat').onsubmit=async e=>{e.preventDefault();if(chatBusy)return;
 const out=$('chat-result'),field=$('message'),input=field.value;
 if(!input.trim()&&!chatFiles.hasFile()){field.focus();return;}
 chatBusy=true;
 // Keep a draft typed while a slow tool is working, including on failure.
 field.value='';
 function finishInput(){
  // Avoid resetting the textarea or its caret while the next message is being written.
  if(!field.value)e.target.reset();
 }
 chatUI.setBusy(true,input);chatFiles.setBusy(true);clearNext();voiceUI?.beforeSend();try{
 const alert=safetyNotice(input);
 if(alert){pendingVideoDownload=null;chatFiles.resetResult();reply(alert.text,alert.topic);return;}
 if(chatFiles.hasFile()){pendingVideoDownload=null;out.textContent=await chatFiles.prepare(input);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 chatFiles.resetResult();
 const draft=teachingDraft(input,conversation.turns);
 if(draft){
  if(draft.error){reply(draft.error);return;}
  nextModule('message','Revisar proposta',()=>reviewedReplies.reviewDraft(draft));
  reply('Preparei uma proposta para “'+draft.question+'”. Abra a revisão e confirme para salvar no navegador. Nenhuma correção foi salva ainda.');
  return;
 }
 function deliverActivity(result){
  pendingVideoDownload=null;
  reply(result.text,result.topic);
  if(result.file)chatUI.offerFile(result.file);
  if(result.csv)chatUI.offerFile({name:result.topic==='Orçamento de compras'?'orcamento.csv':'lista-de-compras.csv',content:result.csv,type:'text/csv'});
 }
 const request=await conversationRequest(input);
 if(request){
  if(request.memory)nextModule('long-save','Gerenciar memórias');
  deliverActivity(request);return;
 }
 const resumed=await navigateActivity(input,conversation.transcript);
 if(resumed){deliverActivity(resumed);return;}
 const summary=schoolMath(input)||measureChat(input,conversation.turns)||readingChat(input,conversation.turns)||summarizeInput(input,lastMeaningfulTurn(conversation.turns),conversation.turns);
 if(summary){pendingVideoDownload=null;reply(summary.text,summary.topic);return;}
 const videoRequest=parseVideoChat(input,pendingVideoDownload);
 pendingVideoDownload=videoRequest?.pending??null;
 if(videoRequest){
  if(videoRequest.message){out.textContent=videoRequest.message;}
  else{
   out.textContent='Baixando em '+videoRequest.format.toUpperCase()+' e convertendo. Aguarde; isso pode levar alguns minutos.';
   try{out.textContent=await requestVideoDownload(videoRequest.url,videoRequest.format);}
   catch(error){out.textContent=error.message;}
  }
  conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;
 }
 if(/^\s*(?:jarvis[, ]+)?(?:responder com conhecimento|gerar resposta com fontes|responder com mem[oó]ria)\s*:/i.test(input)){
  const {ragRequest,retrieveKnowledge,retrieveMemory,formatRetrieved}=await import('./knowledge-rag.js');
  const req=ragRequest(input);
  if(!req){reply('Informe uma pergunta de até 500 caracteres depois dos dois pontos.');return;}
  if(req.mode==='memory'){
   try{
    const {readLongMemory}=await import('./long-memory.js'),{REPLY_KEY,validateReplies}=await import('./chat-replies.js');
    const result=retrieveMemory(req.query,{notes:readLongMemory(localStorage).notes,replies:validateReplies(JSON.parse(localStorage.getItem(REPLY_KEY)||'[]')),facts:data.facts});
    reply(formatRetrieved(result,{memory:true}));
   }catch(e){reply('Não foi possível consultar a memória local: '+e.message);}
   return;
  }
  const result=retrieveKnowledge(req.query,{topic:conversation.topic,turns:conversation.turns});
  let generated=null,unavailable=false;
  if(req.mode==='generate'&&result.evidence.length){
   if(localGeneration.ready){try{generated=await localGeneration.generateGrounded(req.query,result.evidence);}catch{unavailable=true;}}
   else unavailable=true;
  }
  reply(formatRetrieved(result,{generated,unavailable}),result.topic);
  return;
 }
 if(input.length<=140&&(/\b(?:quiz|simulado|praticar|teste de conhecimentos)\b/i.test(input)||/^(?:Simulado · |Escolher simulado|Resultado do simulado · )/.test(lastMeaningfulTurn(conversation.turns)?.topic||''))){
  const {quizChat}=await import('./quiz-chat.js');
  const test=quizChat(input,conversation.transcript);
  if(test){reply(test.text,test.topic);return;}
 }
 const chatKind=socialIntent(input);
 if(['greeting','thanks','ack','presence','bye','apology'].includes(chatKind)){
  reply(socialReply(chatKind,dashboard.getProfile(),conversation.turns).text);return;
 }
 if(input.length<=450&&!reviewedReplies.match(input)){
  const [{checklist},{everydayChat},{learningChat}]=await Promise.all([
   import('./action-checklist.js'),import('./everyday-chat.js'),import('./learning-chat.js')
  ]);
  const active=lastMeaningfulTurn(conversation.turns)?.topic||'';
  const review=/^(?:(?:por favor|jarvis)[, ]+)?(?:confira|confere|verifique|verifica|revise|recalcule)(?: (?:sua resposta|a resposta|o resultado|a conta|essa conta|esse c[aá]lculo|o c[aá]lculo))?[.?!]*$/i.test(input.trim());
  const missing=/^(?:o que|oq|quanto) (?:ainda )?falta(?: (?:para|pra) (?:calcular|saber|fechar) (?:o )?(?:total|valor|or[cç]amento))?[.?!]*$/i.test(input.trim());
  if(review||missing&&/^(?:Calcular piso|Calcular tinta|Planejar a casa|Orçamento de compras|Resolver · |Checklist · )/.test(active)){
   const {reviewAnswer}=await import('./answer-review.js');
   deliverActivity(reviewAnswer(input,conversation.transcript));return;
  }
  const plan=checklist(input,conversation.transcript);
  if(plan){deliverActivity(plan);return;}
  if(active.startsWith('Resolver · ')||/\b(?:etapas|viagem|viajar|viajo|percorrer|rodar|gasolina|combust[ií]vel|etanol|diesel|comprar|compra|p[aá]ginas?|quest[oõ]es|quest[aã]o|aulas?|exerc[ií]cios?|estudos|problema|racioc[ií]nio contextual)\b/i.test(input)){
   const {contextualPlan}=await import('./contextual-plan.js');
   const solution=contextualPlan(input,conversation.transcript);
   if(solution){deliverActivity(solution);return;}
  }
  const daily=await learningChat(input,conversation.turns)||everydayChat(input,conversation.transcript);
  if(daily){deliverActivity(daily);return;}
 }
 const quick=chatHelp(input)||personalChat(input,conversation.turns,dashboard.getProfile())||conversationMath(input,conversation.turns);
 if(quick){reply(quick.text,quick.topic);return;}
 const recent=lastMeaningfulTurn(conversation.turns);
 if(input.length<=155&&(recent?.topic==='Comparação de aulas'||/^\s*(?:(?:jarvis|jarves)[, ]+)?(?:e )?(?:qual (?:[eé] )?(?:a )?diferen[cç]a entre|compare|comparar)\b/i.test(input))){
  const {relatedQuestion}=await import('./study-advisor.js');
  const pair=relatedQuestion(input,recent);
  if(pair){showStudyResult(pair);return;}
 }
 const choice=studyChoice(input,recent);
 if(choice){
  const {lessonSearchReply}=await import('./lesson-search.js');
  const lesson=lessonSearchReply('Buscar aula sobre '+choice);
  if(lesson?.topic){reply(lesson.text,lesson.topic);return;}
 }
 // Keep the existing dialogue after a game performance diagnosis, without loading unrelated tools.
 if(!recent?.sequence&&/\b(?:jogo|game)\b/i.test(input)&&!reviewedReplies.match(input)&&!reviewedReplies.context(input,conversation.turns)){
  const guide=guideChat(input,recent);
  if(guide?.topic==='Desempenho do jogo'){reply(guide.text,guide.topic);return;}
 }
 const {practicalChat}=await import('./practical-chat.js');
 const practical=await practicalChat(input,conversation.turns);
 if(practical){
  reply(practical.text,practical.topic);
  if(practical.card){
   const {showCard}=await import('./time-card.js');
   const root=$('chat-next'),button=document.createElement('button');
   button.type='button';button.textContent='Editar cartão de ponto';
   button.onclick=()=>showCard(practical.card);
   root.replaceChildren(button);root.hidden=false;
  }
  return;
 }
 const toolCommand=classifyChatToolCommand(input);
 if(toolCommand==='java'){
  await openJavaGame();reply(applyChatTrace(localStorage,input,'painel','Criador de jogos Java aberto. Escolha exploração, sobrevivência, corrida ou plataforma; revise e baixe o projeto ZIP. O ZIP inclui script Windows e link para compilação externa; o navegador não gera EXE diretamente.'));return;
 }
 if(toolCommand==='web-desktop'){
  webDesktopPanel??=(await import('./web-desktop-view.js')).mountWebDesktop();webDesktopPanel.prepare();reply(applyChatTrace(localStorage,input,'painel','Build Engine web desktop aberto. Consulte o piloto Carga Pesada ou prepare seu próprio build Windows com o script local.'));return;
 }
 if(toolCommand==='native'){
 nativeGamePanel??=(await import('./native-game-view.js')).mountNativeGame();nativeGamePanel.prepare();reply(applyChatTrace(localStorage,input,'painel','Criador C++ nativo aberto. Configure, revise e exporte fontes; compile externamente para Windows x64.'));return;
 }
 if(toolCommand==='development'){
 developmentPanel??=(await import('./development-engine-view.js')).mountDevelopmentEngine();developmentPanel.prepare();reply(applyChatTrace(localStorage,input,'painel','Build Engine supervisionado aberto. Cole o GDD, escolha o destino, revise o plano e exporte o protótipo. Logs e revisão GameForge ficam no painel.'));return;
 }
 if(toolCommand==='programming'){
  const {programmingRequest}=await import('./programming-planner.js');
  const {describeScope}=await import('./programming-scope.js');
  const request=programmingRequest(input);
  programmingPanel??=(await import('./programming-planner-view.js')).mountProgrammingPlanner(async draft=>{
   const {readPlan,formatTaskDraft}=await import('./dynamic-plan.js');
   await modules.get('dynamic-create');
   if(readPlan(localStorage))throw Error('Já existe um plano aprovado. O rascunho não alterou esse plano.');
   if(!confirm('Preencher o planejamento dinâmico com '+draft.tasks.length+' etapas? Isso substitui o texto em edição. Você ainda poderá revisar antes de aprovar.'))return;
   if(readPlan(localStorage))throw Error('O plano mudou em outra aba. Revise antes de continuar.');
   $('dynamic-scope').value='geral';
   $('dynamic-goal').value=draft.goal;
   $('dynamic-revision').value='';
   $('dynamic-tasks').value=formatTaskDraft(draft.tasks);
   if($('jarvis-sidebar').inert===false&&document.body.classList.contains('drawer-open'))$('sidebar-toggle').click();
   await dashboard.open('dynamic-create');
  });
  try{
   const draft=programmingPanel.prepare(request.text,request.append);
   const text=draft?describeScope(draft,true):'Planejador de programação aberto. Cole o pedido para analisar requisitos, restrições e critérios de teste.';
   reply(applyChatTrace(localStorage,input,'painel',text));
  }catch(error){reply(error.message);}
  nextModule('message','Revisar plano de programação',()=>programmingPanel.reveal());
  return;
 }
 if(toolCommand==='modular'){
 modularPanel??=(await import('./modular-game-view.js')).mountModularGame();modularPanel.prepare();reply(applyChatTrace(localStorage,input,'painel','Gerador modular aberto. Selecione sistemas e revise dependências; exporte fontes e testes de uma arena 2D.'));return;
 }
 if(toolCommand==='repair'){
 repairPanel??=(await import('./repair-cycle-view.js')).mountRepairCycle();repairPanel.prepare();reply(applyChatTrace(localStorage,input,'painel','Autocorreção supervisionada aberta. Cole o código, revise a proposta e valide a cópia. JSON admite teste de contrato; JavaScript não é executado no painel.'));return;
 }
 if(toolCommand==='poly'){
 const lang=/rust/i.test(input)?'rust':/c#/i.test(input)?'csharp':/python/i.test(input)?'python':null;
 polyPanel??=(await import('./poly-game-view.js')).mountPolyGame();polyPanel.prepare(lang);reply(applyChatTrace(localStorage,input,'painel','Gerador Rust, C# e Python aberto. Protótipo de coleta no console, com fontes e testes; build Windows externo.'));return;
 }
 const technicalQuery=input.trim().match(/^(?:jarvis[, ]+)?mem[oó]ria t[eé]cnica(?:\s*:\s*([^\r\n;]{1,300}))?[.!?]?$/i);
 if(technicalQuery){const {readTechnicalMemory,recallTechnical,formatTechnical}=await import('./technical-experience.js');try{technicalPanel??=(await import('./technical-experience-view.js')).mountTechnicalExperience();technicalPanel.prepare(technicalQuery[1]||'todos');reply(technicalQuery[1]?formatTechnical(recallTechnical(readTechnicalMemory(localStorage),technicalQuery[1])):'Memória técnica aberta: sete receitas de laboratório e experiências locais de JSON revisadas.');}catch(e){reply('Memória técnica: '+e.message);}return;}
 const generative=generationRequest(input);
 if(/^\s*(?:jarvis[, ]+)?(?:(?:importar|abrir|continuar|analisar|importe|abra|continue|analise) (?:o |um |meu )?(?:projeto|jogo)(?: em)? zip|(?:planejar funcionalidade|adicionar painel|adicionar carreira|adicionar missoes|adicionar missões) (?:ao|no|para o) jogo|otimizar jogo existente|auditar desempenho do jogo|(?:anali[sz](?:e|ar)|revi(?:se|sar)|auditar|corrija|corrigir|conserte|consertar) (?:o )?(?:c[oó]digo d[eo] )?(?:meu |um )?jogo(?: existente)?)[.!?\s]*$/i.test(input)){out.textContent='Auditoria de otimização preparada. Selecione um projeto ZIP, pasta, arquivos ou cole um trecho JavaScript. Clique em Auditar jogo. Em ZIPs com HTML, use Planejar uma funcionalidade para adicionar um painel ou uma carreira. Confira os alertas por linha. Use Preparar correções para revisar, validar e baixar um ZIP dos arquivos alterados. Nenhuma alteração será aplicada automaticamente.';nextModule('gameopt-run','Abrir otimização de jogos',async()=>{(await modules.get('gameopt-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(generative){try{reply(await localGeneration.generate(generative.prompt));}catch(e){reply('Modo generativo indisponível: '+e.message+' Use o modo normal ou carregue o modelo no painel de conversa.');}return;}
 const studioTurns=conversation.turns.filter(t=>t.topic!=='retomada');
 if(/\b(?:jogo|game|gdd)\b/i.test(input)||/^(?:jarvis[, ]+)?(?:crie|criar|gere|gerar|fa[cç]a|fazer|monte|montar|quero|vamos|pode|desenvolv[ae]|continue|continuar|retomar|editar|melhorar|reabrir|abrir|abra|est[uú]dio)\b/i.test(input.trim())||conversation.topic==='criação de jogo'||lastMeaningfulTurn(studioTurns)?.topic?.endsWith('do estúdio')){
  const {studioIntent,describeStudio,openStudio}=await import('./studio/chat.js');
  const intent=studioIntent(input,lastMeaningfulTurn(studioTurns));
  const {proposalTopic,refine}=await import('./studio/refine.js');
  const request=intent?describeStudio(intent):refine(input,studioTurns);
  if(request){
   reply(request.text,request.mode==='new'?'criação de jogo':proposalTopic(request.mode));
   const root=$('chat-next'),button=document.createElement('button');
   button.type='button';button.textContent=request.label;button.id='openStudioProposal';
   button.onclick=()=>{try{openStudio(request);}catch(e){root.replaceChildren(button,document.createTextNode(e.message));}};
   root.replaceChildren(button);root.hidden=false;
   return;
  }
 }
 if(toolCommand==='adaptive'){out.textContent=applyChatTrace(localStorage,input,'painel','Aprendizado adaptativo preparado. Informe correções e exemplos separados de validação; treine uma candidata sem substituir a rede atual.');nextModule('adaptive-plan','Abrir aprendizado adaptativo',async()=>{(await modules.get('adaptive-plan')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='multifile'){out.textContent=applyChatTrace(localStorage,input,'painel','Análise conjunta preparada. Abra o painel, selecione os arquivos e informe projeto, revisão e pergunta. Revise o plano antes de executar.');nextModule('multifile-plan','Abrir análise multimodal',async()=>{(await modules.get('multifile-plan')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='emulation'){const emu=input.match(/^\s*(?:jarvis[, ]+)?(?:diagnosticar recomp|emula[cç][aã]o)(?:\s*:\s*(.{1,500}))?\s*$/i);out.textContent=applyChatTrace(localStorage,input,'painel','Diagnóstico de emulação preparado. Consulte os tópicos técnicos ou informe revisão, cenário e log para classificar evidências; nenhuma causa é confirmada automaticamente.');nextModule('emu-diagnostic-run','Abrir diagnóstico de emulação',async()=>{(await modules.get('emu-diagnostic-run')).prepare(emu?.[1]||'');});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='openbot'){out.textContent=applyChatTrace(localStorage,input,'painel','Prepare uma tarefa para o agente externo. Informe revisão, arquivos e critérios. O Jarvis exporta o prompt/JSON e revisa o retorno, sem executar ou enviar automaticamente.');nextModule('openbot-plan','Abrir integração Open Bot',async()=>{(await modules.get('openbot-plan')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='campaign'){out.textContent=applyChatTrace(localStorage,input,'painel','Campanha preparada. Configure fases, dificuldade e semente, revise e gere mapas e missões com conectividade validada.');nextModule('campaign-plan','Abrir gerador de campanhas',async()=>{(await modules.get('campaign-plan')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='world3d'){out.textContent=applyChatTrace(localStorage,input,'painel','Protótipo 3D preparado. Configure mapa, cristais, qualidade e semente; revise antes de gerar.');nextModule('world3d-plan','Abrir criador de mundos 3D',async()=>{(await modules.get('world3d-plan')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='arena2d'){out.textContent=applyChatTrace(localStorage,input,'painel','Arena 2D preparada. Configure ondas, inimigos, dificuldade, vida e semente; revise o plano antes de gerar.');nextModule('arena2d-plan','Abrir criador de arenas 2D',async()=>{(await modules.get('arena2d-plan')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='gdd'){out.textContent=applyChatTrace(localStorage,input,'painel','Análise de GDD preparada. Cole ou carregue o documento, revise os trechos e selecione os requisitos para um rascunho de desenvolvimento.');nextModule('gdd-deep-run','Abrir interpretação de GDDs',async()=>{(await modules.get('gdd-deep-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='isolated'){out.textContent=applyChatTrace(localStorage,input,'painel','Ambiente de testes preparado. Abra o painel, informe uma função numérica ou booleana e os casos esperados. Nenhuma execução foi autorizada.');nextModule('isolated-run','Abrir ambiente de testes',async()=>{(await modules.get('isolated-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='correction'){out.textContent=applyChatTrace(localStorage,input,'painel','Carregue os módulos JavaScript e clique em Diagnosticar arquivos. Ao validar mudanças, o Jarvis compara as importações e sugere ajustes para possíveis renomeações. Nenhum arquivo é alterado.');nextModule('correction-run','Abrir correções de múltiplos arquivos',async()=>{(await modules.get('correction-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='component'){out.textContent=applyChatTrace(localStorage,input,'painel','Geração preparada. Escolha um modelo, nome, caminho e parâmetro. O código será validado sintaticamente; nenhuma alteração será aplicada ao projeto.');nextModule('component-run','Abrir geração de componentes',async()=>{(await modules.get('component-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='architecture'){out.textContent=applyChatTrace(localStorage,input,'painel','Mapeamento preparado. Selecione arquivos ou pasta JavaScript no painel; nenhum código será executado.');nextModule('architecture-run','Abrir mapa de arquitetura',async()=>{(await modules.get('architecture-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(toolCommand==='ast'){out.textContent=applyChatTrace(localStorage,input,'painel','Análise sintática preparada. Abra o painel e forneça código JavaScript. Nenhum código será executado.');nextModule('ast-run','Abrir análise AST',async()=>{(await modules.get('ast-run')).prepare();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}

 const autonomyRequest=input.match(/^\s*(?:jarvis[, ]+)?autonomia\s*:\s*(.{1,100})$/i);
 if(autonomyRequest){const goal=autonomyRequest[1].trim();out.textContent='Objetivo preparado: '+goal+'\nSelecione o projeto ativo, missão e arquivo quando necessário. Revise e autorize o plano de análise. Nenhuma ação executada.';nextModule('supervise-plan','Abrir autonomia supervisionada',async()=>{(await modules.get('supervise-plan')).prepare(goal);});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}

 const dynamicRequest=input.match(/^\s*(?:jarvis[, ]+)?planejamento din[aâ]mico\s*:\s*(.{1,500})$/i);
 if(dynamicRequest){const goal=dynamicRequest[1].trim();out.textContent='Objetivo preparado: '+goal+'\nAbra o planejamento dinâmico para revisar tarefas, dependências e prioridades. Nenhuma execução foi autorizada.';nextModule('dynamic-create','Abrir planejamento dinâmico',async()=>{(await modules.get('dynamic-create')).prepare(goal);});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*(?:jarvis[, ]+)?andamento do plano(?: do projeto)?[.!?\s]*$/i.test(input)){const m=await import('./dynamic-plan.js'),p=m.readPlan(localStorage);let project=null;const scoped=/do projeto/i.test(input);if(scoped){const v=await import('./project-memory.js');project=v.validateProjects(JSON.parse(localStorage.getItem(v.PROJECT_KEY)||JSON.stringify(v.emptyProjects()))).active;if(!project)throw Error('Selecione um projeto ativo');}out.textContent=m.formatPlan(p?.project===project?p:null);nextModule('dynamic-create','Abrir planejamento',async()=>{$('dynamic-scope').value=scoped?'projeto':'geral';(await modules.get('dynamic-create')).refresh();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}

 if(/^\s*(?:jarvis[, ]+)?comparar solu[cç][oõ]es\s*:/i.test(input)){
 const m=await import('./solution-comparison.js'),req=m.comparisonRequest(input);if(req){out.textContent='Comparação preparada para: '+req.problem+'\nInforme de duas a seis alternativas, compatibilidade, evidências, notas e pesos no painel. Não inventarei medições.';nextModule('compare-run','Abrir comparação de soluções',async()=>{(await modules.get('compare-run')).prepare(req.problem);});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 }

 if(/^\s*(?:jarvis[, ]+)?investigar(?: do projeto)?\s*:/i.test(input)){
 const m=await import('./investigation.js'),req=m.investigationRequest(input);if(req){const r=m.investigate(req),prior=m.priorExperiences(localStorage,req.scope,req.problem);out.textContent=m.formatInvestigation(r,prior);nextModule('investigate-run','Abrir investigação',async()=>{$('investigate-scope').value=req.scope;$('investigate-category').value=req.symptom;$('investigate-problem').value=req.problem;$('investigate-revision').value='';(await modules.get('investigate-run')).refresh();});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 }

 const advancedRequest=input.match(/^\s*(?:jarvis[, ]+)?l[oó]gica( do projeto)?\s*:\s*(.+)$/i);
 if(advancedRequest){const m=await import('./advanced-logic.js'),scope=advancedRequest[1]?'projeto':'geral',goal=advancedRequest[2].trim();out.textContent=m.formatLogic(m.reasonAdvanced(m.logicContext(localStorage,data,scope),goal));nextModule('logic-run','Abrir raciocínio lógico',()=>{$('logic-scope').value=scope;$('logic-goal').value=goal;$('logic-rules').value='';$('logic-assumptions').value='';$('logic-revision').value='';$('logic-result').textContent='';$('logic-detail').textContent='';});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}

 if(/^\s*(?:jarvis[, ]+)?revisar conhecimentos(?: do projeto)?[.!?\s]*$/i.test(input)){
 const m=await import('./knowledge-review.js'),scope=/do projeto/i.test(input)?'projeto':'geral';out.textContent=m.formatReview(m.auditKnowledge(m.readReviewContext(localStorage),scope),m.readReviews(localStorage));nextModule('review-run','Abrir revisão de conhecimentos',()=>{$('review-scope').value=scope;});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;
 }
 if(/^\s*(?:jarvis[, ]+)?(?:o que (?:podemos|dever[ií]amos) tentar|qual tentativa voc[eê] recomenda|o que recomenda testar)\b/i.test(input)){
 const m=await import('./experience-recommendations.js'),req=m.recommendationRequest(input);
 if(req){out.textContent=m.queryRecommendations(localStorage,req.scope,req.query);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 }
 if(/^\s*(?:jarvis[, ]+)?(?:o que (?:j[aá] )?tentamos|quais (?:foram as )?tentativas|o que aprendemos com os testes)\b/i.test(input)){
 const m=await import('./experience-retrieval.js'),req=m.experienceRequest(input);
 if(req){out.textContent=m.queryExperience(localStorage,req.scope,req.query);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 }
 if(/^\s*(?:jarvis[, ]+)?experi[eê]ncias do chat[.!?\s]*$/i.test(input)){out.textContent=listChatTraces(localStorage);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*(?:jarvis[, ]+)?(?:experi[eê]ncias|li[cç][oõ]es)(?:\s|:)/i.test(input)){
 const m=await import('./lessons.js'),req=m.lessonRequest(input);
 if(req){const v=await import('./lessons-view.js'),project=v.lessonProject(localStorage,req.project);out.textContent=m.formatLessons(m.recallLessons(m.readLessons(localStorage),project,req.query));conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 }
 if(/^\s*(?:jarvis[, ]+)?associa[cç][oõ]es(?:\s|:)/i.test(input)){
 const m=await import('./knowledge-links.js'),req=m.associationRequest(input);
 if(req){const answer=m.formatAssociations(m.exploreAssociations(m.readAssociationContext(localStorage,req.scope),req.query));out.textContent=answer;conversation.remember(input,{kind:'tool'},answer);showConversation();finishInput();return;}
 }
 if(/^\s*(?:jarvis[, ]+)?mem[oó]ria(?:\s|:)/i.test(input)){
 const {answerMemory}=await import('./chat-lanes.js');
 const memoryAnswer=await answerMemory(input,{storage:localStorage,turns:conversation.turns});
 if(memoryAnswer){out.textContent=applyChatTrace(localStorage,input,'memória',memoryAnswer);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 }
 function reply(text,topic=null,sequence=null){
 out.textContent=text;
 conversation.remember(input,{kind:topic?'knowledge':'tool',goal:topic,sequence},text);
 showConversation();finishInput();
 }
 if(/^\s*(?:jarvis[, ]+)?(?:o que falta aprender|quais (?:são|sao) suas lacunas|escola de aprendizado cont[ií]nuo)[.!?\s]*$/i.test(input)){reply(learningGaps.report());return;}
 if(correctionRequest(input)){
 const previous=correctionTurn(conversation.turns);
 if(!previous){reply('Não encontrei uma pergunta anterior com assunto claro. Escreva a pergunta completa antes de corrigir.');return;}
 nextModule('message','Revisar e ensinar resposta',()=>{reviewedReplies.prepareCorrection(previous);});
 reply('Preparei a pergunta anterior para revisão. Abra o editor, escreva a resposta correta e confirme o salvamento. Ainda não aprendi nem alterei a memória.');return;
 }
 if(/(?:\bpasso\s+a\s+passo\b|\bem\s+etapas\b|^\s*(?:(?:jarvis|jarves)[, ]+)?antes\b)/i.test(input)){
  const {lessonSteps}=await import('./lesson-steps.js');
  const result=lessonSteps(input);
  if(result){reply(result.text,result.topic);return;}
 }
 const historyQuery=historySearchRequest(input);
 if(historyQuery){
 const hits=chatUI.recall(historyQuery);
 reply(summarizeHistoryMatches(hits.length));
 chatUI.showRecall(hits,async turns=>{
  await dashboard.open('message');
  reviewedReplies.prepareCorrection(correctionTurn(turns),true);
 });
 return;
 }
 function showReviewed(result,topic){
  reply(styleReply('Sobre '+topic+'\n\n'+result.text,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer}),topic);
  if(result.conflict||result.repeated)nextModule('message',result.conflict?'Comparar correções':'Ver resposta e fontes',()=>reviewedReplies.compare(result.question));
 }
 if(followupPrefix(input)){
  const context=reviewedReplies.context(input,conversation.turns);
  if(context){showReviewed(context,lastMeaningfulTurn(conversation.turns).topic);return;}
 }
 const voice=voiceCommand(input);
 if(voice==='mute'){voiceUI?.mute();reply('A leitura em voz alta foi desativada. Podemos continuar por texto.');return;}
 if(voice==='repeat'){
 const last=conversation.turns.at(-1)?.answer;
 if(!last)reply('Ainda não há uma resposta para ler.');
 else if(voiceUI?.repeat(last))reply(last);
 else reply('A leitura em voz alta está indisponível. Última resposta:\n'+last);
 return;
 }
 const preference=preferenceRequest(input);
 if(preference){
 const {responsePreference,setResponsePreference}=await import('./long-memory.js');
 const current=responsePreference(localStorage);
 if(preference.kind==='recall'){reply(current?'Você prefere respostas '+current+'.':'Você ainda não salvou uma preferência de tamanho para as respostas.');return;}
 if(preference.kind==='remove'){
 if(!current){reply('Não há preferência de tamanho salva.');return;}
 setResponsePreference(localStorage,null);reply('Apaguei sua preferência de tamanho das respostas.');return;
 }
 if(!confirm('Salvar a preferência por respostas '+preference.value+' neste navegador?')){reply('A preferência anterior foi mantida.');return;}
 setResponsePreference(localStorage,preference.value);reply('Salvei sua preferência por respostas '+preference.value+'.');return;
 }
 if(/^\s*(?:(?:jarvis|jarves)[, ]+)?(?:buscar|procurar|pesquisar)\s/i.test(input)){
  const {lessonSearchReply}=await import('./lesson-search.js');
  const result=lessonSearchReply(input);
  if(result?.text.startsWith('Não encontrei')){
   const query=input.trim().replace(/^(?:(?:jarvis|jarves)[, ]+)?(?:buscar|buscar por|procurar|pesquisar) (?:aulas?|li[cç][oõ]es|li[cç][aã]o)(?: sobre| de)? /i,'');
   const {studyAnswer}=await import('./study-service.js');
   const better=await studyAnswer(query,null,true);
   if(better){showStudyResult(better);return;}
  }
  if(result){showStudyResult({...result,options:result.choices});return;}
 }
 if(/(?:fps|textura|par[aâ]metros)/i.test(input)&&input.length<=180&&/\d/.test(input)){
  const {studyCalculation}=await import('./study-calculations.js');
  const computed=studyCalculation(input);
  if(computed){reply(computed.text,computed.topic);return;}
 }
 const previousTurn=recent;
 if(/^\s*(?:jarvis[, ]+)?(?:treinar (?:a )?busca neural|abrir (?:a )?rede de conhecimento|ensinar pergunta|painel de conhecimento)[.!?\s]*$/i.test(input)){
  reply('Abra a rede de conhecimento para testar uma pergunta, ensinar uma associação ou treinar a busca no navegador.');
  nextModule('study-lab','Abrir rede de conhecimento',()=>modules.get('intent-status'));
  return;
 }
 function showStudyResult(result){
  reply(result.text,result.topic);
  if(!result.options?.length)return;
  const root=$('chat-next');root.replaceChildren();
  for(const title of result.options){
   const b=document.createElement('button');
   b.type='button';b.textContent=title;
   b.onclick=()=>{
    if(chatBusy)return;
    if($('message').value.trim()||chatFiles.hasFile()){ $('message').focus();return; }
    $('message').value='Buscar aula sobre '+title;
    $('chat').requestSubmit();
   };
   root.append(b);
  }
  root.hidden=false;
  root.scrollIntoView({block:'nearest'});
 }
 const studyStart=studyMenu(input);
 if(studyStart){showStudyResult(studyStart);return;}
 if(/^\s*(?:(?:jarvis|jarves)[, ]+)?(?:busca neural|pesquisa neural|estudar|quero estudar|assuntos relacionados|compare|comparar|(?:qual )?(?:a )?diferen[cç]a entre)\b/i.test(input)){
  const {studyAnswer}=await import('./study-service.js');
  const result=await studyAnswer(input,previousTurn);
  if(result){showStudyResult(result);return;}
 }
 const activeTurn=previousTurn?.topic===conversation.topic?previousTurn:null;
 const guide=guideChat(input,activeTurn);
 if(guide&&!reviewedReplies.match(input)&&!reviewedReplies.context(input,conversation.turns)){
  reply(guide.text,guide.topic);return;
 }
 if(activeTurn&&!activeTurn.sequence&&followupMode(input)){
  const {directStudy}=await import('./conversation-search.js');
  const simpler=directStudy(input,activeTurn);
  if(simpler){reply(simpler.text,simpler.topic);return;}
 }
 if(activeTurn&&!activeTurn.sequence&&input.length<=155&&/^\s*(?:e )?(?:como |qual |quais |o que |me |um exemplo|exemplo|tem algum exemplo|pode dar um exemplo)/i.test(input)&&!reviewedReplies.match(input)){
  const {relatedQuestion}=await import('./study-advisor.js');
  const follow=relatedQuestion(input,activeTurn);
  if(follow){reply(follow.text,follow.topic);return;}
 }
 const guided=await dialogueSequence(input,previousTurn?.sequence);
 if(guided){reply(guided.text,guided.topic,guided.sequence);return;}
 if(input.length<=140&&!previousTurn?.sequence&&/\b(?:continua|continue|continuar|proxima|próxima|proximo|próximo|prox|procima|melhor|mais|aplico|aplicar|uso|usar|implemento|implementar|exemplo|exerc[ií]cio|dica|praticar|confiro|conferir|verifico|verificar|resposta|acertei|em|no|na)\b/i.test(input)){
  const {lessonFollowup}=await import('./lesson-followup.js');
  const result=lessonFollowup(input,conversation);
  if(result){reply(result.text,result.topic);return;}
 }
 const social=chatKind;
 if(social){const reply=socialReply(social,dashboard.getProfile(),conversation.turns);if(reply){out.textContent=reply.text;conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}}
 const simple=basicDialogue(input);
 if(simple?.kind==='calculation'){reply(simple.text);return;}
 const previousTopic=previousTurn?.topic;
 const followup=previousTopic&&previousTopic===conversation.topic&&await dialogueFollowup(input,previousTopic);
 if(followup){reply(followup.text,followup.topic);return;}
 const correction=previousTopic&&await dialogueCorrection(input);
 if(correction){reply(correction.text,correction.topic);return;}
 const previous=conversation.turns.at(-1)?.input||'';const daily=dailyPlan(input,dailyPlan(previous));if(daily.length){let weather='';if(daily.some(k=>['greeting','weather'].includes(k))&&routine.city)try{weather=await localWeather(routine.city);}catch{weather='Clima indisponível no momento.';}out.textContent=dailyCombined(daily,{name:dashboard.getProfile().name,tasks:routine.tasks,weather});conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 const gameJob=gameLane(input);
 if(gameJob){out.textContent=applyChatTrace(localStorage,input,'protótipo',(await modules.get(gameJob.module)).prepareFromChat());nextModule(gameJob.module,gameJob.label);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*(?:o que voc[eê] pode fazer|como funciona|ajuda|quais s[aã]o suas capacidades)[?!\.\s]*$/i.test(input)){out.textContent='Posso consultar fatos e regras, pesquisar conhecimentos de projetos, preparar auditorias de código, analisar arquivos e organizar missões de agentes. Use projeto: desempenho, raciocínio: candidato a teste de lod, agentes: desempenho, tarefa: converter para webp ou gameforge: analisar. Para estudar, experimente “Passo a passo de LOD até KTX2” e diga “continua”. Para mudar de linguagem, tente “Buscar aula sobre game loop Java” e depois “E em Rust?”. Para comparar medições, escreva “Antes 30 FPS e 800 draw calls, depois 45 FPS e 400 draw calls”. Trabalho com regras e dados locais e posso errar.';conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*gameforge\s*:/i.test(input)){out.textContent=(await modules.get('forge-file')).prepareFromChat();nextModule('forge-file','Abrir integração GameForge');conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*agentes?\s*:/i.test(input)){out.textContent=(await modules.get('agent-mission')).prepareFromChat(input.replace(/^\s*agentes?\s*:/i,'').trim());nextModule('agent-mission','Abrir missão');conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*racioc[ií]nio\s*:/i.test(input)){out.textContent=(await modules.get('reason-goal')).query(input.replace(/^\s*racioc[ií]nio\s*:/i,'').trim());conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 if(/^\s*projeto\s*:/i.test(input)){out.textContent=(await modules.get('project-select')).query(input.replace(/^\s*projeto\s*:/i,'').trim());conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 const fileJob=fileLane(input);
 if(fileJob){out.textContent=applyChatTrace(localStorage,input,'arquivos',(await modules.get(fileJob.module)).prepareFromChat(fileJob.command));nextModule(fileJob.module,fileJob.label);conversation.remember(input,{kind:'tool'},out.textContent);showConversation();finishInput();return;}
 // CP54: assemble evidence from bounded, typed sources. Project retrieval is opt-in by question.
 async function contextualAnswer(query,{mode='normal',projectRequested=false}={}){
 const {composeContextual}=await import('./response-composer.js'),{searchTechnical}=await import('./technical-library.js');
 if(mode==='normal'){try{const {responsePreference}=await import('./long-memory.js');if(responsePreference(localStorage)==='curtas')mode='brief';}catch{}}
 const q=keywords(query).join(' '),facts=retrieveFacts(data,query,5);let observations='',project=null;
 if(q&&localStorage.getItem('jarvis-multimodal-v1'))try{observations=(await modules.get('multi-modality')).suggest(q);}catch{}
 if(projectRequested){const {PROJECT_KEY,emptyProjects,validateProjects,retrieveProject}=await import('./project-memory.js');const s=validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects()))),p=s.projects.find(x=>x.id===s.active);if(p)project={name:p.name,rows:retrieveProject(s,p.id,query,{limit:3})};}
 const {searchBorrowed}=await import('./borrowed-knowledge.js');
 const technical=[...searchBorrowed(query),...searchTechnical(query)];let related='';
 if(!technical.length&&mode!=='sources'&&localStorage.getItem('jarvis-embedding-suggestions-v1')==='true'){try{const {approximateTechnical,formatRelated}=await import('./word-embeddings.js');related=formatRelated(approximateTechnical(query));}catch{}}
 const result=composeContextual(query,{mode,technical,related,facts,memoryFacts:data.facts,documents:q?documents.matches(q):[],multimodal:observations,reviewed:reviewedReplies.exact(input),project,projectRequested});
 if(!projectRequested){
  learningGaps.observe(input,result);
  if(!result.sources.length&&result.review.status!=='conflict'&&input.length<=500&&!unsafeAction(input)&&!/[;:\r\n]/.test(input)){
   nextModule('message','Ensinar uma resposta',()=>reviewedReplies.prepareCorrection({input}));
  }
 }
 return result.text;
 }
 // CP2: recover context only from recorded knowledge turns in this chat.
 const {continuityRequest}=await import('./conversation-continuity.js');
 const continuity=continuityRequest(input,{turns:conversation.turns,topic:conversation.topic});
 if(continuity){
 if(continuity.kind==='query'){
 const answer=await contextualAnswer(continuity.query,{mode:continuity.mode});
 reply(styleReply((continuity.resume?'Retomando o assunto anterior:\n\n':'')+answer,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer}),continuity.query);
 }else if(continuity.kind==='clarify'){
 out.textContent=continuity.text;conversation.remember(input,{kind:'clarify'},out.textContent);showConversation();finishInput();
 }else reply(continuity.text);
 return;
 }
 // Conversational layer: explicit symbolic teaching/query wins; draft actions remain review-only.
 let intent=conversation.resolve(input);
 if(['unknown','query','clarify'].includes(intent.kind)){
 // Follow-up only when the immediately preceding turn was a knowledge interaction.
 if(/^(?:jarvis[, ]+)?(?:resum|seja breve|mais curto|em poucas palavras|como (?:aplicar|usar|utilizar|coloco)|na pr[aá]tica|me d[eê] um exemplo|quais|e os limites|de onde|mostre as fontes)/i.test(input.trim())){
 const {contextualRequest,isContextualFollowup}=await import('./response-composer.js'),last=lastMeaningfulTurn(conversation.turns);
 let wasKnowledge=false;
 if(last&&conversation.topic){const prior=conversationalRoute(last.input,{topic:conversation.topic});wasKnowledge=prior.kind==='knowledge'||(isContextualFollowup(last.input)&&/^(?:Resposta|Resultado da análise|Vamos lá)?[^]*?(?:Resumo de |Aplicação prática: |Limites de |Fontes sobre )/.test(last.answer)&&last.answer.includes('Informações recuperadas localmente'));
 if(!wasKnowledge&&last.answer.includes('Informações recuperadas localmente')){const {schoolQuestion}=await import('./question-school.js');wasKnowledge=!!schoolQuestion(last.input);}
 if(!wasKnowledge){const {parseComplexQuestion}=await import('./complex-question.js');wasKnowledge=!!parseComplexQuestion(last.input);}
 if(!wasKnowledge){const previous=contextualRequest(last.input,{topic:conversation.topic,lastInput:last.input,wasKnowledge:true});wasKnowledge=!!previous?.query&&last.answer.includes('Informações recuperadas localmente');}}
 const request=contextualRequest(input,{topic:conversation.topic,lastInput:last?.input||'',wasKnowledge});
 if(request){out.textContent=styleReply(request.clarify||await contextualAnswer(request.query,{mode:request.mode,projectRequested:request.project}),dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer});conversation.remember(input,request.clarify?{kind:'clarify'}:{kind:'knowledge',goal:request.query},out.textContent);showConversation();finishInput();return;}
 }

 const first=conversationalRoute(input,{topic:conversation.topic});
 const eligibleReview=['knowledge','none'].includes(first.kind)&&intent.kind!=='clarify'&&!unsafeAction(input)&&!/[;:\r\n]/.test(input)
  &&(input.trim().endsWith('?')||!!questionFrame(input)||/^\s*(?:oq|o que|qual|quem|como|quanto)\b/i.test(input));
 const memoryMatch=eligibleReview&&reviewedReplies.context(input,conversation.turns);
 if(memoryMatch){
  const topic=simple?.topic||first.query||memoryMatch.subject;
  showReviewed(memoryMatch,topic);return;
 }
 const reviewed=eligibleReview&&!followupPrefix(input)&&reviewedReplies.match(input);
 if(reviewed){
 const topic=simple?.topic||first.query||questionFrame(input)?.subject||input.trim();
 reply(styleReply('Sobre '+topic+'\n\n'+reviewed,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer}),topic);
 return;
 }
 if(simple){reply(simple.text,simple.topic);return;}
 if(['none','knowledge'].includes(first.kind)){
 const {answerCurriculum}=await import('./chat-lanes.js');
 const lesson=await answerCurriculum(input);
 if(lesson){reply(applyChatTrace(localStorage,input,'aula',lesson.text),lesson.topic);return;}
 }

 if(['none','knowledge'].includes(first.kind)){
 const {parseLanguageQuestion,answerLanguageQuestion}=await import('./language-question.js');
 const language=answerLanguageQuestion(parseLanguageQuestion(input));
 if(language){reply(styleReply(language.text,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer}),language.topic);return;}
 }
 const complexCandidate=/\b(?:compare|diferen[cç]a|como|por qu[eê]|porque|causa|causas|explique|explica|o que|oq|o q|melhor|compara[cç][aã]o)\b/i.test(input);
 if(complexCandidate){const {parseComplexQuestion,answerComplexQuestion}=await import('./complex-question.js');const complex=parseComplexQuestion(input);if(complex){const result=answerComplexQuestion(complex,{localLookup:q=>retrieveFacts(data,q,2).map(x=>x.text+' ['+x.source+']').join('; ')});if(result){out.textContent=styleReply(result.text,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer});conversation.remember(input,{kind:'knowledge',goal:result.topic},out.textContent);showConversation();finishInput();return;}}}

 if(['none','knowledge'].includes(first.kind)){
 const {parseReasoningSchool,answerReasoningSchool}=await import('./reasoning-school.js');const reasoning=answerReasoningSchool(parseReasoningSchool(input));
 if(reasoning){out.textContent=styleReply(reasoning.text,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer});conversation.remember(input,{kind:'knowledge',goal:reasoning.topic},out.textContent);showConversation();finishInput();return;}
 }
 if(['none','knowledge'].includes(first.kind)){
 if(intent.kind!=='clarify'&&/^\s*(?:(?:jarvis|jarves)[, ]+)?(?:como|por que|me explica|quero aprender|quero entender|me ensina|me ensine)\s/i.test(input)){
  const {lessonSearchReply}=await import('./lesson-search.js');
  const result=lessonSearchReply(input);
  if(result){showStudyResult({...result,options:result.choices});return;}
 }
 if(intent.kind!=='clarify'&&input.length<=260){
  const query=first.query||input;
  const natural=/^\s*(?:(?:jarvis|jarves)[, ]+)?(?:como|por que|porque|me explica|quero aprender|quero entender|o que [eé]|oq [eé]|aula sobre|me ensine sobre)\s/i.test(input);
  const {searchTechnical}=await import('./technical-library.js');
  const {searchBorrowed}=await import('./borrowed-knowledge.js');
  const preserve=(first.kind==='knowledge'&&searchTechnical(query).length)||searchBorrowed(query).length||retrieveFacts(data,query,1).length;
  if(!preserve){
   const {directStudy}=await import('./conversation-search.js');
   const direct=directStudy(input,activeTurn);
   if(direct){reply(direct.text,direct.topic);return;}
   if(intent.kind==='unknown'||natural||input.trim().endsWith('?')){
    const {diagnoseStudy}=await import('./study-advisor.js');
    const diagnosis=diagnoseStudy(input);
    if(diagnosis){showStudyResult(diagnosis);return;}
   }
   if(natural){
    const {studyAnswer}=await import('./study-service.js');
    const suggestion=await studyAnswer(input,previousTurn);
    if(suggestion){showStudyResult(suggestion);return;}
   }
  }
 }
 const {schoolQuestion}=await import('./question-school.js'),school=schoolQuestion(input);
 if(school&&(school.mode!=='normal'||first.kind==='none')){out.textContent=styleReply(await contextualAnswer(school.query,{mode:school.mode}),dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer});conversation.remember(input,{kind:'knowledge',goal:school.query},out.textContent);showConversation();finishInput();return;}
 }
 let route=first;
 if(first.kind==='none'&&(intent.kind==='unknown'||(intent.kind==='query'&&/\?\s*$/.test(input)&&! /^(?:é verdade que|e verdade que|consulte|verifique se|por que|porque|como sabe que|voc[eê] sabe se)\s/i.test(input.trim())))){const {parseWorkflow}=await import('./workflow.js');route=conversationalRoute(input,{topic:conversation.topic,parseWorkflow});}
 let answer=null,remember={kind:'tool'};
 if(route.kind==='identity')answer='Sou JARVIS, seu assistente digital independente. Uso memória, regras, redes neurais de classificação e ferramentas locais para ajudar com projetos. Ainda não sou um modelo generativo de linguagem livre.';
 else if(route.kind==='help')answer='Posso conversar sobre conhecimentos registrados, consultar a memória do seu projeto, preparar auditorias, converter arquivos e organizar missões. Diga, por exemplo, “analise meu jogo”, “quero melhorar o FPS do jogo” ou “o que você sabe sobre LOD?”.';
 else if(route.kind==='clarify')answer=route.answer;
 else if(route.kind==='recall'){const saved=reviewedReplies.recall(route.query);answer=saved?'Recuperei respostas revisadas por você, sem verificá-las externamente:\n'+saved:'Ainda não há correções relacionadas a esse assunto. Você pode ensinar uma resposta em Ensinar e corrigir respostas.';remember={kind:'knowledge',goal:route.query};}
 else if(route.kind==='teach')intent={kind:'fact',fact:route.fact};
 else if(route.kind==='knowledge'){answer=await contextualAnswer(route.query);remember={kind:'knowledge',goal:route.query};}
 else if(route.kind==='project'){const {PROJECT_KEY,emptyProjects,validateProjects,projectSummary,retrieveProject,formatProjectMatches}=await import('./project-memory.js');const s=validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));const p=s.projects.find(x=>x.id===s.active);if(!p){answer='Selecione um projeto ativo para consultar sua memória.';nextModule('project-select','Selecionar projeto');}else{const q=route.query;if(!q){const summary=projectSummary(s,p.id);answer='Projeto ativo: '+p.name+'\nRegistros ativos: '+summary.activeRecords+'\nSituações: '+Object.entries(summary.byState).map(([k,v])=>k+': '+v).join('; ')+'\nDivergências a revisar: '+summary.conflicts.length;}else{answer='Projeto ativo: '+p.name+'\n'+(formatProjectMatches(retrieveProject(s,p.id,q,{limit:4}))||'Nenhum registro correspondente.')+'\nRegistros locais; não são verificação externa.';}nextModule('project-select','Abrir memória do projeto');}}
 else if(route.kind==='reason'){answer=(await modules.get('reason-goal')).query(route.query);nextModule('reason-goal','Abrir raciocínio e evidências');}
 else if(route.kind==='draft'){const m=await modules.get(route.module);answer=m.prepareFromChat(route.command);if(route.module==='agent-mission'&&route.mission&&answer.startsWith('Objetivo preparado')){$('agent-mission').value=route.mission;answer=route.mission==='performance'?'Preparei uma investigação de desempenho. Selecione o projeto e o arquivo, revise a missão e autorize. Não alterei nenhum código.':'Preparei uma auditoria do projeto. Selecione o ZIP ou código e revise o plano. Nada foi executado.';}nextModule(route.module,'Abrir tarefa preparada');}
 if(answer===null&&route.kind==='none'&&intent.kind==='unknown'&&input.length<=500&&/\b(?:arquivo|arquivos|imagem|foto|documento|pdf|zip|asset|assets|c[oó]digo|script|scripts|modelo|malha|v[ií]deo|[aá]udio|planilha|textura|texturas|glb|gltf|webp|png|jpeg|csv|xlsx|docx|txt|pptx|wav)\b/i.test(input)&&(localStorage.getItem('jarvis-intent-v1')||localStorage.getItem('jarvis-intent-v2')||localStorage.getItem('jarvis-intent-deep-v1'))){
 try{const neural=await modules.get('intent-status'),suggestion=neuralSuggestion(input,neural.resolve(input));if(suggestion){answer='Minha rede neural sugere a intenção “'+suggestion.label+'”. A previsão pode estar errada. Se for isso que você quer, abra a ferramenta, confira o arquivo e revise o plano. Nada foi executado.';nextModule('tool-command','Revisar sugestão neural',async()=>{const m=await modules.get('tool-command');const message=m.prepareFromChat(suggestion.command);if(!message.startsWith('Comando preparado'))throw Error(message);});}}catch{}
 }
 if(answer!==null){out.textContent=styleReply(answer,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer});conversation.remember(input,remember,out.textContent);showConversation();finishInput();return;}
 }
 
 if(intent.kind==='fact'||intent.kind==='rule'){
 const next=intent.kind==='fact'?{facts:[intent.fact],rules:[]}:{facts:[],rules:[{premises:intent.premises,conclusion:intent.conclusion}]};
 if(!confirm('Salvar conhecimento? '+JSON.stringify(next))){if(!field.value)field.value=input;out.textContent='Ensino cancelado.';conversation.remember(input,intent,out.textContent,false);showConversation();return;}
 commit(merge(data,next));out.textContent='Aprendi e salvei o conhecimento.';
 }else if(intent.kind==='query'){const r=assess(data,intent.goal,{answer:()=>conversation.answer(data,intent),related:semantic.suggest,documents:documents.suggest});out.textContent=r.answer+(r.related?'\nConceitos relacionados (não são prova): '+r.related:'')+(r.documents?'\nTrechos relacionados (não são prova):\n'+r.documents:'');}else out.textContent=conversation.answer(data,intent);
 if(intent.kind==='query'){let sources='';try{if(localStorage.getItem('jarvis-multimodal-v1'))sources=(await modules.get('multi-modality')).suggest(intent.goal);}catch{}if(sources)out.textContent+='\n\nObservações multimodais relacionadas (não são prova):\n'+sources;}
 out.textContent=styleReply(out.textContent,dashboard.getProfile(),{previous:conversation.turns.at(-1)?.answer});
 conversation.remember(input,intent,out.textContent);showConversation();finishInput();
 }catch(err){if(!field.value)field.value=input;out.textContent='Não foi possível concluir: '+err.message;conversation.remember(input,{kind:'unknown'},out.textContent,false);showConversation();}finally{chatBusy=false;chatUI.setBusy(false);chatFiles.setBusy(false);chatUI.save();voiceUI?.refresh();voiceUI?.onReply(out.textContent);}};
showConversation();
render();

mountTasks(()=>data);

mountSkills(()=>data);

mountProgram();

let onPulse;
try{onPulse=mountParticles();}catch{}
voiceUI=mountVoice({isBusy:()=>chatBusy,onPulse});
mountWorkspace({dashboard,isBusy:()=>chatBusy});

mountPerformance(()=>modules.stats());

mountAudit(()=>data,commit);

mountCognition(()=>data);

modules.register("gh-token",()=>import('./github-view.js'));
dashboard.onOpen("gh-token",()=>modules.get("gh-token"));
modules.register("neural-train",()=>import('./neural-view.js'));
dashboard.onOpen("neural-train",()=>modules.get("neural-train"));
modules.register("sup-train",()=>import('./supervised-view.js'));
dashboard.onOpen("sup-train",()=>modules.get("sup-train"));
modules.register("rl-train",()=>import('./reinforcement-view.js'));
dashboard.onOpen("rl-train",()=>modules.get("rl-train"));
modules.register("backup-export",()=>import('./backup-view.js').then(m=>m.mountBackup()));
dashboard.onOpen("backup-export",()=>modules.get("backup-export"));
modules.register("files-input",()=>import('./files-view.js').then(m=>m.mountFiles(documents.indexText)));
dashboard.onOpen("files-input",()=>modules.get("files-input"));
modules.register("code-path",()=>import('./code-audit-view.js').then(m=>m.mountCodeAudit(documents.indexText,async (report,source)=>(await modules.get('project-select')).prepareAudit(report,source))));
dashboard.onOpen("code-path",()=>modules.get("code-path"));
modules.register("zip-input",()=>import('./archives-view.js').then(m=>m.mountArchives(documents.indexText)));
dashboard.onOpen("zip-input",()=>modules.get("zip-input"));
modules.register("model-file",()=>import('./models-3d-view.js').then(m=>m.mountModels(documents.indexText)));
dashboard.onOpen("model-file",()=>modules.get("model-file"));
modules.register("conv-files",()=>import('./converters-view.js').then(m=>m.mountConverters()));
dashboard.onOpen("conv-files",()=>modules.get("conv-files"));
modules.register("multi-modality",()=>import('./multimodal-view.js').then(m=>m.mountMultimodal()));
dashboard.onOpen("multi-modality",()=>modules.get("multi-modality"));
modules.register("intent-status",()=>import('./intent-neural-view.js').then(m=>m.mountIntentNeural()));
dashboard.onOpen("intent-status",()=>modules.get("intent-status"));
modules.register("tool-command",()=>Promise.all([import('./tool-router-view.js'),modules.get('multi-modality'),modules.get('intent-status')]).then(([m,multi,neural])=>m.mountToolRouter(documents.indexText,multi.draft,neural.resolve)));
dashboard.onOpen("tool-command",()=>modules.get("tool-command"));

modules.register('flow-command',()=>import('./workflow-view.js').then(m=>m.mountWorkflow()));
dashboard.onOpen('flow-command',()=>modules.get('flow-command'));

modules.register('project-select',()=>import('./project-memory-view.js').then(m=>m.mountProjectMemory()));
dashboard.onOpen('project-select',async()=>{const m=await modules.get('project-select');m.refresh();});

modules.register('reason-goal',()=>import('./project-reasoning-view.js').then(m=>m.mountProjectReasoning()));
dashboard.onOpen('reason-goal',()=>modules.get('reason-goal'));

modules.register('agent-mission',()=>import('./agents-view.js').then(m=>m.mountAgents()));
dashboard.onOpen('agent-mission',async()=>{const m=await modules.get('agent-mission');m.refresh();});

modules.register('forge-file',()=>import('./gameforge-bridge-view.js').then(m=>m.mountGameForgeBridge()));
dashboard.onOpen('forge-file',()=>modules.get('forge-file'));

modules.register('prototype-gdd',()=>import('./prototype-view.js').then(m=>m.mountPrototype()));
dashboard.onOpen('prototype-gdd',()=>modules.get('prototype-gdd'));

modules.register('release-run',()=>import('./release-view.js').then(m=>m.mountRelease()));
dashboard.onOpen('release-run',()=>modules.get('release-run'));

modules.register('technical-query',()=>import('./technical-view.js').then(m=>m.mountTechnical()));
dashboard.onOpen('technical-query',()=>modules.get('technical-query'));

modules.register('context-neural-train',()=>import('./context-neural-view.js').then(m=>m.mountContextLab(()=>conversation)));
dashboard.onOpen('context-neural-train',()=>modules.get('context-neural-train'));

modules.register('attention-train',()=>import('./attention-view.js').then(m=>m.mountAttention()));
dashboard.onOpen('attention-train',()=>modules.get('attention-train'));

modules.register('generalization-run',()=>import('./generalization-view.js').then(m=>m.mountGeneralization()));
dashboard.onOpen('generalization-run',()=>modules.get('generalization-run'));

modules.register('long-save',()=>import('./long-memory-view.js').then(m=>m.mountLongMemory(()=>conversation)));
dashboard.onOpen('long-save',async()=>{const m=await modules.get('long-save');m.refresh();});

modules.register('links-search',()=>import('./knowledge-links-view.js').then(m=>m.mountKnowledgeLinks()));
dashboard.onOpen('links-search',async()=>{const m=await modules.get('links-search');m.refresh();});

modules.register('lesson-search',()=>import('./lessons-view.js').then(m=>m.mountLessons()));
dashboard.onOpen('lesson-search',async()=>{const m=await modules.get('lesson-search');m.refresh();});

modules.register('review-run',()=>import('./knowledge-review-view.js').then(m=>m.mountKnowledgeReview()));
dashboard.onOpen('review-run',async()=>{const m=await modules.get('review-run');m.refresh();});

modules.register('logic-run',()=>import('./advanced-logic-view.js').then(m=>m.mountAdvancedLogic(()=>data)));
dashboard.onOpen('logic-run',()=>modules.get('logic-run'));

modules.register('investigate-run',()=>import('./investigation-view.js').then(m=>m.mountInvestigation()));
dashboard.onOpen('investigate-run',()=>modules.get('investigate-run'));

modules.register('compare-run',()=>import('./solution-comparison-view.js').then(m=>m.mountSolutionComparison()));
dashboard.onOpen('compare-run',()=>modules.get('compare-run'));

modules.register('dynamic-create',()=>import('./dynamic-plan-view.js').then(m=>m.mountDynamicPlan({async onInvestigate(d,category,snapshot){const {readPlan}=await import('./dynamic-plan.js');const {SYMPTOMS}=await import('./investigation.js');if(!SYMPTOMS.includes(category))throw Error('Categoria inválida');const view=await modules.get('investigate-run');if(JSON.stringify(readPlan(localStorage))!==JSON.stringify(snapshot))throw Error('Plano alterado; revise a falha novamente.');if(d.project!==null){const v=await import('./project-memory.js');const active=v.validateProjects(JSON.parse(localStorage.getItem(v.PROJECT_KEY)||JSON.stringify(v.emptyProjects()))).active;if(active!==d.project)throw Error('Selecione o projeto original.');}$('investigate-scope').value=d.scope;$('investigate-category').value=category;$('investigate-problem').value=d.problem;$('investigate-revision').value=d.revision;view.refresh();await dashboard.open('investigate-run');$('investigate-run').click();}})));
dashboard.onOpen('dynamic-create',async()=>{const m=await modules.get('dynamic-create');m.refresh();});

modules.register('supervise-plan',()=>import('./supervised-agents-view.js').then(m=>m.mountSupervision()));
dashboard.onOpen('supervise-plan',()=>modules.get('supervise-plan'));

modules.register('ast-run',()=>import('./ast-analysis-view.js').then(m=>m.mountAstAnalysis()));
dashboard.onOpen('ast-run',()=>modules.get('ast-run'));

modules.register('architecture-run',()=>import('./software-architecture-view.js').then(m=>m.mountSoftwareArchitecture()));
dashboard.onOpen('architecture-run',()=>modules.get('architecture-run'));

modules.register('component-run',()=>import('./component-generation-view.js').then(m=>m.mountComponentGeneration()));
dashboard.onOpen('component-run',()=>modules.get('component-run'));

modules.register('correction-run',()=>import('./multifile-corrections-view.js').then(m=>m.mountMultifileCorrections()));
dashboard.onOpen('correction-run',()=>modules.get('correction-run'));

modules.register('isolated-run',()=>import('./isolated-testing-view.js').then(m=>m.mountIsolatedTesting()));
dashboard.onOpen('isolated-run',()=>modules.get('isolated-run'));

modules.register('gdd-deep-run',()=>import('./gdd-understanding-view.js').then(m=>m.mountGddUnderstanding(async draft=>{await modules.get('dynamic-create');$('dynamic-goal').value=draft.goal;$('dynamic-revision').value=draft.revision;$('dynamic-tasks').value=draft.draft;await dashboard.open('dynamic-create');})));dashboard.onOpen('gdd-deep-run',()=>modules.get('gdd-deep-run'));

modules.register('arena2d-plan',()=>import('./arena2d-view.js').then(m=>m.mountArena2d()));
dashboard.onOpen('arena2d-plan',()=>modules.get('arena2d-plan'));

modules.register('world3d-plan',()=>import('./world3d-view.js').then(m=>m.mountWorld3d()));
dashboard.onOpen('world3d-plan',()=>modules.get('world3d-plan'));

modules.register('campaign-plan',()=>import('./campaign-generation-view.js').then(m=>m.mountCampaign()));
dashboard.onOpen('campaign-plan',()=>modules.get('campaign-plan'));

modules.register('gameopt-run',()=>import('./game-optimization-view.js').then(m=>m.mountGameOptimization()));
dashboard.onOpen('gameopt-run',()=>modules.get('gameopt-run'));

modules.register('openbot-plan',()=>import('./openbot-handoff-view.js').then(m=>m.mountOpenBot()));
dashboard.onOpen('openbot-plan',()=>modules.get('openbot-plan'));

modules.register('emu-diagnostic-run',()=>import('./emulation-diagnostics-view.js').then(m=>m.mountEmulationDiagnostics()));
dashboard.onOpen('emu-diagnostic-run',()=>modules.get('emu-diagnostic-run'));

modules.register('multifile-plan',()=>import('./multifile-analysis-view.js').then(m=>m.mountMultifile()));
dashboard.onOpen('multifile-plan',()=>modules.get('multifile-plan'));

modules.register('adaptive-plan',()=>import('./adaptive-learning-view.js').then(m=>m.mountAdaptive()));
dashboard.onOpen('adaptive-plan',()=>modules.get('adaptive-plan'));
