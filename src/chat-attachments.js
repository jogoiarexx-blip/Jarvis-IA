// CP46-F: local attachment plans and approved execution. No imported text is executed.
import {parseWorkflow,compileWorkflow,runWorkflow} from './workflow.js';
import {conversationalRoute} from './chat-conversation.js';
import {inspectInput,validateToolHistory} from './tool-router.js';
import {planMission,runMission} from './agents.js';
import {decodeForge,inspectForge} from './gameforge-bridge.js';
import {proposePatch} from './code-patch.js';
import {validatePatch} from './patch-validation.js';
import {planPrototype,generatePrototype} from './prototype-generator.js';
import {gddRequest,looksLikeGdd,planGddAttachment,executeGddAttachment} from './gdd-chat.js';
import {validateProjects} from './project-memory.js';
import {compressMusicBatch,validateMusicFiles} from './music-compressor.js';
import {conversionWords,extraPlan,convertExtra} from './chat-conversions.js';
import {processImage} from './image-processing.js';
import {CHAT_FILE_LIMIT,attachmentBlock} from './attachment-formats.js';
export {CHAT_FILE_LIMIT};
function requireFile(file){if(!file||typeof file.name!=='string'||!file.name||file.name.length>240||!Number.isSafeInteger(file.size)||file.size<1||file.size>CHAT_FILE_LIMIT)throw Error('Anexe um arquivo de até 32 MiB, não vazio.');}
export function attachmentRequest(input){
 if(typeof input!=='string'||!input.trim()||input.length>1000)throw Error('Informe a tarefa em até 1000 caracteres.');
 const blocked=attachmentBlock(input);
 if(blocked)throw Error(blocked);
 const raw=input.trim().replace(/^jarvis[, ]+/i,'');
 const n=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.!?]+$/,'').trim();
 if(/^(?:(?:por favor|jarvis)[, ]+)?(?:(?:converter|converta)\s+)?(?:reduzir|reduza|diminuir|diminua|compactar|compacte|comprimir|comprima)\s+(?:(?:o\s+)?tamanho\s+d[ao]\s+)?(?:(?:a|o|esta|este)\s+)?(?:musica|audio|arquivo de audio)(?:\s+para\s+(?:radio hits|m4a))?$/.test(n)||/^(?:converter|converta)\s+(?:(?:a|o)\s+)?(?:musica|audio|arquivo de audio)\s+para\s+m4a$/.test(n))return {kind:'music-compress',bitrate:96};
 const reduction=/^(?:(?:por favor|pode|quero|preciso|gostaria de)\s+)*(?:reduzir|reduza|diminuir|diminua|compactar|compacte|comprimir|comprima|otimizar|otimize)\s+(?:(?:o\s+)?tamanho\s+d[ao]\s+)?(?:(?:a|o|esta|este|minha|meu)\s+)?(imagem|foto|figura|arquivo|anexo|musica|audio|arquivo de audio)(?:\s+(?:anexad[ao]|para (?:radio hits|webp|m4a)))?$/.exec(n);
 if(reduction){const subject=reduction[1];if(['imagem','foto','figura'].includes(subject))return {kind:'image-compress'};if(['musica','audio','arquivo de audio'].includes(subject))return {kind:'music-compress',bitrate:96};return {kind:'compress-auto'};}
 const converted=conversionWords(n);
 if(converted){
  const {from,to}=converted;
  if(from==='json'||to==='json')return {kind:'extra',from,to};
  const command=from==='arquivo'?'converter para '+to:'converter '+from+' para '+to;
  return {kind:'workflow',command,parsed:parseWorkflow(command)};
 }
 if(/^(?:criar prototipo|crie um prototipo|gerar prototipo|criar jogo a partir do gdd)$/.test(n))return {kind:'prototype'};
 if(/^(?:propor correcoes|proponha correcoes|proponha correcoes no codigo|corrigir codigo|corrija o codigo|gerar patch|propor patch)$/.test(n))return {kind:'patch'};
 if(/^(?:gameforge\s*:\s*analisar|analise o backup do gameforge|analisar backup gameforge)$/.test(n))return {kind:'forge'};
 const gdd=gddRequest(raw);if(gdd)return gdd;
 const route=conversationalRoute(raw);
 if(['knowledge','project','recall','clarify','identity','help','teach','reason'].includes(route.kind))throw Error('Com anexo, informe uma ação explícita; esta frase parece consulta ou ensino.');
 if(route.kind==='draft'&&route.module==='agent-mission')return {kind:'mission',mission:route.mission,goal:route.command};
 if(/^(?:agentes?\s*:\s*(?:desempenho|auditoria))$/.test(n))return {kind:'mission',mission:n.endsWith('desempenho')?'performance':'audit',goal:n.endsWith('desempenho')?'Investigar desempenho':'Auditoria do projeto'};
 let command=raw.replace(/^(?:tarefa|plano)\s*:\s*/i,'');
 let parsed=parseWorkflow(command);
 if(!parsed.ok){const candidate=conversationalRoute(raw,{parseWorkflow});if(candidate.kind==='draft'&&candidate.module==='flow-command'){command=candidate.command;parsed=parseWorkflow(command);}}
 if(!parsed.ok)throw Error('Não reconheci uma operação de anexo segura. Exemplos: reduzir música, reduzir imagem, converter foto para WebP, extrair texto, auditar código. '+parsed.reason);
 return {kind:'workflow',command,parsed};
}
export async function prepareAttachment(file,input,{history=[],projectState=null,delimiter=';'}={}){
 requireFile(file);if(![';',','].includes(delimiter))throw Error('Separador inválido');
 let request=attachmentRequest(input);const meta={name:file.name,bytes:file.size,lastModified:file.lastModified};
 if(request.kind==='compress-auto'){
 if(/\.(?:mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name))request={kind:'music-compress',bitrate:96};
 else if(/\.(?:png|jpe?g|webp|bmp|gif)$/i.test(file.name))request={kind:'image-compress'};
 else throw Error('Para reduzir tamanho, anexe uma música ou imagem compatível. Para documentos, informe a conversão desejada, como converter para PDF.');
 }
 if(request.kind==='image-compress'){
 const info=await inspectInput(file);if(!['png','jpeg','webp','bmp','gif'].includes(info.type))throw Error('Anexe uma imagem PNG, JPEG, WebP, BMP ou GIF válida.');
 return {request,meta,delimiter,plan:{title:'Reduzir imagem',steps:['Gerar cópia em WebP, qualidade 85%, até 2048 pixels por lado','Mostrar tamanhos e disponibilizar download'],warning:'Transparência pode ser preservada; animações, metadados e detalhes podem ser perdidos. O resultado pode ficar maior. Original preservado.'}};
 }
 if(request.kind==='music-compress'){
 validateMusicFiles([file],request.bitrate);
 return {request,meta,delimiter,plan:{title:'Reduzir música para Radio Hits',steps:['Converter para M4A/AAC estéreo a 96 kbps','Mostrar tamanho e disponibilizar cópia para download'],warning:'O conversor será baixado na primeira utilização. O arquivo original não é alterado. A conversão tem perdas e pode gerar arquivo maior.'}};
 }
 if(request.kind==='contextual-analysis'){
 if(/\.(?:txt|md)$/i.test(file.name)&&file.size<=120000){const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(looksLikeGdd(file.name,raw))request={kind:'gdd',create:false,genre:null};}
 if(request.kind==='contextual-analysis')request={kind:'workflow',command:'analisar arquivo',parsed:parseWorkflow('analisar arquivo')};
 }
 if(request.kind==='gdd'){
 if(!/\.(?:txt|md)$/i.test(file.name)||file.size>120000)throw Error('Para analisar e criar a partir de GDD, anexe TXT/MD de até 120 KB e 100 mil caracteres.');
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
 return {request,meta,delimiter,plan:await planGddAttachment(raw,file.name,request)};
 }
 if(request.kind==='prototype'){
 if(!/\.(?:txt|md)$/i.test(file.name)||file.size>120000)throw Error('Anexe GDD TXT/MD de até 120 KB.');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());return {request,meta,delimiter,plan:planPrototype(raw)};
 }
 if(request.kind==='patch'){
 if(file.size>800000)throw Error('Arquivo acima do limite de patch');const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());const p=await proposePatch(file.name,raw);return {request,meta,delimiter,plan:{title:'Propostas de correção estática',bundle:p.bundle,diff:p.rows.length?p.diff:'Nenhuma correção candidata',manualFindings:p.manualFindings,validation:p.validation,warning:'Aprovar valida a sintaxe e regressões estáticas antes de liberar cópia local e patch reversível; original intacto.'}};
 }
 if(request.kind==='forge'){
 if(!/\.gameforge\.json$/i.test(file.name)||file.size>20000000)throw Error('Escolha backup .gameforge.json de até 20 MB.');
 return {request,meta,delimiter,plan:{title:'Analisar backup GameForge',steps:['Validar contrato e arquitetura','Auditar código e evidências','Preparar checkpoints'],warning:'Somente leitura; nenhum script executado.'}};
 }
 const info=await inspectInput(file);
 const step=request.parsed?.steps?.length===1?request.parsed.steps[0]:null;
 if(request.kind==='extra'||step?.intent.kind==='convert'){
  const from=request.from||step?.subject||'arquivo',to=request.to||step?.intent.to;
  const plan=extraPlan(info,from==='jpg'?'jpeg':from,to);
  if(plan)return {request:{kind:'extra',from,to},meta,delimiter,plan};
 }
 if(request.kind==='mission'){
 const state=validateProjects(projectState);const mission={mission:request.mission,goal:request.goal,revision:'',budget:8};
 return {request,meta,delimiter,projectState:state,mission,plan:planMission(state,mission,info)};
 }
 const clean=validateToolHistory(history),plan=compileWorkflow(request.parsed,info,clean);
 if(!plan.ok)throw Error(plan.reason);
 return {request,meta,delimiter,history:clean,plan};
}
export async function executeAttachment(file,input,expected,{approved=false,signal,onProgress=()=>{},projectState=null}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 const check=await prepareAttachment(file,input,{history:expected?.history||[],projectState,delimiter:expected?.delimiter});
 if(JSON.stringify(check)!==JSON.stringify(expected))throw Error('Plano ou projeto mudou; prepare novamente.');
 if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 if(check.request.kind==='extra'){
  onProgress('Convertendo no navegador…');
  const result=await convertExtra(file,check);
  if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
  return result;
 }
 if(check.request.kind==='image-compress'){
 onProgress('Reduzindo imagem no navegador.');const image=await processImage(file,{to:'webp',max:2048,quality:.85});
 if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 const change=100*(1-image.blob.size/file.size),description=change>=0?change.toFixed(1)+'% menor':Math.abs(change).toFixed(1)+'% maior';
 const name=(file.name.replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,100)||'imagem')+'-otimizada.webp';
 return {ok:true,outputs:[{kind:'file',name,blob:image.blob,integrity:{status:'formato WebP verificado',warnings:['Confira a imagem; animação e metadados não são preservados.']}}],summary:'Imagem convertida para WebP: '+file.size+' → '+image.blob.size+' bytes ('+description+'). Baixe o resultado abaixo.'};
 }
 if(check.request.kind==='music-compress'){
 onProgress('Carregando conversor e processando música; aguarde.');
 const result=await compressMusicBatch([file],check.request.bitrate,{signal});
 if(result.cancelled||signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 const row=result.rows[0];if(!row?.blob)throw Error(row?.error||'Conversão não concluída.');
 const change=(100*(1-row.outputBytes/row.inputBytes)).toFixed(1),description=Number(change)>=0?change+'% menor':Math.abs(change)+'% maior';
 return {ok:true,outputs:[{kind:'file',name:row.outputName,blob:row.blob,integrity:{status:'contêiner M4A reconhecido',warnings:['Conversão com perdas; confira o áudio.']}}],summary:'Música convertida para M4A/AAC a 96 kbps: '+row.inputBytes+' → '+row.outputBytes+' bytes ('+description+'). Baixe o resultado abaixo.'};
 }
 if(check.request.kind==='gdd'){
 onProgress('Analisando requisitos do GDD');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());const result=await executeGddAttachment(raw,file.name,check.request,check.plan);
 if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};return result;
 }
 if(check.request.kind==='prototype'){
 onProgress('Gerando protótipo Canvas 2D');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());const r=generatePrototype(raw,check.plan,{approved:true});if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};return {ok:true,outputs:[{kind:'file',name:'index.html',blob:new Blob([r.html],{type:'text/html'}),integrity:{status:'gerado por template',warnings:[r.manifest.validation]}},{kind:'report',name:'jarvis-prototype.json',report:r.manifest},{kind:'file',name:'GDD.md',blob:new Blob([r.gdd],{type:'text/plain'}),integrity:{status:'GDD original'}}],summary:'Protótipo '+r.manifest.plan.spec.title+' gerado. '+r.manifest.plan.spec.stages+' fases; '+r.manifest.plan.unmapped.length+' linhas não implementadas automaticamente. Baixe index.html e abra no navegador; ainda não testei este jogo no seu dispositivo.'};
 }
 if(check.request.kind==='patch'){
 const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());const plan=check.plan;if(!plan.bundle.edits.length)return {ok:true,outputs:[{kind:'report',name:'jarvis-revisao-codigo.json',report:plan}],summary:'Nenhuma correção automática segura no catálogo. Revise os alertas manuais; nenhum arquivo alterado.'};
 onProgress('Verificando base e gerando cópia candidata');const checked=await validatePatch(file.name,raw,plan.bundle,{approved:true,signal,onProgress});if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 const out=(name,text,status,warnings=[])=>({kind:'file',name,blob:new Blob([text],{type:'text/plain;charset=utf-8'}),integrity:{status,warnings}});
 if(!checked.ok)return {ok:false,outputs:[out(file.name+'.original.txt',checked.original,'original preservado'),{kind:'report',name:'jarvis-revisao-codigo.json',report:checked.report}],summary:'Validação reprovada; candidata descartada. Original preservado. Confira o relatório: '+checked.report.checks.filter(x=>!x.ok).map(x=>x.name).join(', ')};
 const p=checked.patch,warning=[checked.report.scope];
 return {ok:true,patchFeedback:{hash:p.bundle.candidateSha256,rules:checked.report.rules},outputs:[out(file.name,p.candidate,'validação estática aprovada',warning),out(file.name+'.patch',p.diff,'base e reversão verificadas'),{kind:'report',name:file.name+'.jarvis-patch.json',report:p.bundle},out(file.name+'.original.txt',raw,'original preservado'),{kind:'report',name:'jarvis-revisao-codigo.json',report:{...checked.report,manualFindings:p.manualFindings}}],summary:p.bundle.edits.length+' correção(ões) candidata(s). Sintaxe e regressões estáticas aprovadas; SHA-256 e reversão exata verificadas. Baixe a cópia, diff, pacote e original. Nenhum código executado; teste o jogo antes de substituir.'};
 }
 if(check.request.kind==='forge'){
 onProgress('Validando backup GameForge');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 const report=inspectForge(decodeForge(raw));if(signal?.aborted)return {ok:false,cancelled:true,outputs:[],summary:'Tarefa cancelada.'};
 return {ok:true,outputs:[{kind:'report',name:'jarvis-gameforge-review.json',report}],summary:'Backup analisado: '+report.project.name+'. '+report.inventory.length+' arquivos, '+report.checkpoints.length+' checkpoints propostos. Estados importados não são testes executados.'};
 }
 if(check.request.kind==='mission'){
 const a=await runMission(check.projectState,check.mission,file,{approved:true,expected:check.plan,signal,onProgress:p=>onProgress(p.attempted+'/'+p.total+' — '+p.role)});
 return {ok:a.ok,cancelled:a.status==='cancelado',outputs:[{kind:'report',name:'jarvis-missao.json',report:a}],summary:'Missão '+a.status+' — '+a.rows.filter(x=>x.status==='ok').length+'/'+a.plan.actions+' ações concluídas.'+(a.error?' '+a.error:'')+(a.results.review?'\n'+a.results.review.cautions.join('\n'):'')+'\nNenhum código alterado ou executado.',projectId:check.plan.project.id};
 }
 const a=await runWorkflow(file,check.request.command,{approved:true,expected:check.plan,history:check.history,signal,delimiter:check.delimiter,onProgress:(i,n)=>onProgress('Etapa '+i+'/'+n)});
 const outputs=a.rows.filter(x=>x.status==='ok').map(x=>x.result.kind==='file'?{...x.result,number:x.number}:{kind:'report',name:'jarvis-etapa-'+x.number+'.json',report:x.result.report,number:x.number});
 return {ok:a.ok,cancelled:a.cancelled,outputs,attempts:a.rows.filter(x=>x.status==='ok').flatMap(x=>(x.attempts||[]).map(t=>({goal:x.goal,strategy:t.strategy,ok:t.ok}))),summary:(a.ok?'Plano concluído.':a.reason||'Plano não concluído.')+' '+outputs.length+' resultado(s) disponível(is).'+(a.ok?'':' Apenas etapas concluídas foram preservadas.')};
}
export function previewAttachment(result){return result.kind==='file'?'Arquivo: '+result.name+'\n'+result.blob.size+' bytes\nIntegridade: '+(result.integrity?.status||'não confirmada')+'\n'+(result.integrity?.warnings||[]).join('\n'):JSON.stringify(result.report,null,2).slice(0,6000);}
