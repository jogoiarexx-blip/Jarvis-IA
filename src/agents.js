// CP45: bounded deterministic multi-role orchestration; read-only analysis.
import {validateProjects,projectSummary,retrieveProject,activeRecords} from './project-memory.js';
import {reasonProject} from './project-reasoning.js';
import {inspectInput,planTools,executeTools} from './tool-router.js';
export const ROLES=Object.freeze({coordinator:'Coordenador',memory:'Memória',investigator:'Investigador',programmer:'Analista de programação',optimizer:'Otimização',tester:'Validador de relatórios',supervisor:'Supervisor'});
export const MISSIONS=['audit','performance','reason'];
const MAX_BYTES=8*1024*1024;
const err=s=>{throw Error(s);};
export function planMission(state,request,info=null){
 state=validateProjects(state);const p=state.projects.find(x=>x.id===state.active);if(!p)err('Selecione o projeto ativo na memória.');
 if(!request||!MISSIONS.includes(request.mission)||typeof request.goal!=='string'||!request.goal.trim()||request.goal.length>100||typeof request.revision!=='string'||request.revision.length>100||!Number.isInteger(request.budget)||request.budget<3||request.budget>8)err('Missão ou orçamento inválido');
 const q={mission:request.mission,goal:request.goal.trim(),revision:request.revision.trim(),budget:request.budget};
 const steps=[];const add=(id,role,deps,tool=null)=>steps.push({id,role,deps,tool});
 const tool=(id,role,intent,deps)=>{const p=planTools(intent,info);if(!p.ok)err(p.reason);if(p.selected.steps.some(x=>x.id==='convert'))err('Missão de análise não permite conversões');add(id,role,deps,{intent,strategy:p.selected.id,steps:p.selected.steps});};
 add('context','memory',[]);
 if(q.mission==='reason'){if(info)err('Missão de raciocínio usa apenas a memória; retire o arquivo');add('reason','investigator',['context']);}
 else{
 if(!info||!Number.isSafeInteger(info.bytes)||info.bytes<1||info.bytes>128*1024*1024)err('Arquivo necessário ou acima do limite');
 if(q.mission==='audit'){
 if(info.type==='zip'){tool('inventory','investigator',{kind:'inventory'},['context']);tool('audit','programmer',{kind:'audit'},['inventory']);tool('duplicates','optimizer',{kind:'duplicates'},['inventory']);}
 else if(info.type==='text')tool('audit','programmer',{kind:'audit'},['context']);
 else err('Auditoria aceita ZIP ou código textual.');
 }else{
 if(info.type==='zip'){tool('inventory','investigator',{kind:'inventory'},['context']);tool('audit','programmer',{kind:'audit'},['inventory']);}
 else if(info.type==='text')tool('audit','programmer',{kind:'audit'},['context']);
 else if(['glb','gltf','obj'].includes(info.type))tool('model','investigator',{kind:'analyze'},['context']);
 else err('Desempenho aceita ZIP, código ou modelo 3D.');
 add('optimize','optimizer',steps.filter(s=>s.id!=='context').map(s=>s.id));
 }
 }
 add('review','tester',steps.map(s=>s.id));add('supervision','supervisor',['review']);
 if(steps.length>q.budget)err('Plano exige '+steps.length+' ações; orçamento é '+q.budget);
 return {version:1,project:{id:p.id,name:p.name,repository:p.repository,records:p.records.map(x=>x.id)},request:q,input:info,steps,actions:steps.length,warning:'Plano somente leitura; orçamento conta chamadas de agentes, não operações internas. Nenhuma alteração, publicação ou execução de código.'};
}
function auditShape(r){const a=r?.audit??r;return a&&Number.isInteger(a.files)&&a.files>0&&Number.isInteger(a.lines)&&Array.isArray(a.reports)&&a.reports.length===a.files&&Array.isArray(a.unresolved)&&Array.isArray(a.cycles);}
function validateOutput(id,r){
 if(!r||typeof r!=='object'||Array.isArray(r))err('Relatório ausente');
 if(id==='audit'&&!auditShape(r))err('Auditoria sem fontes analisadas ou estrutura inválida');
 if(id==='inventory'&&(!Number.isInteger(r.files)||r.files<0||!Number.isFinite(r.totalBytes)||r.totalBytes<0||!Array.isArray(r.largest)))err('Inventário inválido');
 if(id==='duplicates'&&(!Array.isArray(r.groups)||!Number.isInteger(r.hashed)||!Array.isArray(r.skipped)||!Number.isFinite(r.redundantBytes)))err('Relatório de duplicatas inválido');
 if(id==='model'&&(!Number.isFinite(r.vertices)||!Number.isFinite(r.triangles)||r.vertices<0||r.triangles<0))err('Relatório geométrico inválido');
 if(id==='reason'&&(typeof r.status!=='string'||!Array.isArray(r.proof)||!Array.isArray(r.alternatives)))err('Raciocínio inválido');
 return r;
}
export function optimizationNotes(results){
 const items=[];const add=(source,detail,proposal)=>items.push({source,detail,proposal,status:'hipótese a testar'});
 const a=results.audit?.audit??results.audit;
 for(const f of a?.reports??[])for(const x of f.findings??[]){if(!['frame-allocation','frame-texture','gpu-readback','shadow-budget','frame-log','sync-io'].includes(x.id))continue;if(items.length>=16)break;add(f.path+':'+x.line,x.description,x.suggestion);}
 for(const s of (results.inventory?.suggestions??[]).slice(0,6))add('inventário ZIP','Distribuição declarada de recursos',s);
 for(const s of (results.model?.suggestions??[]).slice(0,6))add('modelo 3D','Inventário geométrico',s);
 return {items,tests:['Registrar baseline de FPS, tempo de quadro e carregamento no mesmo cenário.','Comparar uma alteração de cada vez, com qualidade visual e estabilidade preservadas.'],warning:'Nenhuma modificação aplicada; nenhum ganho de FPS medido.'};
}
function reviewOutputs(results){
 const cautions=[];
 if(results.context?.summary?.conflicts?.length)cautions.push('Memória contém divergências; revise fontes.');
 if(results.audit){const a=results.audit.audit??results.audit;cautions.push('Auditoria estática não compila nem executa o jogo.');if(a.unresolved.length)cautions.push('Imports não resolvidos na amostra: '+a.unresolved.length);if(results.audit.skipped?.length)cautions.push('Fontes omitidas: '+results.audit.skipped.length);}
 if(results.inventory){cautions.push('Inventário usa tamanhos declarados.');if(results.inventory.blocked)cautions.push('Entradas bloqueadas: '+results.inventory.blocked);}
 if(results.duplicates){cautions.push('Duplicatas verificadas somente entre candidatos processados; não excluir automaticamente.');if(results.duplicates.skipped.length)cautions.push('Candidatos não processados: '+results.duplicates.skipped.length);}
 if(results.model)cautions.push('Geometria estimada; sem benchmark de renderização.');
 if(results.reason?.status!=='sustentado condicionalmente'&&results.reason)cautions.push('Objetivo não sustentado: '+results.reason.status);
 if(results.optimize)cautions.push('Sugestões de desempenho não são ganhos comprovados.');
 return {checked:Object.keys(results),cautions,scope:'Validação estrutural e cobertura, não testes reais do jogo.',recommendation:'Revisar relatórios e executar testes reais antes de alterar ou publicar.'};
}
export async function runMission(state,request,file,{expected,approved=false,signal,deadlineMs=90000,onProgress=()=>{},services={}}={}){
 if(approved!==true)err('Aprovação explícita necessária');
 if(!Number.isFinite(deadlineMs)||deadlineMs<1||deadlineMs>120000)err('Prazo inválido');
 state=validateProjects(state);const inspect=services.inspect||inspectInput,execute=services.execute||executeTools,info=file?await inspect(file):null,plan=planMission(state,request,info);
 if(!expected||JSON.stringify(expected)!==JSON.stringify(plan))err('Plano alterado; revise novamente');
 const start=Date.now(),results=Object.create(null),rows=[];let retained=0,attempted=0;
 const stop=()=>signal?.aborted?'cancelado':Date.now()-start>=deadlineMs?'tempo limite':null;
 const finish=(status,error='')=>({ok:status==='concluído',status,error,plan,attempted,retained,rows,results,elapsedMs:Date.now()-start});
 for(const s of plan.steps){
 let halt=stop();if(halt)return finish(halt);
 if(attempted>=plan.request.budget||s.deps.some(id=>!Object.hasOwn(results,id)))return finish('falha','Orçamento ou dependências inválidos');
 attempted++;onProgress({id:s.id,role:ROLES[s.role],attempted,total:plan.actions});const t=Date.now();
 try{let r;
 if(s.id==='context'){const p=state.projects.find(x=>x.id===plan.project.id);const matches=retrieveProject(state,p.id,plan.request.goal,{limit:12}).filter(x=>!plan.request.revision||x.record.revision===plan.request.revision).slice(0,6);r={summary:projectSummary(state,p.id),matches,warning:'Resumo inclui todas as versões; busca filtrada pela revisão quando informada.'};}
 else if(s.tool){const a=await execute(file,s.tool.intent,{approved:true,strategy:s.tool.strategy,allowFallback:false,signal});if(a.cancelled)return finish('cancelado');if(!a.ok||a.result?.kind!=='report')err(a.log?.at(-1)?.message||'Ferramenta falhou');r=validateOutput(s.id,a.result.report);}
 else if(s.id==='reason')r=validateOutput(s.id,reasonProject(state,plan.project.id,plan.request.goal,{revision:plan.request.revision}));
 else if(s.id==='optimize')r=optimizationNotes(results);
 else if(s.id==='review')r=reviewOutputs(results);
 else if(s.id==='supervision')r={checkedActions:attempted,withinBudget:attempted<=plan.request.budget,allDependenciesPresent:true,approved:true,coverage:results.review.cautions.length?'limitada':'estrutural',warning:'Missão concluída não equivale a correção ou aprovação de publicação.'};
 else err('Ação desconhecida');
 halt=stop();if(halt)return finish(halt);
 const serialized=JSON.stringify(r),bytes=new TextEncoder().encode(serialized).length;if(bytes>2000000||retained+bytes>MAX_BYTES)err('Limite de relatórios excedido');
 retained+=bytes;results[s.id]=JSON.parse(serialized);rows.push({id:s.id,role:s.role,status:'ok',ms:Date.now()-t,bytes});
 }catch(e){halt=stop();if(halt)return finish(halt);rows.push({id:s.id,role:s.role,status:'erro',ms:Date.now()-t,error:String(e.message||e).slice(0,300)});return finish('falha',rows.at(-1).error);}
 await new Promise(r=>setTimeout(r,0));
 }
 const halt=stop();return halt?finish(halt):finish('concluído');
}
