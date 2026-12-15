// Local, review-only edits. Source snapshots never enter the audit report.
import {validPath} from './code-audit.js';
import {parseGameJS,walk} from './frame-review.js';
import {zipGeneratedFiles} from './java-game-generator.js';

const ext=/\.(?:js|mjs|cjs)$/i;
const maxEdits=100;
function checkPath(path){
 validPath(path);
 if(!ext.test(path)||path.split('/').some(p=>/[. ]$|[<>?"*|\u202a-\u202e\u2066-\u2069]|^(?:con|nul|aux|prn|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p)))throw Error('Nome incompatível com exportação ZIP. Renomeie o arquivo ou a pasta.');
}
function moduleName(path,value,paths){
 if(typeof value!=='string'||!/^\.{1,2}\//.test(value)||/[\\%\s'"\x00-\x1f]/.test(value))return;
 const ref=value.split(/[?#]/)[0];
 const dir=path.split('/').slice(0,-1),parts=dir.slice();
 for(const part of ref.split('/')){
  if(part==='..'){if(!parts.length)return;parts.pop();}
  else if(part!=='.'&&part)parts.push(part);
 }
 const name=parts.join('/');
 if(!ext.test(name))return;
 const match=paths.get(name.toLowerCase());
 if(!match||match===name||/[\\%\s'"#?]/.test(match))return;
 const target=match.split('/');
 while(dir.length&&dir[0]===target[0]){dir.shift();target.shift();}
 return (dir.length?'../'.repeat(dir.length):'./')+target.join('/')+value.slice(ref.length);
}
const corrections=new Map([
 ['Math.pi','PI'],['Math.Pi','PI'],['Math.e','E'],['Number.Nan','NaN'],['Number.positiveInfinity','POSITIVE_INFINITY'],
 ['console.warning','warn'],['window.requestAnimationframe','requestAnimationFrame'],['window.cancelAnimationframe','cancelAnimationFrame'],
 ['document.getElementByID','getElementById'],['document.queryselector','querySelector']
]);
const member=(n,name)=>n?.type==='MemberExpression'&&!n.optional&&!n.computed&&n.property.name===name;
function suggest(file,paths,frames,add){
 const {text,path}=file;
 const {ast}=parseGameJS(file);
 if(!ast)return;
 const logs=new Set(frames.filter(f=>f.path===path&&f.id==='log').map(f=>f.line+':'+f.column));
 walk(ast,(n,parent)=>{
  const literal=n.type==='ImportExpression'?n.source:['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration'].includes(n.type)?n.source:null;
  if(literal?.type==='Literal'){
   const fixed=moduleName(path,literal.value,paths);
   if(fixed)add(literal,JSON.stringify(fixed),'Ajustar grafia do módulo','Confira o caminho no servidor e teste o carregamento da cena.');
  }
  if(n.type==='DebuggerStatement')add(n,';','Retirar pausa de depuração','Confirme que a pausa não é mais usada no desenvolvimento.');
  if(n.type==='MemberExpression'&&!n.computed&&n.object.type==='Identifier'){
   const key=n.object.name+'.'+n.property.name;
   const fixed=corrections.get(key);
   if(fixed&&parent?.left!==n&&parent?.type!=='UpdateExpression'&&parent?.operator!=='delete')
    add(n.property,fixed,'Revisar '+key,'Confirme o uso da API padrão. Objetos locais podem definir nomes próprios.');
  }
  if(n.type!=='CallExpression'||n.optional)return;
  if(parent?.type==='ExpressionStatement'&&logs.has(n.loc.start.line+':'+(n.loc.start.column+1))&&n.arguments.every(a=>a.type==='Literal'&&!a.regex)&&!/[\r\n]|\/\*|\/\//.test(text.slice(n.start,n.end)))
   add(n,'void 0','Silenciar log constante do loop','Remove esta saída de diagnóstico. Chamadas com argumentos dinâmicos são preservadas.');
  if(!member(n.callee,'length')||n.arguments.length)return;
  const sub=n.callee.object,ctor=sub?.callee?.object;
  if(sub?.type!=='CallExpression'||sub.optional||!member(sub.callee,'subVectors')||ctor?.type!=='NewExpression'||ctor.arguments.length||
     !member(ctor.callee,'Vector3')||ctor.callee.object.name!=='THREE'||sub.arguments.length!==2||!sub.arguments.every(a=>a.type==='Identifier'))return;
  if(/\/\*|\/\//.test(text.slice(n.start,n.end)))return;
  const [a,b]=sub.arguments;
  add(n,a.name+'.distanceTo('+b.name+')','Evitar um vetor temporário','Somente se os dois valores forem THREE.Vector3 padrão. Compare a distância e as colisões.');
 });
}
export function planFixes(files,frames=[]){
 const paths=new Map(),edits=[],issues=[];
 for(const {path} of files){
  const key=path.toLowerCase();
  if(paths.has(key))throw Error('Caminhos ambíguos.');
  paths.set(key,path);
 }
 let total=0;
 for(const file of files){
  try{
   checkPath(file.path);
   suggest(file,paths,frames,(node,after,title,note)=>{
    total++;
    if(edits.length>=maxEdits)return;
    edits.push({path:file.path,start:node.start,end:node.end,line:node.loc.start.line,column:node.loc.start.column+1,
     before:file.text.slice(node.start,node.end),after,title,note});
   });
  }catch{issues.push(file.path);}
 }
 return {edits,total,issues};
}
export function manualEdit(file,value){
 const {text,path}=file;
 const original=text.replace(/^\uFEFF/,'');
 if(/\r(?!\n)/.test(original)||(/\r\n/.test(original)&&/(^|[^\r])\n/.test(original)))throw Error('Quebras de linha mistas. Uniformize o arquivo antes de editar manualmente.');
 const after=(text.startsWith('\uFEFF')?'\uFEFF':'')+value.replace(/\r\n?/g,'\n').replace(/\n/g,original.includes('\r\n')?'\r\n':'\n');
 if(after===text)throw Error('Nenhuma mudança no editor.');
 if(!after.trim())throw Error('O arquivo não pode ficar vazio.');
 const a=text.split('\n'),b=after.split('\n');
 let head=0,tail=0;
 while(head<a.length&&head<b.length&&a[head]===b[head])head++;
 if(head===Math.min(a.length,b.length))head--;
 while(tail<a.length-head&&tail<b.length-head&&a[a.length-1-tail]===b[b.length-1-tail])tail++;
 const start=a.slice(0,head).join('\n').length+(head?1:0);
 const end=text.length-a.slice(a.length-tail).join('\n').length;
 return {path,start:Math.min(start,end),end,line:head+1,column:1,before:text.slice(Math.min(start,end),end),
  after:after.slice(Math.min(start,end),after.length-b.slice(b.length-tail).join('\n').length),title:'Edição manual',note:'Confira o bloco completo e teste a jogabilidade.'};
}
export function validateFixes(files,selected){
 if(!selected.length)throw Error('Selecione ao menos uma correção.');
 const result=Object.create(null);
 for(const path of new Set(selected.map(e=>e.path))){
  checkPath(path);
  const file=files.find(f=>f.path===path);
  if(!file)throw Error('Arquivo fora da seleção.');
  const edits=selected.filter(e=>e.path===path).sort((a,b)=>a.start-b.start);
  let cursor=0,output='';
  for(const e of edits){
   if(!Number.isInteger(e.start)||!Number.isInteger(e.end)||e.start<cursor||e.end<e.start||e.end>file.text.length||
      file.text.slice(e.start,e.end)!==e.before||typeof e.after!=='string')throw Error('Revisão divergente ou sobreposição. Refazer a análise.');
   output+=file.text.slice(cursor,e.start)+e.after;cursor=e.end;
  }
  output+=file.text.slice(cursor);
  if(output===file.text||!output.trim()||output.includes('\0')||new TextEncoder().encode(output).length>200000)throw Error('Arquivo inalterado, vazio ou acima do limite de 200 mil bytes.');
  const parsed=parseGameJS({path,text:output});
  if(parsed.ast?.sourceType==='script'&&parseGameJS(file).ast?.sourceType==='module')
   throw Error(path+' · A edição deixou de ser válida como módulo JavaScript.');
  if(!parsed.ast)throw Error(path+' · '+(parsed.error?'Erro de sintaxe na linha '+parsed.error.line+', coluna '+parsed.error.column:parsed.skip));
  result[path]=output;
 }
 return Object.freeze(result);
}
export function exportFixes(files,selected,reviewed,approved){
 if(approved!==true)throw Error('Confirme a revisão antes de exportar.');
 const result=validateFixes(files,selected);
 if(!reviewed||Object.keys(result).length!==Object.keys(reviewed).length||Object.keys(result).some(path=>result[path]!==reviewed[path]))throw Error('Seleção alterada. Valide novamente.');
 return zipGeneratedFiles(result);
}
