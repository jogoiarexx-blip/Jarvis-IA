// CP31: bounded static heuristic audit. Source is never executed.
const EXT={js:'JavaScript',mjs:'JavaScript',cjs:'JavaScript',jsx:'JavaScript',ts:'TypeScript',tsx:'TypeScript',py:'Python',c:'C',h:'C/C++',cpp:'C++',cc:'C++',hpp:'C++',cs:'C#',java:'Java',rs:'Rust',go:'Go',lua:'Lua',gd:'GDScript',glsl:'GLSL',vert:'GLSL',frag:'GLSL',hlsl:'HLSL',wgsl:'WGSL',html:'HTML',css:'CSS',json:'JSON',md:'Markdown'};
export function language(p){return EXT[p.split('.').pop().toLowerCase()]||'Desconhecida';}
const isJS=l=>l==='JavaScript'||l==='TypeScript';
export function validPath(p){if(typeof p!=='string'||!p||p.length>240||p.startsWith('/')||/[\x00-\x1f\\:]/.test(p)||p.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('Caminho inválido');return p;}
export function validateProject(files){if(!Array.isArray(files)||!files.length||files.length>64)throw Error('Use de 1 a 64 arquivos');const seen=new Set();let total=0;return files.map(f=>{const path=validPath(f?.path);if(seen.has(path)||typeof f.text!=='string'||f.text.length>200000||f.text.includes('\0')||(total+=f.text.length)>2000000)throw Error('Arquivo duplicado, inválido ou acima do limite');seen.add(path);return {path,text:f.text};});}
export function maskSource(t,lang){
 if(typeof t!=='string'||t.length>200000)throw Error('Código acima do limite');
 let out='',mode='',q='',start=0;const strings=[],blank=x=>x==='\n'||x==='\r'?x:' ',hash=['Python','GDScript'].includes(lang),lua=lang==='Lua';
 for(let i=0;i<t.length;i++){const c=t[i],n=t[i+1];
 if(mode==='line'){if(c==='\n'){mode='';out+=c;}else out+=blank(c);continue;}
 if(mode==='block'){if(c==='*'&&n==='/'){out+='  ';i++;mode='';}else out+=blank(c);continue;}
 if(mode==='string'){if(c==='\\'&&i+1<t.length){out+=blank(c)+blank(n);i++;continue;}if(t.startsWith(q,i)){strings.push({start,end:i+q.length,value:t.slice(start+q.length,i)});out+=' '.repeat(q.length);i+=q.length-1;mode='';}else out+=blank(c);continue;}
 if(hash&&c==='#'||lua&&c==='-'&&n==='-'||!hash&&!lua&&c==='/'&&n==='/'){out+=blank(c);mode='line';continue;}
 if(!hash&&!lua&&c==='/'&&n==='*'){out+='  ';i++;mode='block';continue;}
 if(c==='"'||c==="'"||isJS(lang)&&c.charCodeAt(0)===96){q=lang==='Python'&&t.slice(i,i+3)===c.repeat(3)?c.repeat(3):c;start=i;mode='string';out+=' '.repeat(q.length);i+=q.length-1;continue;}
 out+=c;
 }return {code:out,strings,unfinished:mode==='block'||mode==='string'};
}
const R=(id,severity,description,suggestion)=>({id,severity,description,suggestion});
const rules={
 dynamic:R('dynamic-code','alta','Execução dinâmica de texto','Evite eval/Function; valide entradas e use um interpretador restrito.'),
 html:R('unsafe-html','média','Atribuição de HTML dinâmico','Se houver entrada não confiável, use textContent ou sanitização adequada.'),
 loop:R('unbounded-loop','média','Laço potencialmente infinito','Verifique condição de saída, cancelamento e orçamento de tempo.'),
 alloc:R('frame-allocation','média','Criação de objeto em rotina possivelmente frequente','Meça alocações por frame e reutilize vetores, materiais e geometrias quando seguro.'),
 texture:R('frame-texture','alta','Carregamento de textura em rotina possivelmente frequente','Carregue assets fora do loop e compartilhe texturas em cache.'),
 read:R('gpu-readback','média','Leitura de GPU/Canvas potencialmente custosa','Meça stalls; reduza frequência de leitura e tamanho do buffer.'),
 sync:R('sync-io','média','Operação de I/O síncrona','Evite bloquear a thread principal quando aplicável.'),
 equality:R('loose-equality','baixa','Comparação com coerção de tipos','Confirme se a coerção é desejada antes de trocar por === ou !==.'),
 log:R('frame-log','baixa','Log em rotina possivelmente frequente','Reduza logs por frame; use amostragem ou diagnóstico.'),
 shadow:R('shadow-budget','baixa','Mapa de sombras de alta resolução','Meça custo de sombras e use qualidade adaptativa.'),
 todo:R('todo','informativa','Marcador TODO/FIXME','Revise a pendência; não é prova de bug.'),
 syntax:R('delimiter','média','Delimitadores aparentemente desequilibrados','Confirme com parser/compilador da linguagem.')
};
export function analyzeCode(path,text){
 validPath(path);if(typeof text!=='string'||text.length>200000||text.includes('\0'))throw Error('Código inválido');
 const lang=language(path),lines=text.split('\n'),findings=[],dependencies=[],seen=new Set();
 const add=(r,line)=>{const k=r.id+':'+line;if(findings.length<80&&!seen.has(k)){seen.add(k);findings.push({...r,line});}};
 const result=()=>({path,language:lang,lines:lines.length,characters:text.length,findings,dependencies:dependencies.slice(0,200)});
 if(lang==='JSON'){try{JSON.parse(text);}catch{add(R('invalid-json','alta','JSON inválido','Valide com parser JSON.'),1);}return result();}
 if(['Markdown','Desconhecida','HTML','CSS'].includes(lang))return result();
 const masked=maskSource(text,lang),code=masked.code,cl=code.split('\n'),stack=[];
 if(masked.unfinished)add(rules.syntax,lines.length);
 if(isJS(lang)||['C','C++','C/C++','C#','Java','Rust','Go','GLSL','HLSL','WGSL'].includes(lang)){
 for(let i=0,ln=1;i<code.length;i++){const c=code[i];if(c==='\n')ln++;if('([{'.includes(c))stack.push([c,ln]);else if(')]}'.includes(c)){const p=stack.pop();if(!p||'([{'.indexOf(p[0])!==')]}'.indexOf(c))add(rules.syntax,ln);}}
 for(const p of stack.slice(0,10))add(rules.syntax,p[1]);}
 if(isJS(lang))for(const s of masked.strings){if(dependencies.length>=200)break;const prefix=code.slice(Math.max(0,s.start-250),s.start);if(/(?:\bfrom\s*|\bimport\s*|\b(?:import|require)\s*\(\s*)$/.test(prefix)&&s.value.length<=200&&!/[\r\n]/.test(s.value))dependencies.push({specifier:s.value,line:code.slice(0,s.start).split('\n').length});}
 if(lang==='Python')cl.forEach((l,i)=>{if(dependencies.length>=200)return;const m=/^\s*(?:from\s+([\w.]+)\s+import|import\s+([\w.]+))/.exec(l);if(m)dependencies.push({specifier:m[1]||m[2],line:i+1});});
 let hot=-1;
 cl.forEach((l,i)=>{
 if(/\b(?:animate|renderLoop|gameLoop|tick|update|updateFrame|onFrame)\s*(?:\(|=)|\brequestAnimationFrame\s*\(/i.test(l))hot=i+35;
 if(/\b(?:for|while)\s*\(/.test(l)||/^\s*(?:for|while)\b/.test(l))hot=Math.max(hot,i+10);
 if(/\b(?:while\s*\(\s*true\s*\)|while\s+True\s*:|for\s*\(\s*;\s*;\s*\))/.test(l))add(rules.loop,i+1);
 if(isJS(lang)){if(/\b(?:eval|Function)\s*\(/.test(l))add(rules.dynamic,i+1);if(/\.\s*innerHTML\s*\+?=/.test(l))add(rules.html,i+1);if(/(^|[^=!])(?:==|!=)(?!=)/.test(l)&&!/\b(?:null|undefined)\b/.test(l))add(rules.equality,i+1);}
 if(/\b(?:readFileSync|writeFileSync|execSync|spawnSync)\s*\(/.test(l))add(rules.sync,i+1);
 if(/\b(?:readPixels|getImageData)\s*\(/.test(l))add(rules.read,i+1);
 if(/\bshadow\b.*\b(?:4096|8192|16384)\b/i.test(l))add(rules.shadow,i+1);
 if(i<=hot){if(/\bnew\s+(?:THREE\.)?(?:Vector[234]|Matrix[34]|Quaternion|Mesh|(?:\w+)?Geometry|(?:\w+)?Material|Texture)\s*\(/.test(l))add(rules.alloc,i+1);
 if(/\b(?:TextureLoader|loadTexture|loadAsync)\s*\(|\btextureLoader\s*\.\s*load\s*\(/i.test(l))add(rules.texture,i+1);
 if(/\bconsole\s*\.\s*(?:log|debug)\s*\(/.test(l))add(rules.log,i+1);}
 if(/\b(?:TODO|FIXME)\b/.test(lines[i])&&!/\b(?:TODO|FIXME)\b/.test(l))add(rules.todo,i+1);
 });return result();
}
function resolveLocal(path,ref,paths){const parts=path.split('/');parts.pop();for(const p of ref.split('/')){if(p==='.'||!p)continue;if(p==='..'){if(!parts.length)return null;parts.pop();}else parts.push(p);}const base=parts.join('/');return [base,...['.js','.mjs','.cjs','.ts','.tsx','.jsx','.json','.css','/index.js','/index.ts'].map(e=>base+e)].find(p=>paths.has(p))||null;}
export function auditProject(input){
 const files=validateProject(input),paths=new Set(files.map(f=>f.path)),reports=files.map(f=>analyzeCode(f.path,f.text)),edges=[],unresolved=[],external=new Set(),declared=new Set(),manifests=[];
 for(const f of files.filter(f=>/(^|\/)package\.json$/.test(f.path))){try{const p=JSON.parse(f.text);for(const k of ['dependencies','devDependencies','peerDependencies','optionalDependencies'])for(const name of Object.keys(p[k]||{}))declared.add(name);manifests.push(f.path);}catch{}}
 for(const r of reports)for(const d of r.dependencies){if(isJS(r.language)&&d.specifier.startsWith('.')){const target=resolveLocal(r.path,d.specifier,paths);if(target)edges.push({from:r.path,to:target,line:d.line});else unresolved.push({from:r.path,line:d.line,specifier:d.specifier});}else external.add(d.specifier);}
 const graph=new Map(reports.map(r=>[r.path,[]]));for(const e of edges)graph.get(e.from).push(e.to);const state=new Map(),trail=[],cycles=[],keys=new Set();
 function visit(p){state.set(p,1);trail.push(p);for(const t of graph.get(p)||[]){if(!state.has(t))visit(t);else if(state.get(t)===1&&cycles.length<30){const c=trail.slice(trail.indexOf(t)).concat(t),k=c.slice(0,-1).sort().join('|');if(!keys.has(k)){keys.add(k);cycles.push(c);}}}trail.pop();state.set(p,2);}
 for(const p of paths)if(!state.has(p))visit(p);
 const findings={},languages={};for(const r of reports){languages[r.language]=(languages[r.language]||0)+1;for(const f of r.findings)findings[f.severity]=(findings[f.severity]||0)+1;}
 return {files:reports.length,lines:reports.reduce((a,r)=>a+r.lines,0),languages,findings,manifests,declared:[...declared].sort(),external:[...external].sort(),edges,unresolved,cycles,reports,warning:'Análise heurística da amostra, não compilação. Dependências podem estar fora da amostra; nenhum código executado.'};
}
export function compactReport(r){return {files:r.files,lines:r.lines,languages:r.languages,findings:r.findings,unresolved:r.unresolved,cycles:r.cycles,warning:r.warning,reports:r.reports.filter(x=>x.findings.length).map(x=>({path:x.path,findings:x.findings}))};}

// Rank review candidates by explicit evidence, never by probability of being the cause.
const symptomRules={
 'desempenho':['frame-allocation','frame-texture','gpu-readback','sync-io','frame-log','shadow-budget','unbounded-loop'],
 'inicialização':['invalid-json','delimiter','sync-io'],
 'gráficos':['frame-texture','gpu-readback','shadow-budget','delimiter'],
 'controles':['delimiter','unbounded-loop','loose-equality'],
 'rede':['delimiter','sync-io','unbounded-loop']
};
export function triageProject(input,{symptom,problem}){
 if(!Object.hasOwn(symptomRules,symptom)||typeof problem!=='string'||!problem.trim()||problem.length>500)throw Error('Contexto de investigação inválido');
 const audit=auditProject(input),rows=audit.reports.map(r=>({path:r.path,reasons:[],score:0}));
 const byPath=new Map(rows.map(r=>[r.path,r]));
 const add=(row,points,reason)=>{row.score+=points;row.reasons.push(reason);};
 const anchors=new Set(),baseCounts=new Map();
 for(const r of rows){const name=r.path.split('/').at(-1);baseCounts.set(name,(baseCounts.get(name)||0)+1);}
 const tokens=new Set(problem.match(/[A-Za-z0-9_./-]+/g)||[]);
 for(const r of audit.reports){
  const row=byPath.get(r.path),name=r.path.split('/').at(-1);
  if(tokens.has(r.path)||(baseCounts.get(name)===1&&tokens.has(name))){
   anchors.add(r.path);add(row,8,{kind:'menção no erro',detail:'Nome ou caminho presente na descrição do problema'});
  }
  const findings=r.findings.filter(f=>symptomRules[symptom].includes(f.id));
  if(findings.length)add(row,Math.min(4,findings.length),{kind:'alertas relevantes',findings:findings.slice(0,12)});
  const unresolved=audit.unresolved.filter(e=>e.from===r.path);
  if(symptom==='inicialização'&&unresolved.length)add(row,2,{kind:'dependência não resolvida na amostra',dependencies:unresolved.slice(0,12)});
 }
 for(const e of audit.edges){
  const other=anchors.has(e.from)?e.to:anchors.has(e.to)?e.from:null;
  if(other&&!anchors.has(other)){const row=byPath.get(other);if(!row.reasons.some(x=>x.kind==='dependência de arquivo mencionado'))add(row,2,{kind:'dependência de arquivo mencionado',edge:e});}
 }
 rows.sort((a,b)=>b.score-a.score||a.path.localeCompare(b.path));
 return {symptom,problem,files:audit.files,edges:audit.edges,unresolved:audit.unresolved,cycles:audit.cycles,candidates:rows.filter(x=>x.score>0),unranked:rows.filter(x=>!x.score).map(x=>x.path),warning:'Pontuação heurística de prioridade de revisão, não probabilidade nem causa comprovada. Dependências ausentes podem estar fora da amostra. Nenhum código executado ou alterado.'};
}
