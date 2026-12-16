// Self-contained functions also embedded into the downloadable panel.
export function careerState(raw=null,stages=3){
 const colors=['Ciano','Âmbar','Orquídea','Jade'];
 const fresh=()=>({version:1,cleared:[],won:false,claimed:[],owned:[0],equip:0});
 let s=fresh();
 const goals=[
  ['Primeira conquista',1,30],[stages<3?'Completar '+stages+' fase(s)':'Vencer três fases',Math.min(stages,3),60],['Finalizar campanha',0,90]
 ];
 const prices=[0,50,90,120];
 const list=(a,min,max)=>Array.isArray(a)&&a.length<=max-min+1&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=min&&i<=max);
 const done=i=>i===2?s.won:s.cleared.length>=goals[i][1];
 function stats(){
  const xp=60*s.cleared.length+40*s.claimed.length;
  const coins=25*s.cleared.length+s.claimed.reduce((n,i)=>n+goals[i][2],0)-s.owned.reduce((n,i)=>n+prices[i],0);
  return {xp,coins,level:1+Math.floor(xp/100)};
 }
 if(raw!==null){
  if(typeof raw!=='string'||raw.length>4096)throw Error('Save inválido');
  s=JSON.parse(raw);
  if(!s||s.version!==1||typeof s.won!=='boolean'||!list(s.cleared,1,999)||(s.won&&!s.cleared.length)||
    !list(s.claimed,0,2)||!s.claimed.every(done)||!list(s.owned,0,3)||!s.owned.includes(0)||
    !s.owned.includes(s.equip)||stats().coins<0)throw Error('Save inválido');
  s=Object.fromEntries(Object.keys(fresh()).map(k=>[k,s[k]]));
 }
 function act(action,i,last=false){
  if(!Number.isInteger(i))return false;
  if(action==='finish'&&i>=1&&i<=999){
   if(s.cleared.includes(i)){
    if(!last||s.won)return false;
   }else s.cleared.push(i);
   if(last===true)s.won=true;
  }else if(action==='claim'&&i>=0&&i<3&&done(i)&&!s.claimed.includes(i)){
   s.claimed.push(i);
  }else if(action==='equip'&&i>=0&&i<4&&i!==s.equip){
   if(!s.owned.includes(i)){
    if(stats().coins<prices[i])return false;
    s.owned.push(i);
   }
   s.equip=i;
  }else return false;
  return true;
 }
 return {act,stats,colors,prices,goals,done,save:()=>JSON.stringify(s),get state(){return JSON.parse(JSON.stringify(s));}};
}

export function mountCareer(box,toggle,add,model,options){
 const key='jarvis.career.1.'+options.identity;
 const stage=options.studio&&document.getElementById('stage');
 const count=stage?Number(document.getElementById('level')?.textContent.split('/')[1]):options.city?1:3;
 const stages=Number.isInteger(count)&&count>0&&count<=999?count:3;
 const create=raw=>model(raw,stages);
 let game=create(),saved=null,blocked=false,notice='Salvamento local automático';
 try{saved=localStorage.getItem(key);game=create(saved);}
 catch{blocked=true;notice='Save indisponível ou inválido. Apenas nesta sessão.';}
 const section=add(box,'section','');
 section.className='jv-career';
 const title=add(section,'strong','');
 const bar=add(section,'progress','');bar.max=100;bar.setAttribute('aria-label','Experiência no nível');
 const note=add(section,'small','');
 const missions=add(section,'div','');
 const items=add(section,'div','');
 const status=add(section,'small','');
 const reset=add(section,'button','Zerar carreira');
 function draw(){
  const s=game.state,{level,xp,coins}=game.stats();
  title.textContent='Nível '+level+' · '+xp+' XP · '+coins+' moedas';
  bar.value=xp%100;
  note.textContent=s.cleared.length+' fase(s) · faltam '+(100-xp%100)+' XP';
  box.parentNode.dataset.theme=s.equip;
  missions.replaceChildren();items.replaceChildren();
  add(missions,'strong','Missões');
  game.goals.forEach(([name,n,reward],i)=>{
   const claimed=s.claimed.includes(i),ready=game.done(i);
   const row=add(missions,'p',name+' · '+(claimed?'Concluída':ready?'Disponível':n?Math.min(s.cleared.length,n)+'/'+n:'Pendente'));
   if(ready&&!claimed)add(row,'button','Resgatar '+reward+' moedas e 40 XP').onclick=()=>apply('claim',i);
  });
  add(items,'strong','Inventário e loja · cores do painel');
  game.colors.forEach((name,i)=>{
   const owned=s.owned.includes(i);
   const b=add(items,'button',name+' · '+(i===s.equip?'Em uso':owned?'Equipar':game.prices[i]+' moedas'));
   b.disabled=i===s.equip||(!owned&&coins<game.prices[i]);
   b.onclick=()=>apply('equip',i);
  });
  toggle.textContent=game.goals.some((_,i)=>game.done(i)&&!s.claimed.includes(i))?'Missões •':'Painel';
  status.textContent=notice;
 }
 function apply(action,i,last){
  if(!game.act(action,i,last))return;
  if(!blocked)try{
   if(localStorage.getItem(key)!==saved)throw Error();
   const next=game.save();localStorage.setItem(key,next);saved=next;
   notice='Carreira salva neste navegador.';
  }catch{blocked=true;notice='Save indisponível ou alterado em outra aba. Apenas nesta sessão.';}
  draw();
 }
 reset.onclick=()=>{
  if(!confirm('Zerar XP, missões, moedas e itens? A partida salva será mantida.'))return;
  try{
   if(localStorage.getItem(key)!==saved){status.textContent='Outra aba mudou o save. Reabra o jogo.';return;}
   localStorage.removeItem(key);saved=null;blocked=false;notice='Carreira reiniciada.';
  }catch{blocked=true;notice='Reinício apenas nesta sessão.';}
  game=create();draw();
 };
 if(stage){
  const save=document.getElementById('saveRun');
  function checkpoint(){
   if(stage.dataset.phase==='next'&&save&&!save.hidden&&!save.disabled)save.click();
  }
  function sync(){
   const phase=stage.dataset.phase;
   box.parentNode.dataset.playing=String(phase==='play');
   if(phase!=='won'&&phase!=='next')return;
   const level=Number(document.getElementById('level').textContent.split('/')[0]);
   apply('finish',level,phase==='won');
   checkpoint();
  }
  sync();
  new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-phase']});
  for(const button of document.querySelectorAll('[data-bonus]'))button.addEventListener('click',checkpoint);
 }else{
  window.addEventListener('jarvis:fase',e=>apply('finish',e.detail?.fase,e.detail?.final===true));
 }
 draw();
}
