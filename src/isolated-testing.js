// CP75: interpret a deliberately small, pure numeric/boolean JavaScript subset.
// Never eval, import user source, expose host objects, or invoke user functions in the JS runtime.
import {parse} from './vendor/acorn.mjs';
const MAX_SOURCE=12000,MAX_NODES=1800,MAX_DEPTH=35,MAX_CASES=24;
const binary=new Set(['+','-','*','/','%','**','<','<=','>','>=','===','!==']);
const unary=new Set(['-','+','!']);
const ident=n=>{if(n?.type!=='Identifier'||!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(n.name))throw Error('Identificador não suportado');return n.name;};
const scalar=v=>{if(typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;throw Error('Apenas números finitos e booleanos');};
const num=v=>{if(typeof v!=='number')throw Error('Operação exige número');return scalar(v);};
const bool=v=>{if(typeof v!=='boolean')throw Error('Condição exige booleano');return v;};
export function compileTestSource(source){
 if(typeof source!=='string'||!source.trim()||source.length>MAX_SOURCE||source.includes('\0'))throw Error('Fonte inválida ou acima de 12 mil caracteres');
 const ast=parse(source,{ecmaVersion:2025,sourceType:'module',locations:true});
 if(ast.body.length!==1)throw Error('Forneça exatamente uma função declarada ou exportada');
 const fn=ast.body[0].type==='ExportNamedDeclaration'?ast.body[0].declaration:ast.body[0];
 if(fn?.type!=='FunctionDeclaration'||fn.async||fn.generator||fn.params.length>8)throw Error('Apenas uma função síncrona com até oito parâmetros simples');
 const name=ident(fn.id),params=fn.params.map(ident);if(new Set(params).size!==params.length)throw Error('Parâmetros duplicados');
 let nodes=0;const bindings=new Set(params);
 // Validate ALL branches, even those never executed. Deliberately require unique local names.
 function expr(n,d){check(n,d);switch(n.type){
 case 'Literal':scalar(n.value);break;
 case 'Identifier':ident(n);break;
 case 'BinaryExpression':if(!binary.has(n.operator))unsupported(n);expr(n.left,d+1);expr(n.right,d+1);break;
 case 'UnaryExpression':if(!unary.has(n.operator))unsupported(n);expr(n.argument,d+1);break;
 case 'LogicalExpression':if(!['&&','||'].includes(n.operator))unsupported(n);expr(n.left,d+1);expr(n.right,d+1);break;
 case 'ConditionalExpression':expr(n.test,d+1);expr(n.consequent,d+1);expr(n.alternate,d+1);break;
 case 'AssignmentExpression':if(n.operator!=='=')unsupported(n);ident(n.left);expr(n.right,d+1);break;
 default:unsupported(n);
 }}
 function check(n,d){if(!n||++nodes>MAX_NODES||d>MAX_DEPTH)throw Error('Limite estrutural atingido');}
 function unsupported(n){throw Error('Construção não permitida: '+n.type+' (linha '+n.loc.start.line+')');}
 function stmt(n,d,top=false){check(n,d);switch(n.type){
 case 'BlockStatement':for(const x of n.body)stmt(x,d+1,false);break;
 case 'VariableDeclaration':if(!top||!['let','const'].includes(n.kind))unsupported(n);for(const v of n.declarations){const k=ident(v.id);if(bindings.has(k)||bindings.size>=64||!v.init)throw Error('Declaração local inválida');bindings.add(k);expr(v.init,d+1);}break;
 case 'ExpressionStatement':expr(n.expression,d+1);break;
 case 'ReturnStatement':expr(n.argument,d+1);break;
 case 'IfStatement':expr(n.test,d+1);stmt(n.consequent,d+1);if(n.alternate)stmt(n.alternate,d+1);break;
 case 'WhileStatement':expr(n.test,d+1);stmt(n.body,d+1);break;
 case 'EmptyStatement':break;
 default:unsupported(n);
 }}
 for(const s of fn.body.body)stmt(s,1,true);
 return {name,params,body:fn.body.body,nodes};
}
function execute(compiled,args,budget){
 const env=new Map(compiled.params.map((k,i)=>[k,{value:args[i],constant:false}]));let used=0;
 const tick=()=>{if(++used>budget)throw Error('Limite de operações');};
 const read=k=>{if(!env.has(k))throw Error('Variável não definida: '+k);return env.get(k);};
 function value(n){tick();switch(n.type){
 case 'Literal':return scalar(n.value);
 case 'Identifier':return read(n.name).value;
 case 'AssignmentExpression':{const cell=read(n.left.name);if(cell.constant)throw Error('Constante não pode ser alterada');return cell.value=value(n.right);}
 case 'UnaryExpression':{const a=value(n.argument);return n.operator==='!'?!bool(a):scalar(n.operator==='-'?-num(a):num(a));}
 case 'LogicalExpression':{const a=bool(value(n.left));return n.operator==='&&'?a&&bool(value(n.right)):a||bool(value(n.right));}
 case 'ConditionalExpression':return value(bool(value(n.test))?n.consequent:n.alternate);
 case 'BinaryExpression':{const a=value(n.left),b=value(n.right);if(n.operator==='===')return a===b;if(n.operator==='!==')return a!==b;const x=num(a),y=num(b);switch(n.operator){
 case '+':return scalar(x+y);case '-':return scalar(x-y);case '*':return scalar(x*y);case '/':return scalar(x/y);case '%':return scalar(x%y);case '**':return scalar(x**y);case '<':return x<y;case '<=':return x<=y;case '>':return x>y;case '>=':return x>=y;}}
 }throw Error('Expressão não suportada');}
 function block(items){for(const n of items){const r=stmt(n);if(r)return r;}return null;}
 function stmt(n){tick();switch(n.type){
 case 'BlockStatement':return block(n.body);
 case 'VariableDeclaration':for(const d of n.declarations){tick();env.set(d.id.name,{value:value(d.init),constant:n.kind==='const'});}break;
 case 'ExpressionStatement':value(n.expression);break;
 case 'ReturnStatement':return {value:value(n.argument)};
 case 'IfStatement':return bool(value(n.test))?stmt(n.consequent):n.alternate?stmt(n.alternate):null;
 case 'WhileStatement':while(bool(value(n.test))){tick();const r=stmt(n.body);if(r)return r;}break;
 case 'EmptyStatement':break;
 }return null;}
 const r=block(compiled.body);if(!r)throw Error('Função sem retorno explícito');return {actual:r.value,operations:used};
}
export function runTestSuite(source,cases,{budget=5000}={}){
 if(!Number.isInteger(budget)||budget<10||budget>10000)throw Error('Orçamento entre 10 e 10000 operações por caso');
 const compiled=compileTestSource(source);
 if(!Array.isArray(cases)||!cases.length||cases.length>MAX_CASES)throw Error('Informe de 1 a 24 casos');
 const clean=cases.map((c,i)=>{if(!c||!Array.isArray(c.args)||c.args.length!==compiled.params.length)throw Error('Argumentos incompatíveis no caso '+(i+1));return {args:c.args.map(scalar),expected:scalar(c.expected)};});
 const results=clean.map((c,i)=>{try{const r=execute(compiled,c.args,budget);return {case:i+1,...c,...r,status:r.actual===c.expected?'aprovado':'divergente'};}catch(e){return {case:i+1,...c,status:'erro',error:String(e.message).slice(0,300)};}});
 const passed=results.filter(x=>x.status==='aprovado').length;
 return {function:compiled.name,params:compiled.params,nodes:compiled.nodes,budget,passed,total:results.length,ok:passed===results.length,results,warning:'Interpretador restrito de números e booleanos, não runtime JavaScript completo. Casos fornecidos não comprovam correção geral, integração, desempenho ou segurança do projeto.'};
}
export const EXAMPLE_SOURCE='export function clamp(value, min, max) {\n  if (value < min) return min;\n  if (value > max) return max;\n  return value;\n}';
export const EXAMPLE_CASES=Object.freeze([{args:[-5,0,100],expected:0},{args:[50,0,100],expected:50},{args:[120,0,100],expected:100}]);
export function formatTestSuite(r){return [r.function+': '+r.passed+'/'+r.total+' casos aprovados',...r.results.map(x=>'Caso '+x.case+' — '+x.status+(x.status==='erro'?': '+x.error:' | esperado '+x.expected+' | obtido '+x.actual)),r.warning].join('\n');}
