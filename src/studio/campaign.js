import {verifyLayout,buildLayout} from './layout.js';
// The same plan powers the design document, cover, runtime and level editor.
export const chapterNames={
 corrida:['Avenida do Sol','Curva do Farol','Travessia Azul','Via dos Arcos','Serra de Vidro','Porto Leste','Reta das Marés','Túnel do Vento','Parque das Torres','Linha do Céu','Ponte do Mirante','Último Horizonte'],
 plataforma:['Primeiro salto','Jardim no céu','Pinheiros de vidro','Terra dividida','Alto das nuvens','Portões de luz','Mirante do norte','Cristas da serra','Caminho do luar','Jardim invertido','Salto das estrelas','Última ilha'],
 coleta:['Ruínas do vale','Pátio perdido','Santuário','Labirinto de pedra','Praça da Lua','Estação antiga','Colunas do tempo','Arco central','Minas do sul','Passo do vento','Ponte de luz','Fim da busca'],
 sobrevivencia:['Primeira noite','Rastro no gelo','Silêncio','Visita inesperada','Ponto cego','Vigília','Cerco polar','Alerta','Escuridão','Limiar','Aurora boreal','Amanhecer'],
 cidade:['Alto da Serra'],
 labirinto:['Arquivo central']
};
export function stagePlan(s){
 if(!Object.hasOwn(chapterNames,s.kind))return [];
 const count=['cidade','labirinto'].includes(s.kind)?1:s.stages;
 return Array.from({length:count},(_,i)=>{
  const base=s.kind==='corrida'?Math.round(s.duration*50*(1+i*.1)):s.kind==='sobrevivencia'?s.duration+2*i:s.goal;
  const row={level:i+1,name:chapterNames[s.kind][i],seed:(s.seed+i*7919)>>>0,theme:s.theme,
   pressure:Math.min(10,s.difficulty+i),target:base,...(s.chapters?.[i+1]||{})};
  if(['coleta','sobrevivencia'].includes(s.kind)){
   row.layout??=buildLayout(s.kind,row);
   if(s.kind==='coleta')row.target=verifyLayout(row.layout,s.kind).gems;
  }
  return row;
 });
}
export function targetRange(kind){
 if(kind==='corrida')return [200,15000];
 if(kind==='sobrevivencia')return [5,180];
 return [1,12];
}
export function cleanChapters(chapters,s,palettes){
 if(!chapters||typeof chapters!=='object'||Array.isArray(chapters))throw Error('Fases inválidas.');
 const out={};
 const [min,max]=targetRange(s.kind);
 for(const [key,chapter] of Object.entries(chapters)){
  if(!/^(?:[1-9]|1[0-2])$/.test(key)||+key>s.stages||!chapter||typeof chapter!=='object'||Array.isArray(chapter)||!['corrida','plataforma','coleta','sobrevivencia'].includes(s.kind))throw Error('A fase '+key.slice(0,20)+' não existe neste modelo.');
  const row={};
  for(const [field,value] of Object.entries(chapter)){
   if(field==='name'&&typeof value==='string'&&value.trim()&&value.length<=44&&!/[|\x00-\x1f]/.test(value))row.name=value.trim();
   else if(field==='theme'&&typeof value==='string'&&Object.hasOwn(palettes,value))row.theme=value;
   else if(field==='seed'&&Number.isInteger(value)&&value>=1&&value<=9999999)row.seed=value;
   else if(field==='pressure'&&Number.isInteger(value)&&value>=1&&value<=10)row.pressure=value;
   else if(field==='target'&&Number.isInteger(value)&&value>=min&&value<=max)row.target=value;
   else if(field==='layout'){verifyLayout(value,s.kind);row.layout=value;}
   else throw Error('Campo inválido na fase '+key+': '+field.slice(0,30));
  }
  if(Object.keys(row).length)out[key]=row;
 }
 return out;
}
export const resizeChapters=(chapters,stages)=>Object.fromEntries(Object.entries(chapters).filter(([level])=>Number(level)<=stages));
