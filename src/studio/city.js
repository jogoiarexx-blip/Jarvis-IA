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
  color=rgb;dist=length(d);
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
 const height=(x,z)=>.7*sin(x*.19+spec.seed)*cos(z*.14)+.45*sin(z*.21);
 const hue=(hex,k=1)=>[(hex>>16)/255*k,((hex>>8)&255)/255*k,(hex&255)/255*k];
 const tint=(c,k)=>c.map(x=>x*k);
 let out=[];
 function tri(a,b,c,color){for(const p of [a,b,c])out.push(...p,...color);}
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
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  out=[];return {buffer,count:data.length/6};
 }
 const ground=(x,z,dy=0)=>[x,height(x,z)+dy,z];
 const road=hue(night?0x2e3154:0x59647a),grass=hue(snow?0xddefff:night?0x234555:0x75a66a);
 const walls=[0xe49467,0xf2cf94,0x78b5ba,0xd47869,0xa5a6c1];
 const tiles=[];
 // Permanent terrain. Individual facades are grouped into 16 m sectors.
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const u=x*4,v=z*4,border=x*z===0||x===n-1||z===n-1;
  for(let i=u;i<u+4;i++)for(let j=v;j<v+4;j++)
   quad(ground(i,j),ground(i+1,j),ground(i+1,j+1),ground(i,j+1),border?grass:road);
  if(border){
   cone(u+2,-1,v+2,2,2+rand()*4,grass);
   cone(u+2+(x===0?-6:x===n-1?6:0),-1,v+2+(z===0?-6:z===n-1?6:0),7,6+rand()*9,hue(night?0x353055:0x9ba2b7));
  }else if(x%2!==z%2){
   const a=u+2,b=v+2,dx=x%2?.045:.82,dz=x%2?.82:.045;
   quad(ground(a-dx,b-dz,.04),ground(a+dx,b-dz,.04),ground(a+dx,b+dz,.04),ground(a-dx,b+dz,.04),hue(0xffdf95));
  }
 }
 const land=mesh();
 for(let i=0;i<n;i+=4)for(let j=0;j<n;j+=4){
  const detail=[];
  for(let a=Math.max(2,i);a<Math.min(n-1,i+4);a+=2)for(let b=Math.max(2,j);b<Math.min(n-1,j+4);b+=2){
   const x=a*4+2,z=b*4+2,y=height(x,z),levels=1+Math.floor(rand()*4),h=levels*1.4+.45;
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
 const dynamic=gl.createBuffer();
 function draw(m){
  gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);
  attr.forEach((id,i)=>{gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,i*12);});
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
 function start(){
  const world=create(spec);
  world.state.player.yaw=.38;
  return world;
 }
 let dirty=true,lost=false;
 canvas.addEventListener('webglcontextlost',()=>{
  lost=true;
  status.textContent='Gráficos interrompidos. Abra o jogo novamente.';
 });
 let game=start(),paused=false,third=true,then=0,won=false;
 const keys={},mapping={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',KeyD:'right',KeyQ:'turnLeft',KeyE:'turnRight',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'sprint'};
 function clear(){for(const k in keys)keys[k]=false;}
 $('camera').onclick=()=>{dirty=true;third=!third;};
 $('pause').onclick=()=>{dirty=true;paused=!paused;clear();$('pause').textContent=paused?'Continuar':'Pausar';};
 $('restart').onclick=()=>{game=start();dirty=true;paused=won=false;clear();$('pause').textContent='Pausar';};
 addEventListener('keydown',e=>{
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
 function frame(now){
  const dt=Math.min(.08,(now-then)/1000);then=now;
  const s=game.state,p=s.player,ox=p.x,oz=p.z;
  if(lost)return;
  if((paused||won)&&!dirty){requestAnimationFrame(frame);return;}
  dirty=false;
  if(!paused)game.step(dt,keys);
  const dx=sin(p.yaw),dz=cos(p.yaw);
  let d=0;
  if(third)for(let i=.1;i<3.65;i+=.1){
   if(s.grid[Math.floor((p.z-i*dz)/4)]?.[Math.floor((p.x-i*dx)/4)])break;
   d=i;
  }
  const pitch=d>.85?.31:.07;
  gl.uniform4f(rot,dx,dz,sin(pitch),cos(pitch));
  gl.uniform3f(eye,p.x-d*dx,height(p.x,p.z)+1.26+d*.32,p.z-d*dz);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  draw(land);
  for(const tile of tiles){
   const dist=Math.hypot(tile.x-p.x,tile.z-p.z);
   if(dist<range+16)draw(tile.base);
   if(dist<(low?15:24))draw(tile.detail);
  }
  const y=height(s.exit.x,s.exit.z);
  const portal=hue(s.collected===s.crystals.length?0x52ff86:0xff7957);
  for(const k of [-1,1])box(s.exit.x+k,y-.25,s.exit.z,.22,3,.22,portal);
  box(s.exit.x,y+2.6,s.exit.z,2.3,.26,.26,portal);
  for(const c of s.crystals)if(!c.collected){
   const v=height(c.x,c.z)+1.1+.16*sin(s.time*3);
   cone(c.x,v,c.z,.36,.65,hue(0x64faff),5);
   cone(c.x,v,c.z,.36,-.54,hue(0x238dff),5);
  }
  if(d>.85)person(p.x,p.z,p.yaw,ox===p.x&&oz===p.z?0:.16*sin(s.time*12),hue(0xe34c38));
  for(let i=1;i<n-1;i+=2){
   const x=4*i+.8,z=width/2+(width/2-6)*sin(i+s.time*.27);
   if(Math.hypot(p.x-x,p.z-z)<19)person(x,z,cos(i+s.time*.27)>0?0:PI,.1*sin(s.time*7),spec.accent);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);
  draw({buffer:dynamic,count:out.length/6});out.length=0;
  map.fillStyle='#112330';map.fillRect(0,0,180,180);
  map.fillStyle='#455c73';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!s.grid[j][i])map.fillRect(i*4*scale,j*4*scale,4*scale+.4,4*scale+.4);
  function dot(c,color,r){map.fillStyle=color;map.beginPath();map.arc(c.x*scale,c.z*scale,r,0,7);map.fill();}
  for(const c of s.crystals)if(!c.collected)dot(c,'#56edff',4);
  dot(s.exit,s.collected===s.crystals.length?'#76ff87':'#ff845b',5);
  dot(p,'white',4);map.strokeStyle='white';map.beginPath();map.moveTo(p.x*scale,p.z*scale);map.lineTo(p.x*scale+dx*10,p.z*scale+dz*10);map.stroke();
  $('hud').textContent='◆ '+s.collected+' / '+s.crystals.length+' · '+Math.floor(s.time)+' s';
  status.textContent=paused?'Pausado':s.status==='won'?'Vitória! '+spec.ending:s.collected===s.crystals.length?'Farol liberado · siga o sinal verde':'Colete os cristais e alcance o farol';
  if(s.status==='won'&&!won){won=true;dispatchEvent(new CustomEvent('jarvis:fase',{detail:{fase:1,final:true}}));}
  requestAnimationFrame(frame);
 }
 frame(performance.now());
}
