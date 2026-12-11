// CP65: bounded non-destructive review of local knowledge, not truth verification.
import {validateLongMemory,readLongMemory} from './long-memory.js';
import {validateProjects,activeRecords,PROJECT_KEY,emptyProjects} from './project-memory.js';
import {validateLessons,readLessons} from './lessons.js';
export const REVIEW_KEY='jarvis-knowledge-review-v1';
export const emptyReviews=()=>({version:1,entries:[]});
const day=86400000;
const norm=s=>s.normalize('NFC').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');
const clean=(s,max)=>{if(typeof s!=='string'||!s.trim()||s.length>max||s.includes('\0'))throw Error('Campo inválido');return s.trim();};
const validDate=s=>typeof s==='string'&&s.length<=32&&Number.isFinite(Date.parse(s));
const statuses=['revisado','retestar','manter separado'];
export function validateReviews(s){
 if(!s||s.version!==1||!Array.isArray(s.entries)||s.entries.length>150)throw Error('Histórico de revisão inválido');
 const keys=new Set();let chars=0;
 return {version:1,entries:s.entries.map(r=>{
 if(!r||!statuses.includes(r.status)||!validDate(r.at)||typeof r.scope!=='string'||!/^(geral|p:[A-Za-z0-9_-]{1,80})$/.test(r.scope)||!['duplicidade','divergência','antigo'].includes(r.kind)||!Array.isArray(r.refs)||r.refs.length<1||r.refs.length>300)throw Error('Revisão inválida');
 const refs=r.refs.map(x=>{if(typeof x!=='string'||!/^[npl]:[A-Za-z0-9_-]{1,80}$/.test(x))throw Error('Referência inválida');return x;}).sort();
 if(new Set(refs).size!==refs.length||typeof r.stamp!=='string'||!/^[0-9a-f]{8}$/.test(r.stamp))throw Error('Referência inválida');
 const reason=clean(r.reason,500),key=JSON.stringify([r.scope,r.kind,refs,r.stamp]);
 if(keys.has(key))throw Error('Revisão duplicada');keys.add(key);
 chars+=key.length+reason.length;if(chars>150000)throw Error('Limite de revisão atingido');
 return {scope:r.scope,kind:r.kind,refs,stamp:r.stamp,status:r.status,reason,at:r.at};
 })};
}
export function readReviews(storage){const raw=storage.getItem(REVIEW_KEY);return raw===null?emptyReviews():validateReviews(JSON.parse(raw));}
export function readReviewContext(storage){return {notes:readLongMemory(storage),projects:validateProjects(JSON.parse(storage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects()))),lessons:readLessons(storage)};}
function stamp(rows){let h=2166136261;for(const c of JSON.stringify([...rows].sort((a,b)=>a.ref.localeCompare(b.ref))))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,'0');}
const key=r=>JSON.stringify([r.scope,r.kind,r.refs,r.stamp]);
export function auditKnowledge({notes,projects,lessons},scope,{now=Date.now(),days=90}={}){
 notes=validateLongMemory(notes);projects=validateProjects(projects);lessons=validateLessons(lessons);
 if(!['geral','projeto'].includes(scope)||!Number.isFinite(now)||!Number.isInteger(days)||days<1||days>3650)throw Error('Parâmetros inválidos');
 const p=scope==='projeto'?projects.projects.find(x=>x.id===projects.active):null;
 if(scope==='projeto'&&!p)throw Error('Selecione um projeto ativo');
 const sid=p?'p:'+p.id:'geral',rows=p?activeRecords(p).map(x=>({ref:'p:'+x.id,topic:x.topic,kind:x.kind,content:x.claim,source:x.source,revision:x.revision,state:x.state,at:x.at})):notes.notes.map(x=>({ref:'n:'+x.id,topic:x.topic,kind:'nota',content:x.text,source:x.source,revision:'',state:'',at:x.at}));
 for(const x of lessons.entries.filter(x=>x.project===(p?.id??null)))rows.push({ref:'l:'+x.id,topic:x.problem,kind:'experiência',content:x.attempt,source:x.evidence,revision:x.revision,state:x.outcome,at:x.at});
 const findings=[],add=(kind,group,reason)=>findings.push({scope:sid,kind,refs:group.map(r=>r.ref).sort(),stamp:stamp(group),reason,rows:group});
 const groups=new Map();
 for(const r of rows){const k=JSON.stringify([r.kind,norm(r.topic),r.kind==='experiência'?norm(r.content):'',r.kind==='experiência'?norm(r.revision):'']);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);
 if(now-Date.parse(r.at)>=days*day)add('antigo',[r],'Idade do registro atingiu '+days+' dias; não implica falsidade.');
 }
 for(const g of groups.values()){
 if(g.length<2)continue;
 const variants=new Map();for(const r of g){const k=JSON.stringify([norm(r.content),r.state,norm(r.revision)]);if(!variants.has(k))variants.set(k,[]);variants.get(k).push(r);}
 for(const v of variants.values())if(v.length>1)add('duplicidade',v,'Conteúdo, estado e revisão equivalentes; preservar fontes distintas.');
 if(variants.size>1)add('divergência',g,'Registros diferentes no mesmo assunto/categoria; comparar contexto, fontes e revisões. Não prova contradição.');
 }
 return {scope:sid,count:rows.length,findings:findings.sort((a,b)=>['divergência','duplicidade','antigo'].indexOf(a.kind)-['divergência','duplicidade','antigo'].indexOf(b.kind)||key(a).localeCompare(key(b)))};
}
export function reviewStatus(s,f){return validateReviews(s).entries.find(r=>key(r)===key(f))??null;}
export function recordReview(s,audit,f,decision,approved){
 if(approved!==true)throw Error('Revisão explícita necessária');
 s=validateReviews(s);const live=audit.findings.find(x=>key(x)===key(f));if(!live||live.scope!==audit.scope)throw Error('Candidato alterado; atualize a análise');
 const entry={scope:live.scope,kind:live.kind,refs:live.refs,stamp:live.stamp,status:decision.status,reason:decision.reason,at:decision.at};
 return validateReviews({version:1,entries:[...s.entries.filter(r=>key(r)!==key(entry)),entry]});
}
export function formatReview(audit,s){
 const reviewed=validateReviews(s).entries;const pending=audit.findings.filter(f=>!reviewed.some(r=>key(r)===key(f)));
 return 'Revisão local — '+audit.count+' registros; '+audit.findings.length+' candidatos; '+pending.length+' sem decisão registrada. Nenhum conhecimento alterado automaticamente.\n'+pending.slice(0,8).map(f=>f.kind+' | '+f.rows[0].topic+' | '+f.reason).join('\n')+(pending.length>8?'\nAbra o painel para ver todos.':'');
}
