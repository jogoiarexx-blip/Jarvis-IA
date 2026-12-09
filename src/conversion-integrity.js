// CP38: format-specific postconditions; no general semantic equivalence claim.
import {readPDF,readWord,asText} from './office-readers.js';
import {escapeHTML} from './document-converters.js';
import {parseCSV,readXLSX,csvText} from './spreadsheets.js';
import {readPPTX,fromText,outlineText} from './presentations.js';
import {dimensions} from './image-processing.js';
import {decodeAudio} from './audio-processing.js';
import {parseGLB} from './models-3d.js';
const MAX=32*1024*1024;
const DOCS=['text','pdf','docx'],IMAGES=['png','jpeg','webp','gif','bmp'],AUDIO=['wav','mp3','ogg','flac','aac'];
const fail=s=>{throw Error('Integridade CP38: '+s);};
const check=(ok,s)=>{if(!ok)fail(s);};
const normalized=s=>s.replace(/\r\n?/g,'\n').normalize('NFC');
const spaced=s=>normalized(s).replace(/\s+/gu,' ').trim();
export function compareText(a,b,{whitespace=false}={}){
 if(typeof a!=='string'||typeof b!=='string')fail('texto inválido');
 const x=whitespace?spaced(a):normalized(a),y=whitespace?spaced(b):normalized(b);
 check(x===y,'conteúdo textual divergente ('+x.length+' → '+y.length+' caracteres normalizados)');
 return {check:'texto comparado',characters:x.length,whitespaceNormalized:whitespace};
}
export function compareCells(a,b){
 check(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length,'quantidade de linhas divergente');
 let cells=0;
 for(let r=0;r<a.length;r++){check(Array.isArray(a[r])&&Array.isArray(b[r])&&a[r].length===b[r].length,'colunas divergentes na linha '+(r+1));
 for(let c=0;c<a[r].length;c++){cells++;check(normalized(a[r][c])===normalized(b[r][c]),'valor divergente na célula linha '+(r+1)+', coluna '+(c+1));}}
 return {check:'células comparadas',rows:a.length,cells};
}
export function wavInfo(bytes){
 check(bytes instanceof Uint8Array&&bytes.length>=44,'WAV incompleto');
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),s=(p,n)=>String.fromCharCode(...bytes.subarray(p,p+n));
 check(s(0,4)==='RIFF'&&s(8,4)==='WAVE'&&v.getUint32(4,true)===bytes.length-8,'RIFF ou tamanho inválido');
 let fmt=null,data=null;
 for(let p=12;p<bytes.length;){check(p+8<=bytes.length,'chunk WAV incompleto');const id=s(p,4),n=v.getUint32(p+4,true),a=p+8;check(a+n+(n%2)<=bytes.length,'chunk WAV truncado');
 if(id==='fmt '){check(!fmt&&n>=16,'fmt inválido');fmt={format:v.getUint16(a,true),channels:v.getUint16(a+2,true),rate:v.getUint32(a+4,true),byteRate:v.getUint32(a+8,true),align:v.getUint16(a+12,true),bits:v.getUint16(a+14,true)};}
 if(id==='data'){check(data===null,'data duplicado');data=n;}p=a+n+n%2;}
 check(fmt&&data!==null&&fmt.format===1&&fmt.bits===16&&fmt.channels>=1&&fmt.channels<=8&&fmt.rate>=8000&&fmt.rate<=192000&&fmt.align===fmt.channels*2&&fmt.byteRate===fmt.rate*fmt.align&&data>0&&data%fmt.align===0,'PCM16 ou alinhamento inválido');
 return {...fmt,frames:data/fmt.align,duration:data/fmt.byteRate};
}
export function compareAudio(source,output){
 check(source.channels===output.channels,'quantidade de canais divergente');
 check(source.rate===output.rate,'taxa de amostragem divergente');
 check(source.frames===output.frames,'quantidade de amostras divergente');
 return {check:'estrutura PCM16, canais e amostras',...output};
}
export function compareImage(source,output,max=2048){
 const [w,h]=dimensions(source.width,source.height,max);dimensions(output.width,output.height);
 check(output.width===w&&output.height===h,'dimensões de imagem divergentes');
 return {check:'decodificação e dimensões',width:w,height:h,sourceWidth:source.width,sourceHeight:source.height};
}
function equalBytes(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
function modelData(bytes,type){
 let j,bin;if(type==='glb'){const p=parseGLB(bytes);j=p.json;bin=p.bin;}else{j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
 const buffers=j.buffers??[];check(buffers.length<=1,'modelo com múltiplos buffers');
 let data=new Uint8Array(0);if(buffers.length){const b=buffers[0];if(type==='gltf'){const m=/^data:application\/(?:octet-stream|gltf-buffer);base64,([A-Za-z0-9+/]*={0,2})$/i.exec(b.uri??'');check(m,'buffer não embutido');data=Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0));delete b.uri;}
 else{check(bin&&b.uri===undefined&&bin.length>=b.byteLength&&bin.length-b.byteLength<=3,'BIN inválido');data=bin.subarray(0,b.byteLength);}
 check(data.length===b.byteLength,'tamanho de buffer divergente');}else check(!bin,'BIN sem buffer');
 return {j,data};
}
export function compareModels(a,from,b,to){const x=modelData(a,from),y=modelData(b,to);
 check(JSON.stringify(x.j)===JSON.stringify(y.j),'JSON do modelo alterado');
 check(equalBytes(x.data,y.data),'bytes de geometria ou recursos embutidos alterados');
 return {check:'JSON e bytes do buffer comparados',bufferBytes:x.data.length};}
