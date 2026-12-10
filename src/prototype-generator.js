import {createGame,bootGame} from './prototype-engine.js';
const GENRES=['coleta','sobrevivência','corrida'];
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const fail=s=>{throw Error(s);};
export const EXAMPLE='# GDD do protótipo\nTítulo: Ruínas de Aurora\nGênero: coleta\nFases: 3\nDificuldade: 2\nObjetivo: 6\nSemente: 42\n- Explorar e coletar cristais.\n- Evitar inimigos.';
export function parseGameGDD(text){
 if(typeof text!=='string'||!text.trim()||text.length>30000||text.includes('\0'))fail('Use GDD textual de até 30 mil caracteres.');
 const known=new Map([['titulo','title'],['genero','genre'],['fases','stages'],['dificuldade','difficulty'],['objetivo','goal'],['semente','seed']]),fields={},unmapped=[];
 for(const [i,line] of text.split(/\r?\n/).entries()){const t=line.trim();if(!t||t.startsWith('#'))continue;const m=t.match(/^([^:]{1,30}):\s*(.+)$/);const key=m&&known.get(normal(m[1]));if(!key){if(unmapped.length>=100)fail('Mais de 100 linhas não interpretadas; simplifique o GDD.');unmapped.push({line:i+1,text:t.slice(0,300),status:'não implementado automaticamente'});continue;}
 if(Object.hasOwn(fields,key))fail('Campo repetido: '+m[1]);fields[key]=m[2].trim();}
 if(!fields.title||!fields.genre)fail('Informe Título e Gênero: coleta, sobrevivência ou corrida.');
 const genre=GENRES.find(g=>normal(g)===normal(fields.genre));if(!genre)fail('Gênero não suportado; escolha coleta, sobrevivência ou corrida.');
 const num=(key,def,min,max)=>{const v=fields[key]??String(def);if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)fail(key+' deve estar entre '+min+' e '+max);return Number(v);};
 const spec={title:fields.title,genre,stages:num('stages',3,1,5),difficulty:num('difficulty',2,1,5),goal:num('goal',genre==='coleta'?6:20,genre==='coleta'?1:5,genre==='coleta'?20:90),seed:num('seed',42,0,4294967295)};
 return {spec:validateSpec(spec),unmapped};
}
export function validateSpec(s){if(!s||typeof s.title!=='string'||!s.title.trim()||s.title.length>80||/[\x00-\x1f]/.test(s.title)||!GENRES.includes(s.genre))fail('Título ou gênero inválido');for(const [k,min,max] of [['stages',1,5],['difficulty',1,5],['goal',s.genre==='coleta'?1:5,s.genre==='coleta'?20:90],['seed',0,4294967295]])if(!Number.isSafeInteger(s[k])||s[k]<min||s[k]>max)fail('Parâmetro inválido: '+k);return {title:s.title.trim(),genre:s.genre,stages:s.stages,difficulty:s.difficulty,goal:s.goal,seed:s.seed};}
export function planPrototype(gdd){
 const {spec,unmapped}=parseGameGDD(gdd);return {version:1,spec,unmapped,requirements:[{id:'R1',feature:'Movimentação e controles teclado/toque',test:'Mover personagem ou carro sem sair dos limites.'},{id:'R2',feature:'Objetivo por fase e pontuação',test:spec.genre==='coleta'?'Coletar todos os cristais.':'Sobreviver pelo tempo configurado.'},{id:'R3',feature:'Vidas, colisões, vitória e derrota',test:'Testar colisões, reinício e conclusão.'},{id:'R4',feature:'Progressão de '+spec.stages+' fases',test:'Completar todas as fases.'},{id:'R5',feature:'Canvas 2D, sem bibliotecas ou assets externos',test:'Abrir HTML offline; avaliar fluidez no dispositivo.'}],warning:'Protótipo baseado em template, não jogo completo nem implementação das linhas não mapeadas. Testes de navegador e FPS no hardware real ainda necessários.'};
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function generatePrototype(gdd,expected,{approved=false}={}){
 if(approved!==true)fail('Aprovação explícita necessária');
 const plan=planPrototype(gdd);if(JSON.stringify(plan)!==JSON.stringify(expected))fail('Plano mudou; revise novamente');
 const spec=plan.spec,json=JSON.stringify(spec).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029'),title=esc(spec.title);
 const script='const spec='+json+';\nconst createGame='+createGame.toString()+';\n('+bootGame.toString()+')(spec,createGame);';
 const html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:"><title>'+title+'</title><style>body{margin:0;background:#07111c;color:#e2e8f0;font:16px system-ui;text-align:center;padding:12px}main{max-width:760px;margin:auto}canvas{width:100%;max-width:640px;aspect-ratio:16/9;border:1px solid #41556b;display:block;margin:8px auto}button{background:#203b50;color:white;border:1px solid #46677a;border-radius:9px;padding:14px;margin:4px;touch-action:none;min-width:55px;font:inherit}#controls{display:flex;flex-wrap:wrap;justify-content:center}#hud{font-size:.9rem}h1{font-size:1.4rem}</style><main><h1>'+title+'</h1><p id="hud" aria-live="off"></p><canvas id="screen" width="640" height="360"></canvas><p id="status" role="status"></p><p>WASD / setas ou toque. Espaço para atirar na arena.</p><div id="controls"><button data-key="left" aria-label="Esquerda">←</button><button data-key="up" aria-label="Cima">↑</button><button data-key="down" aria-label="Baixo">↓</button><button data-key="right" aria-label="Direita">→</button><button data-key="fire">Ação</button></div><button id="pause">Pausar</button><button id="restart">Reiniciar</button></main><script>'+script+'</script></html>';
 return {html,script,manifest:{format:'jarvis-prototype-v1',version:1,plan,entry:'index.html',runtime:'Canvas 2D / 640x360 / passo fixo 60 Hz',compatibility:'HTML autônomo; não é backup nativo GameForge.',validation:'Testes de motor em CI; jogo gerado não foi executado nesta sessão.'},gdd};
}
