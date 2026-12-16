import {FFmpeg} from '../vendor/ffmpeg/index.js';

const CORE='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd';
export const MUSIC_LIMITS={count:16,file:32*1024*1024,total:128*1024*1024,output:64*1024*1024};
export function validateMusicFiles(files, bitrate){
 if(![64,96,128].includes(Number(bitrate)))throw Error('Qualidade inválida');
 if(!files.length||files.length>MUSIC_LIMITS.count)throw Error('Escolha de 1 a 16 músicas');
 let total=0;for(const f of files){if(!/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(f.name)||!f.size||f.size>MUSIC_LIMITS.file)throw Error('Use arquivos de áudio válidos de até 32 MiB: '+f.name);total+=f.size;}
 if(total>MUSIC_LIMITS.total)throw Error('O lote excede 128 MiB');
}
export function musicName(name,index){return (name.replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,100)||'musica')+'-radio-hits-'+index+'.m4a';}
export async function createMusicEncoder(){
 const ff=new FFmpeg(),urls=[];
 try{
  for(const [name,type] of [['ffmpeg-core.js','text/javascript'],['ffmpeg-core.wasm','application/wasm']]){
   const response=await fetch(CORE+'/'+name);if(!response.ok)throw Error('Não foi possível baixar o conversor ('+response.status+')');
   urls.push(URL.createObjectURL(new Blob([await response.arrayBuffer()],{type})));
  }
  await ff.load({coreURL:urls[0],wasmURL:urls[1]});
 }catch(e){ff.terminate();urls.forEach(u=>URL.revokeObjectURL(u));throw e;}
 return {async convert(file,bitrate){
  try{await ff.writeFile('input',new Uint8Array(await file.arrayBuffer()));
   const code=await ff.exec(['-i','input','-map','0:a:0','-vn','-map_metadata','-1','-c:a','aac','-b:a',bitrate+'k','-ac','2','-movflags','+faststart','output.m4a']);
   if(code!==0)throw Error('Não foi possível converter este áudio');
   const data=await ff.readFile('output.m4a');if(data.length<12||String.fromCharCode(...data.slice(4,8))!=='ftyp')throw Error('Arquivo gerado inválido');
   return new Blob([data],{type:'audio/mp4'});
  }finally{await ff.deleteFile('input').catch(()=>{});await ff.deleteFile('output.m4a').catch(()=>{});}
 },close(){ff.terminate();urls.forEach(u=>URL.revokeObjectURL(u));}};
}
export async function compressMusicBatch(files,bitrate,{makeEncoder=createMusicEncoder,signal,onProgress=()=>{}}={}){
 validateMusicFiles(files,bitrate);const rows=[];let retained=0;const encoder=await makeEncoder();
 try{for(let i=0;i<files.length&&!signal?.aborted;i++){const file=files[i];let row={name:file.name,inputBytes:file.size};
  try{const blob=await encoder.convert(file,Number(bitrate));if(retained+blob.size>MUSIC_LIMITS.output)throw Error('Limite de 64 MiB de resultados; reduza o lote');retained+=blob.size;row={...row,blob,outputBytes:blob.size,outputName:musicName(file.name,i+1)};}catch(e){row.error=String(e.message||e);}
  rows.push(row);onProgress(i+1,files.length,row);
 }}finally{encoder.close();}return {rows,cancelled:!!signal?.aborted};
}
