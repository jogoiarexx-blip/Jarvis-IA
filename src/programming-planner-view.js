import {analyzeProgrammingRequest,exportProgrammingDraft} from './programming-planner.js';
export function mountProgrammingPlanner(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='programming-planner';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Planejador de programação — análise supervisionada');
 add('p','Descreva o trabalho. O Jarvis separa trechos, restrições e temas, sugere uma ordem e critérios de teste. Tudo permanece como rascunho.');
 const label=add('label','Pedido de programação');const input=document.createElement('textarea');input.id='programming-input';input.rows=6;input.maxLength=12000;label.append(input);
 const analyze=add('button','Analisar pedido','programming-analyze'),save=add('button','Exportar rascunho JSON','programming-export'),out=add('pre','','programming-result');
 analyze.type=save.type='button';let result=null;
 const clear=()=>{result=null;save.disabled=true;out.textContent='Analise o pedido para revisar o escopo.';};clear();input.oninput=clear;
 const run=()=>{clear();try{result=analyzeProgrammingRequest(input.value);out.textContent=JSON.stringify(result,null,2);save.disabled=false;return result;}catch(e){out.textContent=e.message;return null;}};
 analyze.onclick=run;
 save.onclick=()=>{if(!result||!confirm('Exportar apenas o rascunho de análise, sem autorizar execução?'))return;try{const draft=exportProgrammingDraft(input.value,result,true),url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='jarvis-programming-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){out.textContent=e.message;}};
 host.after(p);return {prepare(text=''){p.open=true;p.scrollIntoView({block:'nearest'});if(text){input.value=text;return run();}return null;}};
}
