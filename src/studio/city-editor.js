import {generatedMap,inspectMap,special} from './city-map.js';

export function cityEditor(s,{make,button,save}){
 const n=s.size,base=generatedMap(s),history=[s.cityMap],cells=[],tools=[];
 const labels={'.':'Rua',B:'Prédio',P:'Praça',C:'Cristal',F:'Farol'};
 const glyph={'.':'',B:'▪',P:'♣',C:'◆',F:'⚑'};
 const fixed={'Início':'I',Oficina:'O','Estação':'E',Carro:'A','Edifício da missão':'▦','Trânsito':'·'};
 const bar=make('div',undefined,'urbanTools'),grid=make('div',undefined,'urbanGrid');
 const status=make('div',undefined,'urbanStatus'),actions=make('div',undefined,'urbanTools');
 status.setAttribute('role','status');
 grid.style.gridTemplateColumns='repeat('+(n-2)+',minmax(0,1fr))';
 let brush='.',routes=false,goal=s.goal;
 const current=()=>history.at(-1)||base;
 function change(next){
  if(next!==history.at(-1))history.push(next);
  render();
 }
 function paint(i,place){
  const map=current().split('');
  if(place==='Início'||place==='Edifício da missão'||place&&brush==='B'){
   status.textContent=place+' · posição reservada. Escolha outra casa.';
   return;
  }
  if(brush==='F'&&map.includes('F'))map[map.indexOf('F')]='.';
  map[i]=brush;
  change(map.join(''));
 }
 for(const [key,name] of Object.entries(labels)){
  const b=button(name,()=>{brush=key;render();},'small');
  b.dataset.tool=key;
  bar.append(b);tools.push(b);
 }
 for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
  const i=z*n+x,place=special(n,x,z);
  const b=button('',()=>paint(i,place));
  b.dataset.cell=x+'-'+z;
  grid.append(b);cells.push({b,i,place,x,z});
 }
 const undo=button('Desfazer',()=>{if(history.length>1)history.pop();render();},'small');
 const reset=button('Mapa automático',()=>change(''),'small');
 const show=button('Ver rotas',()=>{routes=!routes;render();},'small');
 const done=button('Aplicar mapa',()=>save({...s,goal,cityMap:history.at(-1)}),'primary');
 actions.append(undo,reset,show,done);
 function render(){
  const map=current();
  let route;
  try{
   ({goal,route}=inspectMap(map,n));
   status.textContent=(history.at(-1)?'Personalizado':'Automático')+' · '+goal+' cristais · todos os destinos acessíveis';
  }catch(e){status.textContent=e.message;}
  done.disabled=!route;status.classList.toggle('blocked',!route);
  undo.disabled=history.length===1;
  reset.disabled=!history.at(-1);
  show.setAttribute('aria-pressed',String(routes));
  for(const b of tools)b.setAttribute('aria-pressed',String(b.dataset.tool===brush));
  for(const {b,i,place,x,z} of cells){
   const v=map[i];
   b.dataset.tile=v;
   b.textContent=place&&v!== 'C'&&v!=='F'?fixed[place]:glyph[v];
   b.title='Coluna '+x+', linha '+z+' · '+labels[v]+(place?' · '+place:'');
   b.setAttribute('aria-label',b.title);
   b.classList.toggle('path',!!(routes&&route?.has(i)));
  }
 }
 render();
 return [make('p','Escolha uma ferramenta e toque no mapa. Mova o farol com um toque. Use Rua para apagar.','help'),bar,grid,
  make('p','I início · A automóvel · O oficina · E estação · ▦ edifício fixo · pontos no circuito de trânsito. As rotas saem do início.','help'),status,actions];
}
