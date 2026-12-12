// Tiny pure-function interpreter: parse an entire restricted source, then evaluate AST.
// No eval, Function, imports, property lookup, arbitrary calls, loops, or host bindings.
const unsupported=()=>{throw Error('Sintaxe fora do subconjunto de funções puras');};
const number=x=>{if(typeof x!=='number'||!Number.isFinite(x))throw Error('Operando numérico finito necessário');return x;};
const bool=x=>{if(typeof x!=='boolean')throw Error('Condição booleana necessária');return x;};
const scalar=x=>x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x);
const reserved=new Set(['function','export','const','return','if','else','true','false','null','Math','Number','let','var','for','while','do','switch','class','new','this','throw','try','catch','finally','import','default','async','await','yield','delete','typeof','void','in','instanceof','with','debugger','break','continue','super','extends','enum','implements','interface','package','private','protected','public','static','arguments','eval']);
const ident=/^[A-Za-z_$][\w$]{0,79}$/;
const precedence=new Map([['||',1],['&&',2],['===',3],['!==',3],['<',4],['<=',4],['>',4],['>=',4],['+',5],['-',5],['*',6],['/',6],['%',6]]);
const builtin=new Map([['Math.PI',Math.PI],['Math.E',Math.E]]);
function tokenize(text){
 if(typeof text!=='string'||text.length>12000)throw Error('Função acima do limite de 12 mil caracteres');
 const re=/\s+|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|(?:Math|Number)\.[A-Za-z_][\w]*|(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_$][\w$]*|===|!==|<=|>=|&&|\|\||[{}(),;=+\-*\/%<>!]/gy;
 const tokens=[];let i=0;
 while(i<text.length){re.lastIndex=i;const m=re.exec(text);if(!m)unsupported();i=re.lastIndex;const t=m[0];if(/^\s|^\/[/*]/.test(t))continue;tokens.push(t);if(tokens.length>1024)throw Error('Limite de tokens');}
 return tokens;
}
export function parsePureFunction(text){
 const ts=tokenize(text);let i=0;const peek=()=>ts[i],take=()=>ts[i++],eat=t=>peek()===t?(i++,true):false,need=t=>{if(!eat(t))unsupported();};
 const name=()=>{const t=take();if(!t||!ident.test(t)||reserved.has(t))unsupported();return t;};
 const depth=d=>{if(d>32)throw Error('Limite de profundidade');};
 function atom(d){depth(d);const t=take();if(t==='('){const a=expr(1,d+1);need(')');return a;}
  if(['!','-','+'].includes(t))return ['unary',t,atom(d+1)];
  if(t==='true'||t==='false'||t==='null')return ['literal',JSON.parse(t)];
  if(t&&/^\d/.test(t)){const n=Number(t);return ['literal',number(n)];}
  if(t&&/^(?:Math|Number)\./.test(t))return ['builtin',t];
  if(t&&ident.test(t)&&!reserved.has(t))return ['var',t];
  unsupported();
 }
 function expr(min,d){depth(d);let left=atom(d+1);while(precedence.has(peek())&&precedence.get(peek())>=min){const op=take();left=['binary',op,left,expr(precedence.get(op)+1,d+1)];}return left;}
 function block(d){depth(d);need('{');const rows=[];while(!eat('}')){const t=take();if(t==='const'){const n=name();need('=');const value=expr(1,d+1);need(';');rows.push(['const',n,value]);}
  else if(t==='return'){const value=expr(1,d+1);need(';');rows.push(['return',value]);}
  else if(t==='if'){need('(');const condition=expr(1,d+1);need(')');const yes=block(d+1),no=eat('else')?block(d+1):[];rows.push(['if',condition,yes,no]);}
  else unsupported();
 }return rows;}
 eat('export');need('function');const id=name(),params=[];need('(');
 if(!eat(')')){do{params.push(name());if(params.length>8)throw Error('Até oito argumentos');}while(eat(','));need(')');}
 if(new Set(params).size!==params.length)unsupported();
 const body=block(0);if(i!==ts.length)unsupported();
 // Validate declarations/references in every branch, even unreachable ones.
 function checkExpr(node,scope){const [kind,a,b,c]=node;if(kind==='var'&&!scope.has(a))throw Error('Variável desconhecida: '+a);if(kind==='unary')checkExpr(b,scope);if(kind==='binary'){checkExpr(b,scope);checkExpr(c,scope);}}
 function checkBlock(rows,outer,local){const scope=new Set(outer);for(const [kind,a,b,c] of rows){if(kind==='const'){if(local.has(a))throw Error('Declaração duplicada: '+a);checkExpr(b,scope);local.add(a);scope.add(a);}else if(kind==='return')checkExpr(a,scope);else{checkExpr(a,scope);checkBlock(b,scope,new Set());checkBlock(c,scope,new Set());}}}
 checkBlock(body,new Set(params),new Set(params));return {id,params,body};
}
export function runPureFunction(text,key,args){
 const {id,params,body}=parsePureFunction(text);
 if(id!==key||!Array.isArray(args)||args.length!==params.length||!args.every(scalar))throw Error('Função ou argumentos incompatíveis');
 let steps=0;const step=()=>{if(++steps>2048)throw Error('Limite de operações');};
 function evaluate(node,env){step();const [kind,a,b,c]=node;
  if(kind==='literal')return a;
  if(kind==='var'){if(!env.has(a))throw Error('Variável desconhecida');return env.get(a);}
  if(kind==='builtin'){if(!builtin.has(a))throw Error('Constante desconhecida: '+a);return builtin.get(a);}
  if(kind==='unary'){const x=evaluate(b,env);return a==='!'?!bool(x):number(a==='-'?-number(x):number(x));}
  const x=evaluate(b,env);
  if(a==='&&')return bool(x)?bool(evaluate(c,env)):false;
  if(a==='||')return bool(x)?true:bool(evaluate(c,env));
  const y=evaluate(c,env);
  if(a==='===')return x===y;if(a==='!==')return x!==y;
  number(x);number(y);
  switch(a){case '+':return number(x+y);case '-':return number(x-y);case '*':return number(x*y);case '/':return number(x/y);case '%':return number(x%y);case '<':return x<y;case '<=':return x<=y;case '>':return x>y;case '>=':return x>=y;default:unsupported();}
 }
 function execute(rows,outer){const env=new Map(outer);for(const [kind,a,b,c] of rows){step();if(kind==='const')env.set(a,evaluate(b,env));else if(kind==='return')return {value:evaluate(a,env)};else{const r=execute(bool(evaluate(a,env))?b:c,env);if(r)return r;}}return null;}
 const result=execute(body,new Map(params.map((p,i)=>[p,args[i]])));
 if(!result||!scalar(result.value))throw Error('Retorno escalar finito necessário');return result.value;
}
