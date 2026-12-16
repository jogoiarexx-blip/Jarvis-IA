import {createWorld3d} from '../world3d-engine.js';

// Row-major cells include the immutable outer ring so coordinates match the simulation.
export function generatedMap(s){
 const {grid,crystals,exit}=createWorld3d({kind:'cidade',size:s.size,seed:s.seed,crystals:s.goal}).state;
 const cells=grid.flat().map(v=>v?'B':'.');
 const index=p=>Math.floor(p.z/4)*s.size+Math.floor(p.x/4);
 cells[index(exit)]='F';
 for(const c of crystals)cells[index(c)]='C';
 return cells.join('');
}
export function special(n,x,z){
 if(x===1&&z===1)return 'Início';
 if(x===2&&z===1)return 'Oficina';
 if(x===n-3&&z===n-2)return 'Estação';
 if(x===1&&z===2)return 'Carro';
 if(x===2&&z===2||x===n-3&&z===n-3)return 'Edifício da missão';
 if(x>=3&&x<=n-4&&z>=3&&z<=n-4&&[x,z].some(a=>a===3||a===n-4))return 'Trânsito';
 return '';
}
export function inspectMap(map,n){
 if(typeof map!=='string'||map.length!==n*n||/[^B.CFP]/.test(map))
  throw Error('Mapa incompatível. Restaure o mapa automático antes de mudar a dimensão.');
 const start=n+1,targets=[],prev=new Map([[start,-1]]),queue=[start];
 let goal=0,exits=0;
 for(let i=0;i<map.length;i++){
  const x=i%n,z=Math.floor(i/n),v=map[i];
  if(x===0||z===0||x===n-1||z===n-1){
   if(v!=='B')throw Error('A borda deve ficar fechada.');
   continue;
  }
  const place=special(n,x,z);
  if(place==='Edifício da missão'){
   if(v!=='B')throw Error('Preserve os prédios da Oficina e da Estação.');
  }else if(place&&v==='B')throw Error('Mantenha a passagem livre em '+place+'.');
  if(place==='Início'&&v!=='.')throw Error('Mantenha o início livre.');
  if(v==='C')goal++;
  if(v==='F')exits++;
  if(v==='C'||v==='F'||['Oficina','Estação','Carro'].includes(place))targets.push(i);
 }
 if(exits!==1)throw Error('Posicione um único farol.');
 if(goal<2||goal>8)throw Error('O mapa precisa de 2 a 8 cristais. Agora há '+goal+'.');
 for(const i of queue)for(const j of [i-1,i+1,i-n,i+n]){
  if(map[j]==='B'||prev.has(j))continue;
  prev.set(j,i);queue.push(j);
 }
 const route=new Set();
 for(let i of targets){
  if(!prev.has(i))throw Error('Sem acesso à coluna '+(i%n)+', linha '+Math.floor(i/n)+'. Abra uma rua até esse ponto.');
  while(i!==-1&&!route.has(i)){route.add(i);i=prev.get(i);}
 }
 return {goal,route};
}
