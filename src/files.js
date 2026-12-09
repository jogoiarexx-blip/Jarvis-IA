export const MAX_FILE=32*1024*1024,MAX_TOTAL=128*1024*1024,MAX_COUNT=32;
const extensions={pdf:'pdf',doc:'ole',docx:'zip',xlsx:'zip',pptx:'zip',odt:'zip',ods:'zip',odp:'zip',zip:'zip',png:'png',jpg:'jpeg',jpeg:'jpeg',gif:'gif',webp:'webp',bmp:'bmp',wav:'wav',mp3:'mp3',aac:'aac',ogg:'ogg',flac:'flac',mp4:'mp4',mov:'mp4',webm:'ebml',avi:'avi',glb:'glb',gz:'gzip',txt:'text',md:'text',json:'text',csv:'text',html:'text',js:'text',ts:'text',py:'text',xml:'text',svg:'text',css:'text',yaml:'text',obj:'text',gltf:'text',rtf:'text'};
export function identify(name,bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),ext=name.split('.').pop().toLowerCase(),expected=extensions[ext];
 const at=(offset,...values)=>values.every((v,i)=>b[offset+i]===v),ascii=(offset,s)=>at(offset,...Array.from(s,c=>c.charCodeAt(0)));
 let format='unknown';
 if(ascii(0,'%PDF-'))format='pdf';
 else if(at(0,137,80,78,71,13,10,26,10))format='png';
 else if(at(0,255,216,255))format='jpeg';
 else if(ascii(0,'GIF87a')||ascii(0,'GIF89a'))format='gif';
 else if(ascii(0,'RIFF')&&ascii(8,'WEBP'))format='webp';
 else if(ascii(0,'RIFF')&&ascii(8,'WAVE'))format='wav';
 else if(ascii(0,'RIFF')&&ascii(8,'AVI '))format='avi';
 else if(ascii(0,'BM'))format='bmp';
 else if(ascii(0,'fLaC'))format='flac';
 else if(ascii(0,'OggS'))format='ogg';
 else if(ascii(0,'ID3'))format='mp3';
 else if(b.length>=4&&b[0]===255&&(b[1]&0xf6)===0xf0&&(b[2]&0x3c)!==0x3c)format='aac';
 else if(b.length>=4&&b[0]===255&&(b[1]&0xe0)===0xe0&&(b[1]&0x18)!==8&&(b[1]&6)!==0&&(b[2]&0xf0)!==0xf0&&(b[2]&12)!==12)format='mp3';
 else if(ascii(4,'ftyp'))format='mp4';
 else if(at(0,26,69,223,163))format='ebml';
 else if(ascii(0,'glTF'))format='glb';
 else if(at(0,31,139))format='gzip';
 else if(at(0,80,75,3,4)||at(0,80,75,5,6)||at(0,80,75,7,8))format='zip';
 else if(at(0,208,207,17,224,161,177,26,225))format='ole';
 else if(b.length){try{const s=new TextDecoder('utf-8',{fatal:true}).decode(b,{stream:true});if(s&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s))format='text';}catch{}}
 return {format,extension:ext,expected:expected||null,mismatch:!!expected&&format!=='unknown'&&expected!==format,confidence:format==='unknown'?'unknown':format==='text'?'heuristic':'signature'};
}
export class Registry{
 constructor(){this.readers=new Map();this.converters=new Map();}
 registerReader(format,fn){if(typeof fn!=='function'||this.readers.has(format))throw Error('Leitor inválido ou duplicado');this.readers.set(format,fn);}
 registerConverter(from,to,fn){const k=from+'>'+to;if(typeof fn!=='function'||this.converters.has(k))throw Error('Conversor inválido ou duplicado');this.converters.set(k,fn);}
 capabilities(format){return {read:this.readers.has(format),convert:[...this.converters.keys()].filter(k=>k.startsWith(format+'>')).map(k=>k.split('>')[1])};}
 async read(format,file){const fn=this.readers.get(format);if(!fn)throw Error('Leitor ainda indisponível');return fn(file);}
 async convert(format,to,file){const fn=this.converters.get(format+'>'+to);if(!fn)throw Error('Conversor ainda indisponível');return fn(file);}
}
export function createRegistry(){const r=new Registry();const read=async f=>{if(f.size>1024*1024)throw Error('Texto excede 1 MB');return new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());};r.registerReader('text',read);r.registerConverter('text','txt',async f=>new Blob([await read(f)],{type:'text/plain;charset=utf-8'}));return r;}
export class FileLibrary{
 constructor(){this.items=new Map();this.next=1;this.total=0;}
 async add(file){if(!file||typeof file.name!=='string'||!Number.isSafeInteger(file.size)||file.size<0||file.size>MAX_FILE||this.items.size>=MAX_COUNT||this.total+file.size>MAX_TOTAL)throw Error('Limite de arquivos excedido');
 const info=identify(file.name,await file.slice(0,4096).arrayBuffer());
 if(this.items.size>=MAX_COUNT||this.total+file.size>MAX_TOTAL)throw Error('Limite de arquivos excedido');
 const id=this.next++,item={id,file,...info};this.items.set(id,item);this.total+=file.size;return item;}
 remove(id){const item=this.items.get(id);if(item){this.total-=item.file.size;this.items.delete(id);}}
 clear(){this.items.clear();this.total=0;}
}
