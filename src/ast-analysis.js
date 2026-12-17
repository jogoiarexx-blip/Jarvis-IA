// CP71: real ESTree parser, local static inspection; never evaluates input.
import {parse,version} from './vendor/acorn.mjs';
const MAX_SOURCE=100000,MAX_TOKENS=24000,MAX_NODES=30000,MAX_DEPTH=200,MAX_ROWS=150;
const allowed=/\.(?:js|mjs|cjs)$/i;
const location=n=>({line:n.loc.start.line,column:n.loc.start.column+1,endLine:n.loc.end.line});
const functions=new Set(['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression']);
const loops=new Set(['ForStatement','ForInStatement','ForOfStatement','WhileStatement','DoWhileStatement']);
const name=n=>!n?'(anônimo)':n.type==='Identifier'||n.type==='PrivateIdentifier'?n.name:n.type==='Literal'?String(n.value).slice(0,120):'(expressão)';
const callee=n=>n?.type==='MemberExpression'?name(n.object)+'.'+name(n.property):name(n);
export function inspectSyntax(path,source,{mode='auto',onModule}={}){
 if(typeof path!=='string'||path.length>240||!allowed.test(path))throw Error('CP71 aceita apenas arquivos .js, .mjs e .cjs (sem JSX/TypeScript)');
 if(typeof source!=='string'||source.length>MAX_SOURCE||source.includes('\0'))throw Error('Código inválido ou acima de 100 mil caracteres');
 if(!['auto','module','script'].includes(mode))throw Error('Modo inválido');
 const modes=mode==='auto'?(/\.cjs$/i.test(path)?['script']:/\.mjs$/i.test(path)?['module']:['module','script']):[mode];
 let ast,chosen,errors=[];
 for(const sourceType of modes){try{let tokens=0;ast=parse(source,{ecmaVersion:2025,sourceType,locations:true,onToken:()=>{if(++tokens>MAX_TOKENS)throw Error('Limite de tokens');}});chosen=sourceType;break;}catch(e){errors.push({mode:sourceType,message:String(e.message).slice(0,300),line:e.loc?.line??null,column:e.loc?e.loc.column+1:null,kind:e instanceof SyntaxError?'sintaxe':'limite ou falha de análise'});}}
 const warning='Análise sintática estática; não executa código, não resolve tipos nem comprova bugs, desempenho ou compatibilidade de runtime.';
 if(!ast)return {path,parser:'Acorn '+version,ok:false,errors,warning};
 const rows={functions:[],classes:[],imports:[],exports:[],calls:[],alerts:[]},counts={nodes:0,functions:0,classes:0,imports:0,exports:0,calls:0,alerts:0,loops:0};
 let limited=false,maxDepth=0;
 const add=(type,n,extra)=>{counts[type]++;if(rows[type].length<MAX_ROWS)rows[type].push({...location(n),...extra});};
 const stack=[{n:ast,parent:null,depth:0,loop:false,owner:null}];
 while(stack.length){
 const {n,parent,depth,loop,owner}=stack.pop();
 if(depth>MAX_DEPTH||counts.nodes>=MAX_NODES){limited=true;break;}counts.nodes++;maxDepth=Math.max(depth,maxDepth);
 let nextOwner=owner,insideLoop=loop;
 if(functions.has(n.type)){const label=n.id?name(n.id):parent?.type==='VariableDeclarator'?name(parent.id):['MethodDefinition','Property'].includes(parent?.type)?name(parent.key):'(anônimo)';nextOwner=label;insideLoop=false;add('functions',n,{name:label,type:n.type,params:n.params.length,async:!!n.async,generator:!!n.generator});}
 if(n.type==='ClassDeclaration'||n.type==='ClassExpression')add('classes',n,{name:name(n.id),extends:n.superClass?callee(n.superClass):null,methods:n.body.body.filter(x=>x.type==='MethodDefinition').length});
 if(loops.has(n.type)){counts.loops++;insideLoop=true;}
 if(n.type==='ImportDeclaration')add('imports',n,{specifier:n.source.value,type:'static'});
 if(n.type==='ImportExpression')add('imports',n,{specifier:n.source.type==='Literal'?String(n.source.value):null,type:'dynamic'});
 if(n.type.startsWith('Export')){add('exports',n,{type:n.type,specifier:n.source?.value??null});if(n.source)add('imports',n,{specifier:n.source.value,type:'reexport'});}
 if(n.type==='CallExpression'||n.type==='NewExpression'){
 const target=callee(n.callee);add('calls',n,{target,owner:nextOwner,insideLoop,constructor:n.type==='NewExpression'});
 if(n.type==='CallExpression'&&target==='require')add('imports',n,{specifier:n.arguments[0]?.type==='Literal'?String(n.arguments[0].value):null,type:'require (não resolvido)'});
 if(['eval','Function'].includes(target))add('alerts',n,{id:'dynamic-code',message:'Possível execução dinâmica; verificar origem do texto e contexto.'});
 if(insideLoop&&n.type==='NewExpression')add('alerts',n,{id:'loop-allocation',message:'Alocação sintaticamente dentro de laço; medir custo real.'});
 if(insideLoop&&['console.log','console.debug','textureLoader.load'].includes(target))add('alerts',n,{id:'loop-call',message:'Chamada em laço; revisar frequência e custo.'});
 }
 // Reverse push preserves source order; no parent backlinks or recursion.
 const children=[];for(const key of Object.keys(n)){if(['loc','start','end'].includes(key))continue;const v=n[key];if(Array.isArray(v)){for(const child of v)if(child&&typeof child.type==='string')children.push(child);}else if(v&&typeof v.type==='string')children.push(v);}
 for(let i=children.length-1;i>=0;i--)stack.push({n:children[i],parent:n,depth:depth+1,loop:insideLoop,owner:nextOwner});
 }
 if(!limited&&chosen==='module'&&onModule)onModule(ast.body);
 return {path,parser:'Acorn '+version,ok:true,mode:chosen,counts,maxDepth,limited,omitted:Object.fromEntries(Object.keys(rows).map(k=>[k,Math.max(0,counts[k]-rows[k].length)])),...rows,warning};
}
export function formatSyntax(r){if(!r.ok)return 'Análise não concluída — '+r.errors.map(e=>e.mode+': '+e.message).join('\n')+'\n'+r.warning;
 return ['AST válido ('+r.parser+' / '+r.mode+')','Nós visitados: '+r.counts.nodes+' | Funções: '+r.counts.functions+' | Classes: '+r.counts.classes+' | Laços: '+r.counts.loops,'Imports: '+r.counts.imports+' | Chamadas: '+r.counts.calls+' | Alertas: '+r.counts.alerts,...r.functions.slice(0,12).map(f=>f.name+' — linha '+f.line+' ('+f.params+' parâmetros)'),...r.alerts.slice(0,10).map(a=>'Linha '+a.line+': '+a.message),r.limited?'Visita parcial por limite de recursos.':'',r.warning].filter(Boolean).join('\n');}
