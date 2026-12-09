// CP26: local PCM signal processing, no AI models or external services.
export const audioFormats=['wav','mp3','ogg','flac','aac'];
const MAX_SAMPLES=16000000, RATE=24000;
function validate(channels,rate){
 if(!Array.isArray(channels)||channels.length<1||channels.length>8||!Number.isInteger(rate)||rate<8000||rate>192000)throw Error('Formato PCM inválido');
 const n=channels[0]?.length;
 if(!Number.isSafeInteger(n)||n<1||n*channels.length>MAX_SAMPLES||n/rate>600||channels.some(c=>!(c instanceof Float32Array)||c.length!==n))throw Error('Áudio excede limites ou é inválido');
 return n;
}
function sample(x){if(!Number.isFinite(x))throw Error('Amostra inválida');return Math.max(-1,Math.min(1,x));}
export function dominantFrequency(channels,rate,start=0,end=channels[0].length){
 // Radix-2 FFT of a window around the loudest sampled location, Hann window.
 const n=2048;if(end-start<64)return null;
 let best=start,peak=0;const stride=Math.max(1,Math.floor((end-start)/8192));
 for(let i=start;i<end;i+=stride){const v=Math.abs(channels[0][i]);if(v>peak){peak=v;best=i;}}
 if(peak<.001)return null;
 const offset=Math.max(start,Math.min(end-n,best-n/2)),re=new Float64Array(n),im=new Float64Array(n);
 let avg=0,m=Math.min(n,end-offset);for(let i=0;i<m;i++)avg+=channels[0][offset+i];avg/=m;
 for(let i=0;i<m;i++)re[i]=(channels[0][offset+i]-avg)*(.5-.5*Math.cos(2*Math.PI*i/(m-1)));
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){const t=re[i];re[i]=re[j];re[j]=t;}}
 for(let len=2;len<=n;len*=2)for(let i=0;i<n;i+=len)for(let j=0;j<len/2;j++){const a=-2*Math.PI*j/len,c=Math.cos(a),s=Math.sin(a),k=i+j,l=k+len/2,x=re[l]*c-im[l]*s,y=re[l]*s+im[l]*c;re[l]=re[k]-x;im[l]=im[k]-y;re[k]+=x;im[k]+=y;}
 let bin=0,power=0;for(let i=1;i<n/2;i++){const p=re[i]**2+im[i]**2;if(p>power){bin=i;power=p;}}
 return power>1e-8?Math.round(bin*rate/n*10)/10:null;
}
export function analyzePCM(channels,rate,{silenceDb=-45}={}){
 const n=validate(channels,rate);if(!Number.isFinite(silenceDb)||silenceDb< -90||silenceDb> -5)throw Error('Limiar inválido');
 const threshold=10**(silenceDb/20),window=Math.max(1,Math.round(rate*.02)),intervals=[],waveform=Array(128).fill(0);let peak=0,sum=0,silent=0,first=null,last=null,open=null;
 for(let a=0;a<n;a+=window){const b=Math.min(n,a+window);let energy=0;for(const c of channels)for(let i=a;i<b;i++){const v=sample(c[i]),abs=Math.abs(v);peak=Math.max(peak,abs);energy+=v*v;const k=Math.min(127,Math.floor(i*128/n));waveform[k]=Math.max(waveform[k],abs);}
 sum+=energy;const quiet=Math.sqrt(energy/((b-a)*channels.length))<threshold;
 if(quiet){silent+=b-a;if(open===null)open=a;}else{if(first===null)first=a;last=b;if(open!==null){if(a-open>=rate*.2&&intervals.length<200)intervals.push([open/rate,a/rate]);open=null;}}
 }
 if(open!==null&&n-open>=rate*.2&&intervals.length<200)intervals.push([open/rate,n/rate]);
 const rms=Math.sqrt(sum/(n*channels.length)),db=v=>v>0?Math.round(20*Math.log10(v)*100)/100:null;
 return {duration:n/rate,sampleRate:rate,channels:channels.length,peak,peakDb:db(peak),rms,rmsDb:db(rms),silenceRatio:silent/n,silenceIntervals:intervals,firstSound:first===null?null:first/rate,lastSound:last===null?null:last/rate,dominantHz:dominantFrequency(channels,rate),waveform};
}
export function processPCM(channels,rate,{start=0,end=0,normalize=false,trimSilence=false,mono=false,silenceDb=-45}={}){
 const n=validate(channels,rate),duration=n/rate;
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<0||start>=duration||(end!==0&&(end<=start||end>duration+1/rate)))throw Error('Intervalo de corte inválido');
 let a=Math.floor(start*rate),b=end===0?n:Math.min(n,Math.ceil(end*rate));
 if(trimSilence){const stats=analyzePCM(channels.map(c=>c.subarray(a,b)),rate,{silenceDb});if(stats.firstSound===null)throw Error('Trecho totalmente silencioso');const base=a;a=base+Math.round(stats.firstSound*rate);b=Math.min(b,base+Math.round(stats.lastSound*rate));}
 if(a>=b)throw Error('Trecho vazio');
 let out=mono?[new Float32Array(b-a)]:channels.map(()=>new Float32Array(b-a)),peak=0;
 for(let j=0;j<out.length;j++)for(let i=a;i<b;i++){let v=0;if(mono){for(const c of channels)v+=sample(c[i]);v/=channels.length;}else v=sample(channels[j][i]);out[j][i-a]=v;peak=Math.max(peak,Math.abs(v));}
 if(normalize&&peak>0){const gain=.95/peak;for(const c of out)for(let i=0;i<c.length;i++)c[i]*=gain;}
 return out;
}
export function encodeWav(channels,rate){
 const n=validate(channels,rate),nc=channels.length,bytes=n*nc*2,buffer=new ArrayBuffer(44+bytes),v=new DataView(buffer);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
 str(0,'RIFF');v.setUint32(4,36+bytes,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,nc,true);v.setUint32(24,rate,true);v.setUint32(28,rate*nc*2,true);v.setUint16(32,nc*2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,bytes,true);
 let p=44;for(let i=0;i<n;i++)for(const c of channels){const x=sample(c[i]);v.setInt16(p,Math.round(x*(x<0?32768:32767)),true);p+=2;}return buffer;
}
export async function decodeAudio(file){
 if(!file||file.size<1||file.size>32*1024*1024)throw Error('Arquivo de áudio inválido ou acima de 32 MiB');
 const C=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;if(!C)throw Error('Web Audio indisponível neste navegador');
 const ctx=new C(1,1,RATE);let decoded;
 try{decoded=await ctx.decodeAudioData(await file.arrayBuffer());}catch{throw Error('Codec inválido ou não suportado pelo navegador');}
 if(decoded.duration>600||decoded.numberOfChannels>8||decoded.length*decoded.numberOfChannels>MAX_SAMPLES)throw Error('Áudio decodificado excede 10 minutos ou 16 milhões de amostras');
 const channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));validate(channels,decoded.sampleRate);return {channels,rate:decoded.sampleRate};
}
export async function processAudio(file,options={}){
 const {channels,rate}=await decodeAudio(file),out=processPCM(channels,rate,options);return {blob:new Blob([encodeWav(out,rate)],{type:'audio/wav'}),stats:analyzePCM(out,rate,options)};
}
export function registerAudioConverters(registry){for(const f of audioFormats)registry.registerConverter(f,'wav',async file=>(await processAudio(file)).blob);}
