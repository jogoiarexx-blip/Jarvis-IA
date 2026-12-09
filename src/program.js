// Restricted line-oriented language; no JS evaluation or host capabilities.
export function compileProgram(source){
 if(typeof source!=='string'||source.length>16000)throw Error('Programa excede limite.');
 const root=[],stack=[root];let count=0;
 for(const raw of source.split(/\r?\n/)){const line=raw.trim();if(!line||line.startsWith('#'))continue;
 if(++count>500)throw Error('Limite de instruções.');
 const current=stack.at(-1);let m;
 if(line==='end'){if(stack.length===1)throw Error('end inesperado');stack.pop();continue;}
 if((m=line.match(/^(repeat|if) (.+)$/))){if(stack.length>=12)throw Error('Aninhamento excessivo');const node={op:m[1],expr:expression(m[2]),body:[]};current.push(node);stack.push(node.body);continue;}
 if((m=line.match(/^let ([a-z][a-z0-9_]{0,31}) = (.+)$/i))){current.push({op:'let',name:m[1],expr:expression(m[2])});continue;}
 if((m=line.match(/^print (.+)$/))){current.push({op:'print',expr:expression(m[1])});continue;}
 throw Error('Instrução inválida: '+line.slice(0,100));
 }if(stack.length!==1)throw Error('Bloco sem end');return root;
}
function expression(s){
 const parts=s.trim().split(/\s+/);if(parts.length!==1&&parts.length!==3)throw Error('Use valor ou expressão binária com espaços.');
 const atom=t=>{if(/^-?\d+(?:\.\d+)?$/.test(t)&&Number.isFinite(Number(t)))return {number:Number(t)};if(/^[a-z][a-z0-9_]{0,31}$/i.test(t))return {name:t};throw Error('Operando inválido');};
 if(parts.length===1)return [atom(parts[0])];
 if(!['+','-','*','/','%','<','>','==','<=','>=','!='].includes(parts[1]))throw Error('Operador inválido');
 return [atom(parts[0]),parts[1],atom(parts[2])];
}
export function runProgram(source){
 const ast=compileProgram(source),vars=new Map(),output=[];let budget=10000;
 const tick=()=>{if(--budget<0)throw Error('Limite de execução');};
 const atom=a=>{if('number'in a)return a.number;if(!vars.has(a.name))throw Error('Variável não definida: '+a.name);return vars.get(a.name);};
 function value(e){const a=atom(e[0]);if(e.length===1)return a;const b=atom(e[2]);let r;switch(e[1]){case '+':r=a+b;break;case '-':r=a-b;break;case '*':r=a*b;break;case '/':r=a/b;break;case '%':r=a%b;break;case '<':r=+(a<b);break;case '>':r=+(a>b);break;case '==':r=+(a===b);break;case '!=':r=+(a!==b);break;case '<=':r=+(a<=b);break;case '>=':r=+(a>=b);break;}if(!Number.isFinite(r))throw Error('Resultado não finito');return r;}
 function block(nodes){for(const n of nodes){tick();const v=value(n.expr);if(n.op==='let'){if(!vars.has(n.name)&&vars.size>=128)throw Error('Limite de variáveis');vars.set(n.name,v);}else if(n.op==='print'){if(output.length>=200)throw Error('Limite de saída');output.push(v);}else if(n.op==='if'){if(v!==0)block(n.body);}else{if(!Number.isInteger(v)||v<0||v>1000)throw Error('Repetição inválida');for(let i=0;i<v;i++){tick();block(n.body);}}}}
 block(ast);return {output,variables:Object.fromEntries(vars),operations:10000-budget};
}
