// CP34: explicit conversion routes, sequential bounded queue, local files.
import {verifyConversion,tryStrategies} from './conversion-integrity.js';
import {identify} from './files.js';
import {generate} from './document-converters.js';
import {readPDF,readWord,asText} from './office-readers.js';
import {processImage,imageFormats} from './image-processing.js';
import {processAudio,audioFormats} from './audio-processing.js';
import {parseCSV,csvText,readXLSX,writeXLSX} from './spreadsheets.js';
import {readPPTX,writePPTX,fromText,outlineText} from './presentations.js';
import {parseGLB,inspectGLTF} from './models-3d.js';
export const HISTORY_KEY='jarvis-conversion-history-v1';
export const LIMIT={file:32*1024*1024,input:128*1024*1024,output:64*1024*1024,count:16};
const ZIP=()=>import('https://cdn.jsdelivr.net/npm/@zip.js/zip.js@2.7.57/+esm');
const DOC=['txt','pdf','docx','html'],IMG=['png','jpeg','webp'];
const routes=[];
function add(from,to,loss,kind){routes.push(Object.freeze({from,to,loss,kind}));}
for(const f of ['text','pdf','docx'])for(const t of DOC)add(f,t,'Conteúdo textual; layout, imagens e metadados podem ser perdidos.','document');
for(const f of imageFormats)for(const t of IMG)add(f,t,'Imagem estática; metadados e animação não preservados; JPEG/WebP podem ter perdas.','image');
for(const f of audioFormats)add(f,'wav','PCM16 a 24 kHz; metadados e resolução original não preservados.','audio');
add('csv','xlsx','Uma aba; valores, sem fórmulas ativas.','sheet');
add('xlsx','csv','Somente primeira aba; valores em cache, sem formatação.','sheet');
add('pptx','txt','Somente texto; limite de linhas por slide, sem layout.','slides');
add('text','pptx','Distribuição determinística de texto; sem resumo generativo.','slides');
add('glb','gltf','Reempacotamento autocontido; geometria e materiais mantidos, sem compressão adicional.','model');
add('gltf','glb','Somente glTF autocontido, até um buffer embutido; sem baixar recursos.','model');
export const ROUTES=Object.freeze(routes);
export function targets(from){return ROUTES.filter(r=>r.from===from);}
export function routeFor(from,to){const r=ROUTES.find(r=>r.from===from&&r.to===to);if(!r)throw Error('Conversão não suportada: '+from+' → '+to);return r;}
export function sourceType(info){if(info.format==='zip'&&['docx','xlsx','pptx'].includes(info.extension))return info.extension;
 if(info.format==='text'&&['csv','gltf'].includes(info.extension))return info.extension;
 return info.format==='zip'?'zip':info.format;}
export async function detectSource(file){if(!file||typeof file.name!=='string'||!Number.isSafeInteger(file.size)||file.size<1||file.size>LIMIT.file)throw Error('Arquivo vazio ou acima de 32 MiB');
 const info=identify(file.name,await file.slice(0,4096).arrayBuffer());if(info.mismatch)throw Error('Extensão divergente da assinatura');return sourceType(info);}
