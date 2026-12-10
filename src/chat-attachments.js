// CP46-F: local attachment plans and approved execution. No imported text is executed.
import {parseWorkflow,compileWorkflow,runWorkflow} from './workflow.js';
import {conversationalRoute} from './chat-conversation.js';
import {inspectInput,validateToolHistory} from './tool-router.js';
import {planMission,runMission} from './agents.js';
import {decodeForge,inspectForge} from './gameforge-bridge.js';
import {validateProjects} from './project-memory.js';
export const CHAT_FILE_LIMIT=32*1024*1024;
function requireFile(file){if(!file||typeof file.name!=='string'||!file.name||file.name.length>240||!Number.isSafeInteger(file.size)||file.size<1||file.size>CHAT_FILE_LIMIT)throw Error('Anexe um arquivo de até 32 MiB, não vazio.');}
export function attachmentRequest(input){
 if(typeof input!=='string'||!input.trim()||input.length>1000)throw Error('Informe a tarefa em até 1000 caracteres.');
 const raw=input.trim().replace(/^jarvis[, ]+/i,'');
 const n=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.!?]+$/,'').trim();
 if(/^(?:gameforge\s*:\s*analisar|analise o backup do gameforge|analisar backup gameforge)$/.test(n))return {kind:'forge'};
 const route=conversationalRoute(raw);
 if(route.kind==='draft'&&route.module==='agent-mission')return {kind:'mission',mission:route.mission,goal:route.command};
 if(/^(?:agentes?\s*:\s*(?:desempenho|auditoria))$/.test(n))return {kind:'mission',mission:n.endsWith('desempenho')?'performance':'audit',goal:n.endsWith('desempenho')?'Investigar desempenho':'Auditoria do projeto'};
 const command=raw.replace(/^(?:tarefa|plano)\s*:\s*/i,'');
 const parsed=parseWorkflow(command);
 if(!parsed.ok)throw Error('Não reconheci uma operação de anexo segura. Exemplos: extrair texto, converter para WebP, auditar código, analisar modelo, analisar meu jogo. '+parsed.reason);
 return {kind:'workflow',command,parsed};
}
export async function prepareAttachment(file,input,{history=[],projectState=null,delimiter=';'}={}){
 requireFile(file);if(![';',','].includes(delimiter))throw Error('Separador inválido');
 const request=attachmentRequest(input),meta={name:file.name,bytes:file.size,lastModified:file.lastModified};
 if(request.kind==='forge'){
 if(!/\.gameforge\.json$/i.test(file.name)||file.size>20000000)throw Error('Escolha backup .gameforge.json de até 20 MB.');
 return {request,meta,delimiter,plan:{title:'Analisar backup GameForge',steps:['Validar contrato e arquitetura','Auditar código e evidências','Preparar checkpoints'],warning:'Somente leitura; nenhum script executado.'}};
 }
 const info=await inspectInput(file);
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
