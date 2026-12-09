// CP25: OCR determinístico. Nenhuma API de IA ou peso pré-treinado.
import {pixels} from './image-processing.js';
export const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const W=16,H=24;
export function runs(values,gap=0){
 const result=[];let start=-1,last=-1;
 for(let i=0;i<values.length;i++)if(values[i]){if(start<0||i-last>gap+1){if(start>=0)result.push([start,last+1]);start=i;}last=i;}
 if(start>=0)result.push([start,last+1]);return result;
}
export function glyph(mask,w,x0,y0,x1,y1){
 let l=x1,r=x0,t=y1,b=y0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(mask[y*w+x]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 if(r<l)return null;
 const gw=r-l+1,gh=b-t+1,shape=new Float32Array(W*H);
 // Area sampling from source pixels to preserve thin strokes.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const ax=x*gw/W,bx=(x+1)*gw/W,ay=y*gh/H,by=(y+1)*gh/H;let sum=0;
 for(let j=Math.floor(ay);j<Math.ceil(by);j++)for(let i=Math.floor(ax);i<Math.ceil(bx);i++)if(mask[(t+j)*w+l+i])sum+=Math.max(0,Math.min(bx,i+1)-Math.max(ax,i))*Math.max(0,Math.min(by,j+1)-Math.max(ay,j));
 shape[y*W+x]=sum/((bx-ax)*(by-ay));
 }
 return {shape,aspect:gw/gh,width:gw,height:gh};
}
export function classify(g,templates,{maxDistance=.29,minMargin=.018}={}){
 const scores=new Map();
 for(const t of templates){let d=0;for(let i=0;i<g.shape.length;i++)d+=Math.abs(g.shape[i]-t.shape[i]);
 d=d/g.shape.length+.12*Math.min(2,Math.abs(Math.log(g.aspect/t.aspect)));
 if(d<(scores.get(t.label)??Infinity))scores.set(t.label,d);}
 const rank=[...scores].sort((a,b)=>a[1]-b[1]);
 if(!rank.length)return {char:'?',distance:1,margin:0};
 const [label,distance]=rank[0],margin=(rank[1]?.[1]??1)-distance;
 return {char:distance<=maxDistance&&margin>=minMargin?label:'?',distance,margin};
}
export function recognizeMask(mask,w,h,templates,{maxChars=4000}={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>4194304||mask.length!==w*h||!Array.isArray(templates)||!templates.length||!Number.isInteger(maxChars)||maxChars<1||maxChars>4000)throw Error('Entrada OCR inválida');
 const rows=new Uint32Array(h);let ink=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y*w+x]){rows[y]++;ink++;}
 if(!ink||ink===w*h)return {text:'',characters:0,unknown:0};
 const lines=runs(rows,1),output=[];let count=0,unknown=0;
 if(lines.length>250)throw Error('Muitas linhas; recorte a imagem.');
 for(const [top,bottom] of lines){const cols=new Uint32Array(w);for(let y=top;y<bottom;y++)for(let x=0;x<w;x++)if(mask[y*w+x])cols[x]++;
 const segments=runs(cols),parts=[];let previous=null;
 const widths=segments.map(([a,b])=>b-a).sort((a,b)=>a-b),median=widths[Math.floor(widths.length/2)]||1;
 for(const [left,right] of segments){
 if(++count>maxChars)throw Error('Limite de caracteres; recorte a imagem.');
 if(previous!==null&&left-previous>=Math.max(3,median*.65))parts.push(' ');
 const g=glyph(mask,w,left,top,right,bottom);
 const result=g&&g.height>=5?classify(g,templates):{char:'?'};
 parts.push(result.char);if(result.char==='?')unknown++;previous=right;
 }if(parts.length)output.push(parts.join(''));}
 return {text:output.join('\n'),characters:count,unknown};
}
function maskFromRGBA(data,w,h){
 const {data:binary}=pixels(data,w,h,'ocr');let dark=0,total=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x===0||y===0||x===w-1||y===h-1){dark+=binary[(y*w+x)*4]===0;total++;}
 const invert=dark>total/2,mask=new Uint8Array(w*h);
 for(let i=0;i<mask.length;i++)mask[i]=Number((binary[i*4]===0)!==invert);
 return mask;
}
let cached;
function browserTemplates(){
 if(cached)return cached;
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível');
 const templates=[];
 for(const font of ['Arial','Times New Roman','monospace'])for(const weight of ['normal','bold'])for(const label of ALPHABET){
 ctx.fillStyle='white';ctx.fillRect(0,0,96,96);ctx.fillStyle='black';ctx.font=weight+' 56px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,48,48);
 const m=maskFromRGBA(ctx.getImageData(0,0,96,96).data,96,96),g=glyph(m,96,0,0,96,96);if(g)templates.push({...g,label});
 }if(!templates.length)throw Error('Não foi possível construir moldes locais');cached=templates;return cached;
}
export async function recognizeImage(file){
 const bitmap=await createImageBitmap(file);
 try{if(bitmap.width*bitmap.height>16000000)throw Error('Imagem acima de 16 milhões de pixels');
 const scale=Math.min(1,2048/Math.max(bitmap.width,bitmap.height)),w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale));
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível');
 ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);
 const mask=maskFromRGBA(ctx.getImageData(0,0,w,h).data,w,h);
 return recognizeMask(mask,w,h,browserTemplates());
 }finally{bitmap.close();}
}
