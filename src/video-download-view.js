export function mountVideoDownload(){
 const form=document.getElementById('video-download-form');
 const status=document.getElementById('video-download-status');
 if(!form||!status)return;
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(location.origin!=='http://127.0.0.1:8765'){
   status.textContent='Para baixar vídeos, inicie o Jarvis local e acesse http://127.0.0.1:8765. Consulte BAIXAR-VIDEOS.md.';return;
  }
  const button=form.querySelector('button');button.disabled=true;
  status.textContent='Baixando e convertendo. Aguarde; isso pode levar alguns minutos.';
  try{
   const response=await fetch('/api/download',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:form.elements.url.value,format:form.elements.format.value})});
   const data=await response.json();status.textContent=data.message||'Não foi possível concluir.';
  }catch{status.textContent='Não foi possível conectar ao Jarvis local. Verifique se o servidor está aberto.';}
  finally{button.disabled=false;}
 });
}
