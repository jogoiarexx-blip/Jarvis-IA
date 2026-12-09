// CP28: bounded local video sampling, no pretrained models.
export const videoFormats=['mp4','ebml','avi'];
const MAX_PIXELS=16000000,MAX_DURATION=600,MAX_SAMPLES=24;
export function frameSize(w,h,max=1280){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>MAX_PIXELS||!Number.isInteger(max)||max<1||max>2048)throw Error('Dimensões de vídeo inválidas');
 const scale=Math.min(1,max/Math.max(w,h));return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];
}
export function sampleTimes(duration,count=12){
 if(!Number.isFinite(duration)||duration<=0||duration>MAX_DURATION||!Number.isInteger(count)||count<2||count>MAX_SAMPLES)throw Error('Duração ou quantidade de quadros inválida');
 return Array.from({length:count},(_,i)=>duration*(i+.5)/count);
}
export function frameSignature(rgba,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>320*320||rgba.length!==w*h*4)throw Error('Quadro de análise inválido');
 const rgb=new Uint8Array(w*h*3),hist=new Float64Array(64);let brightness=0;
 for(let i=0,j=0;i<rgba.length;i+=4,j+=3){const r=rgba[i],g=rgba[i+1],b=rgba[i+2];rgb[j]=r;rgb[j+1]=g;rgb[j+2]=b;hist[(r>>6)*16+(g>>6)*4+(b>>6)]++;brightness+=.2126*r+.7152*g+.0722*b;}
 const n=w*h;for(let i=0;i<64;i++)hist[i]/=n;
 return {w,h,rgb,hist,brightness:brightness/n};
}
export function compareFrames(a,b,{sceneThreshold=.45,motionThreshold=.08}={}){
 if(a.w!==b.w||a.h!==b.h||a.rgb.length!==b.rgb.length||a.hist.length!==64||b.hist.length!==64||!Number.isFinite(sceneThreshold)||sceneThreshold<.1||sceneThreshold>1||!Number.isFinite(motionThreshold)||motionThreshold<.01||motionThreshold>1)throw Error('Comparação inválida');
 let diff=0,hist=0;for(let i=0;i<a.rgb.length;i++)diff+=Math.abs(a.rgb[i]-b.rgb[i]);for(let i=0;i<64;i++)hist+=Math.abs(a.hist[i]-b.hist[i]);
 const change=diff/(a.rgb.length*255),distribution=hist/2,sceneScore=.55*change+.45*distribution,scene=sceneScore>=sceneThreshold;
 return {change,distribution,sceneScore,scene,motion:!scene&&change>=motionThreshold};
}
function waitMedia(v,event,action,timeout=7000){
 return new Promise((resolve,reject)=>{
 let timer;const clean=()=>{clearTimeout(timer);v.removeEventListener(event,ok);v.removeEventListener('error',fail);};
 const ok=()=>{clean();resolve();},fail=()=>{clean();reject(Error('Vídeo inválido, codec não suportado ou falha de decodificação'));};
 v.addEventListener(event,ok,{once:true});v.addEventListener('error',fail,{once:true});
 timer=setTimeout(()=>{clean();reject(Error('Tempo limite ao carregar quadro'));},timeout);
 try{action();}catch(e){clean();reject(e);}
 });
}
async function withVideo(file,fn){
 if(!file||!Number.isFinite(file.size)||file.size<1||file.size>32*1024*1024)throw Error('Vídeo inválido ou acima de 32 MiB');
 const v=document.createElement('video'),url=URL.createObjectURL(file);
 v.preload='auto';v.muted=true;v.playsInline=true;
 try{
 await waitMedia(v,'loadedmetadata',()=>{v.src=url;v.load();});
 const {videoWidth:w,videoHeight:h,duration}=v;frameSize(w,h);sampleTimes(duration,2);
 if(v.readyState<2)await waitMedia(v,'loadeddata',()=>{if(v.readyState>=2)v.dispatchEvent(new Event('loadeddata'));});
 return await fn(v,{width:w,height:h,duration,bytes:file.size,mime:file.type||null});
 }finally{v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url);}
}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível');return {c,ctx};}
async function seek(v,t){
 if(!Number.isFinite(t)||t<0||t>=v.duration)throw Error('Tempo fora do vídeo');
 if(v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-t)<.001)return;
 await waitMedia(v,'seeked',()=>{v.currentTime=t;});
 if(v.readyState<2)throw Error('Quadro ainda indisponível');
}
function toBlob(c,type='image/png'){return new Promise((resolve,reject)=>{try{c.toBlob(b=>b&&b.type===type?resolve(b):reject(Error('Falha ao gerar imagem')),type,.86);}catch(e){reject(e);}});}
export async function videoMetadata(file){return withVideo(file,async(_v,m)=>m);}
export async function extractFrame(file,time,{max=1280,crop='full'}={}){
 if(!['full','bottom'].includes(crop))throw Error('Recorte inválido');
 return withVideo(file,async(v,m)=>{await seek(v,time);
 const y=crop==='bottom'?Math.floor(m.height*.65):0,sh=m.height-y,[w,h]=frameSize(m.width,sh,max),{c,ctx}=canvas(w,h);
 ctx.drawImage(v,0,y,m.width,sh,0,0,w,h);return {blob:await toBlob(c),width:w,height:h,time};});
}
export async function analyzeVideo(file,{count=12,sceneThreshold=.45,motionThreshold=.08,onProgress=()=>{},signal}={}){
 return withVideo(file,async(v,m)=>{
 const times=sampleTimes(m.duration,count),[w,h]=frameSize(m.width,m.height,256),{c,ctx}=canvas(w,h);
 const cols=Math.min(4,count),rows=Math.ceil(count/cols),tw=224,th=150,sheet=canvas(cols*tw,rows*th);
 sheet.ctx.fillStyle='#111';sheet.ctx.fillRect(0,0,sheet.c.width,sheet.c.height);
 let previous=null,previousTime=null;const frames=[],scenes=[],motion=[];const deadline=Date.now()+45000;
 for(let i=0;i<times.length;i++){
 if(signal?.aborted)throw Error('Análise cancelada');if(Date.now()>deadline)throw Error('Tempo limite global; reduza a amostragem');
 const t=times[i];await seek(v,t);if(signal?.aborted)throw Error('Análise cancelada');
 ctx.drawImage(v,0,0,w,h);const signature=frameSignature(ctx.getImageData(0,0,w,h).data,w,h);
 const comparison=previous?compareFrames(previous,signature,{sceneThreshold,motionThreshold}):null;
 if(comparison?.scene)scenes.push({from:previousTime,to:t,score:comparison.sceneScore});
 else if(comparison?.motion)motion.push({from:previousTime,to:t,score:comparison.change});
 frames.push({time:t,brightness:signature.brightness,...(comparison||{})});previous=signature;previousTime=t;
 const x=i%cols*tw,y=Math.floor(i/cols)*th,scale=Math.min(tw/w,(th-22)/h),dw=w*scale,dh=h*scale;
 sheet.ctx.drawImage(c,x+(tw-dw)/2,y+(th-22-dh)/2,dw,dh);
 sheet.ctx.fillStyle='#fff';sheet.ctx.font='12px sans-serif';sheet.ctx.fillText(t.toFixed(2)+' s'+(comparison?.scene?' | CENA':comparison?.motion?' | MOV':''),x+8,y+th-7);
 onProgress(i+1,count);await new Promise(resolve=>setTimeout(resolve,0));
 }
 return {metadata:m,frames,scenes,motion,thumbnail:await toBlob(sheet.c,'image/jpeg'),samplingInterval:m.duration/count};
 });
}
