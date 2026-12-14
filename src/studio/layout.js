// Deterministic tile placement shared by the editor, preview and standalone simulation.
// Each ASCII cell describes an object on a 9 × 5 grid. Start and exit cannot overlap.
export const symbols={
 '.':['·','Vazio'],P:['▲','Início'],C:['◆','Cristal'],B:['■','Pilar'],G:['◉','Guarda'],E:['◎','Saída']
};
export function verifyLayout(layout,kind){
 if(!['coleta','sobrevivencia'].includes(kind)||typeof layout!=='string'||layout.length!==45||/[^.PCGBE]/.test(layout))throw Error('Mapa inválido. São 9 colunas e 5 linhas.');
 const count=s=>layout.split(s).length-1;
 if(count('P')!==1||count('E')!==(kind==='coleta'?1:0))throw Error('O mapa precisa de um início e, na coleta, uma saída.');
 if(count('C')>12||(!count('C')&&kind==='coleta'))throw Error('Mantenha de 1 a 12 cristais na coleta e até 12 na sobrevivência.');
 if(count('G')>8||(!count('G')&&kind==='sobrevivencia'))throw Error('Use no máximo 8 guardas e pelo menos um na sobrevivência.');
 const start=layout.indexOf('P');
 const pending=[start],seen=new Set(pending);
 for(const i of pending){
  const x=i%9;
  for(const j of [i-9,i+9,x>0?i-1:-1,x<8?i+1:-1]){
   if(j>=0&&j<45&&!seen.has(j)&&layout[j]!=='B'){
    seen.add(j);pending.push(j);
   }
  }
 }
 for(let i=0;i<45;i++){
  if('CEG'.includes(layout[i])&&!seen.has(i))throw Error('Há um objeto isolado por pilares. Abra um caminho antes de aplicar.');
  if(layout[i]==='G'&&Math.abs((i%9)-(start%9))+Math.abs(Math.floor(i/9)-Math.floor(start/9))<2)throw Error('Deixe uma casa livre entre o início e cada guarda.');
 }
 return {gems:count('C'),guards:count('G'),columns:9,rows:5};
}
export function buildLayout(kind,stage){
 const cells=Array(45).fill('.');
 cells[22]='P';
 if(kind==='coleta')cells[26]='E';
 let seed=stage.seed>>>0;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function place(type,choices){
  const indices=cells.map((v,i)=>v==='.'&&choices(i)?i:-1).filter(i=>i>=0);
  if(indices.length)cells[indices[Math.floor(random()*indices.length)]]=type;
 }
 for(let i=0;i<(kind==='coleta'?stage.target:4);i++)place('C',()=>true);
 for(let i=0;i<Math.min(7,1+Math.ceil(stage.pressure*.6));i++)place('G',j=>j%9===0||j%9===8||j<9||j>=36);
 for(let i=0;i<Math.min(8,3+stage.pressure);i++)place('B',j=>j%2===0&&![0,8,36,44].includes(j));
 // Keep the randomly placed objectives accessible, even at maximum density.
 for(let i=0;i<=45;i++){
  try{verifyLayout(cells.join(''),kind);return cells.join('');}
  catch(e){
   const index=cells.indexOf('B');
   if(index<0)throw e;
   cells[index]='.';
  }
 }
 throw Error('Falha ao preparar mapa.');
}
export function populateField(state,layout){
 const p=state.player;
 for(let i=0;i<layout.length;i++){
  const x=108+93*(i%9),y=117+80*Math.floor(i/9);
  switch(layout[i]){
   case 'P':p.x=x;p.y=y;break;
   case 'C':state.crystals.push({x,y});break;
   case 'E':state.portal={x,y};break;
   case 'B':state.blocks.push({x:x-28,y:y-24,w:56,h:48});break;
   case 'G':state.guards.push({x,y,offset:i*.854,dir:i%3===0?1:-1});break;
  }
 }
}