export function outputName(name,to,used=new Set()){const base=String(name).split(/[\\/]/).pop().replace(/\.[^.]*$/,'').replace(/[\x00-\x1f\x7f<>:"|?*]/g,'_').slice(0,100)||'arquivo';let n=base+'.'+to,i=2;while(used.has(n.toLowerCase()))n=base+'-'+i+++'.'+to;used.add(n.toLowerCase());return n;}
function embedded(j){if(!j||j.asset?.version!=='2.0'||(j.buffers??[]).length>1)throw Error('Modelo não autocontido ou com vários buffers');
 for(const im of j.images??[])if(im.uri!==undefined&&!(typeof im.uri==='string'&&/^data:image\/(?:png|jpeg|webp|ktx2);base64,/i.test(im.uri)))throw Error('Imagem externa não permitida');
}
function base64(bytes){const chunks=[];for(let i=0;i<bytes.length;i+=16384)chunks.push(String.fromCharCode(...bytes.subarray(i,i+16384)));return btoa(chunks.join(''));}
export function glbToGLTF(bytes){const {json:j,bin}=parseGLB(bytes);embedded(j);inspectGLTF(j,bin);
 const buffer=j.buffers?.[0];if(buffer){if(buffer.uri!==undefined||!bin)throw Error('Buffer GLB não autocontido');buffer.uri='data:application/octet-stream;base64,'+base64(bin.subarray(0,buffer.byteLength));}
 else if(bin)throw Error('BIN sem buffer');
 return JSON.stringify(j);}
export function gltfToGLB(text){if(typeof text!=='string'||text.length>LIMIT.file)throw Error('glTF acima do limite');
 const j=JSON.parse(text);embedded(j);inspectGLTF(j);let bin=null;
 if(j.buffers?.length){const b=j.buffers[0],m=/^data:application\/(?:octet-stream|gltf-buffer);base64,([A-Za-z0-9+/]*={0,2})$/i.exec(b.uri??'');if(!m)throw Error('Buffer externo ou URI não suportada');
 const s=atob(m[1]);if(s.length!==b.byteLength||s.length>LIMIT.file)throw Error('Tamanho de buffer divergente');bin=Uint8Array.from(s,c=>c.charCodeAt(0));delete b.uri;}
 const data=new TextEncoder().encode(JSON.stringify(j)),aligned=n=>Math.ceil(n/4)*4,jlen=aligned(data.length),blen=bin?aligned(bin.length):0,total=20+jlen+(bin?8+blen:0);
 if(total>LIMIT.file)throw Error('GLB excede limite');const out=new Uint8Array(total),v=new DataView(out.buffer);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,total,true);v.setUint32(12,jlen,true);v.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jlen);out.set(data,20);
 if(bin){const off=20+jlen;v.setUint32(off,blen,true);v.setUint32(off+4,0x004e4942,true);out.set(bin,off+8);}
 parseGLB(out);return out;}
async function readText(file,max=1000000){if(file.size>max)throw Error('Texto acima do limite');return new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());}
async function documentText(file,from){if(from==='text')return readText(file);const d=from==='pdf'?await readPDF(file):await readWord(file);if(d.pages?.some(p=>!p.text))throw Error('PDF contém página sem texto; OCR necessário');return asText(d);}
export async function convertOne(file,from,to,{delimiter=';',maxImage=2048,quality=.85}={}){
 const r=routeFor(from,to);
 if(r.kind==='document')return generate(await documentText(file,from),to);
 if(r.kind==='image')return (await processImage(file,{to,max:maxImage,quality})).blob;
 if(r.kind==='audio')return (await processAudio(file)).blob;
 if(from==='csv'){const rows=parseCSV(await readText(file),delimiter).map(row=>row.map(v=>v.startsWith('=')?"'"+v:v));return writeXLSX(rows,undefined,{literal:true});}
 if(from==='xlsx'){const a=await readXLSX(file);return new Blob(['\uFEFF',csvText(a.sheets[0].rows,delimiter,{safe:true})],{type:'text/csv;charset=utf-8'});}
 if(from==='pptx'){const a=await readPPTX(file);if(a.truncated)throw Error('Slides truncados; exportação automática recusada');return new Blob([outlineText(a.slides)],{type:'text/plain;charset=utf-8'});}
 if(to==='pptx')return writePPTX(fromText(file.name,await readText(file)));
 if(from==='glb')return new Blob([glbToGLTF(new Uint8Array(await file.arrayBuffer()))],{type:'model/gltf+json'});
 if(from==='gltf')return new Blob([gltfToGLB(await readText(file,LIMIT.file))],{type:'model/gltf-binary'});
 throw Error('Rota sem implementação');
}
const zipParts={docx:['[Content_Types].xml','word/document.xml'],xlsx:['[Content_Types].xml','xl/workbook.xml'],pptx:['[Content_Types].xml','ppt/presentation.xml']};
export async function validateConverted(blob,to,load=ZIP){
 if(!blob||!Number.isSafeInteger(blob.size)||blob.size<1||blob.size>LIMIT.file)throw Error('Saída vazia ou acima de 32 MiB');
 const type=identify('saida.'+to,await blob.slice(0,4096).arrayBuffer()).format,expected=zipParts[to]?'zip':['txt','html','csv','gltf'].includes(to)?'text':to;
 if(type!==expected)throw Error('Assinatura de saída divergente');
 if(zipParts[to]){const z=await load(),reader=new z.ZipReader(new z.BlobReader(blob));try{const e=await reader.getEntries();if(e.length>4096||zipParts[to].some(p=>e.filter(x=>x.filename===p&&!x.encrypted).length!==1))throw Error('Estrutura Office inválida');}finally{await reader.close();}return 'assinatura e entradas obrigatórias';}
 if(to==='gltf'){const j=JSON.parse(await blob.text());embedded(j);inspectGLTF(j);return 'JSON e inventário estrutural';}
 if(to==='glb'){const {json,bin}=parseGLB(new Uint8Array(await blob.arrayBuffer()));inspectGLTF(json,bin);return 'cabeçalho, chunks e inventário';}
 if(to==='html'&&!(await blob.text()).startsWith('<!doctype html>'))throw Error('HTML inválido');
 return 'assinatura do formato';
}
export function validateQueue(items){if(!Array.isArray(items)||!items.length||items.length>LIMIT.count)throw Error('Selecione de 1 a 16 arquivos');let total=0;
 for(const x of items){if(!x?.file||typeof x.file.name!=='string'||!Number.isSafeInteger(x.file.size)||x.file.size<1||x.file.size>LIMIT.file||(total+=x.file.size)>LIMIT.input)throw Error('Fila excede limites');routeFor(x.from,x.to);}return items;}
