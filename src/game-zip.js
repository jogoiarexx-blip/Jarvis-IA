// Classic single-disk ZIP. Decode only bounded, regular entries into local files.
// Reuse the archive policy and stored ZIP writer; no remote library or project code.
import {inspectEntries,LIMITS,safePath} from './archives.js';
import {zipGeneratedFiles,crc32} from './java-game-generator.js';
import {validateFixes} from './game-fixes.js';

const bad=()=>{throw Error('Estrutura ZIP inválida. Use um ZIP comum, sem senha, em um único volume.');};
const stop=signal=>{if(signal?.aborted)throw Error('Importação cancelada.');};
const decode=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
function pathKey(path){
 const p=safePath(path);
 if(p.split('/').some(s=>/[. ]$|[<>?"*|\u202a-\u202e\u2066-\u2069]|^(?:con|nul|aux|prn|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s)))throw Error('Nome de pasta ou arquivo incompatível.');
 return p.normalize('NFC').toLowerCase();
}
function directory(raw){
 const view=new DataView(raw.buffer,raw.byteOffset,raw.length);
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 let end=raw.length-22;
 while(end>=Math.max(0,raw.length-65557)&&(u32(end)!==0x06054b50||end+22+u16(end+20)!==raw.length))end--;
 if(end<Math.max(0,raw.length-65557)||u32(end+4)!==0||u16(end+8)!==u16(end+10))bad();
 const count=u16(end+10),start=u32(end+16);
 if(count>LIMITS.entries||start+u32(end+12)!==end)bad();
 let pos=start;
 const rows=[],seen=new Set();
 for(let i=0;i<count;i++){
  if(pos+46>end||u32(pos)!==0x02014b50||u16(pos+34))bad();
  const flags=u16(pos+8),method=u16(pos+10),crc=u32(pos+16),compressedSize=u32(pos+20),uncompressedSize=u32(pos+24);
  const size=u16(pos+28),next=pos+46+size+u16(pos+30)+u16(pos+32),local=u32(pos+42);
  if(next>end||!size||size>1024||local+30>start||u32(local)!==0x04034b50)bad();
  if(flags&~0x080e||![0,8].includes(method))throw Error('O ZIP deve usar Store ou Deflate, sem criptografia.');
  const data=local+30+size+u16(local+28);
  if(data+compressedSize>start||u16(local+6)!==flags||u16(local+8)!==method||u16(local+26)!==size)bad();
  if(!(flags&8)&&(u32(local+14)!==crc||u32(local+18)!==compressedSize||u32(local+22)!==uncompressedSize))bad();
  const bytes=raw.subarray(pos+46,pos+46+size);
  if(bytes.some((b,j)=>b!==raw[local+30+j]))bad();
  let filename;
  try{filename=decode.decode(bytes);}catch{throw Error('Recrie o ZIP usando nomes UTF-8.');}
  const key=pathKey(filename);
  if(seen.has(key))throw Error('Caminhos duplicados ou com diferença apenas de caixa.');
  seen.add(key);
  const externalFileAttributes=u32(pos+38),directory=filename.endsWith('/');
  if(directory&&(uncompressedSize||crc))bad();
  if(method===0&&uncompressedSize!==compressedSize)bad();
  rows.push({filename,externalFileAttributes,directory,uncompressedSize,compressedSize,method,data,crc,local});
  pos=next;
 }
 if(pos!==end)bad();
 const info=inspectEntries(rows);
 if(!info.files.length)throw Error('ZIP sem arquivos.');
 if(info.total>LIMITS.createTotal)throw Error('O projeto deve ter até 64 MiB descompactados.');
 if(info.blocked)throw Error('Entrada acima de 16 MiB ou com compressão extrema.');
 const paths=new Set(info.files.map(f=>pathKey(f.path)));
 let last=0;
 for(const r of [...rows].sort((a,b)=>a.local-b.local)){
  if(r.local<last)bad();
  last=r.data+r.compressedSize;
  const parts=pathKey(r.filename).split('/');
  while(parts.length>1){parts.pop();if(paths.has(parts.join('/')))bad();}
 }
 return rows;
}
async function unpack(raw,r,signal){
 const bytes=raw.subarray(r.data,r.data+r.compressedSize);
 if(!r.method)return bytes;
 if(typeof DecompressionStream!=='function')throw Error('Este navegador precisa de um ZIP sem compressão.');
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 const data=new Uint8Array(r.uncompressedSize);
 let pos=0;
 try{
  for(;;){
   stop(signal);
   const {value,done}=await reader.read();
   if(done)break;
   if(pos+value.length>data.length)bad();
   data.set(value,pos);pos+=value.length;
  }
 }catch(err){await reader.cancel().catch(()=>{});throw err;}
 if(pos!==data.length)bad();
 return data;
}
export async function openGameZip(blob,{signal,onProgress=()=>{}}={}){
 if(!blob||blob.size<22||blob.size>LIMITS.archive)throw Error('Selecione um ZIP válido de até 128 MiB.');
 stop(signal);
 const raw=new Uint8Array(await blob.arrayBuffer());
 stop(signal);
 const rows=directory(raw),files=[],dirs=[];
 for(let i=0;i<rows.length;i++){
  stop(signal);
  const r=rows[i],bytes=await unpack(raw,r,signal);
  if(crc32(bytes)!==r.crc)throw Error('Falha de integridade em '+r.filename);
  if(r.directory)dirs.push(r.filename);
  else{
   const file=new File([bytes],r.filename.split('/').at(-1));
   Object.defineProperty(file,'webkitRelativePath',{value:r.filename});
   files.push(file);
  }
  if((i+1)%16===0||i===rows.length-1){
   onProgress(i+1,rows.length);
   await new Promise(resolve=>setTimeout(resolve,0));
  }
 }
 stop(signal);
 return {files,dirs};
}

export async function rebuildGameZip(project,sources,edits,reviewed,approved,check=()=>{}){
 if(approved!==true)throw Error('Aprove as alterações antes de exportar.');
 const changes=validateFixes(sources,edits);
 const keys=Object.keys(changes);
 if(!reviewed||keys.length!==Object.keys(reviewed).length||keys.some(k=>changes[k]!==reviewed[k]))throw Error('Valide a seleção atual.');
 return packProject(project,changes,[],check,sources);
}

export async function packProject(project,changes,added=[],check=()=>{},sources=null){
 const keys=Object.keys(changes);
 const items=Object.create(null),utf8=new TextEncoder();
 for(const dir of project.dirs)items[dir]=new Uint8Array();
 let replaced=0,total=0;
 for(const file of project.files){
  check();
  const path=file.webkitRelativePath;
  let bytes=new Uint8Array(await file.arrayBuffer());
  if(Object.hasOwn(changes,path)){
   if(sources&&decode.decode(bytes)!==sources.find(s=>s.path===path)?.text)throw Error('O original mudou. Analise novamente.');
   bytes=utf8.encode(changes[path]);replaced++;
  }
  total+=bytes.length;
  if(total>LIMITS.createTotal)throw Error('A cópia ultrapassa 64 MiB descompactados.');
  items[path]=bytes;
 }
 for(const path of added){
  pathKey(path);
  if(Object.hasOwn(items,path)||!Object.hasOwn(changes,path))bad();
  items[path]=utf8.encode(changes[path]);
  total+=items[path].length;replaced++;
 }
 if(total>LIMITS.createTotal||Object.keys(items).length>LIMITS.entries)throw Error('O projeto com os novos módulos excede o limite de tamanho ou entradas.');
 if(replaced!==keys.length)throw Error('Fonte ausente na cópia.');
 check();
 const blob=zipGeneratedFiles(items);
 const result=await openGameZip(blob,{onProgress:check});
 if(result.files.length!==project.files.length+added.length||result.dirs.length!==project.dirs.length)bad();
 for(const f of result.files){
  check();
  const expected=items[f.webkitRelativePath],bytes=new Uint8Array(await f.arrayBuffer());
  if(!expected||expected.length!==bytes.length||bytes.some((x,i)=>x!==expected[i]))bad();
 }
 for(const path of result.dirs)if(!Object.hasOwn(items,path))bad();
 check();
 return blob;
}
