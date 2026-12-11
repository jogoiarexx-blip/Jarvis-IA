// CP85: read-only, bounded multi-file evidence collection. No semantic vision model.
import {inspectInput,planTools,executeTools} from './tool-router.js';
import {draftFromReport,makeObservation,buildMultimodalIndex,retrieveMultimodal,relatedObservations} from './multimodal-memory.js';
import {language} from './code-audit.js';
const MiB=1048576;
function filesValid(files){if(!Array.isArray(files)||!files.length||files.length>8)throw Error('Selecione de 1 a 8 arquivos');let total=0;const names=new Set();return files.map(f=>{if(typeof f?.name!=='string'||!f.name.trim()||f.name.length>240||/[\x00-\x1f\\/]/.test(f.name)||names.has(f.name.toLowerCase())||!Number.isSafeInteger(f.size)||f.size<1||f.size>16*MiB||(total+=f.size)>48*MiB)throw Error('Arquivo duplicado, inválido ou acima dos limites');names.add(f.name.toLowerCase());return f;});}
const field=(s,n)=>{if(typeof s!=='string'||!s.trim()||s.length>n||s.includes('\0'))throw Error('Contexto inválido');return s.trim();};
const metadata=f=>({name:f.name,bytes:f.size,lastModified:Number.isFinite(f.lastModified)?f.lastModified:0});
function choose(info){if(info.type==='text'&&['Desconhecida','Markdown','Texto'].includes(language(info.name)))return {intent:{kind:'text'},reader:'text'};if(info.type==='text'&&/\.(txt|md|log)$/i.test(info.name))return {intent:{kind:'text'},reader:'text'};if(['pdf','docx'].includes(info.type))return {intent:{kind:'text'},reader:'convert'};if(info.type==='video'||['mp4','ebml','avi'].includes(info.type))return {intent:{kind:'scenes'},reader:'analysis'};return {intent:{kind:'analyze'},reader:'analysis'};}
export async function planMultifile(files,context,{inspect=inspectInput}={}){
 const fs=filesValid(files),project=field(context.project,120),revision=field(context.revision,120),question=field(context.question,500),rows=[];
 for(const f of fs){const meta=metadata(f);try{const info=await inspect(f),choice=choose(info);if(choice.reader==='text'){if(f.size>1000000)throw Error('Texto acima de 1 MB');rows.push({...meta,type:info.type,reader:'text',strategy:'text',intent:choice.intent,status:'pronto'});continue;}
 const p=planTools(choice.intent,info);if(!p.ok)throw Error(p.reason);rows.push({...meta,type:info.type,reader:choice.reader,strategy:p.selected.id,intent:choice.intent,status:'pronto'});}catch(e){rows.push({...meta,status:'não suportado',reason:String(e.message).slice(0,300)});}}
 return {version:1,project,revision,question,files:rows,warning:'Plano somente leitura. Processamento por ferramentas específicas, não entendimento semântico irrestrito de imagens/áudio/vídeo.'};
}
export async function analyzeMultifile(files,context,{expected,approved=false,signal,onProgress=()=>{},services={},deadlineMs=90000}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');if(!Number.isFinite(deadlineMs)||deadlineMs<1||deadlineMs>120000)throw Error('Prazo inválido');
 const fs=filesValid(files),plan=await planMultifile(fs,context,{inspect:services.inspect||inspectInput});if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano alterado; revise novamente');
 const started=Date.now(),rows=[],observations=[];let retained=0;
 const halted=()=>signal?.aborted?'cancelado':Date.now()-started>=deadlineMs?'tempo limite':null;
 for(let i=0;i<fs.length;i++){
 if(halted())break;const p=plan.files[i],f=fs[i],id='E'+(i+1);onProgress({done:i,total:fs.length,name:f.name});
 if(p.status!=='pronto'){rows.push({id,...p});continue;}
 try{
 let report,extractor;
 if(p.reader==='text'){const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());if(text.includes('\0'))throw Error('Texto binário');report={text:text.slice(0,3500),characters:text.length,truncated:text.length>3500};extractor='text';}
 else{const x=await (services.execute||executeTools)(f,p.intent,{approved:true,strategy:p.strategy,allowFallback:false,signal});if(!x.ok)throw Error(x.log?.at(-1)?.message||'Ferramenta não concluiu');
 if(p.reader==='convert'){if(x.result?.kind!=='file'||x.result.blob.size>1000000)throw Error('Extração textual indisponível ou acima de 1 MB');const text=new TextDecoder('utf-8',{fatal:true}).decode(await x.result.blob.arrayBuffer());report={text:text.slice(0,3500),characters:text.length,truncated:text.length>3500};extractor='text';}
 else{if(x.result?.kind!=='report')throw Error('Relatório ausente');report=x.result.report;extractor=p.strategy;}}
 if(halted())break;const json=JSON.stringify(report);if(!json||json.length>500000||retained+json.length>2000000)throw Error('Limite de relatórios atingido');
 const draft=draftFromReport(f.name,extractor,report);if(!draft.text.trim())throw Error('Sem evidência textual extraída');
 const observation=makeObservation(draft,id,'2000-01-01T00:00:00.000Z');observations.push(observation);retained+=json.length;rows.push({id,...p,status:'analisado',modality:observation.modality,extractor,summary:observation.text,report});
 }catch(e){if(halted())break;rows.push({id,...p,status:'erro',reason:String(e.message||e).slice(0,300)});}
 await new Promise(r=>setTimeout(r,0));
 }
 const stop=halted();for(let i=rows.length;i<plan.files.length;i++)rows.push({id:'E'+(i+1),...plan.files[i],status:'não processado',reason:stop||'interrompido'});
 const index=buildMultimodalIndex(observations),matches=retrieveMultimodal(index,plan.question,{limit:8}).map(x=>({id:x.observation.id,source:x.observation.source,matched:x.matched}));
 const associations=[],seen=new Set();for(const o of observations)for(const x of relatedObservations(index,o.id,8)){const pair=[o.id,x.observation.id].sort(),k=pair.join(':');if(seen.has(k)||!x.matched.length)continue;seen.add(k);associations.push({from:pair[0],to:pair[1],terms:x.matched,kind:'associação lexical; não confirma relação causal'});}
 return {version:1,plan,status:stop|| (rows.every(r=>r.status==='analisado')?'concluído':'parcial'),rows,matches,associations,warning:'Relatórios e relações lexicais, não inferência multimodal generativa. OCR experimental, áudio acústico (sem transcrição), vídeo amostrado (sem reconhecimento de objetos), geometria estimada, código sem execução. Não salva memória nem altera arquivos automaticamente.'};
}
export function formatMultifile(r){return [r.plan.project+' | '+r.plan.revision+' | '+r.status,'Arquivos analisados: '+r.rows.filter(x=>x.status==='analisado').length+'/'+r.rows.length,...r.rows.map(x=>x.id+' '+x.name+' — '+x.status+(x.summary?'\n'+x.summary.slice(0,600):' | '+(x.reason||''))),'Evidências relacionadas à pergunta: '+(r.matches.map(x=>x.id+' ('+x.matched.join(', ')+')').join('; ')||'nenhuma correspondência lexical'),'Associações entre modalidades: '+r.associations.length,r.warning].join('\n');}
