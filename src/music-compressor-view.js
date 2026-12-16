import {compressMusicBatch} from './music-compressor.js';
export function mountMusicCompressor(){
 const $=id=>document.getElementById(id),files=$('music-files'),quality=$('music-quality'),start=$('music-start'),cancel=$('music-cancel'),status=$('music-status'),results=$('music-results');let controller=null,downloadUrls=[];
 start.onclick=async()=>{const selected=Array.from(files.files);downloadUrls.forEach(u=>URL.revokeObjectURL(u));downloadUrls=[];results.replaceChildren();controller=new AbortController();start.disabled=true;files.disabled=true;quality.disabled=true;cancel.disabled=false;status.textContent='Carregando o conversor (aproximadamente 31 MB na primeira vez)...';
  try{const r=await compressMusicBatch(selected,quality.value,{signal:controller.signal,onProgress:(i,n,row)=>{
   const p=document.createElement('p');if(row.error)p.textContent=row.name+': '+row.error;else{const diff=(100*(1-row.outputBytes/row.inputBytes)).toFixed(1);p.textContent=row.name+' — '+(row.inputBytes/1048576).toFixed(2)+' MiB → '+(row.outputBytes/1048576).toFixed(2)+' MiB ('+(diff>=0?diff+'% menor':Math.abs(diff)+'% maior')+') ';const a=document.createElement('a');a.href=URL.createObjectURL(row.blob);downloadUrls.push(a.href);a.download=row.outputName;a.textContent='Baixar M4A';p.append(a);}results.append(p);status.textContent='Processadas '+i+' de '+n;
  }});status.textContent=(r.cancelled?'Cancelado após a música atual. ':'Concluído. ')+r.rows.filter(x=>x.blob).length+' convertidas; '+r.rows.filter(x=>x.error).length+' falharam.';
  }catch(e){status.textContent='Erro: '+e.message;}finally{controller=null;start.disabled=false;files.disabled=false;quality.disabled=false;cancel.disabled=true;}
 };
 cancel.onclick=()=>{controller?.abort();status.textContent='Cancelamento solicitado; aguarde a música atual.';};
}
