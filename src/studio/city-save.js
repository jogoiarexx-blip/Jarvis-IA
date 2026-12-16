// This codec also ships in the generated offline game. Rebuild static geometry from
// the current project; only accept the bounded, mutable part of a running game.
export function citySaves(spec,start){
 const identity=JSON.stringify(spec);
 let h=2166136261,k=5381;
 for(let i=0;i<identity.length;i++){
  const c=identity.charCodeAt(i);
  h=Math.imul(h^c,16777619);k=Math.imul(k,33)^c;
 }
 const id=(h>>>0).toString(36)+'-'+(k>>>0).toString(36);
 function encode(s,third){
  if(s.status!=='playing')throw Error('Partida encerrada.');
  const pose=a=>[a.x,a.z,a.yaw];
  return JSON.stringify({version:1,id,third,time:s.time,room:s.room,driving:s.driving,
   player:pose(s.player),car:pose(s.car),quest:s.quest,panels:s.panels.map(a=>a.on),
   crystals:s.crystals.map(a=>a.collected),traffic:s.traffic.map(a=>a.offset)});
 }
 function decode(raw){
  const check=ok=>{if(!ok)throw Error('Partida incompatível ou danificada.');};
  check(typeof raw==='string'&&raw.length<=4096);
  const d=JSON.parse(raw);
  check(d?.version===1&&d.id===id&&Number.isFinite(d.time)&&d.time>=0&&d.time<1e9);
  const game=start(),s=game.state;
  const flags=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(b=>typeof b==='boolean');
  check(flags([d.driving,d.third],2)&&[null,0,1].includes(d.room)&&(!d.driving||d.room===null));
  check(flags(d.crystals,s.crystals.length)&&flags(d.panels,2));
  const count=d.crystals.filter(Boolean).length,lit=d.panels.filter(Boolean).length;
  check([0,1,2,3,4].includes(d.quest)&&(!d.quest||count>=spec.minimum));
  if(spec.mission==='entrega')check([0,1,4].includes(d.quest)&&lit===0);
  else{
   check(d.quest<2?lit===0:d.quest===2?lit<2:lit===2);
   if(lit===1&&spec.panelOrder!=='livre')check(d.panels[spec.panelOrder==='direita'?1:0]);
  }
  function pose(a,r,inside){
   check(Array.isArray(a)&&a.length===3&&a.every(Number.isFinite));
   const [x,z,yaw]=a;
   if(inside)check(x>.65&&x<9.35&&z>.65&&z<=8.35&&!(z>6.2&&z<8.3&&Math.abs(x-5)<1.6));
   else for(const dx of [-r,r])for(const dz of [-r,r])
    check(s.grid[Math.floor((z+dz)/4)]?.[Math.floor((x+dx)/4)]===0);
   return {x,z,yaw};
  }
  Object.assign(s.player,pose(d.player,d.driving?1.12:.27,d.room!==null),{r:d.driving?1.12:.27});
  Object.assign(s.car,pose(d.car,1.12,false),{speed:0});
  if(d.driving)check(d.car.every((v,i)=>v===d.player[i]));
  check(Array.isArray(d.traffic)&&d.traffic.length===s.traffic.length&&d.traffic.every(v=>Number.isFinite(v)&&v>=0&&v<4));
  game.restoreTraffic(d.traffic);
  Object.assign(s,{room:d.room,time:d.time,driving:d.driving,quest:d.quest,collected:count});
  s.crystals.forEach((a,i)=>a.collected=d.crystals[i]);
  s.panels.forEach((a,i)=>a.on=d.panels[i]);
  return {game,third:d.third};
 }
 return {id,encode,decode};
}

// The preview never gains same-origin privileges or chooses storage keys.
export function cityStorage(codec,storage){
 const prefix='jarvis.city.1.'+codec.id+'.';
 return request=>{
  const {slot,raw}=request||{};
  if(slot!=='manual'&&slot!=='auto')return null;
  try{
   const key=prefix+slot;
   if(raw===undefined)return {slot,raw:storage().getItem(key)};
   const {game,third}=codec.decode(raw);
   const clean=codec.encode(game.state,third);
   storage().setItem(key,clean);
   return {slot,raw:clean,saved:true};
  }catch{return {slot,error:true};}
 };
}

export function mountCitySave(spec,start,controls){
 const codec=citySaves(spec,start),$=id=>document.getElementById(id);
 const cache={},buttons={manual:$('loadCity'),auto:$('loadAuto')};
 const info=$('saveInfo'),save=$('saveCity');
 let send=null,signature='',lastTime=0,enabled=false;
 const stamp=s=>s.collected*100+s.quest*10+Number(s.panels[0].on)+2*Number(s.panels[1].on);
 function receive(message){
  if(!message||!Object.hasOwn(buttons,message.slot))return;
  const {slot,raw,error,saved}=message;
  if(error){info.textContent='Não foi possível acessar o salvamento local. Confira o espaço e as permissões.';return;}
  if(raw===null)return;
  try{
   const {game:{state:s}}=codec.decode(raw);
   cache[slot]=raw;
   const b=buttons[slot];
   b.hidden=false;
   b.textContent=(slot==='manual'?'Retomar':'Auto')+' · '+s.collected+'/'+s.crystals.length+' ◆ · '+Math.floor(s.time)+' s';
   if(saved)info.textContent=slot==='manual'?'Partida salva neste navegador.':'Progresso salvo automaticamente.';
   else info.textContent='Escolha uma partida para retomar ou comece outra.';
  }catch{info.textContent='Partida danificada. Você pode salvar outra.';}
 }
 function connect(fn){
  send=fn;save.disabled=false;info.textContent='Salvamento local neste navegador.';
  for(const slot of Object.keys(buttons))send({slot});
 }
 save.disabled=true;
 if(parent===window){
  const store=cityStorage(codec,()=>localStorage);
  connect(m=>receive(store(m)));
 }else{
  info.textContent='Salvamento disponível no Estúdio ou no jogo aberto diretamente.';
  function bind(e){
   if(e.source!==parent||e.data!=='jarvis-city-v1'||!e.ports[0])return;
   removeEventListener('message',bind);
   const port=e.ports[0];
   port.onmessage=event=>receive(event.data);
   connect(m=>port.postMessage(m));
  }
  addEventListener('message',bind);
 }
 function write(slot){
  const {state,third}=controls.read();
  if(!send||state.status!=='playing')return;
  send({slot,raw:codec.encode(state,third)});
 }
 save.onclick=()=>{write('manual');enabled=true;};
 function reset(){
  const {state}=controls.read();
  signature=stamp(state);lastTime=state.time;enabled=false;
 }
 for(const [slot,b] of Object.entries(buttons))b.onclick=()=>{
  try{
   controls.restore(codec.decode(cache[slot]));reset();enabled=true;
   info.textContent='Partida restaurada. Toque em Continuar.';
  }catch{info.textContent='Não foi possível recuperar a partida.';}
 };
 reset();
 function tick(s,paused){
  const disabled=!send||s.status!=='playing';
  if(save.disabled!==disabled)save.disabled=disabled;
  if(save.disabled)return;
  const next=stamp(s);
  if(next!==signature)enabled=true;
  if(enabled&&(next!==signature||s.time-lastTime>=30||paused&&s.time>lastTime)){
   write('auto');signature=next;lastTime=s.time;
  }
 }
 return {tick,reset};
}
