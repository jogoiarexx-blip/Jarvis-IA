import {kinds,isGame,palettes,isCanvas,siteItems} from './model.js';
import {design} from './documents.js';
import {createSimulation} from './simulation.js';
import {runtimeConfig} from './build.js';
import {illustrator} from './art.js';
import {illustration,menuArt} from './web.js';
import {createWorld3d} from '../world3d-engine.js';

// Poster only: no animation loop or game input while working in the editor.
export function cover(s,poster){
 const canvas=poster.querySelector('canvas'),caption=poster.querySelector('#caption');
 const [theme,ink,shade,hot,sun,mint]=palettes[s.theme];
 poster.querySelector('.siteCover')?.remove();
 caption.hidden=canvas.hidden=!isGame(s);
 if(!isGame(s)){
  const layout=document.createElement('div');
  layout.className='siteCover '+s.kind;
  for(const [name,color] of Object.entries({ink,shade,a:mint,b:sun,c:hot}))layout.style.setProperty('--'+name,color);
  layout.style.background=s.kind==='portfolio'?ink:s.kind==='cardapio'?'#ffdbac':'linear-gradient(130deg,'+sun+','+mint+')';
  layout.style.color=s.kind==='portfolio'?'white':s.kind==='cardapio'?'#361d1b':ink;
  layout.innerHTML='<div><small></small><strong></strong><span></span></div>'+illustration(s.kind,s.kind==='cardapio'?1:0,s.kind==='cardapio'&&menuArt(s));
  if(s.photos.hero){
   const image=document.createElement('img');image.src=s.photos.hero;image.alt=s.title;
   layout.querySelector('svg').replaceWith(image);
  }
  layout.querySelector('small').textContent=s.title;
  layout.querySelector('strong').textContent=s.summary.slice(0,94)+(s.summary.length>94?'…':'');
  layout.querySelector('span').textContent=s.cta;
  poster.append(layout);
  return {details:siteItems(s).length+' itens  ·  '+theme,help:'Confira o site em tela ampla e no celular. Os links externos de contato só funcionam na página exportada.'};
 }
 const cfg=runtimeConfig(s);
 if(isCanvas(s)){
  const scene=createSimulation(cfg);
  illustrator(canvas,cfg)(scene.state);
 }else{
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  const {grid,crystals,exit,cell}=createWorld3d(cfg).state;
  const unit=382/grid.length;
  const g=c.createLinearGradient(0,0,930,530);
  g.addColorStop(0,ink);g.addColorStop(1,shade);
  c.fillStyle=g;c.fillRect(0,0,960,540);
  c.save();c.translate(628,250);c.scale(1.16,.84);c.rotate(-Math.PI/4);c.translate(-191,-191);
  for(let i=0;i<14;i++){
   c.fillStyle=i===13?mint:ink;
   for(let y=0;y<grid.length;y++)for(let x=0;x<grid.length;x++)if(grid[y][x])c.fillRect(x*unit+i,y*unit-i,unit+1,unit+1);
  }
  c.fillStyle=sun;
  for(const q of [...crystals,exit]){
   c.beginPath();c.arc(q.x/cell*unit+13,q.z/cell*unit-13,unit*.31,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 caption.querySelector('strong').textContent=s.title;
 caption.querySelector('strong').classList.toggle('long',s.title.length>22);
 const badge=caption.querySelector('small');
 badge.style.color=mint;
 badge.textContent=kinds[s.kind]+'  /  '+theme;
 const dims=isCanvas(s)?s.stages+(s.stages===1?' fase':' fases'):s.size+' × '+s.size;
 return {details:dims+'  ·  '+(isCanvas(s)?s.lives+' vidas':s.goal+' cristais')+'  ·  #'+s.seed,help:design[s.kind].controls};
}
