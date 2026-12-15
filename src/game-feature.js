import {parseGameJS} from './frame-review.js';
import {packProject} from './game-zip.js';

const features={fps:'FPS da página',timer:'Cronômetro de sessão',full:'Tela cheia'};
const css=`#jv-tools{position:fixed;z-index:9999;right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));font:600 14px system-ui;color:#dffaff;text-align:right;pointer-events:none}
#jv-tools button{display:inline-block;min-height:42px;min-width:42px;margin:3px;padding:8px;border:1px solid #62c3d5;border-radius:12px;color:inherit;background:#071623ec;font:inherit;cursor:pointer;pointer-events:auto}
#jv-tools div{max-width:min(280px,90vw);padding:6px;border-radius:12px;background:#071623ec;pointer-events:auto}
#jv-tools output{display:block;font:600 14px monospace;margin:6px;color:#9bedff}
#jv-tools [hidden]{display:none}
#jv-tools button:focus-visible{outline:3px solid white}`;

function run(options){
 const root=document.createElement('aside');
 root.id='jv-tools';
 root.setAttribute('aria-label','Ferramentas da partida');
 document.body.append(root);
 function add(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  if(tag==='button')el.type='button';
  parent.append(el);return el;
 }
 const toggle=add(root,'button','Painel');
 const box=add(root,'div','');
 box.hidden=true;
 toggle.setAttribute('aria-expanded','false');
 let raf=0,last=0,frames=0;
 let elapsed=0,start=null;
 const total=()=>elapsed+(start===null?0:performance.now()-start);
 const fps=options.fps&&add(box,'output','FPS —');
 const timer=options.timer&&add(box,'output','0:00');
 function clock(){
  const seconds=Math.floor(total()/1000);
  timer.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 }
 function update(now){
  frames++;
  if(fps&&now-last>=1000){
   fps.textContent=Math.round(frames*1000/(now-last))+' FPS';
   last=now;frames=0;
  }
  if(timer)clock();
  raf=requestAnimationFrame(update);
 }
 function refresh(){
  cancelAnimationFrame(raf);frames=0;last=performance.now();
  if(fps)fps.textContent='FPS —';
  if(!document.hidden&&!box.hidden&&(timer||fps))raf=requestAnimationFrame(update);
 }
 toggle.onclick=()=>{
  box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden));refresh();
 };
 if(timer){
  const play=add(box,'button','Iniciar');
  play.onclick=()=>{
   if(start===null){start=performance.now();play.textContent='Pausar relógio';}
   else{elapsed=total();start=null;play.textContent='Continuar';}
   clock();
  };
  add(box,'button','Zerar').onclick=()=>{elapsed=0;start=null;play.textContent='Iniciar';clock();};
 }
 if(options.full){
  const button=add(box,'button','Tela cheia');
  const label=()=>button.textContent=document.fullscreenElement?'Sair da tela cheia':'Tela cheia';
  document.addEventListener('fullscreenchange',label);
  button.onclick=async()=>{
   try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
   }catch{button.textContent='Indisponível';}
  };
 }
 document.addEventListener('visibilitychange',refresh);
}

export async function planFeature(project,page,options){
 const source=project.files.find(f=>f.webkitRelativePath===page);
 if(!source||!(/\.html?$/i.test(page))||source.size>1000000)throw Error('Escolha um HTML de até 1 MB.');
 const config=Object.fromEntries(Object.keys(features).map(k=>[k,options[k]===true]));
 const selected=Object.keys(features).filter(k=>config[k]);
 if(!selected.length)throw Error('Escolha pelo menos um recurso.');
 const html=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await source.arrayBuffer());
 if(/<base\b|jv-tools|jarvis-painel\./i.test(html))throw Error('A página já referencia o painel ou usa uma base de URL própria. Escolha outra página.');
 config.place=['tr','tl','br','bl'].includes(options.place)?options.place:'tr';
 const layout=css.replaceAll('right',config.place[1]==='r'?'right':'left').replaceAll('bottom',config.place[0]==='t'?'top':'bottom');
 const dir=page.slice(0,page.lastIndexOf('/')+1);
 const js=dir+'jarvis-painel.js',style=dir+'jarvis-painel.css';
 for(const f of [...project.files.map(f=>f.webkitRelativePath),...project.dirs]){
  if([js,style].some(p=>f.toLowerCase()===p.toLowerCase()||f.toLowerCase().startsWith(p.toLowerCase()+'/')))throw Error('Já existe um arquivo ou pasta com o nome do painel. Nenhum arquivo foi substituído.');
 }
 const heads=[...html.matchAll(/<\/head\s*>/ig)],bodies=[...html.matchAll(/<\/body\s*>/ig)];
 if(heads.length!==1||bodies.length!==1||heads[0].index>=bodies[0].index)throw Error('Use uma página com fechamentos únicos de head e body.');
 const link='<link rel="stylesheet" href="./jarvis-painel.css">';
 const script='<script src="./jarvis-painel.js"></script>';
 const nl=html.includes('\r\n')?'\r\n':'\n';
 const next=html.slice(0,heads[0].index)+link+nl+html.slice(heads[0].index,bodies[0].index)+script+nl+html.slice(bodies[0].index);
 const code='('+run.toString()+')('+JSON.stringify(config)+');';
 if(!parseGameJS({path:js,text:code}).ast)throw Error('Erro no JavaScript gerado.');
 const test=[];
 if(config.fps)test.push('Abra o painel e espere um segundo para conferir a taxa de quadros da página.');
 if(config.timer)test.push('Inicie, pause e zere o relógio. Ele é independente da pausa do jogo.');
 if(config.full)test.push('Entre e saia da tela cheia em um navegador compatível.');
 return {page,config,features:selected.map(k=>features[k]),test,js,style,changes:{[page]:next,[js]:code,[style]:layout},insertions:[link,script]};
}
export async function exportFeature(project,plan,approved,check){
 if(approved!==true)throw Error('Revise e aprove a proposta.');
 const fresh=await planFeature(project,plan.page,plan.config);
 if(JSON.stringify(fresh)!==JSON.stringify(plan))throw Error('Proposta alterada. Gere novamente.');
 return packProject(project,fresh.changes,[fresh.js,fresh.style],check);
}
