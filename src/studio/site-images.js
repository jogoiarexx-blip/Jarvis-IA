const prefix='data:image/webp;base64,';
export const maxImages=850000;
function webpSize(uri){
 if(typeof uri!=='string'||uri.length>280000||!uri.startsWith(prefix))return null;
 const raw=uri.slice(prefix.length);
 if(raw.length<40||raw.length%4||!/^[a-zA-Z0-9+/]+={0,2}$/.test(raw))return null;
 const h=atob(raw.slice(0,40));
 const u16=i=>h.charCodeAt(i)+256*h.charCodeAt(i+1);
 const u32=i=>u16(i)+65536*u16(i+2);
 if(h.slice(0,4)!=='RIFF'||h.slice(8,12)!=='WEBP'||u32(4)+8!==raw.length*3/4-(raw.endsWith('==')?2:raw.endsWith('=')?1:0))return null;
 if(h.slice(12,16)==='VP8 '&&h.slice(23,26)==='\x9d\x01\x2a')return [u16(26)&16383,u16(28)&16383];
 if(h.slice(12,16)==='VP8L'&&h.charCodeAt(20)===47)return [(u32(21)&16383)+1,((u32(21)>>>14)&16383)+1];
 if(h.slice(12,16)==='VP8X'&&!(h.charCodeAt(20)&2))return [u16(24)+65536*h.charCodeAt(26)+1,u16(27)+65536*h.charCodeAt(29)+1];
 return null;
}
export function cleanPhotos(input,count){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Conjunto de fotos inválido.');
 const result={};
 let total=0;
 for(const [key,val] of Object.entries(input)){
  if(!count||key!=='hero'&&(!/^(?:0|[1-9]\d?)$/.test(key)||+key>=count))throw Error('Há uma foto sem cartão. Use o editor visual para reorganizar os itens.');
  const size=webpSize(val);
  if(!size||size.some(d=>d<1||d>1280))throw Error('Foto inválida. Selecione a imagem no editor de conteúdo.');
  total+=val.length;
  if(total>maxImages)throw Error('O conjunto de imagens excede o limite local. Remova uma foto ou use uma versão menor.');
  result[key]=val;
 }
 return result;
}
export async function imageFromFile(file,main){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('Escolha um PNG, JPEG ou WebP de até 12 MB.');
 const bitmap=await createImageBitmap(file);
 try{
  if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>40000000)throw Error('Imagem muito grande. Use uma foto com até 40 megapixels.');
  const canvas=document.createElement('canvas');
  for(const width of main?[1200,960,720,520]:[720,540,380]){
   const ratio=Math.min(1,width/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
   canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
   const ctx=canvas.getContext('2d');
   ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const data=canvas.toDataURL('image/webp',.8);
   if(data.length<=(main?275000:130000)&&webpSize(data))return data;
  }
  throw Error('Não foi possível gerar um WebP compacto. Tente outra imagem ou navegador.');
 }finally{bitmap.close();}
}
