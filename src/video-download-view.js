import {requestVideoDownload} from './video-download.js';
export function mountVideoDownload(){
 const api=document.getElementById('video-api-url'),token=document.getElementById('video-api-token'),save=document.getElementById('video-api-save');
 if(api&&token&&save){try{api.value=localStorage.getItem('jarvis-download-api')||'';token.value=localStorage.getItem('jarvis-download-token')||'';}catch{}save.onclick=()=>{try{localStorage.setItem('jarvis-download-api',api.value.trim());localStorage.setItem('jarvis-download-token',token.value.trim());document.getElementById('video-api-status').textContent='Configuração salva neste navegador.';}catch{document.getElementById('video-api-status').textContent='Não foi possível salvar a configuração.';}};}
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
