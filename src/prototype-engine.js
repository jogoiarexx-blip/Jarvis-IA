// CP49: deterministic, bounded 2D prototype engine. No external assets.
export function createGame(spec,components={}){
 const W=640,H=360,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));let seed=spec.seed>>>0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const player={x:64,y:180,r:12},s={stage:1,score:0,lives:3,time:0,stageTime:0,status:'playing',player,objects:[],cooldown:0,spawn:0,hit:0,road:0};
 const hp=components.health?new components.health():null,bag=components.inventory&&spec.genre==='coleta'?new components.inventory():null,recarga=components.cooldown&&spec.genre==='sobrevivência'?new components.cooldown():null;
 if(hp){s.hp=hp.value;s.maxHp=hp.max;s.hitDamage=Math.max(1,Math.ceil(hp.max/3));}
 if(bag){s.carried=0;s.capacity=components.inventoryCapacity;s.deposit={x:64,y:180,r:24};}
 if(recarga)s.cooldownMs=0;
 function resetStage(){s.stageTime=0;s.spawn=0;s.hit=0;s.road=0;player.x=spec.genre==='corrida'?320:64;player.y=spec.genre==='corrida'?300:180;s.objects=[];s.goal=spec.genre==='coleta'?spec.goal+s.stage-1:spec.goal;s.progress=0;
 if(spec.genre==='coleta'){for(let i=0;i<s.goal;i++)s.objects.push({kind:'gem',x:110+random()*490,y:26+random()*308,r:8});for(let i=0;i<Math.min(8,s.stage+spec.difficulty);i++)s.objects.push({kind:'enemy',x:190+random()*410,y:30+random()*300,r:12,vx:(random()>.5?1:-1)*(24+8*spec.difficulty)});}}
 resetStage();
 function next(){if(s.stage>=spec.stages){s.status='won';return;}s.stage++;resetStage();}
 function hit(){if(s.hit>0)return;s.hit=1.1;if(hp){s.hp=hp.damage(s.hitDamage);if(hp.dead)s.status='lost';}else{s.lives--;if(s.lives<=0)s.status='lost';}}
 function overlap(a,b){return (a.x-b.x)**2+(a.y-b.y)**2<(a.r+b.r)**2;}
 function step(dt,input={}){
 if(s.status!=='playing')return;if(!Number.isFinite(dt)||dt<=0||dt>.1)return;
 s.time+=dt;s.stageTime+=dt;s.hit=Math.max(0,s.hit-dt);s.cooldown=Math.max(0,s.cooldown-dt);if(recarga){recarga.tick(dt*1000);s.cooldownMs=recarga.remaining;}
 let x=Number(!!input.right)-Number(!!input.left),y=Number(!!input.down)-Number(!!input.up);const length=Math.hypot(x,y)||1;
 if(spec.genre==='corrida'){
 player.x=clamp(player.x+x*230*dt,154,486);s.road=(s.road+dt*(150+20*spec.difficulty))%50;
 s.spawn-=dt;if(s.spawn<=0&&s.objects.length<40){s.spawn=Math.max(.48,1.25-.1*spec.difficulty-.055*s.stage);s.objects.push({kind:'car',x:178+Math.floor(random()*4)*94,y:-20,r:17});}
 for(const o of s.objects){o.y+=(125+22*spec.difficulty+10*s.stage)*dt;if(overlap(player,o)){hit();o.dead=true;}}
 s.objects=s.objects.filter(o=>!o.dead&&o.y<390);s.progress=Math.min(s.goal,s.stageTime);if(s.status==='playing'&&s.stageTime>=s.goal){s.score+=100*s.stage;next();}return;
 }
 player.x=clamp(player.x+x/length*180*dt,player.r,W-player.r);player.y=clamp(player.y+y/length*180*dt,player.r,H-player.r);
 if(spec.genre==='coleta'){
 for(const o of s.objects){if(o.kind==='enemy'){o.x+=o.vx*dt;if(o.x<110||o.x>W-o.r){o.x=clamp(o.x,110,W-o.r);o.vx=-o.vx;}if(overlap(player,o))hit();}
 else if(overlap(player,o)){if(bag){if(bag.add('cristal')){o.dead=true;s.carried=bag.total;}}else{o.dead=true;s.progress++;s.score+=10;}}}
 if(bag&&input.fire&&overlap(player,s.deposit)&&bag.total){const n=bag.total;bag.remove('cristal',n);s.carried=bag.total;s.progress+=n;s.score+=n*10;}
 s.objects=s.objects.filter(o=>!o.dead);if(s.status==='playing'&&s.progress>=s.goal)next();return;
 }
 s.spawn-=dt;if(s.spawn<=0&&s.objects.length<60){s.spawn=Math.max(.3,1.1-.1*spec.difficulty-.06*s.stage);const side=Math.floor(random()*4);s.objects.push({kind:'enemy',x:side===0?0:side===1?W:random()*W,y:side===2?0:side===3?H:random()*H,r:11});}
 if(input.fire&&(recarga?recarga.ready:s.cooldown===0)&&s.objects.length<96){const targets=s.objects.filter(o=>o.kind==='enemy'&&!o.dead).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));if(targets.length){const t=targets[0],dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1;s.objects.push({kind:'shot',x:player.x,y:player.y,r:4,vx:dx/d*350,vy:dy/d*350});if(recarga){recarga.start();s.cooldownMs=recarga.remaining;}else s.cooldown=.24;}}
 const enemies=s.objects.filter(o=>o.kind==='enemy');for(const o of enemies){const dx=player.x-o.x,dy=player.y-o.y,d=Math.hypot(dx,dy)||1;o.x+=dx/d*(34+10*spec.difficulty+5*s.stage)*dt;o.y+=dy/d*(34+10*spec.difficulty+5*s.stage)*dt;if(overlap(player,o)){hit();o.dead=true;}}
 for(const o of s.objects.filter(o=>o.kind==='shot')){o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<0||o.x>W||o.y<0||o.y>H)o.dead=true;else for(const e of enemies){if(!e.dead&&overlap(o,e)){e.dead=o.dead=true;s.score+=20;break;}}}
 s.objects=s.objects.filter(o=>!o.dead);s.progress=Math.min(s.goal,s.stageTime);if(s.status==='playing'&&s.stageTime>=s.goal){s.score+=100*s.stage;next();}
 }
 return {state:s,step};
}
export function bootGame(spec,create){
 const canvas=document.getElementById('screen'),ctx=canvas.getContext('2d'),hud=document.getElementById('hud'),status=document.getElementById('status'),keys=Object.create(null);let g=create(spec),last=0,acc=0,paused=false;
 const map={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'fire'};
 window.addEventListener('keydown',e=>{if(map[e.code]&&e.target.tagName!=='BUTTON'){keys[map[e.code]]=true;e.preventDefault();}});window.addEventListener('keyup',e=>{if(map[e.code])keys[map[e.code]]=false;});
 function clear(){for(const k of Object.keys(keys))keys[k]=false;}
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{clear();last=0;acc=0;if(document.hidden){paused=true;document.getElementById('pause').textContent='Continuar';}});
 for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{keys[k]=false;});}
 document.getElementById('restart').onclick=()=>{clear();g=create(spec);paused=false;acc=0;document.getElementById('pause').textContent='Pausar';};
 document.getElementById('pause').onclick=e=>{paused=!paused;clear();acc=0;e.target.textContent=paused?'Continuar':'Pausar';};
 function draw(){const s=g.state;ctx.fillStyle='#101c2c';ctx.fillRect(0,0,640,360);
 if(spec.genre==='corrida'){ctx.fillStyle='#2d3846';ctx.fillRect(134,0,372,360);ctx.fillStyle='#e9e6aa';ctx.fillRect(134,0,4,360);ctx.fillRect(502,0,4,360);ctx.fillStyle='#93a3b2';for(let x=227;x<500;x+=94)for(let y=-50+s.road;y<360;y+=50)ctx.fillRect(x,y,3,25);}
 else{ctx.strokeStyle='#203348';ctx.beginPath();for(let x=0;x<640;x+=40){ctx.moveTo(x,0);ctx.lineTo(x,360);}for(let y=0;y<360;y+=40){ctx.moveTo(0,y);ctx.lineTo(640,y);}ctx.stroke();}
 for(const o of s.objects){ctx.fillStyle=o.kind==='gem'?'#facc15':o.kind==='shot'?'#bae6fd':'#fb7185';if(o.kind==='car'){ctx.fillRect(o.x-14,o.y-20,28,40);ctx.fillStyle='#334155';ctx.fillRect(o.x-10,o.y-10,20,12);}else{ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fill();}}
 if(s.deposit){ctx.strokeStyle='#4ade80';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.deposit.x,s.deposit.y,s.deposit.r,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;}
 const p=s.player;ctx.fillStyle=s.hit>0&&Math.floor(s.hit*10)%2?'#fff':'#38bdf8';if(spec.genre==='corrida'){ctx.fillRect(p.x-13,p.y-20,26,40);ctx.fillStyle='#0f172a';ctx.fillRect(p.x-9,p.y-11,18,12);}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}
 const text='Fase '+s.stage+'/'+spec.stages+' · Pontos '+s.score+(s.hp===undefined?' · Vidas '+s.lives:' · Vida '+s.hp+'/'+s.maxHp)+(s.carried===undefined?'':' · Bolsa '+s.carried+'/'+s.capacity+' (Ação na base verde)')+(s.cooldownMs===undefined?'':' · Recarga '+Math.ceil(s.cooldownMs)+' ms')+' · Objetivo '+Math.floor(s.progress)+'/'+s.goal+(spec.genre==='coleta'?'':' s');if(hud.textContent!==text)hud.textContent=text;
 const msg=s.status==='won'?'Vitória!':s.status==='lost'?'Fim de jogo':paused?'Pausado':'';if(status.textContent!==msg)status.textContent=msg;if(msg){ctx.fillStyle='#07111ccc';ctx.fillRect(100,130,440,100);ctx.fillStyle='#fff';ctx.font='bold 28px system-ui';ctx.textAlign='center';ctx.fillText(msg,320,188);}}
 function frame(now){if(!last)last=now;const elapsed=Math.min(.1,(now-last)/1000);last=now;if(!paused){acc+=elapsed;let n=0;while(acc>=1/60&&n++<6){g.step(1/60,keys);acc-=1/60;}}draw();requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
