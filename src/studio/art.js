// Canvas artwork in logical 960 × 540 units. Cache the expensive skyline once per level.
export function illustrator(canvas,config){
 let c=canvas.getContext('2d',{alpha:false});
 let [ink,shade,hot,sun,mint,paper]=config.colors;
 const sky=document.createElement('canvas');
 sky.width=canvas.width;sky.height=canvas.height;
 let pen=c,painted=0;
 const low=canvas.width<900;
 const sprites=new Map();
 function sprite(key,width,height,draw){
  if(sprites.has(key))return sprites.get(key);
  const saved=c,layer=document.createElement('canvas'),ratio=low?1:1.5;
  layer.width=Math.round(width*ratio);layer.height=Math.round(height*ratio);
  c=pen=layer.getContext('2d');
  c.scale(ratio,ratio);
  draw();c=pen=saved;sprites.set(key,layer);
  return layer;
 }
 const {sin,cos,PI}=Math;
 function box(x,y,w,h,color){pen.fillStyle=color;pen.fillRect(x,y,w,h);}
 function disc(x,y,r,color){pen.fillStyle=color;pen.beginPath();pen.arc(x,y,r,0,PI*2);pen.fill();}
 function poly(color,...coords){
  pen.fillStyle=color;pen.beginPath();pen.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)pen.lineTo(coords[i],coords[i+1]);
  pen.closePath();pen.fill();
 }
 function line(color,w,...points){
  pen.strokeStyle=color;pen.lineWidth=w;pen.beginPath();pen.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)pen.lineTo(points[i],points[i+1]);
  pen.stroke();
 }
 function gradient(y,h,...colors){
  const g=pen.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 }
 function glow(x,y,r,color){
  const g=pen.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'8a');g.addColorStop(1,color+'00');
  box(x-r,y-r,r*2,r*2,g);
 }
 function palm(x,y,scale,flip){
  pen.save();pen.translate(x,y);pen.scale(scale*flip,scale);
  poly(ink,-6,0,8,0,7,-47,20,-116,14,-120,-1,-57);
  for(let i=0;i<6;i++){
   pen.save();pen.translate(17,-115);pen.rotate(i*.9-.65);
   poly(ink,0,0,15,-14,36,-17,55,-10,66,2,48,-5,46,0,39,-7,37,-2,29,-7,20,-4,15,-6);
   pen.restore();
  }
  pen.restore();
 }
 function pine(x,y,h,color){
  box(x-h*.04,y-h*.4,h*.08,h*.4,color);
  for(let i=0;i<3;i++){
   const r=h*(.12+i*.065),top=y-h*(1-i*.2);
   poly(color,x,top,x-r,top+h*.44,x+r,top+h*.44);
  }
 }
 function backdrop(level){
  painted=level;sprites.clear();pen=sky.getContext('2d',{alpha:false});
  pen.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  const stage=config.levels[level-1];
  [ink,shade,hot,sun,mint,paper]=stage.colors;
  let seed=(stage.seed+level*903)>>>0;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const race=config.kind==='corrida';
  const sx=611+random()*88,sy=race?147:143;
  box(0,0,960,540,gradient(0,305,ink,shade,hot,sun));
  for(let i=0;i<110;i++)box(random()*960,random()*134,random()*2,1,paper+'99');
  glow(sx,sy,193,sun);disc(sx,sy,76,gradient(sy-76,145,paper,sun,hot));
  for(let i=0;i<8;i++)box(sx-79,sy+12*i,157,1+i*.53,hot+'b5');
  for(let i=0;i<28;i++){
   const x=random()*960,y=38+random()*135;
   poly(paper+'21',x-72,y+2,x,y-2,x+random()*165,y,x+30,y+1);
  }
  // Ridge silhouettes and illuminated cliff faces.
  for(let layer=0;layer<3;layer++){
   let x=-80;
   while(x<970){
    const h=(26+random()*72)*(1+layer*.1),step=58+random()*100;
    const y=228+layer*5-h+sin(x*.009+layer)*17;
    const color=[shade+'66',shade+'94',ink+'b0'][layer];
    poly(color,x-55,244,x+step*.13,y+22,x+step*.4,y,x+step*.54,y+6,x+step+54,244);
    poly(hot+'38',x+step*.4,y,x+step*.54,y+6,x+step*.75,y+45,x+step*.5,y+24);
    x+=step;
   }
  }
  if(race){
   for(const [start,end] of [[0,457],[775,960]]){
    for(let x=start;x<end;){
     const w=12+random()*31,h=20+random()*(x<310||x>850?128:66);
     const y=243-h;
     box(x,y,w,h,ink);box(x,y,w*.24,h,shade);box(x,y,w,2,hot);
     if(h>90){box(x+w*.48,y-22,2,23,ink);disc(x+w*.48,y-22,1.6,hot);}
     for(let i=x+3;i<x+w-3;i+=5)for(let j=y+6;j<238;j+=8)if(random()>.47)box(i,j,2.5,3,random()>.55?sun+'af':mint+'7d');
     x+=w+1;
    }
   }
  }
  box(0,240,960,300,gradient(240,300,hot,shade,ink,ink));
  for(let i=0;i<520;i++){
   const x=random()*960,y=241+random()*286;
   box(x,y,4+random()*65,random()*2,Math.abs(sx-x)<30+(y-240)*.5?sun+'9a':paper+'24');
  }
  if(!race){
   for(let i=0;i<58;i++){
    const x=random()*960,h=30+random()*166;
    pine(x,355+sin(x*.028)*40,h,shade+'b3');
   }
   for(let i=0;i<21;i++)pine(random()*960,484,60+random()*182,ink+'e6');
   box(0,345,960,195,gradient(345,195,ink+'00',ink));
  }
  pen=c;
 }
 function car(x,y,scale,body,lean,hero=false){
  const layer=sprite('car'+body+hero,210,190,()=>paintCar(105,108,1,body,0,hero));
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(lean);
  c.drawImage(layer,-105,-108,210,190);c.restore();
 }
 function paintCar(x,y,scale,body,lean,hero){
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(lean);
  c.save();c.scale(1,.17);disc(0,0,94,'#050719af');c.restore();
  if(hero){glow(0,-5,75,mint);box(-60,-1,120,3,mint);}
  const tire='#070a19';
  for(const a of [-1,1])box(a*63-14,-39,28,42,tire);
  poly(body,-81,-23,-81,-46,-65,-54,-45,-78,-27,-83,33,-83,48,-77,65,-53,81,-46,81,-21,70,-9,-70,-9);
  poly(paper+'b0',-61,-55,-43,-78,-28,-81,34,-81,49,-75,21,-77,-30,-77,-44,-72);
  poly(ink,-58,-53,-40,-74,40,-74,58,-53);
  poly(shade,-53,-56,-38,-72,24,-72,5,-56);
  poly(paper+'36',-37,-72,-19,-72,-37,-56,-52,-56);
  for(let i=0;i<3;i++)line(ink+'a0',1,-45-i*4,-68+i*5,45+i*4,-68+i*5);
  poly('#0a0a255a',-80,-44,-62,-52,62,-52,80,-44,80,-20,65,-12,-70,-12);
  poly(tire,-76,-40,76,-40,72,-24,-72,-24);
  box(-80,-47,160,3,body);
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   poly(body,59,-56,71,-61,83,-60,81,-55,65,-53);
   poly(ink,68,-9,82,-19,80,-10,62,-5,42,-5,39,-9);
   if(hero)glow(51,-33,31,'#ff334e');
   for(let i=0;i<3;i++)box(31+i*14,-37,11,9,'#ff425a');
   box(31,-37,39,2,'#ffe3a3');
   disc(53,-11,7,tire);disc(53,-11,4,shade);
   c.restore();
  }
  box(-19,-30,38,12,paper);box(-16,-27,32,2,ink);box(-14,-22,28,1,ink);
  poly(tire,-41,-11,41,-11,33,-3,-33,-3);
  if(hero){
   box(-63,-54,5,9,tire);box(58,-54,5,9,tire);box(-80,-59,160,6,tire);box(-80,-60,160,2,body);
   box(-7,-81,14,4,paper);box(-9,-52,18,4,paper);
  }
  c.restore();
 }
 function gem(x,y,scale,time){
  const layer=sprite('gem',64,64,()=>paintGem(32,32,1,0));
  c.drawImage(layer,x-32*scale,y-32*scale+sin(time*4+x)*3,64*scale,64*scale);
 }
 function paintGem(x,y,scale,time){
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(!low)glow(0,0,30,mint);
  poly(mint,0,-17,12,-3,0,18,-12,-3);
  poly(paper,0,-17,1,-3,-12,-3);
  poly(shade+'82',1,-3,12,-3,0,18);
  line(paper+'ea',1.3,-11,-3,0,17,12,-3);
  c.restore();
 }
 function road(s){
  const t=s.distance;
  const turn=sin(t*.006+config.levels[s.level-1].seed*.03)*.75+sin(t*.012+s.level)*.3;
  const center=u=>480+turn*185*(1-u)**2;
  const y=u=>239+301*u;
  const w=u=>21+417*u;
  const strip=(a,b,l,r,color)=>poly(color,center(a)+w(a)*l,y(a),center(a)+w(a)*r,y(a),center(b)+w(b)*r,y(b)+1,center(b)+w(b)*l,y(b)+1);
  // One quadratic band per continuous surface, instead of one path per scanline.
  function band(left,right,color,top=0,bottom=0){
   c.fillStyle=color;c.beginPath();
   c.moveTo(center(0)+21*left,239);
   c.quadraticCurveTo(480+229.5*left,(239+540-top)/2,480+438*left,540-top);
   c.lineTo(480+438*right,540-bottom);
   c.quadraticCurveTo(480+229.5*right,(239+540-bottom)/2,center(0)+21*right,239);
   c.closePath();c.fill();
  }
  band(-1.24,1.24,ink);
  band(-1,1,'#292942');
  band(-.23,.23,'#f58a8c0b');
  band(-.81,-.27,shade+'1a');band(.27,.81,shade+'1a');
  for(const side of [-1,1]){
   band(side*.93,side*.944,sun);
   band(side*.997,side*1.06,hot);
  }
  for(let i=0;i<(low?10:19);i++){
   const d=i*2-(t*.085)%2;
   const u=1/(1+Math.max(0,d)*.29),v=1/(1+Math.max(0,d+1)*.29);
   if(u<=v)continue;
   for(const side of [-1,1]){
    strip(v,u,side*.997,side*1.06,paper);
    strip(v,u,side*.26,side*.28,paper+'bd');
   }
  }
  for(let i=low?11:20;i>=0;i--){
   const z=(i+1-(t/20)%1)*20;
   const u=1/(1+z*.045),x=center(u),v=y(u);
   for(const a of [-1,1]){
    const base=x+w(u)*a*1.13;
    box(base-4*u,v-33*u,8*u,33*u,ink);
    box(base-6*u,v-35*u,12*u,7*u,mint);
    const index=i+Math.floor(t/20);
    if(index%4===0){
     const px=x+w(u)*a*1.18;
     line(ink,Math.max(1,7*u),px,v,px,v-259*u,px-a*66*u,v-278*u);
     line(sun,Math.max(1,5*u),px-a*66*u,v-278*u,px-a*26*u,v-266*u);
     glow(px-a*50*u,v-274*u,26*u,sun);
    }else if(index%3===1){
     const palmTree=sprite('palm'+a,190,212,()=>palm(95,210,1,-a));
     const q=1.48*u;
     c.drawImage(palmTree,x+w(u)*a*1.19-95*q,v-210*q,190*q,212*q);
    }
   }
  }
  for(const side of [-1,1]){
   band(side*1.136,side*1.136,shade,16,26);
   band(side*1.136,side*1.136,mint,27,30);
  }
  const remaining=s.target-t;
  if(remaining<190&&remaining>0){
   const u=.71/(1+remaining*.034),x=center(u),v=y(u);
   box(x-w(u),v-u*205,w(u)*2,u*28,ink);
   for(let i=0;i<28;i++)box(x-w(u)+i*w(u)/14,v-u*205+(i%2)*14*u,w(u)/14,u*14,paper);
   for(const a of [-1,1])box(x+a*w(u)-5*u,v-205*u,10*u,205*u,ink);
  }
  for(let i=s.traffic.length-1;i>=0;i--){
   const o=s.traffic[i];
   if(o.used||o.z< -9)continue;
   const u=.71/(1+o.z*.04),x=center(u)+o.x*w(u),v=y(u);
   if(o.crystal)gem(x,v-u*39,u*2,s.clock);
   else car(x,v,u*1.1,[mint,sun,'#b181fc',paper][o.color],0);
  }
  const px=center(.71)+s.player.x*w(.71);
  if(s.boost){
   for(const a of [-1,1]){
    poly(mint+'b0',px+a*50-7,439,px+a*50+8,438,px+a*72,547);
    line(paper,3,px+a*50,439,px+a*58,477+sin(t)*17);
   }
  }
  car(px,453,1.06,config.skin,s.player.vx*.036,true);
  if(s.shield)line(mint,4,px-91,456,px,467,px+91,456);
 }
 function traveler(p,platform,s){
  const stride=sin(p.pose),x=p.x,y=p.y+(platform?0:14);
  c.save();c.translate(x,y);c.scale(p.dir,1);
  if(s.hit&&Math.floor(s.hit*14)%2)c.globalAlpha=.45;
  if(s.boost||s.shield){
   glow(0,-24,48,mint);
   c.strokeStyle=mint;c.lineWidth=1.8;c.beginPath();c.arc(0,-24,33,0,2*PI);c.stroke();
  }
  const dy=platform&&!p.ground?4:0;
  for(const a of [-1,1]){
   const px=a*(4+stride*6);
   line(ink,7,a*4,-16,px,-7,px+2,-2-dy);
   box(px-2,-6-dy,9,5,paper);
  }
  const flap=sin(s.clock*8)*4;
  poly(config.skin,-7,-29,-20,-26,-34,-30+flap,-28,-23+flap,-39,-20+flap,-22,-18,-5,-23);
  poly(shade,-8,-30,8,-30,12,-11,-12,-11);
  box(-6,-25,12,10,mint);box(-2,-22,4,7,paper);
  line(ink,6,4,-24,5-stride*9,-15);
  disc(6-stride*9,-15,4,sun);
  disc(0,-37,15,ink);disc(1,-38,14,paper);
  poly(config.skin,-13,-39,-8,-50,6,-51,9,-46,-3,-44);
  disc(6,-37,10,ink);box(1,-39,15,6,ink);
  box(6,-41,7,3,mint);disc(12,-38,1,paper);
  box(-10,-28,20,5,config.skin);
  c.restore();
 }
 function drone(g,t){
  const layer=sprite('drone',50,50,()=>paintDrone({x:25,y:25,offset:0},0));
  c.drawImage(layer,g.x-25,g.y-25+sin(t*4+g.offset)*2,50,50);
 }
 function paintDrone(g,t){
  const x=g.x,y=g.y+sin(t*4+g.offset)*2;
  glow(x,y,23,'#ff4657');
  for(const a of [-1,1]){
   poly(ink,x+a*6,y,x+a*20,y-12,x+a*16,y+3,x+a*8,y+7);
   box(x+a*15-4,y-8,7,3,'#fb5e62');
  }
  disc(x,y,13,ink);disc(x,y,9,'#d8365f');disc(x,y,5,sun);disc(x,y,2,paper);
 }
 function terrain(s,platform){
  if(platform){
   for(let i=-1;i<12;i++){
    const x=i*110-(s.camera*.36)%110;
    pine(x,473+sin(i)*60,132+sin(i*2)*69,ink+'88');
   }
   c.translate(-s.camera,0);
   for(const b of s.blocks){
    if(b.x+b.w<s.camera||b.x>s.camera+960)continue;
    const {x,y,w}=b;
    poly(ink,x,y,x+w,y,x+w-1,y+33,x+w-16,y+42,x+w*.75,y+88,x+w*.63,y+76,x+w*.42,y+123,x+17,y+56,x,y+35);
    poly(shade,x+1,y+5,x+w*.4,y+9,x+18,y+54,x,y+26);
    poly(shade+'96',x+w*.5,y+35,x+w*.85,y+20,x+w*.7,y+69);
    for(let j=3;j<w-9;j+=13){
     const h=6+7*(1+sin(j+x));
     box(x+j,y-4,4,h,mint+'77');
     line(mint,1,x+j,y,x+j-3,y-h*.54);
    }
    box(x,y,w,6,mint);box(x,y+6,w,4,shade);box(x,y,w,2,paper);
   }
  }else{
   const floor=sprite('floor',960,540,()=>{
   box(26,71,908,428,ink);
   box(32,76,896,416,gradient(76,416,shade,ink));
   for(let i=0;i<14;i++)for(let j=0;j<7;j++){
    const x=32+i*64,y=76+j*59;
    box(x+1,y+2,62,56,(i+j)%2?ink+'47':ink+'25');
    if((i+j*3)%5===0)box(x+5,y+4,10,1,mint+'4d');
    if((i*j)%7===3)line(ink+'9f',2,x+1,y+32,x+12,y+27,x+15,y+39,x+32,y+36);
   }
   line(mint+'aa',2,34,488,34,78,926,78,926,488,34,488);
   for(let j=0;j<2;j++)for(let i=0;i<16;i++){
    const x=32+j*893,y=78+i*27;
    box(x-9,y-6,19,22,ink);box(x-5,y-4,10,3,i%3?shade:mint);
   }
   for(const {x,y,w,h} of s.blocks){
    box(x+6,y+8,w,h,ink+'8a');box(x,y-9,w,h+9,ink);
    box(x,y-10,w,h,shade);box(x+4,y-6,w-8,h-8,ink+'aa');
    line(mint+'aa',3,x,y+3,x,y-10,x+15,y-10);
    line(hot,3,x+w-15,y+h-10,x+w,y+h-10,x+w,y+h-22);
   }
   });
   c.drawImage(floor,0,0,960,540);
  }
  if(s.kind!=='sobrevivencia'){
   const {x,y}=s.portal,open=!s.crystals.length;
   if(open)glow(x,y,63,mint);
   c.save();c.translate(x,y);c.scale(.68,1);
   disc(0,0,35,ink);disc(0,0,31,open?mint:shade);disc(0,0,27,ink);
   for(let i=0;i<7;i++){
    const a=i*PI*2/7+s.clock;
    disc(cos(a)*30,sin(a)*30,2.6,open?paper:hot);
   }
   if(open)poly(mint,-7,-14,12,0,-7,14);
   else{disc(0,-5,8,hot);disc(0,-4,5,ink);box(-10,-4,20,15,hot);}
   c.restore();
  }
  for(const o of s.crystals)if(o.x>=s.camera-35&&o.x<=s.camera+995)gem(o.x,o.y,1,s.clock);
  for(const g of s.guards)if(g.x>=s.camera-24&&g.x<=s.camera+984)drone(g,s.clock);
  traveler(s.player,platform,s);
 }
 function frame(s){
  if(painted!==s.level)backdrop(s.level);
  c.setTransform(1,0,0,1,0,0);c.drawImage(sky,0,0);
  c.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  c.save();
  if(s.kind==='corrida')road(s);else terrain(s,s.kind==='plataforma');
  for(const e of s.bursts){
   const h=e.age/.38;
   for(let j=0;j<(low?6:12);j++){
    const a=j*2.4,r=(35+12*sin(j))*h;
    box(e.x+r*sin(a),e.y+r*cos(a)+h*h*12,6*(1-h),6*(1-h),e.color==='good'?mint:hot);
   }
  }
  c.restore();
  if(s.hit>1.3)box(0,0,960,540,'#f8455429');
  const theme=config.levels[s.level-1].theme;
  const weather=config.weather==='tema'?(theme==='glacial'?'neve':theme==='floresta'?'folhas':'limpo'):config.weather;
  if(weather==='limpo')return;
  const amount=low?18:58;
  if(weather==='chuva'){
   c.beginPath();c.lineWidth=1.3;c.strokeStyle=paper+'70';
   for(let i=0;i<amount;i++){
    const x=(i*311.4+960-((s.clock*160)%960))%960,y=(i*151+s.clock*(445+15*(i%7)))%555;
    c.moveTo(x,y);c.lineTo(x-5,y+16);
   }
   c.stroke();
  }else{
   const snow=weather==='neve';
   c.fillStyle=snow?paper+'b6':mint+'6a';
   for(let i=0;i<amount;i++){
    const x=(i*151+s.clock*19+sin(s.clock+i)*17+960)%960;
    const y=snow?(i*167+s.clock*(27+7*(i%6)))%540:270+sin(i*13+s.clock*.34)*190;
    c.fillRect(x,y,i%3+1,snow?2:1.5);
   }
  }
 }
 return frame;
}
