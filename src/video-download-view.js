import {requestVideoDownload} from './video-download.js';
export function mountVideoDownload(){
 const form=document.getElementById('video-download-form');
 const status=document.getElementById('video-download-status');
 if(!form||!status)return;
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=form.querySelector('button');button.disabled=true;
  status.textContent='Baixando e convertendo. Aguarde; isso pode levar alguns minutos.';
  try{status.textContent=await requestVideoDownload(form.elements.url.value,form.elements.format.value);}
  catch(error){status.textContent=error.message;}
  finally{button.disabled=false;}
 });
}
