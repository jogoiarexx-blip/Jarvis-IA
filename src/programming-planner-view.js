import {analyzeProgrammingRequest,exportProgrammingDraft} from './programming-planner.js';
import {describeScope,trackingDraft} from './programming-scope.js';

export function mountProgrammingPlanner(onTransfer){
 const host=document.getElementById('local-generation'),p=document.createElement('details');
 p.id='programming-planner';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Planejador de programação');
 add('p','Descreva o objetivo e as restrições. Edite o pedido para corrigir conflitos e analise novamente.');
 const label=add('label','Pedido de programação');
 const input=document.createElement('textarea');input.id='programming-input';input.rows=6;input.maxLength=12000;label.append(input);
 const analyze=add('button','Analisar pedido','programming-analyze');
 const summary=add('pre','','programming-summary');
 const transfer=add('button','Preparar acompanhamento','programming-transfer');
 const save=add('button','Exportar rascunho JSON','programming-export');
 const message=add('p','','programming-notice');message.setAttribute('role','status');
 const details=add('details'),title=document.createElement('summary'),out=document.createElement('pre');
 title.textContent='Ver análise técnica e referências';out.id='programming-result';details.append(title,out);
 host.after(p);
 analyze.type=save.type=transfer.type='button';let result=null;
 const clear=()=>{result=null;save.disabled=transfer.disabled=true;out.textContent=message.textContent='';summary.textContent='Analise o pedido para revisar o escopo.';};
 clear();input.oninput=clear;
 function run(){
  clear();
  try{
   result=analyzeProgrammingRequest(input.value);
   summary.textContent=describeScope(result);
   out.textContent=JSON.stringify(result,null,2);
   save.disabled=false;transfer.disabled=!onTransfer;
   return result;
  }catch(e){summary.textContent=e.message;return null;}
 }
 analyze.onclick=run;
 transfer.onclick=async()=>{
  if(!result)return;
  try{
   const checked=exportProgrammingDraft(input.value,result,true).analysis;
   await onTransfer(trackingDraft(checked));
  }catch(e){message.textContent=e.message;}
 };
 save.onclick=()=>{
  if(!result||!confirm('Exportar apenas o rascunho de análise, sem autorizar execução?'))return;
  try{
   const draft=exportProgrammingDraft(input.value,result,true);
   const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'})),a=document.createElement('a');
   a.href=url;a.download='jarvis-programming-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(e){message.textContent=e.message;}
 };
 return {
  reveal(){
   if(p.closest('#jarvis-sidebar')?.inert)document.getElementById('sidebar-toggle').click();
   for(let el=p;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
   p.scrollIntoView({block:'start'});
  },
  reset(){input.value='';clear();p.open=false;},
  prepare(text='',append=false){
   p.open=true;p.scrollIntoView({block:'nearest'});
   if(!text)return null;
   if(append&&!input.value.trim())throw Error('Comece com “Planejar programação” e descreva o pedido nesta conversa.');
   const next=append?input.value+'\n'+text: text;
   if(next.length>input.maxLength)throw Error('O pedido combinado ultrapassa 12 mil caracteres. Resuma o texto.');
   input.value=next;
   const plan=run();
   if(!plan)throw Error(summary.textContent);
   return plan;
  }
 };
}
