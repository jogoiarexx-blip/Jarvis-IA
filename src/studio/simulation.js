import {runLogic} from './logic.js';
// Runtime with the local instruction interpreter: exported as the exact same source in standalone projects.
export function createSimulation(config,level=1,carry=0,reward={}){
 const plan=config.levels[level-1];
 if(!plan)throw Error('Fase inexistente.');
 const kind=config.kind,race=kind==='corrida',platform=kind==='plataforma';
 const pressure=plan.pressure,speed=config.speed/100;
 let seed=plan.seed;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const player={x:race?0:platform?95:480,y:platform?377:race?453:284,vx:0,vy:0,dir:1,jumps:2,ground:true,pose:0};
 const state={
  kind,level,phase:'play',life:Math.min(9,config.lives+(reward.life||0)),points:carry,entry:carry,reward,player,shield:reward.shield||0,hit:0,boost:0,charge:1,
  clock:0,count:0,distance:0,rate:0,world:960,camera:0,target:plan.target,
  traffic:[],crystals:[],guards:[],blocks:[],portal:null,bursts:[],events:{coletar:0,passar:0,'sofrer dano':0}
 };
 const s=state,p=player;
 let actionDown=false,jumpQueue=0,safeX=p.x,safeY=p.y,grace=.1;
 function sparkle(x,y,color){
  if(s.bursts.length>=16)s.bursts.shift();
  s.bursts.push({x,y,color,age:0});
 }
 function emit(event){
  const n=++s.events[event];
  for(const rule of config.rules){
   if(rule.event!==event||n%rule.every)continue;
   if(rule.effect==='pontos')s.points+=rule.amount;
   if(rule.effect==='vida')s.life=Math.min(9,s.life+rule.amount);
   if(rule.effect==='escudo')s.shield=Math.min(10,s.shield+rule.amount);
  }
  runLogic(config.logic?.[event],s);
 }
 function getCrystal(x,y){
  s.points+=100;s.count++;s.charge=1;
  sparkle(x,y,'good');emit('coletar');
 }
 function hurt(fall=false){
  if(fall){p.x=safeX;p.y=safeY;p.vy=0;p.vx=0;p.jumps=2;p.ground=true;}
  if(!fall&&(s.hit>0||s.shield>0||s.boost>0))return;
  s.hit=1.5;s.life--;
  if(race)s.rate=16;
  sparkle(race?480+p.x*325:p.x,p.y,'bad');
  emit('sofrer dano');
  if(s.life<=0)s.phase='lost';
 }
 function finish(){
  if(s.phase!=='play')return;
  const life=s.life,shield=s.shield;
  emit('passar');s.nextReward={life:s.life-life,shield:s.shield-shield};s.points+=s.life*100+level*250;
  s.phase=level===config.levels.length?'won':'next';
 }
 function addCar(z,crystal=false){
  const lane=Math.floor(random()*3)-1;
  s.traffic.push({z,x:lane*.53,crystal,color:Math.floor(random()*4),used:false});
 }
 let nextSpawn=0,row=0;
 if(race){
  s.rate=38;
  for(let z=36;z<380;z+=Math.max(38,85-pressure*4)){
   addCar(z,row++%3===0);
   nextSpawn=z;
  }
 }else if(platform){
  let x=0,y=377;
  for(let i=0;i<=s.target+1;i++){
   const w=i===0||i===s.target+1?210:154+Math.floor(random()*56);
   if(i)y=clamp(y+Math.round(random()*135)-70,213,429);
   const block={x,y,w,h:540-y};
   s.blocks.push(block);
   if(i&&i<=s.target){
    s.crystals.push({x:x+w*.5,y:y-66});
    if((i+level)%Math.max(2,5-Math.floor(pressure/2))===0){
     s.guards.push({home:x+w*.65,x:x+w*.65,y:y-13,range:w*.18,offset:random()*6});
    }
   }
   if(i===s.target+1)s.portal={x:x+w*.65,y:y-30};
   x+=w+45+Math.floor(random()*27);
  }
  s.world=s.blocks.at(-1).x+s.blocks.at(-1).w;
 }else{
  s.portal={x:852,y:273};
  const cells=[];
  for(let y=0;y<5;y++)for(let x=0;x<9;x++){
   if((x===4&&y===2)||(x===8&&y===2))continue;
   cells.push({x:108+93*x,y:117+80*y});
  }
  function draw(){return cells.splice(Math.floor(random()*cells.length),1)[0];}
  const gemCount=kind==="sobrevivencia"?4:s.target;
  for(let i=0;i<gemCount;i++){
   s.crystals.push(draw());
  }
  for(let i=0;i<Math.min(8,3+pressure);i++){
   const b=draw();s.blocks.push({x:b.x-24,y:b.y-20,w:48,h:40});
  }
  for(let i=0;i<Math.min(7,1+Math.ceil(pressure*.6));i++){
   const side=i%2;
   s.guards.push({x:side?901:56,y:106+Math.floor(random()*345),offset:random()*6,dir:i%3===0?1:-1});
  }
 }
 function raceTick(dt,input,dx){
  const active=input.action&&s.charge>0;
  if(active){s.charge=Math.max(0,s.charge-dt*.48);s.boost=.14;}
  else if(!input.action)s.charge=Math.min(1,s.charge+dt*.09);
  const desired=(active?86:input.down?26:input.up?65:49)*speed;
  s.rate+=(desired-s.rate)*Math.min(1,dt*2.8);
  p.vx+=(dx*1.68-p.vx)*Math.min(1,dt*13);
  p.x=clamp(p.x+p.vx*dt,-.83,.83);
  s.distance+=s.rate*dt;
  const travel=s.rate*dt;
  nextSpawn-=travel;
  if(nextSpawn<300){
   nextSpawn+=Math.max(38,82-pressure*4)+random()*15;
   addCar(nextSpawn,row++%3===0);
  }
  for(const car of s.traffic){
   car.z-=travel;
   if(!car.used&&car.z<5&&car.z> -5&&Math.abs(car.x-p.x)<.245){
    car.used=true;
    if(car.crystal)getCrystal(480+p.x*325,410);
    else if(s.boost>0||s.shield>0){s.points+=50;sparkle(480+p.x*325,416,'good');}
    else hurt();
   }
  }
  while(s.traffic.length&&s.traffic[0].z< -30)s.traffic.shift();
  if(s.distance>=s.target)finish();
 }
 function platformTick(dt,dx,jump){
  if(jump)jumpQueue=.14;
  else jumpQueue=Math.max(0,jumpQueue-dt);
  if(p.ground)grace=.11;
  else grace=Math.max(0,grace-dt);
  if(!p.ground&&!grace&&p.jumps===2)p.jumps=1;
  if(jumpQueue>0&&p.jumps>0){
   p.vy=p.jumps===2?-510:-460;
   p.jumps--;jumpQueue=0;p.ground=false;grace=0;
   sparkle(p.x,p.y,'good');
  }
  const oldY=p.y;
  p.vx+=(dx*282*speed-p.vx)*Math.min(1,dt*15);
  p.x=clamp(p.x+p.vx*dt,16,s.world-16);
  p.vy+=1250*dt;p.y+=p.vy*dt;p.ground=false;
  for(const b of s.blocks){
   if(p.x+9<b.x||p.x-9>b.x+b.w||oldY>b.y||p.y<b.y||p.vy<0)continue;
   p.y=b.y;p.jumps=2;p.vy=0;p.ground=true;
   if(p.x>b.x+16&&p.x<b.x+b.w-16){safeX=b.x+22;safeY=b.y;}
   break;
  }
  if(p.y>600)hurt(true);
  s.camera=clamp(p.x-320,0,s.world-960);
  for(const g of s.guards)g.x=g.home+g.range*Math.sin(g.offset+s.clock*(1.15+.18*pressure));
 }
 function free(x,y,r){
  return !s.blocks.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
 }
 function move(a,x,y,r){
  const nx=clamp(a.x+x,40+r,920-r),ny=clamp(a.y+y,80+r,486-r);
  if(free(nx,a.y,r))a.x=nx;
  if(free(a.x,ny,r))a.y=ny;
 }
 function fieldTick(dt,dx,dy,pressed){
  if(pressed&&s.charge>=1){
   s.boost=.22;s.charge=0;
   p.vx=dx||(!dy?p.dir:0);p.vy=dy;
   sparkle(p.x,p.y,'good');
  }
  s.charge=Math.min(1,s.charge+dt*.48);
  const d=(s.boost?545:204)*speed*dt;
  move(p,(s.boost?p.vx:dx)*d,(s.boost?p.vy:dy)*d,13);
  for(const g of s.guards){
   const angle=Math.atan2(p.y-g.y,p.x-g.x)+.25*Math.cos(s.clock*2+g.offset);
   const step=dt*(43+pressure*7+6*Math.cos(g.offset+s.clock));
   const ox=g.x,oy=g.y;
   move(g,Math.cos(angle)*step,Math.sin(angle)*step,12);
   if(Math.hypot(g.x-ox,g.y-oy)<step*.52)move(g,-Math.sin(angle)*step*g.dir,Math.cos(angle)*step*g.dir,12);
  }
 }
 function step(dt,input={}){
  if(s.phase!=='play'||!Number.isFinite(dt)||dt<=0||dt>.05)return;
  s.clock+=dt;
  s.hit=Math.max(0,s.hit-dt);s.shield=Math.max(0,s.shield-dt);s.boost=Math.max(0,s.boost-dt);
  for(let i=s.bursts.length-1;i>=0;i--)if((s.bursts[i].age+=dt)>.38)s.bursts.splice(i,1);
  let dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.down)-Number(!!input.up);
  if(dx)p.dir=dx;
  const held=!!input.action||platform&&!!input.up;
  const pressed=held&&!actionDown;actionDown=held;
  if(race){raceTick(dt,input,dx);return;}
  if(dx||dy)p.pose+=dt*12;else p.pose=0;
  if(platform)platformTick(dt,dx,pressed);
  else{const length=Math.hypot(dx,dy)||1;fieldTick(dt,dx/length,dy/length,pressed);}
  const y=p.y-(platform?22:4);
  for(const g of s.guards)if(Math.hypot(p.x-g.x,y-g.y)<26)hurt();
  if(s.phase!=='play')return;
  for(let i=s.crystals.length-1;i>=0;i--){
   const c=s.crystals[i];
   if(Math.hypot(p.x-c.x,y-c.y)<32){s.crystals.splice(i,1);getCrystal(c.x,c.y);}
  }
  if(kind==='sobrevivencia'){if(s.clock>=s.target)finish();}
  else if(!s.crystals.length&&Math.hypot(p.x-s.portal.x,y-s.portal.y)<40)finish();
 }
 return {state,step};
}
