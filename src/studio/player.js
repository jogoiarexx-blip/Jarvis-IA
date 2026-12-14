export const playCSS=String.raw`
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-content:center;background:#060916;color:#fff;font:500 16px system-ui;overscroll-behavior:none;user-select:none}
button{font:inherit;font-weight:800;cursor:pointer;color:inherit;border:1px solid #ffffff4d;border-radius:14px;background:#0f1432db;min-width:42px;min-height:42px;touch-action:none;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:3px solid var(--accent)}button:active,.held{color:#091427;background:var(--accent)}
#stage{position:relative;width:min(100vw,177.77dvh);aspect-ratio:16/9;isolation:isolate;container-type:inline-size;overflow:hidden}canvas{width:100%;height:100%;display:block}
#hud{position:absolute;inset:2.2% 1.4% auto;display:flex;gap:1%;align-items:center;pointer-events:none}
.chip{display:flex;align-items:center;gap:.7em;background:#060c24dc;padding:.56em .86em;border-radius:.85em;line-height:1.1;font-size:clamp(10px,1.67cqw,21px);font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
.chip small{color:#c7d0e0;font-size:.68em;letter-spacing:.09em}
#goal{color:var(--accent)}
#pause{pointer-events:auto;margin-left:auto;min-width:0;min-height:0;width:clamp(32px,4.5cqw,64px);height:clamp(32px,4.5cqw,64px);font-size:clamp(12px,1.8cqw,20px);border-radius:12px}
#meter{position:absolute;bottom:3.5%;left:41%;width:18%;height:4px;background:#030a22cf;border-radius:6px}
#meter div{background:var(--accent);height:100%;border-radius:6px;transform-origin:left}
#meter span{position:absolute;font-size:clamp(8px,1.4cqw,16px);inset:auto -14px 7px;text-align:center;text-shadow:0 1px 3px black;font-weight:bold}
#overlay{position:absolute;inset:0;background:linear-gradient(90deg,#04091ced 0%,#090f238c 52%,#090f230d);display:flex;align-items:flex-start;justify-content:center;flex-direction:column;padding:6%;gap:2.3cqw}
#overlay h1{font-size:clamp(21px,6.3cqw,92px);font-weight:950;font-style:italic;letter-spacing:-.05em;line-height:1;margin:0;max-width:85%;overflow-wrap:anywhere;text-wrap:balance}
#overlay h1.long{font-size:clamp(16px,4.25cqw,57px)}
#overlay small{color:var(--accent);font-weight:800;font-size:clamp(9px,1.45cqw,21px);letter-spacing:.15em}
#overlay p{margin:0;font-size:clamp(10px,1.78cqw,23px);max-width:68%;line-height:1.45;text-wrap:balance}
#overlay button{padding:.68em 1.55em;font-size:clamp(12px,1.85cqw,21px);margin-right:8px}
#play{background:var(--accent);color:#071729}
#touch{display:none}body [hidden]{display:none!important}
@media(pointer:coarse),(max-width:760px){
 #touch{display:flex;gap:8px;align-items:center;justify-content:space-between;touch-action:none}
 #touch button{font-size:20px;min-width:46px;min-height:46px}
 #touch .pad{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
 [data-key=up]{grid-column:2}[data-key=left]{grid-column:1}[data-key=down]{grid-column:2}[data-key=right]{grid-column:3}
 #touch [data-key=action]{font-size:13px;border-radius:50%;width:74px;height:74px;letter-spacing:.02em}
 #touch{position:absolute;left:3vw;right:3vw;bottom:3vh;pointer-events:none}
 #touch button{pointer-events:auto;opacity:.89}
}
@media(max-aspect-ratio: 13/10){
 body{align-content:center}
 #touch{position:static;margin:14px 5vw;min-height:98px}
 #touch button{min-height:52px;min-width:54px}
 #touch [data-key=action]{width:86px;height:86px}
 #stage{width:100vw}
}
@container(max-width:540px){.chip{font-size:10px;padding:.4em .58em}.chip small{display:none}#hud{gap:4px;top:2%}#overlay p{max-width:88%}#overlay button{min-height:32px}}
`;

export const playBody=`<main id="stage">
 <canvas aria-label="Área do jogo"></canvas>
 <div id="hud" hidden>
  <div class="chip"><small>FASE</small><span id="level"></span></div>
  <div class="chip"><span id="life"></span></div>
  <div class="chip"><span id="goal"></span></div>
  <div class="chip"><small>PTS</small><span id="score"></span></div>
  <button id="pause" aria-label="Pausar">Ⅱ</button>
 </div>
 <div id="meter" hidden><div></div><span></span></div>
 <div id="overlay">
  <small id="tag"></small><h1></h1><p id="hint"></p>
  <div><button id="play"></button><button id="reset" hidden>Recomeçar</button></div>
 </div>
</main>
<div id="touch" hidden>
 <div class="pad">
  <button data-key="up" aria-label="Cima">↑</button>
  <button data-key="left" aria-label="Esquerda">←</button>
  <button data-key="down" aria-label="Baixo">↓</button>
  <button data-key="right" aria-label="Direita">→</button>
 </div>
 <button data-key="action"></button>
</div>`;

