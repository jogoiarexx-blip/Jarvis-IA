// Self-contained WebGL renderer for the exported city.
export function bootCity(spec,create){
 const $=id=>document.getElementById(id),canvas=$('screen'),status=$('status');
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
 if(!gl){status.textContent='WebGL indisponível neste navegador.';return;}
 const night=spec.theme==='aurora',snow=spec.theme==='glacial',forest=spec.theme==='floresta';
 const low=spec.quality==='low',range=low?24:38;
 const sky=night?[.15,.13,.34]:snow?[.72,.85,.97]:forest?[.55,.79,.75]:[1,.78,.59];
 const program=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,rgb;
 uniform vec3 eye;
 uniform vec4 rot;
 varying vec3 color;
 varying float dist;
 void main(){
  vec3 d=pos-eye;
  float h=dot(d.xz,rot.xy);
  float z=h*rot.w-d.y*rot.z;
  float x=d.x*rot.y-d.z*rot.x;
  float y=d.y*rot.w+h*rot.z;
  gl_Position=vec4(x*.91,y*1.618,z*1.002-.14,z);
  color=rgb*1.5;dist=length(d);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 color;
 varying float dist;
 uniform vec3 sky;
 uniform float limit;
 void main(){
  gl_FragColor=vec4(mix(color,sky,smoothstep(5.,limit,dist)),1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Programa gráfico indisponível');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const attr=['pos','rgb'].map(k=>gl.getAttribLocation(program,k));
 const loc=k=>gl.getUniformLocation(program,k),eye=loc('eye'),rot=loc('rot');
 gl.uniform3fv(loc('sky'),sky);gl.uniform1f(loc('limit'),range);
 gl.clearColor(...sky,1);gl.viewport(0,0,canvas.width,canvas.height);
 let seed=spec.seed;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const {sin,cos,PI}=Math,n=spec.size,width=n*4;
 let indoors=false;
 const height=(x,z)=>indoors?0:.7*sin(x*.19+spec.seed)*cos(z*.14)+.45*sin(z*.21);
 const hue=(hex,k=1)=>[(hex>>16)/255*k,((hex>>8)&255)/255*k,(hex&255)/255*k];
 const tint=(c,k)=>c.map(x=>x*k);
 // 16 bytes per vertex: float XYZ and normalized RGB, with room for highlights.
 class Stream{
  constructor(capacity=512){
   this.length=0;
   this.resize(capacity);
  }
  resize(capacity){
   const f=new Float32Array(capacity*4);
   if(this.bytes)new Uint8Array(f.buffer).set(this.bytes);
   this.f=f;this.bytes=new Uint8Array(f.buffer);
  }
  vertex(p,col){
   if(this.length*4===this.f.length)this.resize(this.length*2);
   const i=this.length++*4;
   this.f[i]=p[0];this.f[i+1]=p[1];this.f[i+2]=p[2];
   for(let k=0;k<3;k++)this.bytes[4*i+12+k]=Math.min(255,Math.round(col[k]*170));
  }
  view(){return this.bytes.subarray(0,this.length*16);}
 }
 let out=new Stream();
 function tri(a,b,c,color){out.vertex(a,color);out.vertex(b,color);out.vertex(c,color);}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color);}
 function box(x,y,z,w,h,d,col){
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h;
  const base=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]],top=base.map(([u,,v])=>[u,t,v]);
  quad(...top,tint(col,1.16));
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(base[i],base[j],top[j],top[i],tint(col,[.92,.67,.58,.78][i]));}
 }
 function cone(x,y,z,r,h,col,sides=7){
  const pt=i=>[x+r*cos(i*2*PI/sides),y,z+r*sin(i*2*PI/sides)];
  for(let i=0;i<sides;i++)tri(pt(i),pt(i+1),[x,y+h,z],tint(col,.82+.22*cos(i*2*PI/sides)));
 }
 function mesh(data=out){
  const vertices=data.length;
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data.view(),gl.STATIC_DRAW);
  if(data===out)out.length=0;return {buffer,count:vertices};
 }
 const ground=(x,z,dy=0)=>[x,height(x,z)+dy,z];
 const road=hue(night?0x2e3154:0x59647a),grass=hue(snow?0xddefff:night?0x234555:0x75a66a);
 const walls=[0xe49467,0xf2cf94,0x78b5ba,0xd47869,0xa5a6c1];
 const tiles=[];
 const cell=(x,z)=>spec.cityMap?spec.cityMap[z*n+x]:(x%2===0&&z%2===0?'B':'.');
 // Permanent terrain. Individual facades are grouped into 16 m sectors.
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const u=x*4,v=z*4,border=x*z===0||x===n-1||z===n-1;
  // Two-metre spacing keeps adjacent streets on a shared grid.
  for(let i=u;i<u+4;i+=2)for(let j=v;j<v+4;j+=2)
   quad(ground(i,j),ground(i+2,j),ground(i+2,j+2),ground(i,j+2),border||cell(x,z)==='P'?grass:road);
  if(border){
   cone(u+2,-1,v+2,2,2+rand()*4,grass);
   cone(u+2+(x===0?-6:x===n-1?6:0),-1,v+2+(z===0?-6:z===n-1?6:0),7,6+rand()*9,hue(night?0x353055:0x9ba2b7));
  }else if(cell(x,z)==='P'){
   for(const k of [.5,3.5]){
    const h=height(u+k,v+k);
    box(u+k,h-.07,v+k,.19,1.26,.19,hue(0x744632));
    cone(u+k,h+.78,v+k,.78,1.7,hue(snow?0xddefff:0x268266));
   }
  }else if(cell(x,z)!=='B'&&x%2!==z%2){
   const a=u+2,b=v+2,dx=x%2?.045:.82,dz=x%2?.82:.045;
   quad(ground(a-dx,b-dz,.06),ground(a+dx,b-dz,.06),ground(a+dx,b+dz,.06),ground(a-dx,b+dz,.06),hue(0xffdf95));
  }
 }
 const land=mesh();
 for(let i=0;i<n;i+=4)for(let j=0;j<n;j+=4){
  const detail=new Stream();
  for(let a=Math.max(1,i);a<Math.min(n-1,i+4);a++)for(let b=Math.max(1,j);b<Math.min(n-1,j+4);b++){
   if(cell(a,b)!=='B')continue;
   const x=a*4+2,z=b*4+2,y=height(x,z),levels=spec.buildings==='baixos'?1+Math.floor(rand()*2):spec.buildings==='altos'?4+Math.floor(rand()*3):1+Math.floor(rand()*4),h=levels*1.4+.45;
   box(x,y-.7,z,4,.92,4,hue(0xb8b0aa,night?.46:1));
   const facade=hue(walls[Math.floor(rand()*walls.length)],night?.43:1);
   box(x,y+.21,z,3,h,2.9,facade);
   box(x,y+h+.2,z,3.25,.19,3.15,hue(0x573950));
   if(levels<3)cone(x,y+h+.37,z,2.25,1,hue(snow?0xf6faff:0xb95544),4);
   else box(x+.5,y+h+.37,z,1,.6,1,hue(0x8393a5));
   const treeX=x-1.68,treeZ=z-1.69;
   box(treeX,y+.2,treeZ,.16,1.4,.16,hue(0x61412a));
   for(let k=0;k<3;k++)cone(treeX,y+1+k*.44,treeZ,.78-k*.14,1.42,hue(snow&&k===2?0xffffff:forest?0x32945e:night?0x167170:0x42a67c));
   const coarse=out;out=detail;
   for(const sign of [-1,1]){
    for(let f=0;f<levels;f++)for(const col of [-.91,0,.91]){
     const lit=night&&rand()>.25,glass=hue(lit?0xffd680:0x24425d);
     const bottom=y+.54+1.4*f;
     box(x+col,bottom,z+sign*1.46,.54,.72,.05,glass);
     box(x+sign*1.51,bottom,z+col,.05,.72,.54,glass);
     box(x+col,bottom-.06,z+sign*1.5,.68,.08,.16,hue(0xf1dfbf));
    }
    box(x,y+.22,z+sign*1.5,.7,1.19,.08,hue(0x402e38));
    box(x,y+1.47,z+sign*1.6,1.45,.13,.42,hue(0xff8354));
   }
   box(x+1.76,y+.2,z+1.72,.06,2.15,.06,hue(0x233144));
   box(x+1.76,y+2.35,z+1.72,.23,.35,.23,hue(0xffedac,1.35));
   out=coarse;
  }
  if(out.length)tiles.push({x:i*4+8,z:j*4+8,base:mesh(),detail:mesh(detail)});
 }
 // Keep the CPU scratch space across frames. Stream only the active range.
 out=new Stream(4096);
 const dynamic=gl.createBuffer();

 for(const id of attr)gl.enableVertexAttribArray(id);
 function draw(m){
  gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
  gl.vertexAttribPointer(attr[0],3,gl.FLOAT,false,16,0);
  gl.vertexAttribPointer(attr[1],4,gl.UNSIGNED_BYTE,true,16,12);
  gl.drawArrays(gl.TRIANGLES,0,m.count);
 }
 function person(x,z,angle,step,coat){
  const y=height(x,z),dark=hue(0x202842);
  const limb=(side,dy,forward,w,h,d,color)=>box(x+side*cos(angle)+forward*sin(angle),y+dy,z-side*sin(angle)+forward*cos(angle),w,h,d,color);
  box(x,y+.47,z,.42,.52,.36,coat);
  box(x,y+1,z,.33,.34,.33,hue(0xe4a16b));
  box(x,y+1.25,z,.37,.14,.37,dark);
  for(const sign of [-1,1]){
   limb(sign*.115,.02,sign*step,.16,.47,.18,dark);
   limb(sign*.26,.5,-sign*step,.12,.42,.14,coat);
  }
  limb(0,.56,-.21,.26,.32,.21,hue(0xe9b24b));
 }
 function vehicle(v,color){
  const y=height(v.x,v.z),c=cos(v.yaw),b=sin(v.yaw);
  function part(x,h,z,w,t,l,col){
   const start=out.length;
   box(x,h,z,w,t,l,hue(col));
   const data=out.f;
   for(let i=start*4;i<out.length*4;i+=4){
    const u=data[i],a=data[i+2];
    data[i]=v.x+c*u+b*a;data[i+1]+=y;data[i+2]=v.z+c*a-b*u;
   }
  }
  part(0,.19,0,1.18,.42,1.98,color);
  part(0,.61,-.09,1,.38,1.13,0x24415d);
  part(0,.99,-.09,1.07,.07,1.22,color);
  for(const sign of [-1,1]){
   for(const side of [-1,1])part(.56*sign,.02,side*.64,.18,.38,.38,0x182333);
   part(.39*sign,.39,1,.28,.13,.04,0xfff4bf);
   part(.4*sign,.42,-1,.27,.13,.04,0xff3435);
   part(.51*sign,.6,-.09,.05,.4,.08,color);
  }
  part(0,.23,-1,.34,.12,.04,0xffffeb);
 }
 function room(s){
  const accent=hue(s.room?0xff689b:0xffc43c),dark=hue(0x203454);
  box(5,-.2,5,10,.2,10,hue(0x526581));
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)if((i+j)%2)box(i+.5,0,j+.5,1,.008,1,hue(0x657690));
  for(const i of [0,10]){
   box(i,0,5,.2,4,10,dark);box(5,0,i,10,4,.2,dark);
   box(i,2.8,5,.26,.09,10,accent);box(5,2.8,i,10,.09,.26,accent);
  }
  box(5,3.7,5,10,.2,10,hue(0x344560));
  box(5,0,.14,1.6,2.4,.1,accent);
  box(5,0,6.8,2.6,.82,.65,hue(0x8c5941));
  box(5,.82,6.8,2.7,.1,.73,accent);
  for(let i=0;i<7;i++){
   box(2+i,0,9.35,.91,2,.62,hue(0x3f6480));
   for(let j=0;j<4;j++)box(2+i,.4+j*.38,9,.65,.12,.1,j===1?accent:dark);
  }
  for(const a of s.panels){
   const x=a.x<5?.35:9.65;
   box(x,0,5,.5,2.1,1.6,dark);
   box(x<5?.62:9.38,1,5,.08,.68,1.2,s.room?hue(a.on||s.quest===4?0x45ffa9:0xff793e):accent);
  }
  if(s.room){
   // Central control board, with a separate light for each circuit.
   box(5,1.55,8.86,4.5,1.15,.13,dark);
   for(let i=0;i<2;i++){
    const lit=s.panels[i].on||s.quest===4;
    for(let k=0;k<8;k++)box(3.05+i*2.12+k*.23,1.67,8.77,.16,lit?.78:.14+.23*(1+sin(s.time*3+k)),.09,hue(lit?0x45ffa9:0xff793e));
   }
  }else{
   for(const x of [1.25,8.75]){
    for(let j=0;j<3;j++)box(x,.36+j*.46,8.22,1.12,.38,.76,hue(0xb74530));
    for(let j=0;j<3;j++)box(x,.53+j*.46,7.82,.58,.055,.05,hue(0xffd292));
    for(let j=0;j<5;j++)box(x-.48+j*.24,1.82,8.65,.11,.32+j*.09,.1,hue(0xbcdef1));
   }
   if(!s.quest){
    box(4.25,.92,6.8,.6,.38,.38,dark);
    box(4.25,1.23,6.8,.61,.08,.4,accent);
    for(const x of [4.04,4.46])box(x,1.31,6.8,.1,.09,.1,hue(0xff704a));
   }
  }
  person(5,7.6,PI,0,accent);
  cone(5,1.98+.07*sin(s.time*4),7.6,.23,-.4,accent);
 }
 function start(){
  const world=createDistrict(spec,create);
  world.state.player.yaw=.38;
  return world;
 }
 let dirty=true,lost=false,pending=false;
 function schedule(){
  if(!pending&&!lost){pending=true;requestAnimationFrame(frame);}
 }
 function refresh(){dirty=true;schedule();}
 canvas.addEventListener('webglcontextlost',()=>{
  lost=true;
  status.textContent='Gráficos interrompidos. Abra o jogo novamente.';
 });
 let game=start(),paused=false,third=true,then=0,won=false;
 const keys={},mapping={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',KeyD:'right',KeyQ:'turnLeft',KeyE:'turnRight',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'sprint'};
 function clear(){for(const k in keys)keys[k]=false;}
 const saves=mountCitySave(spec,start,{
  read:()=>({state:game.state,third}),
  restore:loaded=>{
   game=loaded.game;third=loaded.third;won=false;paused=true;refresh();clear();
   $('pause').textContent='Continuar';
  }
 });
 $('camera').onclick=()=>{refresh();third=!third;};
 $('pause').onclick=()=>{refresh();paused=!paused;clear();$('pause').textContent=paused?'Continuar':'Pausar';};
 $('restart').onclick=()=>{game=start();saves.reset();refresh();paused=won=false;clear();$('pause').textContent='Pausar';};
 $('ride').onclick=()=>{if(!paused)game.ride();};
 $('use').onclick=()=>{if(!paused)game.interact();};
 addEventListener('keydown',e=>{
  if(e.code==='KeyF'&&!e.repeat)$('ride').click();
  if(e.code==='KeyG'&&!e.repeat)$('use').click();
  if(e.code==='KeyC'&&!e.repeat)$('camera').click();
  if(mapping[e.code]){e.preventDefault();keys[mapping[e.code]]=true;}
 });
 addEventListener('keyup',e=>{if(mapping[e.code])keys[mapping[e.code]]=false;});
 addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)$('pause').click();});
 for(const btn of document.querySelectorAll('[data-key]')){
  const k=btn.dataset.key;
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys[k]=true;};
  btn.onpointercancel=btn.onpointerup=btn.onlostpointercapture=()=>keys[k]=false;
 }
 const map=$('radar').getContext('2d'),scale=180/width;
 const streets=document.createElement('canvas');
 streets.width=streets.height=180;
 const base=streets.getContext('2d');
 {
  base.fillStyle='#112330';base.fillRect(0,0,180,180);
  base.fillStyle='#455c73';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!game.state.grid[j][i])base.fillRect(i*4*scale,j*4*scale,4*scale+.4,4*scale+.4);
  if(spec.cityMap){
   base.fillStyle='#288465';
   for(let i=0;i<n*n;i++)if(spec.cityMap[i]==='P')base.fillRect(i%n*4*scale,Math.floor(i/n)*4*scale,4*scale,4*scale);
  }
 }
 map.canvas.style.background='url('+streets.toDataURL()+') center / 100% 100%';
 function label(id,text){
  const el=$(id);
  if(el.textContent!==text)el.textContent=text;
 }
 function frame(now){
  pending=false;
  const dt=dirty?0:Math.min(.08,(now-then)/1000);then=now;
  const s=game.state,p=s.player,ox=p.x,oz=p.z;
  if(lost)return;
  if((paused||won)&&!dirty)return;
  dirty=false;
  if(!paused&&dt>0)game.step(dt,keys);
  saves.tick(s,paused);
  indoors=s.room!==null;
  const dx=sin(p.yaw),dz=cos(p.yaw);
  let d=0;
  if(third&&!indoors)for(let i=.1;i<(s.driving?4.6:3.65);i+=.1){
   if(s.grid[Math.floor((p.z-i*dz)/4)]?.[Math.floor((p.x-i*dx)/4)])break;
   d=i;
  }
  const pitch=d>.85?.31:.07;
  gl.uniform4f(rot,dx,dz,sin(pitch),cos(pitch));
  gl.uniform3f(eye,p.x-d*dx,height(p.x,p.z)+1.26+d*.32,p.z-d*dz);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const locked=spec.mission!=='opcional'&&s.quest!==4;
  const ready=!locked&&s.collected===s.crystals.length;
  if(indoors)room(s);
  else{
  draw(land);
  for(const [i,a] of s.doors.entries()){
   const z=a.z+(i?-1:1);
   const color=hue(i?0xff689b:0xffc43c);
   box(a.x,height(a.x,z),z,1,1.65,.1,color);
   cone(a.x,height(a.x,z)+2.42+.1*sin(s.time*3),a.z,.31,-.48,color);
  }
  if(s.driving?d>1.35:Math.hypot(p.x-d*dx-s.car.x,p.z-d*dz-s.car.z)>1.15)vehicle(s.car,parseInt(spec.paint.slice(1),16));
  s.traffic.forEach((v,i)=>{if(Math.hypot(p.x-v.x,p.z-v.z)<range)vehicle(v,[0x32babb,0xeee6d3,0xba4354,0x738bed][i]);});
  for(const tile of tiles){
   // Bound the 16 m sector with a conservative margin for roofs and camera pitch.
   const rx=tile.x-p.x,rz=tile.z-p.z,depth=rx*dx+rz*dz+d;
   if(depth< -15||Math.abs(rx*dz-rz*dx)*.91>depth+21)continue;
   const dist=Math.hypot(rx,rz);
   if(dist<range+16)draw(tile.base);
   if(dist<(low?15:24))draw(tile.detail);
  }
  const y=height(s.exit.x,s.exit.z);
  const portal=hue(ready?0x52ff86:0xff7957);
  for(const k of [-1,1])box(s.exit.x+k,y-.25,s.exit.z,.22,3,.22,portal);
  box(s.exit.x,y+2.6,s.exit.z,2.3,.26,.26,portal);
  for(const c of s.crystals)if(!c.collected){
   const v=height(c.x,c.z)+1.1+.16*sin(s.time*3);
   cone(c.x,v,c.z,.36,.65,hue(0x64faff),5);
   cone(c.x,v,c.z,.36,-.54,hue(0x238dff),5);
  }
  if(!s.driving&&d>.85)person(p.x,p.z,p.yaw,ox===p.x&&oz===p.z?0:.16*sin(s.time*12),hue(parseInt(spec.skin.slice(1),16)));
  for(let i=1;i<n-1;i+=2){
   const x=4*i+.8,z=width/2+(width/2-6)*sin(i+s.time*.27);
   if(!s.grid[Math.floor(z/4)][i]&&Math.hypot(p.x-x,p.z-z)<19)person(x,z,cos(i+s.time*.27)>0?0:PI,.1*sin(s.time*7),spec.accent);
  }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,out.view(),gl.STREAM_DRAW);
  draw({buffer:dynamic,count:out.length});out.length=0;
  if(!indoors)map.clearRect(0,0,180,180);
  function dot(c,color,r){map.fillStyle=color;map.beginPath();map.arc(c.x*scale,c.z*scale,r,0,7);map.fill();}
  if(indoors){
   map.fillStyle='#243451';map.fillRect(0,0,180,180);
   const local=a=>({x:a.x*width/10,z:a.z*width/10});
   dot(local(s.npc),'#ffd782',7);
   if(s.room&&spec.mission!=='entrega')for(const a of s.panels)dot(local(a),a.on?'#45ffa9':'#ff793e',6);
   dot(local(p),'white',5);
   map.strokeStyle='white';map.beginPath();map.moveTo(p.x*18,p.z*18);map.lineTo(p.x*18+dx*12,p.z*18+dz*12);map.stroke();
  }else{
  for(const c of s.crystals)if(!c.collected)dot(c,'#56edff',4);
  dot(s.exit,ready?'#76ff87':'#ff845b',5);
  dot(s.doors[0],'#ffc43c',5);dot(s.doors[1],'#ff689b',5);
  if(!s.driving)dot(s.car,spec.paint,4);
  dot(p,'white',4);map.strokeStyle='white';map.beginPath();map.moveTo(p.x*scale,p.z*scale);map.lineTo(p.x*scale+dx*10,p.z*scale+dz*10);map.stroke();
  }
  if($('ride').hidden!==indoors)$('ride').hidden=indoors;
  if($('camera').hidden!==indoors)$('camera').hidden=indoors;
  label('ride',s.driving?'Descer':'Dirigir');
  if($('use').hidden!==s.driving)$('use').hidden=s.driving;
  label('use',game.label());
  label('questName',spec.questTitle+' · '+(s.quest===4?spec.rewardName+' ativo':spec.mission==='opcional'?'Opcional':'Obrigatória'));
  label('task',game.task());
  label('hud',(s.driving?Math.round(Math.abs(s.car.speed)*3.6)+' km/h · ':'')+'◆ '+s.collected+' / '+s.crystals.length+' · '+Math.floor(s.time)+' s');
  label('status',paused?'Pausado':s.status==='won'?'Vitória! '+spec.ending:indoors?s.doors[s.room].name+' · afaste-se dos objetos para sair':ready?'Farol liberado · siga o sinal verde':locked?'Missão obrigatória · '+s.collected+'/'+s.crystals.length+' cristais':'Colete os cristais e alcance o farol');
  if(s.status==='won'&&!won){won=true;dispatchEvent(new CustomEvent('jarvis:fase',{detail:{fase:1,final:true}}));}
  if(!won&&!paused)schedule();
 }
 frame(performance.now());
}
