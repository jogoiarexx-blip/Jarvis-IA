import {analyzeCode} from './code-audit.js';
import {category} from './archives.js';

const pathOf=f=>f.webkitRelativePath||f.name;
const isPage=p=>/\.html?$/i.test(p);
const isEntry=p=>/(^|\/)(index\.html?|main\.[cm]?[jt]s|game\.js|project\.godot|package\.json|Cargo\.toml)$/i.test(p);
function resolve(from,ref,paths,html){
 if(!ref||ref.startsWith('#')||ref.startsWith('/')||/^[a-z]+:/i.test(ref)||!html&&!ref.startsWith('.'))return null;
 const parts=from.split('/').slice(0,-1);
 for(const part of ref.split(/[?#]/)[0].split('/')){
  if(!part||part==='.')continue;
  if(part==='..'&&parts.length)parts.pop();else parts.push(part);
 }
 const p=parts.join('/');
 return [p,...(html?[]:['.js','.mjs','.cjs','.ts','.tsx','.jsx','.json','.css','/index.js','/index.ts'].map(s=>p+s))].find(x=>paths.has(x))||'';
}
export async function gameStructure(files,audit,signal){
 const entries=files.map(f=>({path:pathOf(f),size:f.size,type:category(pathOf(f))})).sort((a,b)=>a.path.localeCompare(b.path,'pt-BR'));
 const paths=new Set(entries.map(f=>f.path));
 const links=[],missing=[],external=new Set(),hints=new Set(),skipped=[];
 let cut=false,budget=1000000;
 function add(from,ref,line,html=false){
  const to=resolve(from,ref,paths,html);
  if(to===null){
   if(!html||/^https?:/i.test(ref))external.add(ref.slice(0,240));
   return;
  }
  if(links.length+missing.length>=6000){cut=true;return;}
  if(to)links.push({from,to,line});
  else missing.push({from,ref,line});
 }
 for(const row of audit?.reports||[])for(const d of row.dependencies){
  if(/\.(?:[cm]?js|jsx|tsx?)$/i.test(row.path))add(row.path,d.specifier,d.line);
 }
 const pages=files.filter(f=>isPage(pathOf(f))&&!/(^|\/)(node_modules|\.git|vendor)\//i.test(pathOf(f)));
 for(const f of pages){
  if(signal?.aborted)throw Error('Leitura cancelada.');
  const path=pathOf(f);
  if(f.size>200000||f.size>budget){skipped.push(path);continue;}
  budget-=f.size;
  // Text only. Never load HTML into the page or resolve network requests.
  const text=(await f.text()).replace(/<!--[\s\S]*?-->/g,x=>x.replace(/[^\n]/g,' '));
  let line=1,last=0;
  for(const m of text.matchAll(/<(script|link|img|audio|video|source)\b[^>]{0,2048}>/gi)){
   if(links.length+missing.length>=6000){cut=true;break;}
   const attr=m[0].match(/\s(?:src|href)\s*=\s*(?:"([^"]{1,240})"|'([^']{1,240})'|([^\s'"<>]{1,240}))/i);
   if(!attr)continue;
   line+=text.slice(last,m.index).split('\n').length-1;last=m.index;
   add(path,attr[1]||attr[2]||attr[3],line,true);
  }
 }
 for(const path of paths){
  if(/(^|\/)project\.godot$/i.test(path))hints.add('Godot');
  if(/(^|\/)Cargo\.toml$/i.test(path))hints.add('Rust');
  if(/(^|\/)package\.json$/i.test(path))hints.add('Node.js');
  if(/(^|\/)(pom\.xml|build\.gradle(?:\.kts)?)$/i.test(path))hints.add('Maven ou Gradle');
  if(/(^|\/)index\.html?$/i.test(path))hints.add('Web');
 }
 const starts=entries.filter(e=>isEntry(e.path)).map(e=>e.path);
 const declared=audit?.declared||[];
 return {entries,links,missing,starts,external:[...external],declared,hints:[...hints],skipped,cut,cycles:audit?.cycles||[]};
}
export function connections(graph,path){
 const outgoing=[],incoming=[],reverse=new Map();
 for(const link of graph.links){
  if(link.from===path)outgoing.push(link);
  if(link.to===path)incoming.push(link);
  if(!reverse.has(link.to))reverse.set(link.to,new Set());
  reverse.get(link.to).add(link.from);
 }
 const seen=new Set([path]);
 for(const p of seen)for(const user of reverse.get(p)||[])seen.add(user);
 seen.delete(path);
 return {outgoing,incoming,affected:[...seen],missing:graph.missing.filter(x=>x.from===path)};
}

// Check only paths introduced by the proposed changes. Never fetch a module.
export function dependencyChanges(files,sources,updates){
 const paths=new Set(files.map(pathOf)),changes=[];
 const dependencies=(path,text)=>new Map(analyzeCode(path,text).dependencies.map(d=>[d.specifier,d.line]));
 for(const [path,text] of Object.entries(updates)){
  const before=dependencies(path,sources.find(s=>s.path===path).text);
  const after=dependencies(path,text);
  for(const [ref,line] of after){
   if(before.has(ref))continue;
   const target=resolve(path,ref,paths,false);
   const status=target===null?'externa ou de pacote':target?'localizada':'ausente na seleção';
   changes.push({path,line,ref,status});
  }
  for(const [ref,line] of before)if(!after.has(ref))changes.push({path,line,ref,status:'retirada do original'});
 }
 return changes;
}