async function readText(f){check(f.size<=MAX,'arquivo acima do limite');return new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());}
async function inputDoc(file,from){if(from==='text')return readText(file);const d=from==='pdf'?await readPDF(file):await readWord(file);if(d.pages?.some(p=>!p.text))fail('PDF com página sem texto');return asText(d);}
async function outputDoc(blob,to,expected){
 if(to==='txt')return compareText(expected,await readText(blob));
 if(to==='html'){const s=await readText(blob),body='<pre style="white-space:pre-wrap">'+escapeHTML(expected)+'</pre>';check(s==='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Documento JARVIS</title><body>'+body+'</body></html>','HTML gerado não corresponde ao conteúdo escapado');return {check:'HTML escapado comparado',characters:expected.length};}
 if(to==='docx')return compareText(expected,asText(await readWord(blob)),{whitespace:true});
 if(to==='pdf'){const d=await readPDF(blob);return compareText(expected,d.pages.map(p=>p.text).join('\n'),{whitespace:true});}
 fail('destino textual sem verificador');
}
async function bitmapSize(f){const b=await createImageBitmap(f);try{return {width:b.width,height:b.height};}finally{b.close();}}
export async function verifyConversion(file,from,blob,to,{delimiter=';',maxImage=2048,bridgeTitle}={}){
 check(file&&blob&&file.size>0&&file.size<=MAX&&blob.size>0&&blob.size<=MAX,'tamanho fora dos limites');
 let result,warnings=[];
 if(DOCS.includes(from)&&['txt','html','docx','pdf'].includes(to)){result=await outputDoc(blob,to,await inputDoc(file,from));if(from!=='text'||to==='pdf'||to==='docx')warnings.push('Layout, imagens e metadados não comparados; espaços podem ser normalizados.');}
 else if(IMAGES.includes(from)){result=compareImage(await bitmapSize(file),await bitmapSize(blob),maxImage);warnings.push('Dimensões verificadas, não qualidade de pixels, transparência, animação ou metadados.');}
 else if(AUDIO.includes(from)&&to==='wav'){const {channels,rate}=await decodeAudio(file);result=compareAudio({channels:channels.length,rate,frames:channels[0].length},wavInfo(new Uint8Array(await blob.arrayBuffer())));warnings.push('Não compara fidelidade das amostras; áudio reamostrado e quantizado.');}
 else if(from==='csv'&&to==='xlsx'){const expected=parseCSV(await readText(file),delimiter).map(r=>r.map(v=>v.startsWith('=')?"'"+v:v)),actual=await readXLSX(blob);check(actual.sheets.length===1,'quantidade de abas divergente');result=compareCells(expected,actual.sheets[0].rows);warnings.push('Formatação e fórmulas ativas não preservadas.');}
 else if(from==='xlsx'&&to==='csv'){const a=await readXLSX(file);const expected=parseCSV(csvText(a.sheets[0].rows,delimiter,{safe:true}),delimiter);result=compareCells(expected,parseCSV(await readText(blob),delimiter));if(a.sheets.length>1)warnings.push('Somente primeira aba exportada: '+(a.sheets.length-1)+' omitidas conforme rota.');warnings.push('Fórmulas importadas como valores em cache e proteção CSV aplicada.');}
 else if(from==='pptx'&&to==='txt'){const a=await readPPTX(file);check(!a.truncated,'slides truncados');result=compareText(outlineText(a.slides),await readText(blob));warnings.push('Somente roteiro textual, sem layout.');}
 else if(DOCS.includes(from)&&to==='pptx'){const a=await readPPTX(blob);check(!a.truncated,'slides truncados');const title=from==='text'?file.name:bridgeTitle;check(typeof title==='string'&&title.length>0,'título intermediário não informado');result=compareText(outlineText(fromText(title,await inputDoc(file,from))),outlineText(a.slides),{whitespace:true});warnings.push('Apenas texto dos slides comparado.');}
 else if(['glb','gltf'].includes(from)&&['glb','gltf'].includes(to))result=compareModels(new Uint8Array(await file.arrayBuffer()),from,new Uint8Array(await blob.arrayBuffer()),to);
 else fail('rota sem verificador de conteúdo');
 return {status:'verified',...result,warnings};
}
// A bounded correction controller, only authorized alternatives, no silent format change.
export async function tryStrategies(strategies,run,{allowFallback=false,signal}={}){
 if(!Array.isArray(strategies)||!strategies.length||strategies.length>2||new Set(strategies).size!==strategies.length)throw Error('Estratégias inválidas');
 const attempts=[];
 for(const id of (allowFallback?strategies:strategies.slice(0,1))){
 if(signal?.aborted)return {ok:false,cancelled:true,attempts};
 try{const result=await run(id);if(signal?.aborted)return {ok:false,cancelled:true,attempts};if(!result||result.integrity?.status!=='verified')fail('verificação ausente');attempts.push({id,ok:true});return {ok:true,result,attempts};}
 catch(e){if(signal?.aborted)return {ok:false,cancelled:true,attempts};attempts.push({id,ok:false,error:String(e?.message||e).slice(0,300)});}
 }
 return {ok:false,attempts};
}
