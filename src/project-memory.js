// CP42: isolated project memories with reviewed provenance and explicit supersession.
import {tokens,vector,cosine,associations} from './semantic.js';
export const PROJECT_KEY='jarvis-project-memory-v1';
export const KINDS=['arquitetura','funcionalidade','bug','solução','requisito','GDD','dependência','decisão','pendência','auditoria'];
export const STATES=['planejado','observado','verificado pelo usuário','resolvido','refutado'];
const MAX_PROJECTS=20,MAX_RECORDS=300,MAX_PER=80,MAX_TEXT=300000;
const text=(s,n,empty=false)=>{if(typeof s!=='string'||s.length>n||s.includes('\0')||(!empty&&!s.trim()))throw Error('Campo inválido ou acima do limite');return s.trim();};
const slug=s=>tokens(s).join(' ');
const id=s=>{if(typeof s!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(s))throw Error('Identificador inválido');return s;};
const date=s=>{if(typeof s!=='string'||s.length>32||!Number.isFinite(Date.parse(s)))throw Error('Data inválida');return s;};
export const emptyProjects=()=>({version:1,active:null,projects:[]});
export function validateProjects(s){
 if(!s||s.version!==1||!Array.isArray(s.projects)||s.projects.length>MAX_PROJECTS)throw Error('Memória de projetos inválida');
 let count=0,chars=0;const ids=new Set(),names=new Set();
 const projects=s.projects.map(p=>{
 const pid=id(p.id),name=text(p.name,100),description=text(p.description,1000,true),repository=text(p.repository,240,true);
 if(ids.has(pid)||!slug(name)||names.has(slug(name))||!Array.isArray(p.records)||p.records.length>MAX_PER||(count+=p.records.length)>MAX_RECORDS)throw Error('Projeto repetido ou limite de registros');
 ids.add(pid);names.add(slug(name));chars+=name.length+description.length+repository.length;
 const known=new Map(),replaced=new Set();
 const records=p.records.map(r=>{
 const rid=id(r.id);if(known.has(rid)||!KINDS.includes(r.kind)||!STATES.includes(r.state))throw Error('Registro inválido');
 const topic=text(r.topic,100),claim=text(r.claim,1800),source=text(r.source,240),revision=text(r.revision,100,true),at=date(r.at);
 if(!slug(topic)||!slug(claim))throw Error('Assunto ou conteúdo vazio');
 const supersedes=r.supersedes===null?null:id(r.supersedes);
 if(supersedes!==null){const old=known.get(supersedes);if(!old||replaced.has(supersedes)||slug(old.topic)!==slug(topic)||old.kind!==r.kind)throw Error('Revisão deve substituir registro anterior ativo do mesmo assunto e categoria');replaced.add(supersedes);}
 const x={id:rid,kind:r.kind,state:r.state,topic,claim,source,revision,at,supersedes};known.set(rid,x);
 chars+=topic.length+claim.length+source.length+revision.length;return x;
 });return {id:pid,name,description,repository,records};
 });
 if(chars>MAX_TEXT)throw Error('Limite de 300 mil caracteres de memória');
 if(s.active!==null&&!ids.has(s.active))throw Error('Projeto ativo inexistente');
 return {version:1,active:s.active,projects};
}
function approved(v){if(v!==true)throw Error('Revisão e autorização necessárias');}
export function addProject(s,p,allow){
 approved(allow);s=validateProjects(s);return validateProjects({...s,active:p.id,projects:[...s.projects,{id:p.id,name:p.name,description:p.description??'',repository:p.repository??'',records:[]}]});
}
export function selectProject(s,pid){s=validateProjects(s);return validateProjects({...s,active:pid});}
export function removeProject(s,pid,allow){approved(allow);s=validateProjects(s);return validateProjects({...s,active:s.active===pid?null:s.active,projects:s.projects.filter(p=>p.id!==pid)});}
export function activeRecords(p){const replaced=new Set(p.records.map(r=>r.supersedes).filter(Boolean));return p.records.filter(r=>!replaced.has(r.id));}
export function recordProject(s,pid,r,allow){
 approved(allow);s=validateProjects(s);const p=s.projects.find(p=>p.id===pid);if(!p)throw Error('Projeto não encontrado');
 const record={...r,supersedes:r.supersedes??null};
 if(activeRecords(p).some(x=>x.kind===record.kind&&x.state===record.state&&slug(x.topic)===slug(record.topic)&&slug(x.claim)===slug(record.claim)&&x.source===record.source&&x.revision===record.revision))throw Error('Registro ativo duplicado');
 return validateProjects({...s,projects:s.projects.map(x=>x.id===pid?{...x,records:[...x.records,record]}:x)});
}
export function projectConflicts(p){
 const groups=new Map();for(const r of activeRecords(p)){const key=r.kind+':'+slug(r.topic);const a=groups.get(key)||[];a.push(r);groups.set(key,a);}
 // Same-topic divergent claims/statuses are review candidates, not proven contradictions.
 return [...groups.values()].filter(a=>new Set(a.map(r=>r.state+'|'+slug(r.claim))).size>1).map(a=>({topic:a[0].topic,kind:a[0].kind,ids:a.map(r=>r.id),reason:'Registros ativos divergentes; compare fontes e versões antes de concluir.'}));
}
const stop=new Set(['a','o','as','os','de','do','da','das','dos','e','em','um','uma','para','por','com','que','se','no','na','ao','sobre','qual','quais','me','mostre']);
const terms=s=>tokens(s).filter(t=>t.length>1&&!stop.has(t)).join(' ');
export function retrieveProject(s,pid,query,{limit=6,pairs=[],includeHistory=false}={}){
 s=validateProjects(s);const p=s.projects.find(x=>x.id===pid);if(!p)throw Error('Selecione um projeto');
 if(typeof query!=='string'||query.length>500||!Number.isInteger(limit)||limit<1||limit>20)throw Error('Consulta inválida');
 const map=associations(pairs),q=vector(terms(query),map),active=new Set(activeRecords(p).map(r=>r.id)),conflicts=new Set(projectConflicts(p).flatMap(c=>c.ids));
 const candidates=includeHistory?p.records:activeRecords(p);if(!q.size)return [];
 return candidates.map(r=>{const v=vector(terms(r.topic+' '+r.topic+' '+r.kind+' '+r.claim+' '+r.source),map);return {record:r,score:cosine(q,v),active:active.has(r.id),conflict:conflicts.has(r.id),matched:[...q.keys()].filter(k=>v.has(k)).slice(0,10)};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||Number(b.active)-Number(a.active)||b.record.at.localeCompare(a.record.at)).slice(0,limit);
}
export function projectSummary(s,pid){
 s=validateProjects(s);const p=s.projects.find(x=>x.id===pid);if(!p)throw Error('Selecione um projeto');const active=activeRecords(p),byState={},byKind={};
 for(const r of active){byState[r.state]=(byState[r.state]||0)+1;byKind[r.kind]=(byKind[r.kind]||0)+1;}
 return {name:p.name,repository:p.repository,description:p.description,activeRecords:active.length,totalRecords:p.records.length,byState,byKind,conflicts:projectConflicts(p)};
}
export function formatProjectMatches(rows){return rows.map(({record:r,active,conflict,matched})=>r.kind+' | '+r.topic+' | '+r.state+(active?'':' | histórico')+(conflict?' | divergência a revisar':'')+'\n'+r.claim.slice(0,500)+'\nFonte: '+r.source+(r.revision?' | versão '+r.revision:'')+' | '+r.at.slice(0,10)+'\nTermos: '+matched.join(', ')).join('\n\n');}
export function auditDraft(report,source='Auditoria estática local'){
 if(!report||!Number.isInteger(report.files)||!Number.isInteger(report.lines)||!Array.isArray(report.reports))throw Error('Relatório de auditoria inválido');
 const alerts=Object.entries(report.findings??{}).filter(([k,v])=>Number.isFinite(v)).map(([k,v])=>k+': '+v).join(', ')||'nenhum registrado';
 const evidence=report.reports.flatMap(r=>(r.findings??[]).slice(0,3).map(f=>String(r.path).slice(0,100)+':'+f.line+' '+f.description)).slice(0,6).join('\n');
 return {kind:'auditoria',state:'observado',topic:'Auditoria de código',claim:('Arquivos analisados: '+report.files+'; linhas: '+report.lines+'; alertas: '+alerts+'. Dependências não resolvidas na amostra: '+(report.unresolved?.length??0)+'; ciclos detectados: '+(report.cycles?.length??0)+'.\n'+evidence+'\nHeurísticas não comprovam bugs nem ganhos de FPS.').slice(0,1800),source:text(source,240),revision:''};
}
