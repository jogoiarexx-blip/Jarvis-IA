// CP07 · local syntax inspection. No source evaluation or project imports.
import {parse} from './vendor/acorn.mjs';

const rules={
 texture:[1,'Carregamento no loop','Novas solicitações e decodificações podem concorrer com o desenho.','Prepare a textura antes da primeira utilização e compartilhe a referência.','const mapa = await loader.loadAsync(url);\nmaterial.map = mapa;','Confirme uma carga por recurso e compare a primeira aparição com o cache aquecido.'],
 log:[3,'Log frequente','Registrar objetos repetidamente pode afetar o diagnóstico.','Amostre os logs e desligue-os fora da depuração.','if (debug && quadro % 60 === 0) console.log(quadro);','Compare tempos com o console aberto e fechado.'],

 listener:[1,'Evento registrado durante o quadro','O registro pode se repetir, sobretudo com uma nova função a cada chamada.','Registre ao abrir a cena e remova a mesma referência ao sair.','canvas.addEventListener("pointerdown", agir);\n// Ao sair da cena\ncanvas.removeEventListener("pointerdown", agir);','Abra e feche a cena três vezes. Um toque deve produzir uma ação.'],
 timer:[1,'Temporizador criado durante o quadro','Temporizadores podem se acumular quando não há trava ou cancelamento.','Use um temporizador por cena ou acumule o tempo no loop.','const id = setInterval(atualizar, 1000);\n// Ao sair da cena\nclearInterval(id);','Pause e retome a partida. Confira a frequência e se os eventos param ao sair.'],
 gpu:[1,'Recurso gráfico criado durante o quadro','Geometrias, texturas e materiais podem gerar trabalho repetido na GPU.','Compartilhe recursos estáveis e libere-os só depois do último uso.','const forma = new THREE.BoxGeometry(1, 1, 1);\n// Reutilize forma nas malhas compatíveis.\n// Ao encerrar todos os usos\nforma.dispose();','Compare renderer.info.memory, tempo de quadro e aparência após trocar de cena.'],
 storage:[2,'Gravação síncrona no navegador','A gravação pode atrasar o quadro e repetir dados iguais.','Salve ao atingir um marco ou ao pausar, mantendo tratamento para falta de espaço.','function salvarMarco(estado) {\n  try { localStorage.setItem("partida", JSON.stringify(estado)); }\n  catch { return false; }\n  return true;\n}','Reabra a partida, simule armazenamento indisponível e confira o último marco.'],
 resize:[2,'Redimensionamento no loop','Redefinir o tamanho pode realocar buffers ou limpar o canvas.','Atualize o tamanho quando a área disponível mudar.','if (w !== anteriorW || h !== anteriorH) {\n  renderer.setSize(w, h, false);\n  anteriorW = w; anteriorH = h;\n}','Teste rotação, tela cheia e proporção da câmera. Confira a resolução interna.'],
 readback:[2,'Leitura de pixels no quadro','Copiar pixels para a CPU pode sincronizar o processamento gráfico.','Leia apenas a área necessária no momento da interação.','if (selecaoPendente) {\n  const pixel = ctx.getImageData(x, y, 1, 1);\n  usar(pixel); selecaoPendente = false;\n}','Compare latência e precisão da seleção, incluindo telas de alta densidade.'],
 vector:[3,'Objeto temporário no quadro','Alocações frequentes podem aumentar as pausas do coletor de lixo.','Reutilize um temporário se nenhuma referência escapar da função.','const delta = new THREE.Vector3();\nfunction distancia(a, b) {\n  return delta.subVectors(a, b).length();\n}','Compare alocações e P95 do quadro. Confira se entidades diferentes continuam independentes.'],
 dom:[3,'Busca de elemento no quadro','A consulta se repete mesmo se a interface permanecer montada.','Guarde a referência ao montar o HUD e renove ao trocar a tela.','const placar = document.getElementById("placar");\nfunction atualizar(pontos) {\n  if (placar) placar.textContent = String(pontos);\n}','Reinicie a partida e confira se o novo HUD continua recebendo atualizações.']
};
const functions=new Set(['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression']);
const loops=new Set(['ForStatement','ForOfStatement','ForInStatement','DoWhileStatement','WhileStatement']);
const prop=n=>n?.type==='Identifier'?n.name:n?.type==='MemberExpression'&&!n.computed?n.property.name:'';
function classify(node){
 const name=prop(node.callee),owner=prop(node.callee?.object);
 if(node.type==='NewExpression'){
  if(/^(?:Vector[234]|Matrix[34]|Quaternion|Color|Box3|Raycaster)$/.test(name))return 'vector';
  if(/^(?:\w*Geometry|\w*Material|Mesh|Texture|CanvasTexture|WebGLRenderTarget)$/.test(name))return 'gpu';
 }
 if(node.type!=='CallExpression')return;
 if(owner==='console'&&['log','debug'].includes(name))return 'log';
 if(name==='loadTexture'||(['loadAsync','load'].includes(name)&&/loader/i.test(owner)))return 'texture';
 if(name==='addEventListener')return 'listener';
 if(['setInterval','setTimeout'].includes(name))return 'timer';
 if(name==='setItem'&&['localStorage','sessionStorage'].includes(owner))return 'storage';
 if(name==='setSize'&&/renderer/i.test(owner))return 'resize';
 if(['getImageData','readPixels'].includes(name))return 'readback';
 if(['querySelector','querySelectorAll','getElementById'].includes(name)&&owner==='document')return 'dom';
}
export function walk(ast,visit){
 const stack=[[ast,null,null,0]];
 while(stack.length){
  const [node,parent,state,depth]=stack.pop();
  if(depth>240)throw Error('profundidade');
  const next=visit(node,parent,state);
  for(const v of Object.values(node)){
   if(Array.isArray(v)){
    for(let i=v.length-1;i>=0;i--)if(v[i]?.type)stack.push([v[i],node,next,depth+1]);
   }else if(v?.type)stack.push([v,node,next,depth+1]);
  }
 }
}
export function parseGameJS({path,text}){
 let ast;
 for(const sourceType of (/\.mjs$/i.test(path)?['module']:/\.cjs$/i.test(path)?['script']:['module','script'])){
  try{
   let tokens=0;
   ast=parse(text,{sourceType,ecmaVersion:2025,locations:true,onToken(){if(++tokens>50000)throw Error('tokens');}});
   break;
  }catch(e){
   if(!(e instanceof SyntaxError))return {skip:'Limite do analisador'};
   if(sourceType==='script'||/\.mjs$/i.test(path))return {error:{path,line:e.loc.line,column:e.loc.column+1}};
  }
 }
 return {ast};
}
function analyze(file){
 const result=parseGameJS(file);
 if(!result.ast)return result;
 const {ast}=result,{path}=file;
 const callbacks=new Set(),inline=new Set(),names=new Map(),freq=new Map();
 walk(ast,(n,p)=>{
  if(n.type==='CallExpression'&&['requestAnimationFrame','setAnimationLoop'].includes(prop(n.callee))){
   const arg=n.arguments[0];
   if(arg?.type==='Identifier')callbacks.add(arg.name);
   if(functions.has(arg?.type))inline.add(arg);
  }
  if(functions.has(n.type)){
   const name=(p?.type==='VariableDeclarator'&&prop(p.id))||prop(n.id)||(p?.type==='MethodDefinition'&&prop(p.key))||(p?.type==='Property'&&prop(p.key))||(p?.type==='AssignmentExpression'&&prop(p.left))||'';
   names.set(n,name);freq.set(name,(freq.get(name)||0)+1);
  }
 });
 const rows=[];
 walk(ast,(n,p,state)=>{
  if(functions.has(n.type)){
   const name=names.get(n);
   const direct=inline.has(n)||(callbacks.has(name)&&freq.get(name)===1);
   if(!direct&&!/^(?:animate|renderLoop|gameLoop|tick|update|updateFrame|onFrame)$/i.test(name)){
    if(state&&p?.type==='CallExpression'&&['forEach','map','filter','reduce','some','every'].includes(prop(p.callee)))return {...state,loop:true};
    return null;
   }
   return {fn:name.slice(0,80)||'callback',direct,loop:false};
  }
  if(!state)return null;
  if(loops.has(n.type))return {...state,loop:true};
  const id=classify(n);
  if(id){
   const [priority,title,risk,proposal,example,check]=rules[id];
   rows.push({path,line:n.loc.start.line,column:n.loc.start.column+1,...state,id,priority,title,risk,proposal,example,check});
  }
  return state;
 });
 return {rows};
}
const order=(a,b)=>a.priority-b.priority||Number(b.direct)-Number(a.direct)||Number(b.loop)-Number(a.loop);
export function reviewFrames(files){
 const errors=[],skipped=[],findings=[],paths=[];
 let scanned=0,total=0;
 for(const file of files){
  if(!/\.(?:js|mjs|cjs)$/i.test(file.path))continue;
  let report;
  try{report=analyze(file);}catch{report={skip:'Estrutura além do limite'};}
  if(report.skip){skipped.push({path:file.path,reason:report.skip});continue;}
  if(report.error){errors.push(report.error);continue;}
  paths.push(file.path);scanned++;total+=report.rows.length;
  findings.push(...report.rows.sort(order).slice(0,100));
 }
 findings.sort(order);
 return {paths:paths.sort(),scanned,errors,skipped,total,findings:findings.slice(0,100)};
}
export function compareFrames(a,b){
 if(JSON.stringify(a.paths)!==JSON.stringify(b.paths))throw Error("Selecione os mesmos caminhos JavaScript nas duas revisões.");
 const counts=new Map();
 for(const [i,r] of [a,b].entries()){
  if(r.errors.length||r.skipped.length||r.total!==r.findings.length||!r.scanned)throw Error('Use duas revisões completas de JavaScript, sem erros ou cortes.');
  for(const f of r.findings){
   const key=JSON.stringify([f.path,f.fn,f.id]);
   const item=counts.get(key)||{path:f.path,fn:f.fn,title:f.title,before:0,after:0};
   item[i?'after':'before']++;counts.set(key,item);
  }
 }
 return [...counts.values()].filter(x=>x.before!==x.after);
}

// Only check explicit relative JavaScript paths against the selection.
// Bundlers, import maps and server redirects can change runtime resolution.
export function moduleChecks(unresolved,files){
 const names=new Map(files.map(f=>[f.path.toLowerCase(),f.path]));
 const issues=[];
 for(const {from,line,specifier} of unresolved){
  const ref=specifier.split(/[?#]/)[0];
  if(!/^\.{1,2}\/.*\.(?:js|mjs|cjs)$/i.test(ref))continue;
  const parts=from.split('/').slice(0,-1);
  for(const part of ref.split('/')){
   if(part==='..'&&parts.length)parts.pop();
   else if(part&&part!=='.')parts.push(part);
  }
  const path=parts.join('/'),match=names.get(path.toLowerCase());
  if(path===match)continue;
  issues.push({from,line,ref,match:match||null});
 }
 return issues;
}
