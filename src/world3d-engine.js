// CP78: deterministic 3D exploration simulation. All coordinates are in world units.
export function createWorld3d(spec){
 const n=spec.size,city=spec.kind==='cidade',cell=city?4:2,grid=Array.from({length:n},()=>Array(n).fill(1));let seed=spec.seed>>>0;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const stack=[[1,1]];grid[1][1]=0;
 while(stack.length){const [x,z]=stack.at(-1),options=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dz])=>[x+dx,z+dz,dx,dz]).filter(([a,b])=>a>0&&a<n-1&&b>0&&b<n-1&&grid[b][a]===1);if(!options.length){stack.pop();continue;}const [a,b,dx,dz]=options[Math.floor(rnd()*options.length)];grid[z+dz/2][x+dx/2]=grid[b][a]=0;stack.push([a,b]);}
 if(city)for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++)grid[z][x]=Number(x%2===0&&z%2===0);
 const queue=[[1,1,0]],seen=new Set(['1,1']);for(let i=0;i<queue.length;i++){const [x,z,d]=queue[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=a+','+b;if(grid[b]?.[a]===0&&!seen.has(k)){seen.add(k);queue.push([a,b,d+1]);}}}
 const center=(x,z)=>({x:(x+.5)*cell,z:(z+.5)*cell}),end=queue.at(-1),exit=center(end[0],end[1]),available=queue.slice(2,-1);
 const crystals=[];for(let i=0;i<spec.crystals;i++){const j=Math.floor(rnd()*available.length),[x,z]=available.splice(j,1)[0];crystals.push({...center(x,z),collected:false});}
 if(city&&spec.cityMap){
  crystals.length=0;
  for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
   const v=spec.cityMap[z*n+x];
   grid[z][x]=Number(v==='B');
   if(v==='C')crystals.push({...center(x,z),collected:false});
   if(v==='F')Object.assign(exit,center(x,z));
  }
 }
 const player={...center(1,1),yaw:0,r:.27};const state={grid,cell,player,exit,crystals,collected:0,status:'playing',time:0};
 function blocked(x,z){for(const dx of [-player.r,player.r])for(const dz of [-player.r,player.r])if(grid[Math.floor((z+dz)/cell)]?.[Math.floor((x+dx)/cell)]!==0)return true;return false;}
 function step(dt,input={},driveSpeed){if(state.status!=='playing'||!Number.isFinite(dt)||dt<=0||dt>.1)return;state.time+=dt;
 player.yaw=(player.yaw+(Number(!!input.turnRight)-Number(!!input.turnLeft))*2.2*dt)%(Math.PI*2);
 const f=Number(!!input.forward)-Number(!!input.back),r=Number(!!input.right)-Number(!!input.left),length=Math.hypot(f,r)||1,speed=(city&&Number.isFinite(driveSpeed)?driveSpeed:(input.sprint?3.6:2.5)*(city?1.65:1)*(city&&state.quest===4&&spec.prize==='passo'?1.35:1))*dt/length,dx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)*speed,dz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)*speed;
 if(!blocked(player.x+dx,player.z))player.x+=dx;if(!blocked(player.x,player.z+dz))player.z+=dz;
 const reach=city&&state.quest===4&&spec.prize==='ima'?2:.65;
 for(const c of crystals)if(!c.collected&&(c.x-player.x)**2+(c.z-player.z)**2<reach**2){c.collected=true;state.collected++;}
 if((!city||!spec.mission||spec.mission==='opcional'||state.quest===4)&&state.collected===crystals.length&&(exit.x-player.x)**2+(exit.z-player.z)**2<.7**2)state.status='won';
 }
 return {state,step};
}
export function bootWorld3d(spec,create){
 const $=id=>document.getElementById(id),canvas=$('screen'),status=$('status'),hud=$('hud');
 const notify=state=>{if(parent!==window)parent.postMessage({type:'jarvis-cp78-preview',state},'*');};
 let gl;try{gl=canvas.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});}catch{status.textContent='WebGL indisponível neste navegador.';notify('unavailable');return;}
 if(!gl){status.textContent='WebGL indisponível neste navegador.';notify('unavailable');return;}
 const vertex=`
 attribute vec3 aPos,aNormal,aColor;
 uniform vec3 uEye,uOffset,uTint;
 uniform vec2 uYaw;
 uniform float uAspect,uScale;
 varying vec3 vColor,vWorld,vNormal;
 varying float vDepth;
 void main(){
  vec3 world=aPos*uScale+uOffset;
  vec3 d=world-uEye;
  float x=d.x*uYaw.y-d.z*uYaw.x;
  float z=d.x*uYaw.x+d.z*uYaw.y;
  gl_Position=vec4(x*1.55/uAspect,d.y*1.55,z*1.0025-0.100125,z);
  vDepth=z;vWorld=world;vNormal=aNormal;vColor=aColor*uTint;
 }`;
 const fragment=`
 precision mediump float;
 varying vec3 vColor,vWorld,vNormal;
 varying float vDepth;
 uniform vec3 uAccent;
 float border(float v,float width){return 1.0-smoothstep(width,width+.012,min(v,1.0-v));}
 void main(){
  vec3 p=vWorld;
  vec3 color=vColor;
  if(vColor.b>1.5){
   color=uAccent*(0.88+vNormal.y*.31+vNormal.x*.14)+vec3(.13);
  }else if(vColor.r>1.5){
   color=vec3(1.,.29,.16);
  }else if(vColor.g>1.5){
   color=vec3(.27,1.,.47);
  }else if(abs(vNormal.y)>.9){
   vec2 uv=fract(p.xz);
   float seam=max(border(uv.x,.009),border(uv.y,.009));
   vec2 dist=abs(fract(.5*p.xz)-.5);
   float halo=max(0.,1.-length(dist)*1.9);
   color*=.52+.35*halo-.34*seam;
   color+=uAccent*(.05+.13*halo*halo);
   if(p.y>2.4){
    float band=1.-smoothstep(.017,.025,min(abs(dist.x-.34),abs(dist.y-.34)));
    color+=uAccent*band*.32;
    if(max(dist.x,dist.y)<.125)color=vec3(.9,1.,1.);
   }else{
    float edge=1.-smoothstep(.025,.033,min(abs(dist.x-.437),abs(dist.y-.437)));
    color+=uAccent*edge*.36;
   }
  }else{
   float along=abs(vNormal.z)>.9?p.x:p.z;
   float u=fract(along*.5),v=clamp(p.y/2.5,0.,1.);
   float bevel=min(u,1.-u);
   float seam=max(border(u,.018),border(v,.053));
   float ao=smoothstep(0.,.22,v)*(1.-smoothstep(.78,1.,v));
   float rail=abs(v-.17);
   float light=1.-smoothstep(.006,.017,rail);
   float slots=step(.18,u)*step(u,.82)*step(.63,v)*step(v,.78)*step(.52,fract(u*23.));
   float inset=step(.08,bevel)*step(.27,v)*step(v,.85);
   color*=.44+.36*ao+.14*vNormal.x-.24*seam-.21*inset-.29*slots;
   color+=uAccent*(light*.95+.22*max(0.,1.-rail*7.));
   if(bevel<.043&&v>.28&&v<.86)color+=uAccent*.59;
   if(u>.16&&u<.39&&v>.38&&v<.42)color=vec3(.98,.57,.25);
   if(u>.16&&u<.19&&v>.44&&v<.48)color=vec3(.89,.9,.94);
  }
  float fog=smoothstep(2.5,18.,vDepth);
  gl_FragColor=vec4(mix(color,vec3(.085,.12,.21),fog),1.);
 }`;
 function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw Error('Falha ao compilar shader');}return sh;}
 let program;try{const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Falha ao vincular shaders');}catch(e){status.textContent=e.message;notify('error');return;}
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.uniform3fv(gl.getUniformLocation(program,'uAccent'),spec.accent||[.2,.88,1]);gl.clearColor(.10,.15,.20,1);
 const attrs=['aPos','aNormal','aColor'].map(k=>gl.getAttribLocation(program,k)),u=Object.fromEntries(['uEye','uYaw','uAspect','uOffset','uScale','uTint'].map(k=>[k,gl.getUniformLocation(program,k)]));
 function box(out,x,y,z,w,h,d,color){const p=[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]];
 for(const [a,b,c,e,nx,ny,nz] of [[0,3,2,1,0,0,-1],[4,5,6,7,0,0,1],[0,4,7,3,-1,0,0],[1,2,6,5,1,0,0],[3,7,6,2,0,1,0],[0,1,5,4,0,-1,0]])for(const i of [a,b,c,a,c,e])out.push(...p[i],nx,ny,nz,...color);}
 function buffer(vertices){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);return {buffer:b,count:vertices.length/9};}
 let game=create(spec),staticMesh=null;const cube=[];box(cube,-.5,-.5,-.5,1,1,1,[1,1,1]);const cubeMesh=buffer(cube);
 const gem=[];
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,b=a+Math.PI/3;
  for(const side of [-1,1]){
   const normal=[Math.cos(a+.52)*.82,side*.52,Math.sin(a+.52)*.82];
   for(const v of [[0,side*.83,0],[.48*Math.cos(a),0,.48*Math.sin(a)],[.48*Math.cos(b),0,.48*Math.sin(b)]])gem.push(...v,...normal,1,1,1);
  }
 }
 const gemMesh=buffer(gem);
 const map=$('radar'),ctx=map?.getContext('2d');
 const floorMap=ctx?document.createElement('canvas'):null;
 function paintFloor(s){
  if(!ctx)return;
  floorMap.width=map.width;floorMap.height=map.height;
  const bg=floorMap.getContext('2d'),k=map.width/s.grid.length;
  bg.fillStyle='#09162ae6';bg.fillRect(0,0,map.width,map.height);
  bg.fillStyle='#668399';
  for(let z=0;z<s.grid.length;z++)for(let x=0;x<s.grid.length;x++)if(!s.grid[z][x])bg.fillRect(x*k,z*k,k+.5,k+.5);
 }
 function radar(s){
  if(!ctx)return;
  const scale=map.width/s.grid.length/s.cell;
  ctx.clearRect(0,0,map.width,map.height);
  ctx.drawImage(floorMap,0,0);
  const dot=(pos,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(pos.x*scale,pos.z*scale,r,0,Math.PI*2);ctx.fill();};
  for(const c of s.crystals)if(!c.collected)dot(c,3.5,'#69fff1');
  dot(s.exit,4,s.collected===s.crystals.length?'#63ff75':'#fa815b');
  ctx.save();ctx.translate(s.player.x*scale,s.player.z*scale);ctx.rotate(-s.player.yaw);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(-6,-5);ctx.lineTo(6,-5);ctx.fill();ctx.restore();
 }
 function rebuild(){
  if(staticMesh)gl.deleteBuffer(staticMesh.buffer);
  const a=[],s=game.state,n=s.grid.length,cell=s.cell;
  s.player.yaw=s.grid[2][1]===0?0:Math.PI/2;
  box(a,0,-.2,0,n*cell,.2,n*cell,[.26,.29,.42]);
  box(a,0,2.5,0,n*cell,.1,n*cell,[.15,.19,.26]);
  for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(s.grid[z][x])box(a,x*cell,0,z*cell,cell,2.5,cell,(x+z)%2?[.32,.41,.57]:[.23,.31,.48]);
  staticMesh=buffer(a);
  paintFloor(s);
 }
 rebuild();
 function draw(mesh,x,y,z,scale,r,g,b){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12);});gl.uniform3f(u.uOffset,x,y,z);gl.uniform1f(u.uScale,scale);gl.uniform3f(u.uTint,r,g,b);gl.drawArrays(gl.TRIANGLES,0,mesh.count);}
 const keys=Object.create(null),mapping={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnLeft',ArrowRight:'turnRight',KeyQ:'turnLeft',KeyE:'turnRight',ShiftLeft:'sprint'};
 const clear=()=>{for(const k of Object.keys(keys))keys[k]=false;};let paused=false,stopped=false,last=0,acc=0,announced=false;
 addEventListener('keydown',e=>{if(mapping[e.code]){keys[mapping[e.code]]=true;e.preventDefault();}});addEventListener('keyup',e=>{if(mapping[e.code])keys[mapping[e.code]]=false;});addEventListener('blur',clear);
 let pending=false;
 function schedule(){
  if(!pending&&!stopped){pending=true;requestAnimationFrame(frame);}
 }
 document.addEventListener('visibilitychange',()=>{clear();last=acc=0;schedule();if(document.hidden){paused=true;$('pause').textContent='Continuar';}});
 for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;};for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys[k]=false);}
 $('pause').onclick=()=>{paused=!paused;clear();last=acc=0;schedule();$('pause').textContent=paused?'Continuar':'Pausar';};$('restart').onclick=()=>{game=create(spec);rebuild();clear();paused=false;last=acc=0;schedule();$('pause').textContent='Pausar';};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;status.textContent='Contexto WebGL perdido; recarregue o jogo.';notify('error');});
 function frame(t){pending=false;if(stopped)return;try{if(!last)last=t;const dt=Math.min(.1,(t-last)/1000);last=t;if(!paused){acc+=dt;let count=0;while(acc>=1/60&&count++<6){game.step(1/60,keys);acc-=1/60;}}
 const s=game.state,p=s.player;gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(u.uEye,p.x,1.35,p.z);gl.uniform2f(u.uYaw,Math.sin(p.yaw),Math.cos(p.yaw));gl.uniform1f(u.uAspect,canvas.width/canvas.height);draw(staticMesh,0,0,0,1,1,1,1);
 for(const c of s.crystals)if(!c.collected)draw(gemMesh,c.x,1.07+Math.sin(s.time*3)*.12,c.z,.61,.1,.9,2);
 draw(cubeMesh,s.exit.x,.65,s.exit.z,1.05,s.collected===s.crystals.length?.25:2,s.collected===s.crystals.length?2:.25,.2);radar(s);
 const text='Cristais '+s.collected+'/'+s.crystals.length+' | '+Math.floor(s.time)+' s';if(hud.textContent!==text)hud.textContent=text;const msg=s.status==='won'?'Vitória! '+(spec.ending||''):paused?'Pausado':s.collected===s.crystals.length?'Saída liberada: encontre o portal verde.':'Explore e encontre os cristais.';if(status.textContent!==msg)status.textContent=msg;
 if(!announced){if(gl.getError()!==gl.NO_ERROR)throw Error('Falha WebGL no primeiro quadro');announced=true;notify('ready');}if(!paused&&s.status!=='won')schedule();}catch(e){stopped=true;status.textContent='Falha de renderização: '+e.message;notify('error');}}
 // Render the first frame synchronously: hidden or offscreen iframes may throttle RAF.
 frame(performance.now());
}
