// Declarative city settings. Older projects receive CP13 defaults.
import {benefits,prizes,orders} from './mission.js';
export const urbanDefaults={paint:'#ff8126',buildings:'mistos',mission:'opcional',flow:'normal',mechanic:'Bia',tech:'Rui'};
export const urbanLabels={paint:'Cor do carro',buildings:'Prédios',mission:'Missão',flow:'Trânsito',mechanic:'Mecânica',tech:'Técnico'};
export function checkUrban(s){
 if(!/^#[0-9a-f]{6}$/i.test(s.paint))throw Error('Cor do carro inválida.');
 for(const [key,allowed] of Object.entries({buildings:['baixos','mistos','altos'],mission:['opcional','entrega','reparo'],flow:['leve','normal','intenso']})){
  if(!allowed.includes(s[key]))throw Error(urbanLabels[key]+' deve ser '+allowed.join(', ')+'.');
 }
 for(const key of ['mechanic','tech'])if(!/^[\p{L}]{2,20}$/u.test(s[key]))throw Error('Use um primeiro nome de 2 a 20 letras para '+urbanLabels[key]+'.');
}
const colors={azul:'#4e9aff',amarelo:'#ffcf34',branco:'#e9f0ff',verde:'#63f4a0',vermelho:'#fb594a',roxo:'#b579ff',rosa:'#fc74bc',laranja:'#ff8126',preto:'#252735'};
export function urbanChange(q){
 const m=q.match(/^(?:mude |troque |coloque |defina )?(?:o |a |os )?(carro|personagem|jogador|predios|transito|missao|mecanica|tecnico) (?:para |de |na cor |chamad[ao] )?([a-z]+)$/);
 if(!m||['e','com','para','em','na','no','do','da','que'].includes(m[2]))return null;
 const [,subject,v]=m;
 if(['carro','personagem','jogador'].includes(subject))return Object.hasOwn(colors,v)?[subject==='carro'?'paint':'skin',colors[v]]:null;
 const key=({predios:'buildings',transito:'flow',missao:'mission',mecanica:'mechanic',tecnico:'tech'})[subject];
 return [key,['tech','mechanic'].includes(key)?v[0].toUpperCase()+v.slice(1):v];
}
export function applyUrban(s,n,text){
 const seen=new Set();
 for(const m of n.matchAll(/\b(?:carro|personagem|jogador|predios|transito|missao|mecanica|tecnico) (?:para |de |na cor |chamad[ao] )?[a-z]+\b/g)){
  const change=urbanChange(m[0]);
  if(!change)continue;
  const [key,value]=change;
  if(seen.has(key))throw Error('Use um valor por ajuste da cidade.');
  seen.add(key);
  if(key==='mechanic'||key==='tech'){
   const name=text.match(key==='mechanic'?/mec[aâ]nica\s+(?:para |chamada )?(\p{L}+)/iu:/t[eé]cnico\s+(?:para |chamado )?(\p{L}+)/iu)?.[1]||value;
   s[key]=name.charAt(0).toUpperCase()+name.slice(1);
  }else s[key]=value;
 }
}
export function cityDesign(s){
 const required=s.mission!=='opcional';
 const delivery=s.mission==='entrega';
 return {
  objective:'Colete os cristais e alcance o farol.'+(required?' Antes de vencer, conclua a missão de '+s.mission+'.':' A missão é opcional.'),
  system:'Prédios '+s.buildings+' e trânsito '+s.flow+'. '+(s.minimum?'Cristais necessários para iniciar — '+s.minimum+'. ':'')+'Receba a carga “'+s.cargo+'” de '+s.mechanic+' na Oficina amarela e leve a '+s.tech+' na Estação rosa.'+(delivery?'':' Ligue os dois painéis ('+orders[s.panelOrder]+') e fale novamente com '+s.tech+'.')+' Prêmio de missão — '+prizes[s.prize]+'. '+benefits[s.prize],
  check:'Estacione, faça a entrega'+(delivery?'':' e religue a rede')+'. Verifique a recompensa e o farol.'
 };
}
