// CP46: read-only adapter for GameForge portable backup v1.
import {auditProject,language} from './code-audit.js';
export const CONTRACT_REVISION='628c677e72ed85124fc504e68a23a338d119ca5c';
const allowed=new Set(["RELATORIO_CRIACAO_AUTONOMA.json","INTERPRETACAO_VISUAL.json","PLANO_APRENDIZADO.json","FONTES_ESTUDADAS.md","PERFIL_VISUAL.json","GUIA_VISUAL.md","index.html","style.css","game.js","engine-3d.js","THREE-LICENSE.txt","GDD_original.md","RELATORIO_GERACAO.md","RELATORIO_QA.md","RELATORIO_VISUAL_IA.md","RELATORIO_REFERENCIAS.md","MANIFESTO_SHMUP.md","RELATORIO_EVOLUCAO.md","PLANO_DESENVOLVIMENTO.md","RELATORIO_LEITURA_GDD.md","PLANO_TAREFAS_GDD.md","TAREFAS_GDD.json","CAMPANHA_EDITOR.md","ASSET_CENARIO.b64","ASSET_CENARIO.json","ASSET_LIBRARY.json","COMANDO_ORIGINAL.md","PLANO_INTERPRETACAO.md","CONTRATO_CAPACIDADES.md","CAPACIDADES.json","PLANO_REQUISITOS.md","FASES_EXECUTAVEIS.json","PLANO_FASES.md","SLICE_URBAN_3D.md","MODELO_ACOES.json","PLANO_ACOES.md","BRIEF_E_CHECKLIST_STUDIO.md","MAPA_DEPENDENCIAS.json","PLANO_AGENTES_STUDIO.md","MAPA_CODIGO_GF14.json","MATRIZ_REQUISITOS_GF14.json","RELATORIO_REQUISITOS_GF14.md","MANIFESTO_AGENTES_GF14.json","RESULTADOS_TESTES_GF15.json","RELATORIO_TESTES_GF15.md","RESULTADOS_AVANCADOS_GF16.json","RELATORIO_AVANCADO_GF16.md","RESULTADOS_RESTAURACAO_GF17.json","RELATORIO_RESTAURACAO_GF17.md","SNES2D_CONTRATO.json","SNES2D_LEIA.md","SNES2D_MAPAS.json","SNES2D_ATLAS.json","SCENE3D_LAYOUT.json","TREINAMENTO_3D_GF19.json","DIAGNOSTICO_3D_GF19.md","TREINAMENTO_VOXEL_GF22.json","DIAGNOSTICO_VOXEL_GF22.md"]);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),bytes=s=>new TextEncoder().encode(s).length;
const fail=s=>{throw Error(s);};
const clip=(s,n=280)=>typeof s==='string'?s.slice(0,n):'';
const bounded=(s,n,label)=>{if(typeof s!=='string'||s.length>n||s.includes('\0')||bytes(s)>n)fail(label+' inválido ou acima do limite');return s;};
const safe=p=>typeof p==='string'&&/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,100}$/.test(p)&&!['__proto__','constructor','prototype'].includes(p);
export function checksum(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0')+':'+s.length;}
export function fingerprint(files){return checksum(['game.js','style.css'].map(p=>p+'\0'+String(files[p]||'')).join('\0'));}
export function decodeForge(raw){
 bounded(raw,20000000,'Backup');let b;try{b=JSON.parse(raw);}catch{fail('JSON inválido');}
 if(!obj(b)||b.format!=='gameforge-project'||b.version!==1||!obj(b.project)||!obj(b.project.files))fail('Use backup portátil GameForge v1 (.gameforge.json)');
 const p=b.project,files=Object.create(null),ignored=[];
 for(const [path,content] of Object.entries(p.files)){if(!safe(path))fail('Caminho inválido');if(!allowed.has(path)){ignored.push(path);continue;}files[path]=bounded(content,path==='GDD_original.md'?1000000:path==='ASSET_LIBRARY.json'?10000:2000000,path);}
 if(Boolean(files['game.js'])!==Boolean(files['style.css']))fail('Backup incompleto: game.js/style.css');
 const history=p.history??[];if(!Array.isArray(history)||history.length>4)fail('Histórico inválido');
 return {name:bounded(p.name??'',360,'Nome'),gdd:bounded(p.gdd??'',1000000,'GDD'),instruction:bounded(p.instruction??'',40000,'Instrução'),projectId:clip(p.assetProjectId,100),studioVersion:clip(b.studioVersion,80),savedAt:clip(b.savedAt,80),files,ignored,historyCount:history.length};
}
function parse(files,name,w){if(!Object.hasOwn(files,name))return null;try{return JSON.parse(files[name]);}catch{w.push(name+' inválido');return null;}}
function specInfo(files,w){const m=files['game.js']?.match(/const GAME_SPEC = (\{[^\n]*\});/);try{const s=JSON.parse(m?.[1]??'null');if(!obj(s)||typeof s.title!=='string'||typeof s.genre!=='string'||!Array.isArray(s.stages)||!s.stages.length||s.stages.length>100||s.stages.some(x=>typeof x!=='string'))fail('spec');return {title:clip(s.title,120),genre:clip(s.genre,80),dimension:clip(s.dimension,30),stages:s.stages.map(x=>clip(x,120))};}catch{w.push('GAME_SPEC ausente ou inválido; não executado.');return null;}}
function gddRows(gdd){let section='',total=0;const rows=[];for(const [i,line] of gdd.split(/\r?\n/).entries()){const heading=line.match(/^\s*#{1,6}\s+(.+)$/);if(heading){section=clip(heading[1],100);continue;}const m=line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.+)$/);if(m){total++;if(rows.length<80)rows.push({line:i+1,section,description:clip(m[1]),status:'não avaliado'});}}return {rows,total};}
const counts=a=>a.reduce((m,x)=>(m[x.status]=(m[x.status]||0)+1,m),Object.create(null));
export function inspectForge(p){
 const files=p.files,warnings=[],fp=fingerprint(files),architecture=specInfo(files,warnings),gdd=gddRows(p.gdd||files['GDD_original.md']||'');
 const cap=parse(files,'CAPACIDADES.json',warnings),matrix=parse(files,'MATRIZ_REQUISITOS_GF14.json',warnings),handoff=parse(files,'MANIFESTO_AGENTES_GF14.json',warnings);
 const capabilities=[],requirements=[],tasks=[],protectedFiles=new Set();
 if(cap?.version===1&&Array.isArray(cap.items)&&cap.items.length<=120){for(const x of cap.items)if(obj(x)&&['implementada','configurada','pendente','incompatível'].includes(x.status)&&typeof x.description==='string')capabilities.push({status:x.status,description:clip(x.description),origin:clip(x.origin?.document,100),line:Number.isInteger(x.origin?.line)&&x.origin.line>0?x.origin.line:null,contract:clip(x.contract||x.test,180),note:'Declaração importada; teste não reexecutado.'});}else if(cap)warnings.push('Contrato de capacidades incompatível.');
 const matrixRuntimeMatches=!!(matrix?.version===14&&matrix.projectFingerprint===fp&&files['game.js']&&files['style.css']);
 if(matrix?.version===14&&Array.isArray(matrix.requirements)&&matrix.requirements.length<=40){for(const x of matrix.requirements)if(obj(x)&&['UNVERIFIED','UNSUPPORTED','OBSERVED_PARTIAL','ISSUE_DETECTED'].includes(x.status)&&typeof x.description==='string')requirements.push({id:clip(x.id,80),description:clip(x.description),source:clip(x.source,100),category:clip(x.category,60),declaredStatus:x.status,status:matrixRuntimeMatches?x.status:'UNVERIFIED',note:matrixRuntimeMatches?'Runtime coincide; GDD e QA não revalidados.':'Fingerprint divergente ou ausente.'});}else if(matrix)warnings.push('Matriz GF14 incompatível.');
 if(matrix&&!matrixRuntimeMatches)warnings.push('Matriz de requisitos desatualizada ou sem base verificável.');
 if(handoff?.version===14&&handoff.type==='AGENT_HANDOFF_MANIFEST'&&handoff.policy==='NO_EXECUTION'&&Array.isArray(handoff.tasks)&&handoff.tasks.length<=32&&Array.isArray(handoff.protectedFiles)){
 for(const f of handoff.protectedFiles)if(safe(f))protectedFiles.add(f);
 for(const t of handoff.tasks){if(!obj(t)||t.mode!=='PLAN_ONLY'||t.executable!==false||t.reviewRequired!==true||!Array.isArray(t.files)||t.files.length>8)continue;
 const targets=t.files.filter(f=>obj(f)&&safe(f.path)).map(f=>({path:f.path,protected:protectedFiles.has(f.path),matches:Object.hasOwn(files,f.path)&&checksum(files[f.path])===f.revision}));
 tasks.push({agent:clip(t.agentId,80),title:clip(t.title,120),targets,acceptance:Array.isArray(t.acceptance)?t.acceptance.filter(x=>typeof x==='string').slice(0,15).map(x=>clip(x,180)):[],status:targets.length===t.files.length&&targets.length&&targets.every(f=>f.matches&&!f.protected)?'base coincide; revisão necessária':'bloqueado ou sem alvo atual'});}
 }else if(handoff)warnings.push('Manifesto GF14 inválido; nenhuma permissão importada.');
 const selected=[],skipped=[];let chars=0;
 for(const [path,text] of Object.entries(files).sort(([a],[b])=>Number(b==='game.js')-Number(a==='game.js')||a.localeCompare(b))){
 if(!/\.(?:js|mjs|ts|html|css|json)$/i.test(path)||path==='engine-3d.js'||language(path)==='Desconhecida'||!text)continue;
 if(text.length>200000||chars+text.length>2000000||selected.length>=64){skipped.push(path);continue;}selected.push({path,text});chars+=text.length;}
 const a=selected.length?auditProject(selected):null;
 if(skipped.length)warnings.push('Auditoria omitiu arquivos acima dos limites; não truncou código.');
 if(files['engine-3d.js'])warnings.push('Engine 3D inventariado, não auditado.');
 if(p.ignored.length)warnings.push('Arquivos fora do contrato conhecido ignorados.');
 const checkpoints=[],seen=new Set();
 const add=(priority,task,source,acceptance)=>{const k=task.toLowerCase().trim();if(checkpoints.length>=32||seen.has(k))return;seen.add(k);checkpoints.push({id:'GF-J-'+String(checkpoints.length+1).padStart(2,'0'),priority,task,source,acceptance,status:'planejado'});};
 if(matrix&&!matrixRuntimeMatches)add('P0','Atualizar matriz de requisitos','MATRIZ_REQUISITOS_GF14.json','Gerar QA para a base atual.');
 for(const x of requirements.filter(x=>x.status==='ISSUE_DETECTED'))add('P0',x.description,'Matriz GF14 '+x.id,'Reproduzir problema e executar teste específico.');
 for(const x of capabilities.filter(x=>x.status==='incompatível'))add('P0',x.description,'CAPACIDADES.json','Resolver incompatibilidade sem remover requisito.');
 for(const x of capabilities.filter(x=>x.status==='pendente'))add('P1',x.description,'CAPACIDADES.json','Implementar e testar no motor correto.');
 for(const x of requirements.filter(x=>x.status==='UNSUPPORTED'))add('P1',x.description,'Matriz GF14 '+x.id,'Validar contrato e implementar antes de declarar concluído.');
 for(const x of (a?.unresolved??[]).slice(0,6))add('P1','Conferir import '+x.specifier,x.from+':'+x.line,'Confirmar dependência na árvore completa e executar build.');
 for(const x of requirements.filter(x=>['UNVERIFIED','OBSERVED_PARTIAL'].includes(x.status)).slice(0,8))add('P2',x.description,'Matriz GF14 '+x.id,'Executar teste específico e registrar evidência.');
 if(!requirements.length&&!capabilities.length)for(const x of gdd.rows.slice(0,8))add('P2',x.description,'GDD linha '+x.line,'Localizar implementação e teste; ausência de evidência não prova ausência de código.');
 return {format:'jarvis-gameforge-review',version:1,contractRevision:CONTRACT_REVISION,project:{name:p.name,id:p.projectId,studioVersion:p.studioVersion,savedAt:p.savedAt,historyIgnored:p.historyCount,fingerprint:fp},architecture,inventory:Object.entries(files).map(([path,text])=>({path,bytes:bytes(text),revision:checksum(text)})),ignored:p.ignored,gdd,capabilities,capabilityCounts:counts(capabilities),requirements,requirementCounts:counts(requirements),matrixRuntimeMatches,handoff:{protectedFiles:[...protectedFiles],tasks},audit:a?{files:a.files,lines:a.lines,findings:a.findings,unresolved:a.unresolved,cycles:a.cycles,reports:a.reports.filter(x=>x.findings.length).map(x=>({path:x.path,findings:x.findings.slice(0,12)})),skipped}:null,checkpoints,warnings,limitations:'Somente leitura; nenhum código executado, alterado ou publicado. FNV não é assinatura. GDD, QA e capacidades não verificados externamente. FPS e gameplay não medidos.'};
}
export function memoryDraft(r){if(r?.format!=='jarvis-gameforge-review'||r.version!==1)fail('Relatório incompatível');return {kind:'auditoria',state:'observado',topic:'Revisão GameForge',claim:('Projeto: '+r.project.name+'\nMotor: '+(r.architecture?.genre||'indeterminado')+'\nArquivos: '+r.inventory.length+'; requisitos GF14: '+r.requirements.length+'; checkpoints: '+r.checkpoints.length+'\n'+r.checkpoints.slice(0,5).map(x=>x.priority+' '+x.task).join('\n')+'\n'+r.limitations).slice(0,1800),source:'Backup GameForge v1',revision:r.project.fingerprint};}
