// Natural GDD requests: preserve strict workflow approval, but resolve the attached subject.
import {analyzeGdd,formatGdd} from './gdd-understanding.js';
import {planGddComponents,generateGddComponents} from './gdd-components.js';
import {planPrototype,generatePrototype} from './prototype-generator.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const genres={coleta:'coleta',sobrevivencia:'sobrevivência',corrida:'corrida'};
const plain=s=>fold(s).replace(/^jarvis[, ]+/,'').replace(/[.!?]+$/,'').trim();
export function gameConversation(input){
 if(typeof input!=='string'||input.length>500||/[\r\n;:]/.test(input))return false;
 return /^(?:vamos (?:criar|fazer|desenvolver)|quero (?:criar|fazer|desenvolver)|(?:crie|criar|faca|fazer|desenvolver|desenvolva|gerar|gere)) (?:um|o|meu|nosso) (?:jogo|game)$/.test(plain(input));
}
export function gddRequest(input){
 if(typeof input!=='string'||input.length>1000||/[\r\n;:]/.test(input))return null;
 const n=plain(input);
 if(/^(?:gere|gerar|crie|criar) (?:os )?componentes (?:do|a partir do) gdd$/.test(n))return {kind:'gdd',create:false,components:true,genre:null};
 if(/^(?:analise|analisar|avalie|avaliar|inspecione|inspecionar)$/.test(n))return {kind:'contextual-analysis'};
 if(/^(?:analise|analisar|interprete|interpretar|avalie|avaliar|leia|ler) (?:o |este |esse |meu )?gdd$/.test(n))return {kind:'gdd',create:false,genre:null};
 const m=n.match(/^(?:(?:analise|analisar|leia|ler)(?: (?:o |este |esse |meu )?gdd)? (?:e|e depois|depois) (?:crie|criar|gere|gerar|faca|fazer|desenvolva|desenvolver)|(?:crie|criar|gere|gerar|faca|fazer|desenvolva|desenvolver)) (?:um |o |meu |nosso )?(?:jogo|game)(?: a partir do gdd)?(?: como (coleta|sobrevivencia|corrida))?$/);
 if(m)return {kind:'gdd',create:true,genre:m[1]?genres[m[1]]:null};
 if(gameConversation(input))return {kind:'gdd',create:true,genre:null};
 return null;
}
export function looksLikeGdd(name,raw){
 return /(?:^|[^a-z])gdd(?:[^a-z]|$)/i.test(name)||/\b(?:game design document|documento de design (?:do|de) jogo|gdd)\b/i.test(raw.slice(0,2500));
}
const hash=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
function explicitGenre(raw){
 const values=raw.split(/\r?\n/).map(s=>s.trim().match(/^(?:[-*]\s+)?(?:\*\*)?(?:g[eê]nero|genre)(?:\*\*)?\s*:\s*(?:\*\*)?(.+?)(?:\*\*)?$/i)?.[1]).filter(Boolean).map(s=>genres[fold(s)]);
 return values.length&&values.every(x=>x&&x===values[0])?values[0]:null;
}
export async function planGddAttachment(raw,name,request){
 const report=analyzeGdd(raw,{name});
 const digest=await hash(raw);
 const componentPlan=request.create||request.components?planGddComponents(raw,name):null;
 let projection=null,prototype=null,reason='';
 if(request.create){
 // Prefer the full structured generator when possible; otherwise make an explicit limited projection.
 if(!request.genre)try{prototype=planPrototype(raw);projection=raw;}catch{}
 if(!prototype){
 const genre=request.genre||explicitGenre(raw);
 if(genre){
 const title=report.title.replace(/[\x00-\x1f]/g,' ').trim().slice(0,80)||'Protótipo do GDD';
 projection='Título: '+title+'\nGênero: '+genre+'\nFases: 3\nDificuldade: 2\nObjetivo: '+(genre==='coleta'?6:20)+'\nSemente: 42';
 prototype=planPrototype(projection);
 reason='Projeção limitada: título e gênero '+(request.genre?'escolhido pelo usuário':'declarado no GDD')+'; demais valores padrão (3 fases, dificuldade 2, semente 42). Mecânicas específicas, arte, história e requisitos restantes não serão implementados pelo template.';
 }else reason='O gênero não foi identificado como coleta, sobrevivência ou corrida. A análise pode ser executada agora; para gerar um protótipo, anexe novamente e peça “Analise e crie o jogo como sobrevivência” (ou coleta/corrida). Não vou escolher um gênero por você.';
 }
 }
 if(prototype&&componentPlan?.components.length)prototype=planPrototype(projection,{components:componentPlan.components});
 return {title:request.create?'Análise de GDD e criação limitada de protótipo':request.components?'Análise de GDD e geração de componentes':'Análise do GDD',sourceHash:digest,analysis:{title:report.title,lines:report.lines,extracted:report.rows.length,total:report.total,examined:report.scan.examined,flagged:report.scan.flagged,sections:report.scan.sections.length,truncated:report.truncated,coverage:report.coverage.map(({id,label,count,status,sampledCount})=>({id,label,count,status,sampledCount}))},componentPlan,prototype,projection,reason,warning:'Análise por seções e vocabulário; não é compreensão integral. Protótipo Canvas 2D somente quando suportado, não jogo completo. Original preservado; nenhuma execução sem aprovação.'};
}
export async function executeGddAttachment(raw,name,request,expected){
 const plan=await planGddAttachment(raw,name,request);
 if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('GDD ou plano alterado; revise novamente.');
 const report=analyzeGdd(raw,{name}),outputs=[{kind:'report',name:'jarvis-gdd-analise.json',report},{kind:'file',name:'GDD-analise.txt',blob:new Blob([formatGdd(report)],{type:'text/plain;charset=utf-8'}),integrity:{status:'relatório de extração'}}];
 let summary='GDD analisado: '+report.title+'. '+report.scan.examined+' trechos examinados; '+report.rows.length+' na amostra detalhada. '+report.scan.flagged+' trechos sinalizados para revisão. Temas encontrados: '+(report.coverage.filter(c=>c.count).map(c=>c.label).join(', ')||'nenhum pelo vocabulário disponível')+'.'+(report.truncated?' Detalhes limitados; a contagem abrange todo o texto elegível.':'');
 if(plan.componentPlan){
 const result=generateGddComponents(raw,name,plan.componentPlan,{approved:true});
 for(const g of result.generated)outputs.push({kind:'file',name:g.path.split('/').at(-1),blob:new Blob([g.code],{type:'text/javascript;charset=utf-8'}),integrity:{status:'módulo JavaScript com sintaxe validada',warnings:[g.warning]}});
 outputs.push({kind:'report',name:'jarvis-gdd-components.json',report:{...result.manifest,sourceHash:plan.sourceHash}});
 summary+=' '+result.generated.length+' componente(s) JavaScript gerado(s) separadamente; '+result.plan.unresolved.length+' tipo(s) exigem revisão. '+(plan.prototype?.integration?.integrated.length?'Os módulos compatíveis também serão conectados ao protótipo; os demais ficam separados. ':'Não integrados ao jogo. ')+(result.generated.length?'Baixe os módulos e organize em jarvis-components/ conforme o manifesto.':'Nenhuma declaração numérica compatível e sem conflito encontrada.');
 }
 if(plan.prototype){
 const r=generatePrototype(plan.projection,plan.prototype,{approved:true,components:plan.componentPlan?.components??[]});
 outputs.push({kind:'file',name:'index.html',blob:new Blob([r.html],{type:'text/html'}),integrity:{status:'protótipo por template',warnings:[plan.reason||plan.warning]}},{kind:'report',name:'jarvis-prototype.json',report:{...r.manifest,sourceHash:plan.sourceHash,projectionWarning:plan.reason||plan.warning}},{kind:'file',name:'GDD-original.md',blob:new Blob([raw],{type:'text/plain;charset=utf-8'}),integrity:{status:'texto original preservado'}});
 summary+=' Protótipo Canvas 2D gerado; não é o jogo completo. '+(plan.prototype.integration?'Sistemas ativos: '+(plan.prototype.integration.integrated.map(x=>x.kind).join(', ')||'nenhum adicional')+'. Sem adaptador: '+(plan.prototype.integration.separate.map(x=>x.kind).join(', ')||'nenhum')+'. ':'')+''+(plan.reason||plan.warning)+' Baixe index.html e teste no navegador.';
 }else if(request.create)summary+=' Protótipo não gerado. Criação não executada. '+plan.reason;
 return {ok:true,outputs,summary};
}
