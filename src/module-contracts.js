// Static ECMAScript module interfaces. No evaluation of source or filesystem lookup.
const name=node=>node?.name??node?.value;
function bindings(pattern,add){
 if(!pattern)return;
 switch(pattern.type){
  case 'Identifier':add(pattern.name);break;
  case 'RestElement':bindings(pattern.argument,add);break;
  case 'AssignmentPattern':bindings(pattern.left,add);break;
  case 'ArrayPattern':for(const item of pattern.elements)bindings(item,add);break;
  case 'ObjectPattern':for(const item of pattern.properties)bindings(item.type==='RestElement'?item:item.value,add);break;
 }
}

export function readInterface(path,body,text){
 const names=new Set(),imports=[],stars=new Set();
 let incomplete=false;
 const add=value=>{
  if(typeof value!=='string'||value.length>120||names.size>=512)incomplete=true;
  else names.add(value);
 };
 for(const node of body){
  if(node.type==='ExportDefaultDeclaration')add('default');
  if(node.type==='ExportAllDeclaration'){
   if(node.exported)add(name(node.exported));
   else stars.add(node.source.value);
  }
  const reexport=node.type==='ExportNamedDeclaration';
  if(reexport){
   const d=node.declaration;
   if(d?.type==='VariableDeclaration')for(const v of d.declarations)bindings(v.id,add);
   else if(d?.id)add(d.id.name);
   for(const spec of node.specifiers)add(name(spec.exported));
  }
  if(!node.source||(!reexport&&node.type!=='ImportDeclaration'))continue;
  for(const spec of node.specifiers){
   if(spec.type==='ImportNamespaceSpecifier')continue;
   const ref=reexport?spec.local:spec.imported;
   const alias=reexport?spec.exported:spec.local;
   const symbol=ref?name(ref):'default';
   if(imports.length>=512||symbol.length>120){incomplete=true;continue;}
   imports.push({specifier:node.source.value,symbol,line:spec.loc.start.line,
    kind:reexport?'reexport':'import',start:node.start,end:node.end,
    tokenStart:ref?.start,tokenEnd:ref?.end,shorthand:ref?.start===alias.start,
    editable:ref?.type==='Identifier'});
  }
 }
 const unknown=/\.cjs$/i.test(path)||/\b(?:module\s*\.\s*exports|exports\s*[.[])/.test(text);
 return {path,names,imports,stars,incomplete,unknown};
}

export function checkInterfaces(interfaces,resolve,partial){
 const missing=[],unverified=[],exports=[],links=new Map();
 const relative=ref=>/^\.\.?\//.test(ref);
 let checked=0;
 for(const item of interfaces.values()){
  const targets=new Set();
  for(const ref of item.stars){
   if(!relative(ref)){targets.add(null);continue;}
   const result=resolve(item.path,ref);
   targets.add(result.status==='exato'?result.candidates[0]:null);
  }
  links.set(item.path,targets);
  exports.push({path:item.path,names:[...item.names].sort(),stars:targets.size,unknown:item.unknown});
 }
 function lookup(path,symbol){
  const visited=new Set([path]),owners=[];
  let unknown=false;
  for(const current of visited){
   const info=interfaces.get(current);
   if(!info||info.unknown||partial.includes(current)){unknown=true;continue;}
   if(info.names.has(symbol)){owners.push(current);continue;}
   // export * does not forward a default export.
   if(symbol!=='default')for(const target of links.get(current))visited.add(target);
  }
  if(unknown||owners.length>1)return 'unverified';
  return owners.length?'found':'missing';
 }
 for(const item of interfaces.values()){
  if(partial.includes(item.path))continue;
  const cache=new Map();
  for(const entry of item.imports){
   if(!relative(entry.specifier))continue;
   if(!cache.has(entry.specifier))cache.set(entry.specifier,resolve(item.path,entry.specifier));
   const result=cache.get(entry.specifier);
   if(result.status!=='exato')continue;
   const to=result.candidates[0],status=lookup(to,entry.symbol);
   if(status==='found'){checked++;continue;}
   const {specifier,...fields}=entry;
   (status==='missing'?missing:unverified).push({from:item.path,to,...fields});
  }
 }
 return {checked,missing,unverified,exports};
}

// Only suggest a single removed / added named export. Keep local aliases and
// downstream public names intact. The user must review the semantic equivalence.
export function proposeImports(before,after,missing,files){
 const patches=new Map(),simple=s=>/^[a-zA-Z_$][\w$]*$/.test(s)&&s!=='default';
 for(const hit of missing){
  if(!hit.editable||!simple(hit.symbol))continue;
  const a=before.exports.find(x=>x.path===hit.to),b=after.exports.find(x=>x.path===hit.to);
  if(!a||!b||a.unknown||b.unknown||a.stars||b.stars)continue;
  const lost=a.names.filter(n=>!b.names.includes(n)),added=b.names.filter(n=>!a.names.includes(n));
  if(lost.length!==1||lost[0]!==hit.symbol||added.length!==1||!simple(added[0]))continue;
  const text=files.find(f=>f.path===hit.from).text;
  const old=text.slice(hit.tokenStart,hit.tokenEnd);
  if(old!==hit.symbol)continue;
  const key=JSON.stringify([hit.from,hit.start]);
  if(!patches.has(key))patches.set(key,{path:hit.from,text,start:hit.start,end:hit.end,changes:[]});
  patches.get(key).changes.push({at:hit.tokenStart-hit.start,old,next:added[0]+(hit.shorthand?' as '+old:'')});
 }
 const edits=[];
 for(const {path,text,start,end,changes} of patches.values()){
  const original=text.slice(start,end);
  if(original.length>50000||text.indexOf(original)!==text.lastIndexOf(original))continue;
  let replacement=original;
  for(const c of changes.sort((a,b)=>b.at-a.at))
   replacement=replacement.slice(0,c.at)+c.next+replacement.slice(c.at+c.old.length);
  edits.push({kind:'replace',path,before:original,after:replacement});
 }
 return edits;
}
