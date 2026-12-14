import {parse} from '../vendor/acorn.mjs';

// Parse a deliberately small, loop-free subset. Nothing supplied here becomes JS source
// in the page. Only the validated instruction tree goes to the generated runtime.
export const scripts={
 combo:'function aoColetar() {\n  if (cristais % 3 === 0) {\n    pontos += 50 * fase;\n    escudo += 2;\n  }\n}',
 rescue:'function aoSofrerDano() {\n  if (vidas === 1 && danos === 2) {\n    escudo += 4;\n  }\n}',
 finish:'function aoPassar() {\n  if (tempo < 40) {\n    pontos += 100 + 25 * vidas;\n  } else {\n    pontos += 20;\n  }\n}'
};
const events={aoColetar:'coletar',aoSofrerDano:'sofrer dano',aoPassar:'passar'};
const fields=['pontos','vidas','escudo','fase','cristais','tempo','danos'];
const symbols=['+','-','*','/','%','===','!==','<=','>=','<','>','&&','||'];
export function parseLogic(source){
 if(typeof source!=='string'||source.length>4000)throw Error('Use até 4.000 caracteres de lógica.');
 if(!source.trim())return {};
 let ast;
 try{
  let count=0;
  ast=parse(source,{ecmaVersion:2022,locations:true,onToken(){if(++count>700)throw Error('Programa muito longo.');}});
 }catch(e){throw Error('Confira a sintaxe do programa. '+e.message);}
 const output={};
 const fail=(node,msg)=>{throw Error('Linha '+(node?.loc?.start.line||1)+' · '+msg);};
 function expression(node,depth=0){
  if(depth>8)fail(node,'Use expressões mais simples.');
  if(node.type==='Literal'&&Number.isInteger(node.value)&&node.value>=0&&node.value<=10000)return node.value;
  if(node.type==='Identifier'&&fields.includes(node.name))return node.name;
  if(['BinaryExpression','LogicalExpression'].includes(node.type)&&symbols.includes(node.operator)){
   return [node.operator,expression(node.left,depth+1),expression(node.right,depth+1)];
  }
  fail(node,'Use números inteiros, variáveis do jogo, aritmética e comparações.');
 }
 function block(node,depth=0){
  if(depth>4)fail(node,'Use até quatro condições aninhadas.');
  if(node.type!=='BlockStatement')fail(node,'Delimite cada bloco com chaves.');
  return node.body.map(st=>{
   if(st.type==='IfStatement')return ['if',expression(st.test),block(st.consequent,depth+1),st.alternate?block(st.alternate,depth+1):[]];
   const exp=st.expression;
   if(st.type==='ExpressionStatement'&&exp?.type==='AssignmentExpression'&&exp.operator==='+='&&exp.left.type==='Identifier'&&['pontos','vidas','escudo'].includes(exp.left.name))
    return ['add',exp.left.name,expression(exp.right)];
   fail(st,'Apenas if/else e acréscimos com += em pontos, vidas ou escudo.');
  });
 }
 for(const fn of ast.body){
  if(fn.type!=='FunctionDeclaration'||fn.async||fn.generator||fn.params.length||!Object.hasOwn(events,fn.id.name))fail(fn,'Use aoColetar(), aoPassar() ou aoSofrerDano().');
  const event=events[fn.id.name];
  if(Object.hasOwn(output,event))fail(fn,'A função '+fn.id.name+' já existe.');
  output[event]=block(fn.body);
 }
 return output;
}
// Bundled as a standalone function. Values and effects remain bounded per event.
export function runLogic(instructions,state){
 if(!instructions?.length)return;
 const env={pontos:state.points,vidas:state.life,escudo:Math.floor(state.shield),fase:state.level,
  cristais:state.count,tempo:Math.floor(state.clock),danos:state.events['sofrer dano']};
 function read(node){
  if(typeof node==='number')return node;
  if(typeof node==='string')return env[node];
  const [op,left,right]=node,a=read(left),b=read(right);
  const safe=v=>Math.max(-1e7,Math.min(1e7,v));
  switch(op){
   case '+':return safe(a+b);
   case '-':return safe(a-b);
   case '*':return safe(a*b);
   case '/':return b===0?0:safe(Math.trunc(a/b));
   case '%':return b===0?0:a%b;
   case '<':return +(a<b);
   case '>':return +(a>b);
   case '<=':return +(a<=b);
   case '>=':return +(a>=b);
   case '===':return +(a===b);
   case '!==':return +(a!==b);
   case '&&':return a&&b;
   case '||':return a||b;
   default:return 0;
  }
 }
 function execute(list){
  for(const [op,key,value,other] of list){
   if(op==='if')execute(read(key)?value:other);
   else{
    const n=Math.max(0,Math.trunc(read(value)));
    if(key==='pontos')state.points=Math.min(1e9,state.points+Math.min(10000,n));
    if(key==='vidas')state.life=Math.min(9,state.life+Math.min(3,n));
    if(key==='escudo')state.shield=Math.min(10,state.shield+Math.min(8,n));
    env.pontos=state.points;env.vidas=state.life;env.escudo=Math.floor(state.shield);
   }
  }
 }
 execute(instructions);
}
