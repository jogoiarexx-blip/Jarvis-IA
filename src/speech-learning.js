// CP27: user-trained acoustic template recognition; no external models.
export const SPEECH_KEY='jarvis-speech-v1';
const BANDS=16,FRAMES=24,MAX_TEMPLATES=60,MAX_PER_LABEL=6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function speechSegments(channels,rate){
 if(!Array.isArray(channels)||channels.length<1||channels.length>8||!Number.isInteger(rate)||rate<8000||rate>48000)throw Error('PCM inválido');
 const n=channels[0]?.length;
 if(!Number.isInteger(n)||n<1||n>rate*60||channels.some(c=>!(c instanceof Float32Array)||c.length!==n))throw Error('Use áudio de até 60 segundos');
 const mono=new Float32Array(n);
 for(let i=0;i<n;i++){let v=0;for(const c of channels){if(!Number.isFinite(c[i]))throw Error('PCM inválido');v+=clamp(c[i],-1,1);}mono[i]=v/channels.length;}
 const hop=Math.round(rate*.02),energy=[];let peak=0;
 for(let a=0;a<n;a+=hop){let sum=0,b=Math.min(n,a+hop);for(let i=a;i<b;i++)sum+=mono[i]*mono[i];const e=Math.sqrt(sum/(b-a));energy.push(e);peak=Math.max(peak,e);}
 const threshold=Math.max(.003,peak*.075),segments=[];let start=-1,last=-1;
 function close(){if(start>=0&&last-start+1>=6)segments.push([start*hop,Math.min(n,(last+1)*hop)]);start=-1;last=-1;}
 for(let i=0;i<energy.length;i++)if(energy[i]>=threshold){if(start>=0&&i-last>10)close();if(start<0)start=i;last=i;}
 close();if(segments.length>40)throw Error('Muitos segmentos; divida o áudio');
 return {mono,segments};
}
function spectrum(frame,rate){
 const n=1024,re=new Float64Array(n),im=new Float64Array(n);
 for(let i=0;i<frame.length;i++)re[i]=frame[i]*(.5-.5*Math.cos(2*Math.PI*i/(frame.length-1)));
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){const t=re[i];re[i]=re[j];re[j]=t;}}
 for(let len=2;len<=n;len*=2)for(let j=0;j<len/2;j++){const ang=-2*Math.PI*j/len,c=Math.cos(ang),s=Math.sin(ang);for(let i=j;i<n;i+=len){const k=i+len/2,x=re[k]*c-im[k]*s,y=re[k]*s+im[k]*c;re[k]=re[i]-x;im[k]=im[i]-y;re[i]+=x;im[i]+=y;}}
 const bands=Array(BANDS).fill(0),high=Math.min(7600,rate/2),low=80;
 for(let i=1;i<n/2;i++){const hz=i*rate/n;if(hz<low||hz>=high)continue;const k=clamp(Math.floor(BANDS*Math.log(hz/low)/Math.log(high/low)),0,BANDS-1);bands[k]+=re[i]**2+im[i]**2;}
 const max=Math.max(...bands,1e-12);
 return bands.map(x=>Math.round(Math.log1p(100*x/max)/Math.log(101)*1000)/1000);
}
export function features(mono,rate,a,b){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>mono.length||b<=a||(b-a)/rate>3)throw Error('Cada palavra/comando deve ter até 3 segundos');
 // Resample local windows to 16 kHz; fixed-size log spectral features.
 const rows=[],size=400;
 for(let t=0;t<FRAMES;t++){const center=a+(b-a)*(t+.5)/FRAMES,frame=new Float32Array(size);
 for(let i=0;i<size;i++){const p=center+(i-size/2)*rate/16000;if(p<a||p>=b-1)continue;const k=Math.floor(p),f=p-k;frame[i]=mono[k]*(1-f)+mono[k+1]*f;}
 rows.push(spectrum(frame,16000));}
 return {duration:Math.round((b-a)/rate*1000)/1000,rows};
}
function validFeature(f){if(!f||!Number.isFinite(f.duration)||f.duration<.1||f.duration>3||!Array.isArray(f.rows)||f.rows.length!==FRAMES||f.rows.some(row=>!Array.isArray(row)||row.length!==BANDS||row.some(v=>!Number.isFinite(v)||v<0||v>1)))throw Error('Amostra acústica inválida');return {duration:f.duration,rows:f.rows.map(r=>r.slice())};}
function cleanLabel(label){if(typeof label!=='string')throw Error('Rótulo inválido');const s=label.trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');if(!s||s.length>80||/[\x00-\x1f]/.test(s))throw Error('Rótulo inválido');return s;}
export function validateSpeech(v){
 if(!Array.isArray(v)||v.length>MAX_TEMPLATES)throw Error('Memória acústica inválida');
 const counts=new Map();return v.map(t=>{const label=cleanLabel(t?.label),n=(counts.get(label)||0)+1;counts.set(label,n);if(n>MAX_PER_LABEL)throw Error('Máximo de seis amostras por rótulo');return {label,feature:validFeature(t.feature)};});
}
export function learnSpeech(templates,label,feature){
 const list=validateSpeech(templates),name=cleanLabel(label),f=validFeature(feature);
 if(list.length>=MAX_TEMPLATES)throw Error('Limite de 60 amostras; exclua alguma');
 if(list.filter(t=>t.label===name).length>=MAX_PER_LABEL)throw Error('Limite de seis amostras por palavra');
 return [...list,{label:name,feature:f}];
}
export function distance(a,b){
 let prev=new Float64Array(FRAMES+1).fill(Infinity);prev[0]=0;
 for(let i=1;i<=FRAMES;i++){const curr=new Float64Array(FRAMES+1).fill(Infinity);for(let j=Math.max(1,i-5);j<=Math.min(FRAMES,i+5);j++){let d=0;for(let k=0;k<BANDS;k++)d+=Math.abs(a.rows[i-1][k]-b.rows[j-1][k]);curr[j]=d/BANDS+Math.min(prev[j-1],prev[j]+.025,curr[j-1]+.025);}prev=curr;}
 return prev[FRAMES]/FRAMES+.08*Math.abs(Math.log(a.duration/b.duration));
}
export function recognizeSpeech(feature,templates,{threshold=.17,margin=.025}={}){
 const f=validFeature(feature),list=validateSpeech(templates);if(!list.length)return {label:null,distance:null,margin:null,reason:'sem amostras'};
 const scores=new Map();for(const t of list){const d=distance(f,t.feature);scores.set(t.label,Math.min(scores.get(t.label)??Infinity,d));}
 const ranked=[...scores].sort((a,b)=>a[1]-b[1]),[label,d]=ranked[0],gap=ranked.length>1?ranked[1][1]-d:null;
 return {label:d<=threshold&&(gap===null||gap>=margin)?label:null,distance:d,margin:gap,reason:d>threshold?'distante':gap!==null&&gap<margin?'ambíguo':'compatível'};
}
export function trainClip(channels,rate){const {mono,segments}=speechSegments(channels,rate);if(segments.length!==1)throw Error('Use uma única palavra/comando com pausas apenas nas pontas');return features(mono,rate,...segments[0]);}
export function transcribeClip(channels,rate,templates){const {mono,segments}=speechSegments(channels,rate);const list=validateSpeech(templates);return segments.map(([a,b])=>({start:a/rate,end:b/rate,...((b-a)/rate>3?{label:null,distance:null,margin:null,reason:'segmento longo'}:recognizeSpeech(features(mono,rate,a,b),list))}));}
