// Mission data is declarative. The exported game receives resolved text only.
export const missionDefaults={
 questTitle:'Energia da serra',cargo:'bateria',minimum:0,panelOrder:'livre',prize:'turbo',
 offerText:'Leve a {carga} até {tecnico} na Estação rosa.',
 repairText:'Ligue os dois painéis e volte a falar comigo.',
 finishText:'Serviço concluído! Você ganhou {premio}.'
};
export const missionLabels={
 questTitle:'Título da missão',cargo:'Carga',minimum:'Cristais para iniciar',panelOrder:'Ordem dos painéis',prize:'Recompensa',
 offerText:'Fala da oficina',repairText:'Fala do reparo',finishText:'Fala de conclusão'
};
export const textLimits={questTitle:48,cargo:28,offerText:140,repairText:140,finishText:140};
export const prizes={turbo:'turbo do carro',ima:'ímã de cristais',passo:'passo veloz'};
export const benefits={turbo:'Velocidade máxima de 9 para 13 m/s.',ima:'Raio de coleta de 0,65 para 2 metros.',passo:'Movimento a pé 35% mais rápido nas ruas.'};
export const orders={livre:'Ordem livre',esquerda:'Esquerda primeiro',direita:'Direita primeiro'};
export function validateMission(s){
 if(!Object.hasOwn(prizes,s.prize)||!Object.hasOwn(orders,s.panelOrder))throw Error('Escolha uma recompensa e uma ordem de painéis válidas.');
 if(!Number.isInteger(s.minimum)||s.minimum<0||s.minimum>8||s.kind==='cidade'&&s.minimum>s.goal)
  throw Error('O mínimo para iniciar a missão deve ficar entre zero e o total de cristais do mapa.');
 for(const key of Object.keys(textLimits)){
  if(!s[key]||/[\r\n\u2028\u2029]/.test(s[key]))throw Error('Preencha o campo '+missionLabels[key]+' em uma linha.');
  if(key.endsWith('Text')&&/[{}]/.test(s[key].replace(/\{(carga|tecnico|mecanica|premio)\}/g,'')))throw Error('Marcador inválido em '+missionLabels[key]+'.');
 }
}
export function missionConfig(s){
 const tokens={carga:s.cargo,tecnico:s.tech,mecanica:s.mechanic,premio:prizes[s.prize]};
 const resolve=line=>line.replace(/\{(carga|tecnico|mecanica|premio)\}/g,(_,key)=>tokens[key]);
 return {questTitle:s.questTitle,cargo:s.cargo,minimum:s.minimum,panelOrder:s.panelOrder,prize:s.prize,
  rewardName:prizes[s.prize],offerText:resolve(s.offerText),repairText:resolve(s.repairText),finishText:resolve(s.finishText)};
}
export function missionEditor(s,{make,button,save}){
 const form=make('div',undefined,'missionForm'),inputs={};
 const preview=make('section',undefined,'missionPreview');
 function field(key,choices){
  const label=make('label',missionLabels[key]||'Tipo de missão');
  const el=make(choices?'select':key.endsWith('Text')?'textarea':'input');
  if(choices)for(const [k,v] of Object.entries(choices))el.add(new Option(v,k));
  else el.maxLength=textLimits[key];
  el.dataset.mission=key;el.value=s[key];inputs[key]=el;
  el.oninput=refresh;
  label.append(el);form.append(label);
 }
 field('questTitle');
 field('mission',{opcional:'Reparo opcional',entrega:'Entrega obrigatória',reparo:'Reparo obrigatório'});
 field('cargo');
 field('minimum',Object.fromEntries(Array.from({length:s.goal+1},(_,i)=>[i,i?String(i):'Desde o início'])));
 field('panelOrder',orders);field('prize',prizes);
 const hint=make('p','Use {carga}, {mecanica}, {tecnico} e {premio} nas falas para acompanhar as mudanças do projeto.','help');
 form.append(hint);
 for(const key of ['offerText','repairText','finishText'])field(key);
 function data(){
  const draft={...s};
  for(const [key,el] of Object.entries(inputs)){
   if(inputs.mission.value==='entrega'&&['repairText','panelOrder'].includes(key))continue;
   draft[key]=key==='minimum'?Number(el.value):el.value.trim();
  }
  return draft;
 }
 const done=button('Aplicar missão',()=>save(data()),'primary');
 function refresh(){
  const draft=data(),delivery=draft.mission==='entrega';
  for(const key of ['panelOrder','repairText'])inputs[key].parentElement.hidden=delivery;
  preview.replaceChildren();done.disabled=true;
  try{validateMission(draft);}catch(e){preview.append(make('p',e.message,'error'));return;}
  const m=missionConfig(draft);
  preview.append(make('b',m.questTitle+' · '+m.minimum+' de '+s.goal+' cristais para iniciar'),
   make('p',s.mechanic+' — '+m.offerText));
  if(!delivery)preview.append(make('p',s.tech+' — '+m.repairText+' ('+orders[m.panelOrder]+')'));
  preview.append(make('p',s.tech+' — '+m.finishText),make('strong',m.rewardName+' · '+benefits[m.prize]));
  done.disabled=false;
 }
 refresh();
 return [form,preview,done];
}
