// CP32: local ZIP inventory and bounded extraction; never executes contents.
import {language,auditProject,triageProject} from './code-audit.js';
const MiB=1024*1024;
export const LIMITS=Object.freeze({archive:128*MiB,entries:4096,declared:2*1024*MiB,entry:16*MiB,hashBudget:64*MiB,code:200000,codeTotal:2000000,codeFiles:64,createTotal:64*MiB});
const zipLoad=()=>import('https://cdn.jsdelivr.net/npm/@zip.js/zip.js@2.7.57/+esm');
export function safePath(path){
 if(typeof path!=='string'||!path||path.length>240||/[\x00-\x1f\x7f\\:]/.test(path)||path.startsWith('/'))throw Error('Caminho ZIP inseguro');
 const p=path.endsWith('/')?path.slice(0,-1):path;
 if(!p||p.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('Caminho ZIP inseguro');
 return p;
}
export function category(path){
 const ext=path.split('/').pop().split('.').pop().toLowerCase();
 if(/^(png|jpe?g|webp|gif|bmp|tga|dds|ktx2?|basis|avif|svg|hdr|exr)$/.test(ext))return 'texturas/imagens';
 if(/^(glb|gltf|obj|fbx|dae|stl|ply|blend|mtl)$/.test(ext))return 'modelos 3D';
 if(/^(wav|mp3|ogg|flac|aac|m4a|opus)$/.test(ext))return 'áudio';
 if(/^(mp4|mov|webm|avi)$/.test(ext))return 'vídeo';
 if(/^(zip|rar|7z|gz|tar|bz2)$/.test(ext))return 'arquivos compactados';
 if(/^(md|txt|pdf|docx|xlsx|pptx)$/.test(ext))return 'documentos';
 if(language(path)!=='Desconhecida')return 'código/dados';
 return 'outros';
}
const ignored=p=>/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(p);
export function inspectEntries(entries){
 if(!Array.isArray(entries)||entries.length>LIMITS.entries)throw Error('ZIP excede 4096 entradas');
 const seen=new Set(),files=[],dirs=[];let total=0,compressed=0;
 for(const e of entries){const path=safePath(e.filename);if(seen.has(path))throw Error('Caminho duplicado: '+path);seen.add(path);
 const u=e.uncompressedSize,c=e.compressedSize;
 if(!Number.isSafeInteger(u)||u<0||!Number.isSafeInteger(c)||c<0||(total+=u)>LIMITS.declared)throw Error('Tamanho declarado inválido ou acima de 2 GiB');
 compressed+=c;
 const mode=Number(e.externalFileAttributes||0)>>>16,kind=mode&0xf000;
 if(kind&&kind!==0x8000&&kind!==0x4000)throw Error('Link simbólico ou entrada especial recusada: '+path);
 if(e.directory){if(u!==0)throw Error('Diretório inválido');dirs.push(path);continue;}
 const ratio=u/Math.max(1,c),blocked=e.encrypted?'criptografado':u>LIMITS.entry?'acima de 16 MiB':u>MiB&&ratio>200?'taxa de compressão extrema':null;
 files.push({path,bytes:u,compressed:c,category:category(path),blocked,ignored:ignored(path)});
 }
 const filePaths=new Set(files.map(f=>f.path));for(const p of [...filePaths,...dirs]){const parts=p.split('/');while(parts.length>1){parts.pop();if(filePaths.has(parts.join('/')))throw Error('Conflito arquivo/diretório');}}
 const categories={};for(const f of files){const k=f.category;categories[k]??={files:0,bytes:0};categories[k].files++;categories[k].bytes+=f.bytes;}
 const groups=new Map();for(const f of files){if(!f.bytes||f.blocked)continue;const a=groups.get(f.bytes)||[];a.push(f.path);groups.set(f.bytes,a);}
 return {files,dirs:dirs.length,dirPaths:dirs,total,compressed,categories,largest:[...files].sort((a,b)=>b.bytes-a.bytes).slice(0,20),candidates:[...groups.values()].filter(a=>a.length>1),blocked:files.filter(f=>f.blocked).length};
}
export function summarize(info){
 const suggestions=[];const total=info.total||1;
 for(const [k,v] of Object.entries(info.categories)){if(v.bytes/total<.15)continue;
 if(k==='texturas/imagens')suggestions.push('Texturas/imagens: verificar reuso, resolução, atlas e KTX2/WebP conforme finalidade; medir qualidade.');
 if(k==='modelos 3D')suggestions.push('Modelos: avaliar geometria, materiais compartilhados, LOD e compressão glTF; preservar aparência.');
 if(k==='áudio')suggestions.push('Áudio: avaliar codec, bitrate e canais conforme uso.');
 if(k==='arquivos compactados')suggestions.push('Arquivos compactados: verificar se backups e pacotes redundantes precisam ser distribuídos.');
 }
 return {files:info.files.length,dirs:info.dirs,totalBytes:info.total,compressedEntryBytes:info.compressed,categories:info.categories,largest:info.largest,blocked:info.blocked,sameSizeGroups:info.candidates.length,suggestions,warning:'Inventário baseado em metadados declarados pelo ZIP. Mesmo tamanho não confirma duplicata.'};
}
async function open(file,fn,load=zipLoad){
 if(!file||!Number.isSafeInteger(file.size)||file.size<22||file.size>LIMITS.archive)throw Error('ZIP inválido ou acima de 128 MiB');
 const z=await load(),reader=new z.ZipReader(new z.BlobReader(file));try{const entries=await reader.getEntries(),info=inspectEntries(entries);const map=new Map(entries.filter(e=>!e.directory).map(e=>[safePath(e.filename),e]));return await fn(info,map,z);}finally{await reader.close();}
}
export async function readBounded(entry,limit=LIMITS.entry){
 if(!entry||entry.encrypted||!Number.isSafeInteger(entry.uncompressedSize)||entry.uncompressedSize<0||entry.uncompressedSize>limit||entry.uncompressedSize>LIMITS.entry)throw Error('Entrada não permitida ou acima do limite');
 const data=new Uint8Array(entry.uncompressedSize);let n=0;
 // Writable wrapper accepted by zip.js 2.7.57; refuse excess actual output.
 const writable=new WritableStream({write(chunk){if(!(chunk instanceof Uint8Array)||n+chunk.length>data.length||n+chunk.length>limit)throw Error('Saída descompactada excedeu limite declarado');data.set(chunk,n);n+=chunk.length;}});
 await entry.getData({writable},{checkSignature:true});
 if(n!==data.length)throw Error('Tamanho descompactado diverge do declarado');
 return data;
}
export async function inventoryZIP(file,load=zipLoad){return open(file,async info=>({summary:summarize(info),files:info.files}),load);}
export async function extractZIP(file,path,load=zipLoad){path=safePath(path);return open(file,async(info,map)=>{const f=info.files.find(x=>x.path===path);if(!f||f.blocked)throw Error('Entrada indisponível ou bloqueada');return {path,blob:new Blob([await readBounded(map.get(path))],{type:'application/octet-stream'})};},load);}
export async function auditZIP(file,{load=zipLoad,onProgress=()=>{}}={}){
 return open(file,async(info,map)=>{
 const files=[],skipped=[];let bytes=0;
 for(const f of info.files){if(f.ignored||language(f.path)==='Desconhecida')continue;
 if(f.blocked||f.bytes>LIMITS.code||files.length>=LIMITS.codeFiles||bytes+f.bytes>LIMITS.codeTotal){skipped.push(f.path);continue;}
 try{const data=await readBounded(map.get(f.path),LIMITS.code),text=new TextDecoder('utf-8',{fatal:true}).decode(data);if(text.includes('\0'))throw Error('binário');files.push({path:f.path,text});bytes+=data.length;}catch{skipped.push(f.path);}
 onProgress(files.length);await new Promise(r=>setTimeout(r,0));
 }
 return {inventory:summarize(info),audit:files.length?auditProject(files):null,skipped,warning:'Auditoria limitada às fontes legíveis selecionadas; arquivos omitidos podem conter dependências.'};
 },load);
}
export function duplicateGroups(items){
 const groups=new Map();for(const x of items){const k=x.bytes+':'+x.hash;const a=groups.get(k)||[];a.push(x);groups.set(k,a);}
 return [...groups.values()].filter(a=>a.length>1).map(a=>({paths:a.map(x=>x.path),bytesEach:a[0].bytes,sha256:a[0].hash,redundantBytes:a[0].bytes*(a.length-1)}));
}
export async function findDuplicates(file,{load=zipLoad,onProgress=()=>{}}={}){
 if(!globalThis.crypto?.subtle)throw Error('SHA-256 indisponível neste navegador');
 return open(file,async(info,map)=>{
 const candidates=new Set(info.candidates.flat()),items=[],skipped=[];let bytes=0;
 for(const f of info.files){if(!candidates.has(f.path))continue;if(bytes+f.bytes>LIMITS.hashBudget){skipped.push(f.path);continue;}
 bytes+=f.bytes;try{const data=await readBounded(map.get(f.path)),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');items.push({path:f.path,bytes:f.bytes,hash});}catch{skipped.push(f.path);}
 onProgress(items.length,candidates.size);await new Promise(r=>setTimeout(r,0));}
 const groups=duplicateGroups(items);return {groups,hashed:items.length,skipped,blocked:info.blocked,bytesProcessed:bytes,redundantBytes:groups.reduce((s,g)=>s+g.redundantBytes,0),warning:'Duplicatas por SHA-256 e tamanho. Economia é potencial em bytes descompactados; não remover automaticamente pois referências podem depender dos caminhos.'};
 },load);
}
export function validateCreate(files){
 if(!Array.isArray(files)||!files.length||files.length>256)throw Error('Selecione de 1 a 256 arquivos');
 let bytes=0;const seen=new Set();return files.map(f=>{const path=safePath(f.path);if(seen.has(path)||!f.blob||!Number.isSafeInteger(f.blob.size)||f.blob.size<0||f.blob.size>LIMITS.entry||(bytes+=f.blob.size)>LIMITS.createTotal)throw Error('Arquivo duplicado ou acima dos limites');seen.add(path);return {path,blob:f.blob};});
}
export async function createZIP(files,load=zipLoad){
 const a=validateCreate(files),z=await load(),w=new z.ZipWriter(new z.BlobWriter('application/zip'));try{for(const f of a)await w.add(f.path,new z.BlobReader(f.blob),{level:5});}catch(e){await w.close().catch(()=>{});throw e;}return w.close();
}

// Bounded source triage with original ZIP paths; no archive content is executed.
export async function triageZIP(file,context,{load=zipLoad,onProgress=()=>{},cancelled=()=>false}={}){
 if(!context||typeof context.problem!=='string'||!context.problem.trim()||context.problem.length>500)throw Error('Contexto inválido');
 return open(file,async(info,map)=>{
  const sources=[],skipped=[];let bytes=0,attempted=0;
  const eligible=info.files.filter(f=>/\.(?:js|mjs|cjs|jsx|ts|tsx|json)$/i.test(f.path));
  const tokens=new Set(context.problem.match(/[A-Za-z0-9_./-]+/g)||[]);
  const names=new Map();for(const f of eligible){const name=f.path.split('/').at(-1);names.set(name,(names.get(name)||0)+1);}
  const priority=f=>tokens.has(f.path)?2:names.get(f.path.split('/').at(-1))===1&&tokens.has(f.path.split('/').at(-1))?1:0;
  const ordered=[...eligible].sort((a,b)=>priority(b)-priority(a)||a.path.localeCompare(b.path));
  for(const f of ordered){
   if(cancelled())throw Error('Triagem cancelada');
   let reason=f.ignored?'diretório de dependências/build ignorado':f.blocked||null;
   if(!reason&&(f.bytes>LIMITS.code||attempted>=LIMITS.codeFiles||bytes+f.bytes>LIMITS.codeTotal))reason='limite de amostra';
   if(reason){skipped.push({path:f.path,reason});continue;}
   attempted++;bytes+=f.bytes;
   try{const data=await readBounded(map.get(f.path),LIMITS.code),text=new TextDecoder('utf-8',{fatal:true}).decode(data);if(text.includes('\0'))throw Error('binário');sources.push({path:f.path,text});}catch{skipped.push({path:f.path,reason:'extração ou texto inválido'});}
   onProgress(sources.length,eligible.length);await new Promise(r=>setTimeout(r,0));
  }
  if(cancelled())throw Error('Triagem cancelada');
  const directories=new Map();
  for(const f of info.files){const slash=f.path.lastIndexOf('/'),directory=slash<0?'(raiz)':f.path.slice(0,slash);const row=directories.get(directory)||{directory,files:0,bytes:0};row.files++;row.bytes+=f.bytes;directories.set(directory,row);}
  const architecture=[...directories.values()].sort((a,b)=>a.directory.localeCompare(b.directory));
  return {inventory:summarize(info),architecture:architecture.slice(0,120),omittedDirectories:Math.max(0,architecture.length-120),eligible:eligible.length,analyzed:sources.length,attempted,bytesProcessed:bytes,skipped,triage:sources.length?triageProject(sources,context):null,warning:'Inventário de todo o ZIP; análise estática limitada à amostra de até 64 fontes JS/TS/JSON e 2 MB. Diretórios e imports não comprovam arquitetura semântica nem causa. Nenhum arquivo executado ou alterado.'};
 },load);
}


// Rebuild only bounded, fully readable archives. Never silently omit entries.
const zipHash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
function patchableArchive(info){
 if(info.files.length+info.dirs>256||info.total>LIMITS.createTotal||info.blocked)throw Error('Reconstrução integral exige até 256 entradas, 64 MiB descompactados e nenhuma entrada bloqueada.');
}
async function zipPatchSource(file,path,load){
 path=safePath(path);
 return open(file,async(info,map)=>{
  patchableArchive(info);const f=info.files.find(x=>x.path===path);
  if(!f||f.ignored||f.bytes>LIMITS.code)throw Error('Fonte indisponível ou fora dos limites');
  const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await readBounded(map.get(path),LIMITS.code));
  return {raw,name:path.split('/').at(-1)};
 },load);
}
export async function prepareZIPPatch(file,path,{load=zipLoad}={}){
 if(!file||file.size>LIMITS.createTotal)throw Error('ZIP acima de 64 MiB para reconstrução');
 const {raw,name}=await zipPatchSource(file,path,load),{proposePatch}=await import('./code-patch.js'),p=await proposePatch(name,raw);
 return {version:1,path,archiveSha256:await zipHash(await file.arrayBuffer()),bundle:p.bundle,diff:p.diff,manualFindings:p.manualFindings,warning:'Candidata para revisão. O ZIP reconstruído preserva caminhos e bytes dos demais arquivos, não metadados como permissões, datas, comentários ou compressão. Guarde o ZIP original para reversão exata.'};
}
export async function rebuildZIPPatch(file,expected,{approved=false,load=zipLoad,cancelled=()=>false,onProgress=()=>{}}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 const stop=()=>{if(cancelled())throw Error('Reconstrução cancelada');};
 stop();const plan=await prepareZIPPatch(file,expected?.path,{load});
 if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('ZIP ou plano alterado; prepare novamente');
 if(!plan.bundle.edits.length)throw Error('Nenhuma correção candidata');
 const {raw,name}=await zipPatchSource(file,plan.path,load),{validatePatch}=await import('./patch-validation.js');
 const checked=await validatePatch(name,raw,plan.bundle,{approved:true});stop();
 if(!checked.ok)return {ok:false,report:{path:plan.path,validation:checked.report,warning:plan.warning}};
 const {rebuilt,expectedHashes}=await rebuildArchive(file,new Map([[plan.path,new TextEncoder().encode(checked.patch.candidate)]]),{load,stop,onProgress});
 stop();
 return {ok:true,blob:rebuilt.blob,report:{path:plan.path,archiveSha256:plan.archiveSha256,candidateArchiveSha256:await zipHash(await rebuilt.blob.arrayBuffer()),filesVerified:expectedHashes.size,dirsVerified:rebuilt.dirs.length,baseSha256:plan.bundle.baseSha256,candidateSha256:plan.bundle.candidateSha256,validation:checked.report,bundle:plan.bundle,warning:plan.warning}};
}

async function rebuildArchive(file,candidates,{load,stop,onProgress}){
 const expectedHashes=new Map();
 const rebuilt=await open(file,async(info,map,z)=>{
  patchableArchive(info);if(info.total+info.files.reduce((n,f)=>n+(candidates.has(f.path)?candidates.get(f.path).length-f.bytes:0),0)>LIMITS.createTotal)throw Error('Candidata acima do limite total');
  const writer=new z.ZipWriter(new z.BlobWriter('application/zip'));
  try{
   for(const dir of info.dirPaths){stop();await writer.add(dir+'/',undefined,{directory:true,level:0});}
   let count=0;
   for(const f of info.files){stop();const data=candidates.has(f.path)?candidates.get(f.path):await readBounded(map.get(f.path));expectedHashes.set(f.path,await zipHash(data));await writer.add(f.path,new z.BlobReader(new Blob([data])),{level:0});onProgress(++count,info.files.length);}
   return {blob:await writer.close(),dirs:[...info.dirPaths].sort()};
  }catch(e){await writer.close().catch(()=>{});throw e;}
 },load);
 stop();
 await open(rebuilt.blob,async(info,map)=>{
  if(JSON.stringify([...info.dirPaths].sort())!==JSON.stringify(rebuilt.dirs)||info.files.length!==expectedHashes.size)throw Error('Estrutura do ZIP candidato divergente');
  for(const f of info.files){stop();if(!expectedHashes.has(f.path)||await zipHash(await readBounded(map.get(f.path)))!==expectedHashes.get(f.path))throw Error('Integridade divergente: '+f.path);}
 },load);
 return {rebuilt,expectedHashes};
}

function batchPaths(paths){
 if(!Array.isArray(paths)||!paths.length||paths.length>8)throw Error('Selecione de 1 a 8 fontes');
 const normalized=paths.map(safePath);
 if(new Set(normalized).size!==normalized.length)throw Error('Fonte duplicada');
 return normalized.sort();
}
// Read a bounded, deterministic dependency sample, prioritizing all selected files.
async function batchSources(file,paths,load,stop=()=>{}){
 return open(file,async(info,map)=>{
  patchableArchive(info);
  const selected=new Set(paths),files=info.files.filter(f=>/\.(?:js|mjs|cjs|jsx|ts|tsx|json)$/i.test(f.path));
  if(paths.some(p=>!files.some(f=>f.path===p&&!f.ignored&&f.bytes<=LIMITS.code)))throw Error('Fonte selecionada indisponível');
  files.sort((a,b)=>Number(selected.has(b.path))-Number(selected.has(a.path))||a.path.localeCompare(b.path));
  const sources=[],skipped=[];let bytes=0,attempted=0;
  for(const f of files){
   stop();if(f.ignored||f.bytes>LIMITS.code||attempted>=LIMITS.codeFiles||bytes+f.bytes>LIMITS.codeTotal){skipped.push(f.path);continue;}
   attempted++;bytes+=f.bytes;
   try{const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await readBounded(map.get(f.path),LIMITS.code));if(text.includes('\0'))throw Error('Binário');sources.push({path:f.path,text});}catch{skipped.push(f.path);}
   await new Promise(r=>setTimeout(r,0));
  }
  if(paths.some(p=>!sources.some(f=>f.path===p)))throw Error('Amostra não contém todas as fontes selecionadas');
  return {sources,skipped};
 },load);
}
export async function prepareZIPBatch(file,paths,{load=zipLoad}={}){
 if(!file||file.size>LIMITS.createTotal)throw Error('ZIP acima de 64 MiB para reconstrução');
 paths=batchPaths(paths);const {sources,skipped}=await batchSources(file,paths,load),{proposePatch}=await import('./code-patch.js'),patches=[];
 for(const path of paths){const source=sources.find(f=>f.path===path),p=await proposePatch(path.split('/').at(-1),source.text);patches.push({path,bundle:p.bundle,diff:p.diff,manualFindings:p.manualFindings});}
 const graph=auditProject(sources),selected=new Set(paths);
 return {version:1,paths,archiveSha256:await zipHash(await file.arrayBuffer()),patches,dependencySample:{files:sources.map(f=>f.path),skipped,affectedEdges:graph.edges.filter(e=>selected.has(e.from)||selected.has(e.to)),unresolved:graph.unresolved.filter(e=>selected.has(e.from))},warning:'Lote revisável: somente correções do catálogo, não reparo semântico coordenado. Validação estática de dependências na amostra; nenhuma execução. Preserve o ZIP original; metadados e compressão não são preservados.'};
}
export async function rebuildZIPBatch(file,expected,{approved=false,load=zipLoad,cancelled=()=>false,onProgress=()=>{}}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 const stop=()=>{if(cancelled())throw Error('Reconstrução cancelada');};
 stop();const plan=await prepareZIPBatch(file,expected?.paths,{load});stop();
 if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('ZIP ou plano alterado; prepare novamente');
 const report={archiveSha256:plan.archiveSha256,paths:plan.paths,validations:[],dependencySample:plan.dependencySample,warning:plan.warning};
 const {sources}=await batchSources(file,plan.paths,load,stop),{validatePatch}=await import('./patch-validation.js'),candidates=new Map(),texts=new Map();
 for(const p of plan.patches){
  stop();if(!p.bundle.edits.length){report.validations.push({path:p.path,ok:false,reason:'Nenhuma correção candidata'});return {ok:false,report};}
  const checked=await validatePatch(p.path.split('/').at(-1),sources.find(f=>f.path===p.path).text,p.bundle,{approved:true});stop();
  report.validations.push({path:p.path,ok:checked.ok,report:checked.report});
  if(!checked.ok)return {ok:false,report};
  texts.set(p.path,checked.patch.candidate);candidates.set(p.path,new TextEncoder().encode(checked.patch.candidate));
 }
 const before=auditProject(sources),after=auditProject(sources.map(f=>({path:f.path,text:texts.get(f.path)??f.text})));
 const graph=r=>JSON.stringify({edges:r.edges,unresolved:r.unresolved,cycles:r.cycles,external:r.external,declared:r.declared});
 report.dependenciesPreserved=graph(before)===graph(after);
 if(!report.dependenciesPreserved)return {ok:false,report};
 stop();const {rebuilt,expectedHashes}=await rebuildArchive(file,candidates,{load,stop,onProgress});
 stop();return {ok:true,blob:rebuilt.blob,report:{...report,candidateArchiveSha256:await zipHash(await rebuilt.blob.arrayBuffer()),filesVerified:expectedHashes.size,dirsVerified:rebuilt.dirs.length,patches:plan.patches.map(p=>({path:p.path,bundle:p.bundle}))}};
}


