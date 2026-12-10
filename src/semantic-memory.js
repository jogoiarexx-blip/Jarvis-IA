// CP62: bounded hybrid retrieval, separate scopes, no new facts or action permissions.
import {localEmbeddings,denseCosine} from './word-embeddings.js';
import {validateLongMemory,recallLong,recallWorking,memoryRequest} from './long-memory.js';
import {validateProjects,activeRecords,projectConflicts,retrieveProject} from './project-memory.js';
const threshold=.45,coverage=.60;
export function semanticEligibility(q){return q.known.length>=2&&q.coverage>=coverage;}
export function semanticThreshold(){return threshold;}
export function semanticRequest(input){
 if(typeof input!=='string'||input.length>600||/[\r\n;]/.test(input))return null;
 const m=input.trim().match(/^(?:jarvis[, ]+)?mem[oó]ria sem[aâ]ntica(?:\s+(da conversa|do projeto|persistente))?\s*:\s*(.{1,500})$/i);
 if(!m||!m[2].trim())return null;
 return {scope:m[1]?.toLowerCase()==='da conversa'?'working':m[1]?.toLowerCase()==='do projeto'?'project':'long',query:m[2].trim()};
}
function hybrid(rows,lexical,query,limit){
 if(typeof query!=='string'||!query.trim()||query.length>500||!Number.isInteger(limit)||limit<1||limit>10)throw Error('Consulta ou limite inválido');
 const model=localEmbeddings(),q=model.vectorize(query),eligible=semanticEligibility(q);
 const exact=lexical.map(x=>({...x,method:'lexical'})),ids=new Set(exact.map(x=>x.key));
 const approx=eligible?rows.filter(x=>!ids.has(x.key)).map(x=>{
 const v=model.vectorize(x.indexText);
 return {...x,score:denseCosine(q.vector,v.vector),coverage:v.coverage,known:v.known.length,method:'semântica'};
 }).filter(x=>x.known>=1&&x.coverage>=.30&&x.score>=threshold).sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key)):[];
 // Lexical results stay first. Semantic similarity is a separate score, not a blended probability.
 return {rows:[...exact,...approx].slice(0,limit).map(({indexText,...x})=>x),known:q.known,unknown:q.unknown,coverage:q.coverage,eligible};
}
export function semanticLong(state,query,{limit=5}={}){
 state=validateLongMemory(state);
 const rows=state.notes.map(note=>({key:note.id,note,indexText:note.topic+' '+note.topic+' '+note.text}));
 const exact=recallLong(state,query,{limit:10}).map(x=>({...x,key:x.note.id}));
 return hybrid(rows,exact,query,limit);
}
export function semanticWorking(turns,query,{limit=4}={}){
 if(!Array.isArray(turns))throw Error('Conversa inválida');
 // Never index the assistant answer, or a prior memory search that merely echoed the query.
 const safe=turns.slice(-30).map(t=>memoryRequest(t.input)||semanticRequest(t.input)?{input:'',answer:''}:t);
 const rows=safe.map((t,i)=>({key:String(i+1),index:i+1,input:String(t.input||'').slice(0,2000),answer:String(t.answer||'').slice(0,4000),indexText:String(t.input||'').slice(0,2000)}));
 const exact=recallWorking(safe,query,{limit:10}).map(x=>({...x,key:String(x.index)}));
 return hybrid(rows,exact,query,limit);
}
export function semanticProject(state,query,{limit=5}={}){
 state=validateProjects(state);const p=state.projects.find(x=>x.id===state.active);
 if(!p)return {rows:[],known:[],unknown:[],coverage:0,eligible:false,project:null};
 const conflicts=new Set(projectConflicts(p).flatMap(x=>x.ids));
 const rows=activeRecords(p).map(record=>({key:record.id,record,conflict:conflicts.has(record.id),indexText:record.topic+' '+record.topic+' '+record.claim}));
 const exact=retrieveProject(state,p.id,query,{limit:10}).map(x=>({...x,key:x.record.id}));
 return {...hybrid(rows,exact,query,limit),project:p.name};
}
export function formatSemanticMemory(result,scope){
 const heading=scope==='project'?'Memória semântica do projeto ativo: '+(result.project||'nenhum selecionado'):scope==='working'?'Memória semântica da conversa atual':'Memória semântica persistente';
 const intro=heading+'\nCorrespondências de busca; similaridade não é equivalência, verificação ou diagnóstico.';
 const summary='\nCobertura vetorial da consulta: '+Math.round(result.coverage*100)+'%'+(result.eligible?'':' — insuficiente para aproximação; somente busca lexical.');
 const parts=[];
 for(const r of result.rows){
 const label=r.method==='lexical'?'Correspondência lexical':'Sugestão semântica (cosseno '+r.score.toFixed(3)+')';
 let text;
 if(r.note){const n=r.note;text=n.topic+' — '+n.text.slice(0,650)+'\nFonte declarada: '+n.source+' | '+n.at.slice(0,10);}
 else if(r.record){const n=r.record;text=n.topic+' — '+n.claim.slice(0,650)+'\nEstado: '+n.state+(r.conflict?' | divergência a revisar':'')+'\nFonte: '+n.source+(n.revision?' | revisão '+n.revision:'')+' | '+n.at.slice(0,10);}
 else text='Mensagem anterior '+r.index+': '+r.input.slice(0,450)+'\nResposta histórica (não fato): '+r.answer.slice(0,450);
 const block=label+'\n'+text;if(intro.length+summary.length+parts.join('\n\n').length+block.length+100>3700)break;parts.push(block);
 }
 return intro+summary+'\n\n'+(parts.length?parts.join('\n\n'):'Nenhum registro relacionado neste escopo.')+(parts.length<result.rows.length?'\n\nResultados adicionais omitidos pelo limite de resposta.':'');
}
