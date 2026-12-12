// Bounded interpreter for an explicit subset of JS. Never runs host code.
const unsupported=()=>{throw Error('Sintaxe fora do subconjunto de funções puras');};
const number=x=>{if(typeof x!=='number'||!Number.isFinite(x))throw Error('Operando numérico finito necessário');return x;};
const bool=x=>{if(typeof x!=='boolean')throw Error('Condição booleana necessária');return x;};
const scalar=x=>x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x);
const reserved=new Set('function export const return if else true false null Math Number let var for of while do switch class new this throw try catch finally import default async await yield delete typeof void in instanceof with debugger break continue super extends enum implements interface package private protected public static arguments eval'.split(' '));
const ident=/^[A-Za-z_$][\w$]{0,79}$/;
const forbidden=new Set(['__proto__','prototype','constructor']);
const property=k=>{if(typeof k!=='string'||!ident.test(k)||forbidden.has(k))throw Error('Propriedade não permitida');return k;};
const precedence=new Map([['||',1],['&&',2],['===',3],['!==',3],['<',4],['<=',4],['>',4],['>=',4],['+',5],['-',5],['*',6],['/',6],['%',6]]);
const builtin=new Map([['Math.PI',Math.PI],['Math.E',Math.E]]);
export function validatePureArgs(args){
 if(!Array.isArray(args)||args.length>8)throw Error('Até oito argumentos');
 let nodes=0;
 function copy(x,d){
  if(++nodes>512||d>8)throw Error('Argumentos acima dos limites');
  if(scalar(x))return x;
  if(Array.isArray(x)){if(x.length>64)throw Error('Array acima de 64 itens');return x.map(v=>copy(v,d+1));}
  if(x&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x))){
   const keys=Object.keys(x);if(keys.length>32)throw Error('Objeto acima de 32 propriedades');
   const out=Object.create(null);for(const k of keys)out[property(k)]=copy(x[k],d+1);return out;
  }
  throw Error('Argumento não suportado');
 }
 return args.map(x=>copy(x,0));
}
function tokenize(text){
 if(typeof text!=='string'||text.length>12000)throw Error('Fonte acima de 12 mil caracteres');
 const re=/\s+|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|(?:Math|Number)\.[A-Za-z_][\w]*|(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_$][\w$]*|===|!==|<=|>=|&&|\|\||[{}\[\]().,:;=+\-*\/%<>!]/gy;
 const tokens=[];let i=0,line=1;
 while(i<text.length){re.lastIndex=i;const m=re.exec(text);if(!m)unsupported();i=re.lastIndex;const t=m[0],at=line;line+=(t.match(/\n/g)||[]).length;if(/^\s|^\/[/*]/.test(t))continue;tokens.push({t,line:at});if(tokens.length>1024)throw Error('Limite de tokens');}
 return tokens;
}
export function parsePureProgram(text){
 const ts=tokenize(text);let i=0;const peek=()=>ts[i]?.t,take=()=>ts[i++]?.t,eat=t=>peek()===t?(i++,true):false,need=t=>{if(!eat(t))unsupported();};
 const name=()=>{const t=take();if(!t||!ident.test(t)||reserved.has(t)||forbidden.has(t))unsupported();return t;};
 const depth=d=>{if(d>32)throw Error('Limite de profundidade');};
 function list(end,d,max){const a=[];if(!eat(end)){do{a.push(expr(1,d+1));if(a.length>max)throw Error('Limite de itens');}while(eat(','));need(end);}return a;}
 function atom(d){depth(d);const t=take();let a;
  if(t==='('){a=expr(1,d+1);need(')');}
  else if(['!','-','+'].includes(t))return ['unary',t,atom(d+1)];
  else if(t==='true'||t==='false'||t==='null')a=['literal',JSON.parse(t)];
  else if(t&&/^\d/.test(t))a=['literal',number(Number(t))];
  else if(t&&/^(?:Math|Number)\./.test(t))a=['builtin',t];
  else if(t==='[')a=['array',list(']',d,64)];
  else if(t==='{'){const pairs=[],seen=new Set();if(!eat('}')){do{const k=property(take());if(seen.has(k)||pairs.length>=32)unsupported();seen.add(k);need(':');pairs.push([k,expr(1,d+1)]);}while(eat(','));need('}');}a=['object',pairs];}
  else if(t&&ident.test(t)&&!reserved.has(t)&&!forbidden.has(t))a=eat('(')?['call',t,list(')',d,8)]:['var',t];
  else unsupported();
  let access=0;
  while(peek()==='.'||peek()==='['){if(++access>16)throw Error('Limite de acessos');if(eat('.'))a=['get',a,property(take())];else{need('[');const index=expr(1,d+1);need(']');a=['index',a,index];}}
  return a;
 }
 function expr(min,d){depth(d);let left=atom(d+1);while(precedence.has(peek())&&precedence.get(peek())>=min){const op=take();left=['binary',op,left,expr(precedence.get(op)+1,d+1)];}return left;}
 function block(d){depth(d);need('{');const rows=[];while(!eat('}')){
  const line=ts[i]?.line,t=take();let row;
  if(t==='const'||t==='let'){const n=name();need('=');const value=expr(1,d+1);need(';');row=[t,n,value];}
  else if(t==='return'){const value=expr(1,d+1);need(';');row=['return',value];}
  else if(t==='if'){need('(');const condition=expr(1,d+1);need(')');const yes=block(d+1),no=eat('else')?block(d+1):[];row=['if',condition,yes,no];}
  else if(t==='for'){need('(');need('const');const n=name();need('of');const value=expr(1,d+1);need(')');row=['for',n,value,block(d+1)];}
  else if(t&&ident.test(t)&&!reserved.has(t)&&!forbidden.has(t)){need('=');const value=expr(1,d+1);need(';');row=['assign',t,value];}
  else unsupported();
  rows.push({line,row});
 }return rows;}
 const functions=new Map();
 while(i<ts.length){
  eat('export');need('function');const id=name(),params=[];need('(');
  if(!eat(')')){do{params.push(name());if(params.length>8)throw Error('Até oito argumentos');}while(eat(','));need(')');}
  if(new Set(params).size!==params.length||functions.has(id)||functions.size>=8)unsupported();
  functions.set(id,{id,params,body:block(0)});
 }
 if(!functions.size)unsupported();
 function checkExpr(node,scope){const [kind,a,b,c]=node;
  if(kind==='var'&&!scope.has(a))throw Error('Variável desconhecida: '+a);
  if(kind==='unary')checkExpr(b,scope);
  if(kind==='binary'){checkExpr(b,scope);checkExpr(c,scope);}
  if(kind==='array')a.forEach(v=>checkExpr(v,scope));
  if(kind==='object')a.forEach(([,v])=>checkExpr(v,scope));
  if(kind==='get'||kind==='index'){checkExpr(a,scope);if(kind==='index')checkExpr(b,scope);}
  if(kind==='call'){if(scope.has(a)||!functions.has(a)||functions.get(a).params.length!==b.length)throw Error('Chamada não permitida: '+a);b.forEach(v=>checkExpr(v,scope));}
 }
 function checkBlock(rows,outer,local){const scope=new Map(outer);
  for(const {row:[kind,a,b,c]} of rows){
   if(kind==='const'||kind==='let'){if(local.has(a))throw Error('Declaração duplicada: '+a);checkExpr(b,scope);local.add(a);scope.set(a,kind==='let');}
   else if(kind==='assign'){if(scope.get(a)!==true)throw Error('Atribuição não permitida: '+a);checkExpr(b,scope);}
   else if(kind==='return')checkExpr(a,scope);
   else if(kind==='for'){checkExpr(b,scope);const inner=new Map(scope);inner.set(a,false);checkBlock(c,inner,new Set([a]));}
   else{checkExpr(a,scope);checkBlock(b,scope,new Set());checkBlock(c,scope,new Set());}
  }
 }
 for(const f of functions.values())checkBlock(f.body,new Map(f.params.map(p=>[p,false])),new Set(f.params));
 return functions;
}
export function parsePureFunction(text){const functions=parsePureProgram(text);if(functions.size!==1)unsupported();return functions.values().next().value;}
export function tracePureFunction(text,key,args){
 const trace=[];let steps=0,last=null;
 try{
 const functions=parsePureProgram(text),input=validatePureArgs(args);
 const step=()=>{if(++steps>2048)throw Error('Limite de operações');};
 const record=(fn,line,operation)=>{last={fn,line,operation};if(trace.length<120)trace.push(last);};
 function evaluate(node,env,level){step();const [kind,a,b,c]=node;
  if(kind==='literal')return a;
  if(kind==='var'){if(!env.has(a))throw Error('Variável desconhecida');return env.get(a).value;}
  if(kind==='builtin'){if(!builtin.has(a))throw Error('Constante desconhecida: '+a);return builtin.get(a);}
  if(kind==='array')return a.map(v=>evaluate(v,env,level));
  if(kind==='object'){const out=Object.create(null);for(const [k,v] of a)out[k]=evaluate(v,env,level);return out;}
  if(kind==='call')return invoke(a,b.map(v=>evaluate(v,env,level)),level+1);
  if(kind==='get'||kind==='index'){
   const target=evaluate(a,env,level);
   if(kind==='index'){const index=evaluate(b,env,level);if(!Array.isArray(target)||!Number.isInteger(index)||index<0||index>=target.length)throw Error('Índice inválido');return target[index];}
   if(Array.isArray(target)&&b==='length')return target.length;
   if(!target||typeof target!=='object'||Array.isArray(target)||!Object.hasOwn(target,b))throw Error('Propriedade ausente: '+b);return target[b];
  }
  if(kind==='unary'){const x=evaluate(b,env,level);return a==='!'?!bool(x):number(a==='-'?-number(x):number(x));}
  const x=evaluate(b,env,level);
  if(a==='&&')return bool(x)?bool(evaluate(c,env,level)):false;
  if(a==='||')return bool(x)?true:bool(evaluate(c,env,level));
  const y=evaluate(c,env,level);
  if(a==='===')return x===y;if(a==='!==')return x!==y;
  number(x);number(y);
  switch(a){case '+':return number(x+y);case '-':return number(x-y);case '*':return number(x*y);case '/':return number(x/y);case '%':return number(x%y);case '<':return x<y;case '<=':return x<=y;case '>':return x>y;case '>=':return x>=y;default:unsupported();}
 }
 function execute(rows,outer,fn,level){const env=new Map(outer);for(const {line,row:[kind,a,b,c]} of rows){
  step();record(fn,line,kind);
  if(kind==='const'||kind==='let')env.set(a,{value:evaluate(b,env,level),mutable:kind==='let'});
  else if(kind==='assign'){const cell=env.get(a);if(!cell?.mutable)throw Error('Atribuição não permitida');cell.value=evaluate(b,env,level);}
  else if(kind==='return')return {value:evaluate(a,env,level)};
  else if(kind==='for'){const items=evaluate(b,env,level);if(!Array.isArray(items)||items.length>64)throw Error('for-of requer array limitado');for(const item of items){step();record(fn,line,'iteração');const child=new Map(env);child.set(a,{value:item,mutable:false});const r=execute(c,child,fn,level);if(r)return r;}}
  else{const r=execute(bool(evaluate(a,env,level))?b:c,env,fn,level);if(r)return r;}
 }return null;}
 function invoke(id,values,level){step();if(level>8)throw Error('Limite de chamadas');const f=functions.get(id);if(!f||values.length!==f.params.length)throw Error('Função ou argumentos incompatíveis');const result=execute(f.body,new Map(f.params.map((p,i)=>[p,{value:values[i],mutable:false}])),id,level);if(!result)throw Error('Retorno necessário');return result.value;}
 const value=invoke(key,input,1);if(!scalar(value))throw Error('Retorno final escalar finito necessário');
 return {ok:true,value,steps,trace,truncated:steps>trace.length&&trace.length===120};
 }catch(e){return {ok:false,error:String(e.message||e).slice(0,300),steps,trace,last,truncated:trace.length===120};}
}
export function runPureFunction(text,key,args){const r=tracePureFunction(text,key,args);if(!r.ok)throw Error(r.error);return r.value;}
