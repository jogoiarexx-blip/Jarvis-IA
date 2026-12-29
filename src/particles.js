// Points are generated from the vertex ID. No position buffer, textures or audio capture.
export const MAX_POINTS=1000000;
const vertex=`#version 300 es
precision highp float;
uniform vec4 u; // time, speech envelope, listening, thinking
uniform vec3 res;
out vec4 light;
float rand(inout uint seed){
 seed=seed*747796405u+2891336453u;
 uint w=((seed>>((seed>>28u)+4u))^seed)*277803737u;
 return float((w>>22u)^w)/4294967296.;
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 uint id=uint(gl_VertexID);
 float a=rand(id)*6.2831853,v=rand(id),k=rand(id),j=rand(id)-.5,b=rand(id);
 float t=u.x, beat=u.y, ear=u.z, spin=u.w;
 float th=a+t*.12+res.z;
 float wave=sin(3.*th+t*.53)+.42*cos(5.*th-t*.74);
 float ripple=sin(th*9.+t*3.)*.35+sin(th*4.-t*2.);
 float r=.674+.026*wave+.028*sin(2.*th-t)+beat*(.052+.029*ripple);
 float lat=asin(2.*v-1.),power=.17;
 bool spark=k>.958;
 if(k<.48){
  float band=floor(v*44.)/43.;
  lat=(band-.5)*2.78+.09*wave+.094*sin(4.*th+band*7.+t*.38)+j*.019;
  r+=.036*cos(th*2.+band*8.+t*.86)+j*.026;
  power=.36+.18*cos(band*10.+th*2.+t);
 }else if(k<.8){
  // A family of twisting sheets through the centre.
  float f=floor(26.*v)/25.;
  lat=.20*sin(2.*th+t*.77+f*1.8)+.18*cos(3.*th-f*2.-t*.65)
      +(.20+beat*.24)*(f-.5)+j*.028+beat*ripple*.11;
  r+=.095*sin(6.*f+th*3.-t)+j*.025;
  power=.65;
 }else if(spark){
  r+=.03+.17*b*b;
  lat+=sin(t+7.*th)*.09;
  power=.40+.36*sin(t*2.+v*180.);
 }else{
  r+=j*.21;power=.19;
 }
 vec3 p=vec3(cos(th)*cos(lat),sin(lat),sin(th)*cos(lat))*r;
 p.yz=rot(.24*sin(t*.42)+.12)*p.yz;
 p.xy=rot(.24+.18*sin(t*.34)+res.z*.8)*p.xy;
 float near=smoothstep(-.6,.6,p.z);
 float tint=clamp(.38+.45*p.x-.46*p.y+.14*sin(th+t*.54),0.,1.);
 vec3 col=mix(vec3(.09,.27,1.),vec3(.04,.84,1.),tint*1.22);
 col=mix(col,vec3(.46,.24,1.),(.5-.5*cos(th*2.-t*.82))*.5);
 col=mix(col,vec3(.13,1.,.74),.65*ear);
 col=mix(col,vec3(.55,.42,1.),.5*spin);
 col+=vec3(.38,.74,.8)*(beat*.5+near*.26);
 float px=clamp(res.x*.002,1.,2.);
 float size=spark?max(1.,res.x*(.001+.003*b*b*b)):px;
 if(j>.496){size=res.x*(.003+.004*v);power=1.8;col+=.45;}
 float density=res.x*res.x/res.y;
 float gain=power*(.22+near*1.05)*(.5+b)*(.85+.4*beat);
 float strength=spark?gain*min(1.,density*.62):gain*density*.47/(px*px);
 light=vec4(col*strength,strength);
 gl_PointSize=size;
 gl_Position=vec4(p.xy*(1.+.08*p.z),0.,1.);
}`;
const fragment=`#version 300 es
precision mediump float;
in vec4 light;
out vec4 color;
void main(){
 vec2 q=gl_PointCoord-.5;
 color=light*(1.-smoothstep(.04,.30,dot(q,q)));
}`;

function gpu(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true});
 if(!gl)return;
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader indisponível');
 gl.useProgram(program);
 const u=gl.getUniformLocation(program,'u'),res=gl.getUniformLocation(program,'res');
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 let fence;
 const draw=(side,count,t,pulse,ear,spin,turn)=>{
  gl.viewport(0,0,side,side);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(u,t,pulse,ear,spin);
  gl.uniform3f(res,side,count,turn);
  gl.drawArrays(gl.POINTS,0,count);
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 };
 draw.busy=()=>{
  if(!fence)return false;
  if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return true;
  gl.deleteSync(fence);fence=null;return false;
 };
 return draw;
}

// Small deterministic Canvas fallback.
function cpu(canvas){
 const c=canvas.getContext('2d');
 if(!c)return;
 const palette=['#407cff','#24dfff','#9cfbff','#9f81ff'];
 return (side,count,t,pulse,ear,spin)=>{
  c.clearRect(0,0,side,side);
  c.globalCompositeOperation='lighter';
  const m=side/2;
  for(let i=0;i<count;i++){
   const a=i*2.39996+t*.2,v=i/count;
   const y=2*v-1,h=Math.sqrt(1-y*y);
   const b=i%3?y:.26*Math.sin(a*2+t)+.19*y;
   const x=Math.cos(a)*(i%3?h:1);
   const r=m*(.68+.06*Math.sin(3*a+y*3+t)+pulse*(.08+.04*Math.sin(7*a)));
   c.globalAlpha=.43+.24*Math.cos(a*2+t)+.19*pulse;
   c.fillStyle=ear?'#48ffcc':palette[spin?3:i%4];
   const w=side*(.002+i%5*.0007);
   c.fillRect(m+r*(x-.19*b),m+r*(b+.19*x),w,w);
  }
 };
}

