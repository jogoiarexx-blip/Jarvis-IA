// CP80: local read-only game audit and declared A/B evidence.
import {reviewFrames,moduleChecks} from './frame-review.js';
import {category,duplicateGroups} from './archives.js';
import {validPath,language,auditProject} from './code-audit.js';
import {readModel} from './models-3d.js';
import {optimizationNotes} from './agents.js';
const MiB=1048576;
const limits={files:4096,code:64,codeTotal:2000000,hash:64*MiB,model:16*MiB,models:4};
const relevant=new Set(['texturas/imagens','modelos 3D','áudio']);
const ignored=p=>/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(p);
export async function auditGameFiles(input,{signal,onProgress=()=>{},services={},onSources=()=>{}}={}){
 if(!Array.isArray(input)||!input.length||input.length>limits.files)throw Error('Selecione de 1 a 4096 arquivos');
 const seen=new Set(),files=input.map(f=>{const path=validPath(f.webkitRelativePath||f.name);if(seen.has(path.toLowerCase())||!Number.isSafeInteger(f.size)||f.size<0)throw Error('Caminho duplicado ou tamanho inválido');seen.add(path.toLowerCase());return {path,bytes:f.size,category:category(path),ignored:ignored(path),file:f};});
 const stop=()=>{if(signal?.aborted)throw Error('Auditoria cancelada');};
 const totals={},active=files.filter(f=>!f.ignored);let totalBytes=0;
 for(const f of active){totalBytes+=f.bytes;if(!Number.isSafeInteger(totalBytes))throw Error('Tamanho total inválido');const t=totals[f.category]??={files:0,bytes:0};t.files++;t.bytes+=f.bytes;}
 const code=[],codeSkipped=[],models=[],modelSkipped=[],hashSkipped=[],hashed=[];let codeBytes=0,hashBytes=0;
 const bySize=new Map();for(const f of active){if(!relevant.has(f.category)||!f.bytes)continue;const a=bySize.get(f.bytes)||[];a.push(f);bySize.set(f.bytes,a);}
 const candidates=new Set([...bySize.values()].filter(a=>a.length>1).flat().map(f=>f.path));
 const hash=services.hash|| (async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join(''));
 const model=services.model||readModel;
 for(let i=0;i<active.length;i++){
 stop();const f=active[i];
 if(['JavaScript','TypeScript','C','C++','C/C++','C#','GDScript','GLSL','HLSL','WGSL','Python','Lua','JSON'].includes(language(f.path))){
 if(f.bytes>200000||code.length>=limits.code||codeBytes+f.bytes>limits.codeTotal)codeSkipped.push(f.path);
 else try{codeBytes+=f.bytes;const b=await f.file.arrayBuffer();if(b.byteLength!==f.bytes)throw Error('Tamanho divergente');const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:/\.(?:js|mjs|cjs)$/i.test(f.path)}).decode(b);if(text.includes('\0'))throw Error('Binário');code.push({path:f.path,text});}catch{codeSkipped.push(f.path);}
 }
 if(candidates.has(f.path)){
 if(f.bytes>limits.model||hashBytes+f.bytes>limits.hash)hashSkipped.push(f.path);
 else try{hashBytes+=f.bytes;const b=await f.file.arrayBuffer();if(b.byteLength!==f.bytes)throw Error('Tamanho divergente');const h=await hash(b);if(!/^[a-f0-9]{64}$/.test(h))throw Error('Hash inválido');hashed.push({path:f.path,bytes:f.bytes,hash:h});}catch{hashSkipped.push(f.path);}
 }
 if(/\.(glb|gltf|obj)$/i.test(f.path)){
 if(f.bytes>limits.model||models.length>=limits.models||models.length+modelSkipped.filter(x=>x.reason==='falha de leitura').length>=limits.models)modelSkipped.push({path:f.path,reason:'limite de análise'});
 else try{const r=await model(f.file);if(!Number.isFinite(r.report?.triangles)||r.report.triangles<0)throw Error('Inventário inválido');models.push({path:f.path,report:r.report});}catch{modelSkipped.push({path:f.path,reason:'falha de leitura'});}
 }
 if(i%16===0){onProgress({processed:i+1,total:active.length});await new Promise(r=>setTimeout(r,0));}
 }
 stop();const audit=code.length?auditProject(code):null,duplicates=duplicateGroups(hashed),redundantBytes=duplicates.reduce((n,g)=>n+g.redundantBytes,0),recommendations=[];
 const add=(id,source,proposal,acceptance)=>recommendations.push({id,source,proposal,acceptance,status:'hipótese a testar'});
 if(duplicates.length)add('reuse','SHA-256: '+duplicates.length+' grupos','Reaproveitar assets idênticos por referência/cache; não excluir arquivos automaticamente.','Confirmar referências, materiais, licenças e equivalência visual; testar carregamento.');
 if(totals['texturas/imagens'])add('textures','Inventário de imagens: '+totals['texturas/imagens'].bytes+' bytes em disco','Avaliar KTX2/Basis quando compatível, atlas por material e mipmaps; preservar resolução relevante.','Comparar capturas, transparência, normal maps, VRAM e carregamento; manter fallback.');
 if(totals['modelos 3D'])add('geometry','Inventário de modelos: '+totals['modelos 3D'].bytes+' bytes em disco','Avaliar meshopt/Draco, materiais compartilhados, LOD e instancing quando apropriados.','Preservar UV, rig, animações, silhueta e colisões; medir CPU/GPU e memória.');
 const frames=reviewFrames(code);
 frames.imports=moduleChecks(audit?.unresolved||[],active);
 frames.skipped.push(...codeSkipped.filter(path=>/\.(?:js|mjs|cjs)$/i.test(path)).map(path=>({path,reason:'Arquivo omitido na leitura'})));
 // Keep the broad audit for inspection, but prefer syntax over proximity for frame advice.
 const parsed=new Set(frames.paths);
 const focused=audit&&{...audit,reports:audit.reports.map(f=>parsed.has(f.path)?{...f,findings:f.findings.filter(x=>!x.id.startsWith('frame-'))}:f)};
 for(const f of frames.findings.slice(0,8))add('loop-'+recommendations.length,f.path+':'+f.line,f.proposal,f.check);
 for(const item of optimizationNotes({audit:focused}).items)add('code-'+recommendations.length,item.source,item.proposal,'Reproduzir cenário e medir uma alteração por vez; testar comportamento e qualidade.');
 for(const m of models)for(const proposal of (m.report.suggestions||[]).slice(0,3))add('model-'+recommendations.length,m.path,proposal,'Medir custo real e preservar aparência, animações e referências.');
 onSources(code.filter(f=>/\.(?:js|mjs|cjs)$/i.test(f.path)));
 return {version:1,frames,inventory:{files:active.length,ignored:files.length-active.length,totalBytes,categories:totals,largest:active.map(({file,...f})=>f).sort((a,b)=>b.bytes-a.bytes).slice(0,20)},duplicates:{groups:duplicates,hashed:hashed.length,candidates:candidates.size,skipped:hashSkipped,redundantBytes,bytesProcessed:hashBytes},audit,codeSkipped,models,modelSkipped,recommendations,warning:'Auditoria local e parcial. Bytes em disco não são VRAM/RAM; duplicatas indicam economia potencial, não remoção segura. Nenhuma alteração aplicada nem FPS medido.'};
}
const metrics=['fps','frameP95Ms','loadMs','memoryMiB'];
const median=a=>[...a].sort((x,y)=>x-y)[1];
export function compareGameRuns(input){
 if(!input||typeof input.scenario!=='string'||!input.scenario.trim()||input.scenario.length>300||typeof input.hardware!=='string'||!input.hardware.trim()||input.hardware.length>200||typeof input.settings!=='string'||!input.settings.trim()||input.settings.length>300||typeof input.baselineRevision!=='string'||!input.baselineRevision.trim()||input.baselineRevision.length>120||typeof input.candidateRevision!=='string'||!input.candidateRevision.trim()||input.candidateRevision.length>120||input.baselineRevision.trim()===input.candidateRevision.trim())throw Error('Informe cenário, hardware, configurações e revisões distintas');
 if(!['preservada','regrediu','não avaliada'].includes(input.visual)||!['aprovado','falhou','não avaliado'].includes(input.gameplay)||typeof input.evidence!=='string'||input.evidence.length>1000)throw Error('Revisão inválida');
 const read=rows=>{if(!Array.isArray(rows)||rows.length!==3)throw Error('Informe exatamente 3 medições por versão');return rows.map(r=>Object.fromEntries(metrics.map(k=>{const v=r?.[k];if(typeof v!=='number'||!Number.isFinite(v)||v<=0||v>1e9)throw Error('Medição inválida: '+k);return [k,v];})));};
 const a=read(input.baseline),b=read(input.candidate),results=metrics.map(k=>{const before=median(a.map(r=>r[k])),after=median(b.map(r=>r[k])),gain=(k==='fps'?after-before:before-after)/before*100;return {metric:k,before,after,gainPercent:gain};});
 const reasons=[];if(input.visual!=='preservada')reasons.push('Qualidade visual não confirmada');if(input.gameplay!=='aprovado')reasons.push('Gameplay não aprovado');if(!input.evidence.trim())reasons.push('Evidência de revisão ausente');if(results.some(r=>r.gainPercent< -5))reasons.push('Regressão superior a 5% em uma métrica');if(!results.some(r=>r.gainPercent>=5))reasons.push('Nenhuma melhoria de pelo menos 5% nas medianas');
 return {version:1,scenario:input.scenario,hardware:input.hardware,settings:input.settings,baselineRevision:input.baselineRevision,candidateRevision:input.candidateRevision,baseline:a,candidate:b,visual:input.visual,gameplay:input.gameplay,evidence:input.evidence,results,reasons,status:reasons.length?'revisão necessária':'candidata para revisão final',warning:'Medições e verificações declaradas pelo usuário, não realizadas pelo Jarvis. Limiar heurístico de 5%, sem significância estatística; repetir A/B e revisar antes de publicar.'};
}
export function formatGameAudit(r){return ['Arquivos: '+r.inventory.files+' | Bytes em disco: '+r.inventory.totalBytes,'Duplicatas SHA-256: '+r.duplicates.groups.length+' grupos | Economia potencial: '+r.duplicates.redundantBytes+' bytes','Fontes analisadas: '+(r.audit?.files||0)+' | Modelos: '+r.models.length,'Omitidos: código '+r.codeSkipped.length+', hash '+r.duplicates.skipped.length+', modelos '+r.modelSkipped.length,...r.recommendations.map(x=>x.source+' — '+x.proposal),r.warning].join('\n');}