export async function convertBatch(items,{options={},signal,onProgress=()=>{},convert=convertOne,validate=validateConverted,detect=detectSource,verify=convert===convertOne&&validate===validateConverted?verifyConversion:null,allowFallback=false}={}){
 validateQueue(items);const rows=[],used=new Set();let retained=0;
 for(const item of items){if(signal?.aborted)break;const {file,from,to}=item;const row={name:file.name,from,to,inputBytes:file.size,status:'erro',outputBytes:0,validation:'',error:''};
 try{if(await detect(file)!==from)throw Error('Formato de origem mudou ou é incompatível');let blob;if(verify){const strategies=['direct'];if(['pdf','docx'].includes(from)&&to!=='txt'&&routeFor(from,'txt')&&ROUTES.some(r=>r.from==='text'&&r.to===to))strategies.push('text-bridge');const checked=await tryStrategies(strategies,async id=>{let out;if(id==='text-bridge'){const middle=await convert(file,from,'txt',options);await validate(middle,'txt');await verify(file,from,middle,'txt',options);if(signal?.aborted)throw Error('Cancelado');out=await convert(new File([middle],outputName(file.name,'txt'),{type:middle.type}),'text',to,options);}else out=await convert(file,from,to,options);const validation=await validate(out,to),integrity=await verify(file,from,out,to,options);return {blob:out,validation,integrity};},{allowFallback,signal});row.attempts=checked.attempts;if(checked.cancelled)break;if(!checked.ok)throw Error(checked.attempts.map(x=>x.id+': '+x.error).join(' | '));({blob,validation:row.validation,integrity:row.integrity}=checked.result);}else{blob=await convert(file,from,to,options);row.validation=await validate(blob,to);}if(signal?.aborted)break;if(retained+blob.size>LIMIT.output)throw Error('Limite de 64 MiB de resultados em memória');retained+=blob.size;Object.assign(row,{status:'ok',outputBytes:blob.size,outputName:outputName(file.name,to,used),blob});}
 catch(e){row.error=String(e?.message||e).slice(0,300);}
 rows.push(row);onProgress(rows.length,items.length);await new Promise(r=>setTimeout(r,0));}
 return {rows,cancelled:!!signal?.aborted,retained};
}
export function validateConversionHistory(a){if(!Array.isArray(a)||a.length>100)throw Error('Histórico inválido');return a.map(x=>{if(!x||!ROUTES.some(r=>r.from===x.from&&r.to===x.to)||!['ok','erro'].includes(x.status)||!Number.isSafeInteger(x.inputBytes)||x.inputBytes<1||x.inputBytes>LIMIT.file||!Number.isSafeInteger(x.outputBytes)||x.outputBytes<0||x.outputBytes>LIMIT.file||typeof x.at!=='string'||x.at.length>32||!Number.isFinite(Date.parse(x.at)))throw Error('Registro inválido');return {from:x.from,to:x.to,status:x.status,inputBytes:x.inputBytes,outputBytes:x.outputBytes,at:x.at};});}
export function historyRows(rows,at=new Date().toISOString()){return validateConversionHistory(rows.map(({from,to,status,inputBytes,outputBytes})=>({from,to,status,inputBytes,outputBytes,at})));}