export function nextCount(n,ms){
 if(ms>88)return Math.max(31250,Math.floor(n/4));
 if(ms>47)return Math.max(31250,Math.floor(n/2));
 if(ms<36)return Math.min(MAX_POINTS,n*2);
 return n;
}
export function mountParticles(){
 const el=id=>document.getElementById(id);
 const root=el('core'),home=el('chat-welcome'),panel=el('voice-panel'),dock=el('voice-light');
 const work=el('chat-working'),quality=el('particle-quality'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const section=home.closest('section');
 let canvas,render,visible=false,raf=0,at=0,t=0,turn=0,hit=0,pulse=0,spin=0,ear=0;
 const initial=matchMedia("(max-width: 760px)").matches||navigator.hardwareConcurrency<=4?62500:250000;
 let n=initial,frames=0,elapsed=0,lastShift=0,webgl=false;
 function init(){
  canvas=document.createElement('canvas');root.replaceChildren(canvas);
  try{render=gpu(canvas);}catch{render=null;}
  webgl=!!render;
  if(webgl){
   canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();cancelAnimationFrame(raf);raf=0;render=null;
   });
   canvas.addEventListener('webglcontextrestored',()=>{init();restart();});
  }else{
   canvas=document.createElement('canvas');root.replaceChildren(canvas);render=cpu(canvas);
  }
  root.dataset.renderer=webgl?'webgl2':'canvas';
 }
 const fixed=()=>motion.matches||quality.value==='still';
 function tick(now){
  raf=0;
  if(!visible||!render||document.hidden||section.hidden||!root.clientWidth)return;
  const still=fixed(),ms=at?now-at:0;
  const state=root.dataset.state,voice=state==='speaking';
  const thinking=!work.hidden||state==='waiting';
  const interval=webgl?(voice||thinking||state==='listening'?22:32):42;
  if(render.busy?.()){raf=requestAnimationFrame(tick);return;}
  if(!still)raf=requestAnimationFrame(tick);
  if(ms&&ms<interval-1)return;
  const dt=Math.min(ms/1000,.09);
  at=now;t+=dt;
  if(webgl&&quality.value==='auto'&&!still&&ms>0){
   elapsed+=ms;frames++;
   if((frames>=3&&elapsed/frames>88)||(frames>=14&&elapsed/frames>47)||frames>=50){
    const avg=elapsed/frames;
    if(avg>47||now-lastShift>12000){
     const count=nextCount(n,avg);
     if(n!==count)lastShift=now;
     n=count;
    }
    elapsed=frames=0;
   }
  }
  const count=webgl?(quality.value==='max'?MAX_POINTS:quality.value==='eco'?62500:thinking||still?Math.min(62500,n):n):4600;
  const side=webgl?(count>250000?768:count>62500?512:360):420;
  if(canvas.width!==side)canvas.width=canvas.height=side;
  const rate=Number(el('voice-rate').value)||1;
  const phase=t*rate;
  const fallback=.36+.14*Math.sin(phase*15)+.12*Math.sin(phase*24.3);
  const energy=voice?Math.min(1,fallback+hit*.81):state==='listening'?hit*.6:0;
  const mix=1-Math.exp(-12*dt);
  pulse+=(energy-pulse)*mix;
  hit*=Math.exp(-8*dt);
  ear+=((state==='listening'?1:0)-ear)*mix;
  spin+=((thinking?1:0)-spin)*mix;
  turn+=spin*dt*.52;
  render(side,count,t,still?0:pulse,still?0:ear,still?0:spin,turn);
  if(+root.dataset.points!==count){
   root.dataset.points=String(count);
   el('particle-count').textContent=count.toLocaleString('pt-BR')+' · '+(webgl?'WebGL 2':'Canvas');
  }
 }
 function restart(){
  cancelAnimationFrame(raf);raf=at=elapsed=frames=0;
  if(visible&&render&&!document.hidden&&!section.hidden)raf=requestAnimationFrame(tick);
 }
 function position(){
  const live=!panel.hidden;
  dock.hidden=!live;
  const parent=live?dock:(!work.hidden&&home.hidden?work:home);
  if(root.parentNode!==parent){
   observer.disconnect();parent.prepend(root);observer.observe(root);
  }
  restart();
 }
 function beat(){hit=1;}
 try{
  quality.value=localStorage.getItem('jarvis-particles')||'auto';
  if(!quality.value)quality.value='auto';
 }catch{}
 quality.onchange=()=>{
  try{localStorage.setItem('jarvis-particles',quality.value);}catch{}
  n=initial;restart();
 };
 const changes=new MutationObserver(position);
 for(const node of [section,panel,work,home])changes.observe(node,{attributes:true,attributeFilter:['hidden']});
 motion.addEventListener('change',restart);
 document.addEventListener('visibilitychange',restart);
 window.addEventListener('pageshow',restart);
 const observer=new IntersectionObserver(entries=>{
  visible=entries[entries.length-1].isIntersecting;
  if(visible&&!canvas)init();
  restart();
 });
 observer.observe(root);
 position();
 return beat;
}
