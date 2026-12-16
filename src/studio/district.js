// Serialized with the city. Keep the original crystal route playable on foot.
export function createDistrict(spec,create){
 const world=create(spec),s=world.state,p=s.player,w=spec.size*4;
 const distanceTo=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const near=(a,b,r)=>distanceTo(a,b)<=r;
 const doors=[{x:10,z:7,name:'Oficina'},{x:w-10,z:w-7,name:'Estação'}];
 const panels=[{x:1,z:5,on:false},{x:9,z:5,on:false}];
 const car={x:6,z:8.4,yaw:0,speed:0};
 const npc={x:5,z:7.6};
 const count=spec.flow==='leve'?1:spec.flow==='intenso'?(spec.quality==='low'?4:6):spec.quality==='low'?2:4;
 const traffic=Array.from({length:count},(_,i)=>({offset:i*4/count,x:0,z:0,yaw:0}));
 Object.assign(s,{doors,car,panels,npc,traffic,room:null,driving:false,quest:0,line:'',until:0});
 const delivery=spec.mission==='entrega';
 const names=text=>text.replace(/Bia|Rui/g,name=>name==='Bia'?spec.mechanic:spec.tech);
 const tasks=['Visite a Oficina amarela e fale com '+spec.mechanic,'Leve a carga “'+spec.cargo+'” até '+spec.tech+' na Estação rosa','Ligue os dois painéis na Estação','Volte a falar com '+spec.tech,'Recompensa ativa · '+spec.rewardName];
 function firstPanel(){
  if(spec.panelOrder==='livre'||panels.some(a=>a.on))return null;
  return spec.panelOrder==='esquerda'?panels[0]:panels[1];
 }
 function task(){
  if(s.time<s.until)return s.line;
  if(!s.quest&&s.collected<spec.minimum)return 'Cristais para começar · '+s.collected+'/'+spec.minimum;
  if(s.quest===2&&firstPanel())return 'Ative primeiro o painel à '+spec.panelOrder+' de quem entra.';
  return tasks[s.quest];
 }
 function say(line){s.line=line;s.until=s.time+Math.max(3,line.length/16);}
 function complete(){
  s.quest=4;
  say(spec.tech+' — '+spec.finishText);
 }
 function target(){
  if(s.room===null)return doors.find(a=>near(a,p,2.1));
  if(near(npc,p,2.2))return npc;
  if(s.room===1&&s.quest===2)return panels.find(a=>!a.on&&near(a,p,1.8));
 }
 function label(){
  const a=target();
  if(s.driving)return 'Desça para interagir';
  if(a===npc)return s.room?'Falar com Rui':'Falar com Bia';
  if(s.room!==null)return a?'Ligar painel':'Sair para a rua';
  return a?'Entrar · '+a.name:'Procurar porta';
 }
 function interact(){
  if(s.status!=='playing'||s.driving)return;
  const a=target();
  if(s.room===null){
   if(!a)return say('Aproxime-se da porta amarela ou rosa.');
   s.room=doors.indexOf(a);
   Object.assign(p,{x:5,z:1.5,yaw:0});
   return say(a.name+' · fale com '+(s.room?spec.tech:spec.mechanic)+' ao fundo.');
  }
  if(!a){
   const door=doors[s.room];
   Object.assign(p,{x:door.x,z:door.z,yaw:s.room?0:Math.PI});
   s.room=null;s.until=0;return;
  }
  if(a!==npc){
   if(firstPanel()&&a!==firstPanel())return say('Comece pelo painel à '+spec.panelOrder+' de quem entra.');
   a.on=true;
   if(panels.every(b=>b.on))s.quest=3;
   return say(s.quest===3?'Energia restaurada! Avise '+spec.tech+'.':'Falta o painel do outro lado.');
  }
  if(!s.room){
   if(s.collected<spec.minimum)return say(spec.mechanic+' — Colete os cristais antes de começar. Progresso · '+s.collected+'/'+spec.minimum);
   if(!s.quest)s.quest=1;
   return say(spec.mechanic+' — '+(s.quest===1?spec.offerText:'Obrigada pela entrega!'));
  }
  if(s.quest===1&&delivery||s.quest===3)return complete();
  if(s.quest===1)s.quest=2;
  say(spec.tech+' — '+(s.quest===0?'Busque a carga na Oficina amarela.':s.quest===2?spec.repairText:spec.finishText));
 }
 function ride(){
  if(s.status!=='playing'||s.room!==null)return;
  if(s.driving){
   if(Math.abs(car.speed)>1)return say('Solte o acelerador e espere o carro parar.');
   for(const side of [1,-1,0]){
    const x=p.x+side*1.15*Math.cos(p.yaw),z=p.z-side*1.15*Math.sin(p.yaw);
    if([-.28,.28].every(i=>[-.28,.28].every(j=>s.grid[Math.floor((z+j)/4)]?.[Math.floor((x+i)/4)]===0))){
     Object.assign(p,{x,z,r:.27});break;
    }
   }
   car.speed=0;s.driving=false;s.until=0;
  }else if(near(p,car,2.8)){
   Object.assign(p,{x:car.x,z:car.z,yaw:car.yaw,r:1.12});
   s.driving=true;say('Acelere com ↑ e vire com ← ou →. Use ↓ para frear e dar ré.');
  }else say('Procure seu carro no radar.');
 }
 function circulate(dt){
  const span=w-28;
  for(const v of traffic){
   const t=(v.offset+dt*3.1/span)%4,k=Math.floor(t),d=(t-k)*span;
   const x=[14,14+d,w-14,w-14-d][k],z=[14+d,w-14,w-14-d,14][k];
   if(dt&&((s.room===null&&near({x,z},p,2.6))||near({x,z},car,2.6)||
    traffic.some(b=>b!==v&&near({x,z},b,2.4)&&!near(v,b,2.4))))continue;
   Object.assign(v,{x,z,yaw:k*Math.PI/2,offset:t});
  }
 }
 circulate(0);
 function step(dt,input={}){
  if(!Number.isFinite(dt)||dt<=0||dt>.1||s.status!=='playing')return;
  circulate(dt);
  if(s.room!==null){
   s.time+=dt;
   p.yaw+=(+!!input.turnRight-!!input.turnLeft)*2.2*dt;
   const f=+!!input.forward-!!input.back,r=+!!input.right-!!input.left;
   const m=dt*3.6/(Math.hypot(f,r)||1),c=Math.cos(p.yaw),b=Math.sin(p.yaw);
   const free=(x,z)=>x>.65&&x<9.35&&z>.65&&z<9.35&&!(z>8.35||z>6.2&&z<8.3&&Math.abs(x-5)<1.6);
   if(free(p.x+(b*f+c*r)*m,p.z))p.x+=(b*f+c*r)*m;
   if(free(p.x,p.z+(c*f-b*r)*m))p.z+=(c*f-b*r)*m;
   return;
  }
  if(!s.driving)return world.step(dt,input);
  const f=+!!input.forward-!!input.back,turn=+!!(input.right||input.turnRight)-!!(input.left||input.turnLeft);
  const wanted=f>0?(s.quest===4&&spec.prize==='turbo'?13:9):f*4;
  const delta=dt*(car.speed*f>0?6:11);
  car.speed+=Math.max(-delta,Math.min(delta,wanted-car.speed));
  p.yaw+=turn*dt*1.95*(car.speed<0?-1:1);
  const distance=car.speed*dt;
  const next={x:p.x+Math.sin(p.yaw)*distance,z:p.z+Math.cos(p.yaw)*distance};
  if(traffic.some(v=>near(v,next,2.25)&&distanceTo(v,next)<distanceTo(v,p)))car.speed=0;
  world.step(dt,{forward:car.speed>0,back:car.speed<0},Math.abs(car.speed));
  if(Math.hypot(p.x-car.x,p.z-car.z)<Math.abs(car.speed)*dt*.5)car.speed=0;
  Object.assign(car,{x:p.x,z:p.z,yaw:p.yaw});
 }
 function restoreTraffic(offsets){
  traffic.forEach((v,i)=>v.offset=offsets[i]);
  circulate(0);
 }
 return {state:s,step,ride,interact,restoreTraffic,label:()=>names(label()),task};
}
