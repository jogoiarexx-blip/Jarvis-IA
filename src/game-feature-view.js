import {planFeature,exportFeature} from './game-feature.js';

export function mountFeature(){
 const $=id=>document.getElementById(id);
 const box=$('feature-box'),page=$('feature-page'),status=$('feature-status');
 const approve=$('feature-approve'),download=$('feature-download'),review=$('feature-review');
 const place=$('feature-place');
 const career=$('feature-career');
 const fps=$('feature-fps'),timer=$('feature-timer'),full=$('feature-full');
 let project=null,plan=null,version=0;
 function reset(){
  version++;plan=null;approve.checked=false;download.disabled=true;
  review.hidden=true;status.textContent='';
  $('feature-code').textContent='';$('feature-diff').textContent='';
 }
 for(const field of [page,place,fps,timer,full,career])field.onchange=reset;
 $('feature-plan').onclick=async()=>{
  reset();
  const ticket=version;
  try{
   const result=await planFeature(project,page.value,{fps:fps.checked,timer:timer.checked,full:full.checked,career:career.checked,place:place.value});
   if(version!==ticket)return;
   plan=result;
   status.textContent='Sintaxe do novo módulo validada. Confira a integração em uma cópia do jogo.';
   $('feature-diff').textContent=[
    result.features.join(' · '),'Editar '+result.page,
    'Antes de </head>\n+ '+result.insertions[0],'Antes de </body>\n+ '+result.insertions[1],
    'Criar '+result.js+'\nCriar '+result.style,'Testes sugeridos',...result.test
   ].join('\n\n');
   $('feature-code').textContent=result.changes[result.js]+'\n\n'+result.changes[result.style];
   review.hidden=false;
  }catch(e){if(ticket===version)status.textContent=e.message;}
 };
 approve.onchange=()=>{version++;download.disabled=!plan||!approve.checked;};
 download.onclick=async()=>{
  if(!plan||download.disabled||!approve.checked)return;
  const ticket=++version;
  const check=()=>{if(ticket!==version||!approve.checked)throw Error('Revisão alterada.');};
  download.disabled=true;status.textContent='Conferindo a cópia…';
  try{
   const blob=await exportFeature(project,plan,approve.checked,check);
   check();
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download='jarvis-jogo-com-painel.zip';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),1500);
   status.textContent='ZIP conferido. Extraia a pasta e teste '+plan.page+'.';
  }catch(e){if(version===ticket)status.textContent=e.message;}
  finally{if(ticket===version)approve.checked=false;}
 };
 return archive=>{
  reset();project=archive;box.open=false;
  const paths=(archive?.files||[]).map(f=>f.webkitRelativePath).filter(p=>/\.html?$/i.test(p));
  page.replaceChildren(...paths.map(path=>new Option(path,path)));
  const preferred=paths.find(p=>/(^|\/)index\.html?$/i.test(p));
  if(preferred)page.value=preferred;
  box.hidden=!paths.length;
 };
}
