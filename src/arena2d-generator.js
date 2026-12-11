import {generateComponent} from './component-generation.js';
import {inspectSyntax} from './ast-analysis.js';
import {createArena,bootArena} from './arena2d-engine.js';
export function planArena(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>80||/[\x00-\x1f]/.test(input.title))throw Error('Título inválido');
 const spec={title:input.title.trim()};
 for(const [k,a,b] of [['waves',1,5],['enemies',2,16],['difficulty',1,5],['seed',0,4294967295],['health',50,300]]){if(!Number.isSafeInteger(input[k])||input[k]<a||input[k]>b)throw Error('Parâmetro inválido: '+k);spec[k]=input[k];}
 return {version:1,spec,features:['Movimentação e colisões com obstáculos','Combate com mira automática e recarga','Ondas e progressão','Vida, dano e derrota','Moedas e melhorias entre ondas','HUD, teclado/toque e pausa'],limits:'Arena Canvas 2D; arte procedural, sem áudio, save ou multiplayer. Template parametrizado, não implementação livre de GDD.'};
}
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function generateArena(input,expected,approved){
 if(approved!==true)throw Error('Aprovação necessária');const plan=planArena(input);if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano alterado; revise novamente');
 const spec=plan.spec,parts=[['health','ArenaHealth',spec.health],['cooldown','FireTimer',240],['cooldown','HurtTimer',800]].map(([kind,name,parameter])=>generateComponent({kind,name,path:name+'.js',parameter}).code.replace(/^export /,''));
 const script=parts.join('\n')+'\nconst spec='+JSON.stringify(spec).replace(/</g,'\\u003c')+';\nconst createArena='+createArena.toString()+';\n('+bootArena.toString()+')(spec,createArena,ArenaHealth,FireTimer,HurtTimer);';
 const ast=inspectSyntax('arena.js',script,{mode:'script'});if(!ast.ok||ast.limited||/<\/script/i.test(script))throw Error('Script gerado não validado');
 const title=escape(spec.title);
 const html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'"><title>'+title+'</title><style>body{background:#08131e;color:#e5edf4;font:16px system-ui;margin:0;padding:12px;text-align:center}main{max-width:720px;margin:auto}canvas{width:100%;max-width:640px;display:block;margin:auto;border:1px solid #486071}button{font:inherit;background:#203b50;color:white;border:1px solid #50758c;padding:14px;margin:4px;border-radius:8px;touch-action:none}h1{font-size:1.5rem}</style><main><h1>'+title+'</h1><p id="hud"></p><canvas id="screen" width="640" height="360"></canvas><p id="status" role="status"></p><p>WASD/setas + Espaço ou toque. Mire automaticamente no inimigo mais próximo.</p><div><button data-key="left">←</button><button data-key="up">↑</button><button data-key="down">↓</button><button data-key="right">→</button><button data-key="fire">Atirar</button></div><div id="shop" hidden><button data-upgrade="heal">Curar (3)</button><button data-upgrade="damage">Dano (5)</button><button data-upgrade="speed">Velocidade (4)</button><button id="advance">Próxima onda</button></div><button id="pause">Pausar</button><button id="restart">Reiniciar</button></main><script>'+script+'</script></html>';
 return {html,script,manifest:{format:'jarvis-arena2d',version:1,plan,entry:'index.html',validation:'Sintaxe aprovada; gameplay no hardware real não medido.'}};
}