export function bootGame(config,create,art){
 const $=id=>document.getElementById(id);
 const canvas=document.querySelector('canvas');
 const low=config.quality==='low'||(config.quality==='auto'&&(innerWidth<650||navigator.hardwareConcurrency<4));
 canvas.width=low?768:1152;canvas.height=canvas.width*9/16;
 const render=art(canvas,config);
 const race=config.kind==='corrida',platform=config.kind==='plataforma',survival=config.kind==='sobrevivencia';
 const keys={},pointers=new Map();
 const controls={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',KeyW:'up',KeyA:'left',KeyD:'right',KeyS:'down',Space:'action'};
 const action=race?'Turbo':platform?'Salto':'Impulso';
 document.querySelector('[data-key=action]').textContent=action;
 if(platform){
  document.querySelector('[data-key=up]').hidden=true;
  document.querySelector('[data-key=down]').hidden=true;
 }
 document.documentElement.style.setProperty('--accent',config.colors[4]);
 let game=create(config,config.start||1),screen='intro',last=0,acc=0,raf=0;
 function clear(){
  for(const k of Object.keys(keys))delete keys[k];
  pointers.clear();
  for(const b of document.querySelectorAll('.held'))b.classList.remove('held');
 }
 function setText(el,t){if(el.textContent!==t)el.textContent=t;}
 function hud(){
  const s=game.state;
  setText($('life'),'♥ '+s.life);
  setText($('level'),s.level+' / '+config.levels.length);
  setText($('score'),String(s.points).padStart(5,'0'));
  setText($('goal'),race?Math.max(0,Math.ceil(s.target-s.distance))+' m':survival?Math.max(0,Math.ceil(s.target-s.clock))+' s':s.count===s.target?'Portal aberto':'◆ '+s.count+' / '+s.target);
  $('meter').firstElementChild.style.transform='scaleX('+s.charge+')';
  setText($('meter').lastElementChild,s.shield>0?'Escudo '+Math.ceil(s.shield)+' s':race?Math.round(s.rate*3.6)+' km/h':s.charge>=1?'Impulso pronto':'Carregando');
 }
 function show(next){
  clear();screen=next;last=0;acc=0;
  if(raf)cancelAnimationFrame(raf);raf=0;
  const s=game.state,playing=screen==='play';
  const stage=config.levels[s.level-1];
  document.documentElement.style.setProperty('--accent',stage.colors[4]);
  $('stage').dataset.phase=screen;
  $('hud').hidden=!playing;$('meter').hidden=!playing||platform;
  $('overlay').hidden=playing;$('touch').hidden=!playing;
  render(s);hud();
  if(playing){raf=requestAnimationFrame(frame);return;}
  const over=screen==='won'||screen==='lost';
  const title=document.querySelector('h1');
  title.textContent=({intro:config.title,pause:'Pausa',lost:'Tente de novo',won:'Vitória!',next:'Fase concluída'})[screen];
  title.classList.toggle('long',title.textContent.length>22);
  $('tag').textContent=screen==='intro'?stage.name.toUpperCase()+'   /   '+config.levels.length+' FASE'+(config.levels.length===1?'':'S'):'FASE '+s.level+' · '+stage.name+'   /   '+s.points+' PTS';
  $('hint').textContent=screen==='intro'?config.objective+' '+(race?'A/D ou setas para virar, espaço para turbo.':platform?'Use as setas e salte duas vezes.':'Use as setas e espaço para impulso.'):(screen==='pause'?'Retome quando quiser.':over?config.title:'A seguir — '+(config.levels[s.level]?.name||'')+' · '+config.objective);
  $('play').textContent=({intro:'Jogar',pause:'Continuar',lost:'Repetir fase',won:'Jogar de novo',next:'Próxima fase'})[screen]+'  ›';
  $('reset').hidden=screen==='intro'||screen==='won';
 }
 function go(){
  const s=game.state;
  if(screen==='next')game=create(config,s.level+1,s.points,s.nextReward);
  else if(screen==='lost')game=create(config,s.level,s.entry,s.reward);
  else if(screen==='won')game=create(config);
  show('play');$('play').blur();
 }
 function frame(now){
  raf=0;
  if(screen!=='play')return;
  if(last)acc=Math.min(.1,acc+(now-last)/1000);
  last=now;
  const active={};
  for(const code in keys)active[controls[code]]=true;
  for(const key of pointers.values())active[key]=true;
  while(acc>=1/60){game.step(1/60,active);acc-=1/60;}
  if(game.state.phase!=='play'){show(game.state.phase);return;}
  render(game.state);hud();raf=requestAnimationFrame(frame);
 }
 $('play').onclick=go;
 $('pause').onclick=()=>show('pause');
 $('reset').onclick=()=>{game=create(config);show('intro');};
 for(const button of document.querySelectorAll('[data-key]')){
  button.onpointerdown=e=>{
   e.preventDefault();button.setPointerCapture(e.pointerId);pointers.set(e.pointerId,button.dataset.key);button.classList.add('held');
  };
  const end=e=>{pointers.delete(e.pointerId);button.classList.remove('held');};
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=end;
 }
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.code==='KeyP'||e.code==='Escape'){
   if(e.repeat)return;
   if(screen==='play')show('pause');else if(screen==='pause')go();
   return;
  }
  if(screen!=='play'){
   if(e.code==='Enter'&&!e.repeat&&e.target.tagName!=='BUTTON')go();
   return;
  }
  if(controls[e.code]){e.preventDefault();keys[e.code]=true;}
 });
 window.addEventListener('keyup',e=>{delete keys[e.code];});
 function hide(){clear();if(screen==='play')show('pause');}
 window.addEventListener('blur',hide);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
 show('intro');
}
