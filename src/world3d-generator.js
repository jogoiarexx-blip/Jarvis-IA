import {createWorld3d,bootWorld3d} from './world3d-engine.js';
import {inspectSyntax} from './ast-analysis.js';
export function planWorld3d(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>80||/[\x00-\x1f]/.test(input.title))throw Error('Título inválido');
 const spec={title:input.title.trim()};
 for(const [k,a,b] of [['size',9,17],['crystals',2,8],['seed',0,4294967295]]){if(!Number.isSafeInteger(input[k])||input[k]<a||input[k]>b)throw Error('Parâmetro inválido: '+k);spec[k]=input[k];}
 if(spec.size%2===0||!['low','medium'].includes(input.quality))throw Error('Dimensão ímpar ou qualidade inválida');spec.quality=input.quality;
 return {version:1,spec,features:['Labirinto 3D conectado por semente','Câmera primeira pessoa, teclado e toque','Colisão com paredes, coleta e saída desbloqueável','WebGL com profundidade, luz direcional e neblina','Geometria estática agrupada e cubo compartilhado'],limits:'Modelo de exploração 3D; sem inimigos, sombras dinâmicas, física avançada, áudio, modelos externos ou multiplayer.'};
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function generateWorld3d(input,expected,approved){
 if(approved!==true)throw Error('Aprovação necessária');const plan=planWorld3d(input);if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano mudou; revise novamente');
 const spec=plan.spec,title=esc(spec.title),script='const spec='+JSON.stringify(spec).replace(/</g,'\\u003c')+';\nconst createWorld3d='+createWorld3d.toString()+';\ntry{('+bootWorld3d.toString()+')(spec,createWorld3d);}catch(e){document.getElementById("status").textContent="Falha de inicialização WebGL";if(parent!==window)parent.postMessage({type:"jarvis-cp78-preview",state:"error"},"*");}';
 const ast=inspectSyntax('world3d.js',script,{mode:'script'});if(!ast.ok||ast.limited||/<\/script/i.test(script))throw Error('Script gerado não validado');
 const width=spec.quality==='low'?480:640,height=spec.quality==='low'?270:360;
 const html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'"><title>'+title+'</title><style>body{background:#101923;color:#e5edf4;font:16px system-ui;margin:0;text-align:center;padding:12px}main{max-width:760px;margin:auto}canvas{width:100%;max-width:640px;display:block;margin:auto;border:1px solid #52697a}button{font:inherit;background:#253b50;color:white;border:1px solid #50758c;padding:12px;margin:4px;border-radius:8px;touch-action:none}h1{font-size:1.5rem}</style><main><h1>'+title+'</h1><p id="hud"></p><canvas id="screen" width="'+width+'" height="'+height+'"></canvas><p id="status" role="status"></p><p>W/S avançar e recuar; A/D deslocar; Q/E ou setas girar; Shift correr.</p><div><button data-key="forward">Avançar</button><button data-key="back">Recuar</button><button data-key="left">←</button><button data-key="right">→</button><button data-key="turnLeft">Girar E</button><button data-key="turnRight">Girar D</button></div><button id="pause">Pausar</button><button id="restart">Reiniciar</button></main><script>'+script+'</script></html>';
 return {html,script,manifest:{format:'jarvis-world3d',version:1,plan,entry:'index.html',budget:{width,height,maxDrawCalls:spec.crystals+2,cellSize:2},validation:'AST aprovado; desempenho no hardware real não medido.'}};
}
