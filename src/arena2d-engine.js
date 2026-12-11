// CP77: bounded deterministic arena; injected trusted CP73 health and cooldown classes.
export function createArena(spec,Health,Cooldown){
 const W=640,H=360,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
 let seed=spec.seed>>>0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const health=new Health(),fire=new Cooldown(),hurt=new Cooldown();
 const obstacles=[{x:180,y:70,w:60,h:92},{x:398,y:198,w:62,h:92},{x:300,y:150,w:40,h:60}];
 const p={x:65,y:180,r:10},s={player:p,obstacles,enemies:[],shots:[],coins:0,score:0,wave:1,kills:0,remaining:0,status:'playing',damage:1,speed:160,life:health.value,maxLife:health.max};
 const overlaps=(a,b)=>dist(a,b)<(a.r+b.r)**2;
 const blocked=(x,y,r)=>obstacles.some(o=>x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h);
 function move(o,dx,dy){const x=clamp(o.x+dx,o.r,W-o.r),y=clamp(o.y+dy,o.r,H-o.r);if(!blocked(x,o.y,o.r))o.x=x;if(!blocked(o.x,y,o.r))o.y=y;}
 let spawn=0;
 function begin(){s.remaining=spec.enemies+s.wave-1;s.kills=0;s.shots=[];s.enemies=[];spawn=0;p.x=65;p.y=180;}
 begin();
 function advance(){if(s.status!=='upgrade')return false;if(s.wave>=spec.waves){s.status='won';return true;}s.wave++;begin();s.status='playing';return true;}
 function upgrade(kind){if(s.status!=='upgrade')return false;const costs={heal:3,damage:5,speed:4};if(!Object.hasOwn(costs,kind)||s.coins<costs[kind])return false;if(kind==='heal'&&health.value===health.max||kind==='damage'&&s.damage>=5||kind==='speed'&&s.speed>=240)return false;s.coins-=costs[kind];if(kind==='heal')health.heal(30);if(kind==='damage')s.damage++;if(kind==='speed')s.speed=Math.min(240,s.speed+20);s.life=health.value;return true;}
 function step(dt,input={}){
 if(s.status!=='playing'||!Number.isFinite(dt)||dt<=0||dt>.1)return;
 fire.tick(dt*1000);hurt.tick(dt*1000);
 const dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.down)-Number(!!input.up),d=Math.hypot(dx,dy)||1;move(p,dx/d*s.speed*dt,dy/d*s.speed*dt);
 spawn-=dt;if(spawn<=0&&s.remaining>0&&s.enemies.length<18){const side=rand()<.5;s.enemies.push({x:side?628:12,y:24+rand()*312,r:10,hp:1+Math.floor((s.wave-1)/2)});s.remaining--;spawn=Math.max(.35,1-.08*spec.difficulty);}
 if(input.fire&&fire.ready&&s.shots.length<40&&s.enemies.length){let target=null,best=Infinity;for(const e of s.enemies){const d2=dist(p,e);if(d2<best){target=e;best=d2;}}const len=Math.sqrt(best)||1;s.shots.push({x:p.x,y:p.y,r:3,vx:(target.x-p.x)/len*310,vy:(target.y-p.y)/len*310,damage:s.damage});fire.start();}
 for(const e of s.enemies){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,v=(37+spec.difficulty*6+s.wave*3)*dt;const ox=e.x,oy=e.y;move(e,dx/d*v,dy/d*v);if(Math.abs(e.x-ox)+Math.abs(e.y-oy)<.01){const obstacle=obstacles.find(o=>blocked(e.x+dx/d*v,e.y+dy/d*v,e.r)&&e.x>=o.x-e.r-3&&e.x<=o.x+o.w+e.r+3&&e.y>=o.y-e.r-3&&e.y<=o.y+o.h+e.r+3);if(obstacle){const horizontal=e.x<obstacle.x||e.x>obstacle.x+obstacle.w;if(horizontal)move(e,0,(e.y<obstacle.y+obstacle.h/2?-1:1)*v);else move(e,(e.x<obstacle.x+obstacle.w/2?-1:1)*v,0);}}
 if(overlaps(p,e)&&hurt.ready){health.damage(12);hurt.start();s.life=health.value;if(health.dead){s.status='lost';return;}}}
 for(const b of s.shots){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<0||b.x>W||b.y<0||b.y>H||blocked(b.x,b.y,b.r)){b.dead=true;continue;}for(const e of s.enemies){if(e.hp>0&&overlaps(b,e)){e.hp-=b.damage;b.dead=true;if(e.hp<=0){s.kills++;s.score+=100;s.coins+=2;}break;}}}
 s.enemies=s.enemies.filter(e=>e.hp>0);s.shots=s.shots.filter(b=>!b.dead);
 if(s.remaining===0&&!s.enemies.length){s.shots=[];s.status=s.wave===spec.waves?'won':'upgrade';}
 }
 return {state:s,step,upgrade,advance};
}
export function bootArena(spec,create,Health,Cooldown,HurtCooldown){
 // The arena accepts distinct fire/hurt cooldown constructors through a two-use factory.
 function Timer(){return Timer.count++===0?new Cooldown():new HurtCooldown();}
 function fresh(){Timer.count=0;return create(spec,Health,Timer);}
 const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d'),keys=Object.create(null);let game=fresh(),paused=false,last=0,acc=0;
 const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'fire'};
 const clear=()=>{for(const k of Object.keys(keys))keys[k]=false;};
 addEventListener('keydown',e=>{if(map[e.code]&&e.target.tagName!=='BUTTON'){keys[map[e.code]]=true;e.preventDefault();}});addEventListener('keyup',e=>{if(map[e.code])keys[map[e.code]]=false;});addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{clear();last=0;acc=0;if(document.hidden){paused=true;$('pause').textContent='Continuar';}});
 for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;};for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys[k]=false);}
 $('restart').onclick=()=>{game=fresh();clear();paused=false;acc=0;$('pause').textContent='Pausar';};
 $('pause').onclick=()=>{paused=!paused;clear();acc=0;$('pause').textContent=paused?'Continuar':'Pausar';};
 for(const b of document.querySelectorAll('[data-upgrade]'))b.onclick=()=>game.upgrade(b.dataset.upgrade);
 $('advance').onclick=()=>{game.advance();clear();};
 function draw(){const s=game.state,p=s.player;ctx.fillStyle='#101c26';ctx.fillRect(0,0,640,360);ctx.strokeStyle='#1b303d';ctx.beginPath();for(let x=0;x<640;x+=32){ctx.moveTo(x,0);ctx.lineTo(x,360);}for(let y=0;y<360;y+=32){ctx.moveTo(0,y);ctx.lineTo(640,y);}ctx.stroke();
 for(const o of s.obstacles){ctx.fillStyle='#34495b';ctx.fillRect(o.x,o.y,o.w,o.h);ctx.strokeStyle='#718698';ctx.strokeRect(o.x,o.y,o.w,o.h);}
 const circle=(o,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fill();};
 for(const e of s.enemies)circle(e,'#f87572');for(const b of s.shots)circle(b,'#fde68a');circle(p,'#60d5e8');
 const hud='Onda '+s.wave+'/'+spec.waves+' | Vida '+s.life+'/'+s.maxLife+' | Moedas '+s.coins+' | Pontos '+s.score+' | Restantes '+(s.remaining+s.enemies.length);if($('hud').textContent!==hud)$('hud').textContent=hud;
 const msg=s.status==='won'?'Vitória!':s.status==='lost'?'Derrota':s.status==='upgrade'?'Onda concluída — escolha melhorias':paused?'Pausado':'';if($('status').textContent!==msg)$('status').textContent=msg;$('shop').hidden=s.status!=='upgrade';}
 function frame(t){if(!last)last=t;const dt=Math.min(.1,(t-last)/1000);last=t;if(!paused){acc+=dt;let n=0;while(acc>=1/60&&n++<6){game.step(1/60,keys);acc-=1/60;}}draw();requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