// Compare the exact approved base and candidate archives with a bounded test suite.
export async function compareZIPSmoke(base,candidate,report,cases,{load=zipLoad,runner,cancelled=()=>false}={}){
 const stop=()=>{if(cancelled())throw Error('Testes cancelados');};
 const m=await import('./zip-smoke.js'),validated=m.parseSmokeCases(JSON.stringify(cases));
 if(!base||!candidate||base.size>LIMITS.archive||candidate.size>LIMITS.archive||!report?.archiveSha256||!report?.candidateArchiveSha256)throw Error('Pacotes ou relatório inválidos');
 stop();if(await zipHash(await base.arrayBuffer())!==report.archiveSha256||await zipHash(await candidate.arrayBuffer())!==report.candidateArchiveSha256)throw Error('Hash do pacote diverge do relatório');
 const read=blob=>open(blob,async(info,map)=>{
  const values=new Map();
  for(const c of validated){stop();if(values.has(c.path))continue;const f=info.files.find(x=>x.path===c.path);if(!f||f.blocked||f.ignored||f.bytes>LIMITS.code){values.set(c.path,null);continue;}
   try{values.set(c.path,new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await readBounded(map.get(c.path),LIMITS.code)));}catch{values.set(c.path,null);}
  }
  return validated.map(c=>values.get(c.path));
 },load);
 const before=await read(base),after=await read(candidate);stop();
 const result=await (runner||m.smokeInWorker)(validated,before,after);stop();
 return {...result,archiveSha256:report.archiveSha256,candidateArchiveSha256:report.candidateArchiveSha256};
}
