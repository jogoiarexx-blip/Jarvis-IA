import {readTechnicalMemory,recallTechnical,formatTechnical,clearTechnicalMemory} from './technical-experience.js';
export function mountTechnicalExperience(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='technical-memory-panel';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Memória técnica — soluções validadas');add('p','Sete receitas históricas do laboratório; novos registros locais somente após regressão JSON com contrato aprovado. O navegador guarda hashes, regra, quantidade e data, sem código ou logs. Não há treino neural nem aplicação automática. A memória é local a este navegador.');
 const label=add('label','Buscar erro ou solução'),q=document.createElement('input');q.id='technical-memory-query';q.maxLength=300;q.value='todos';label.append(q);
 const search=add('button','Consultar','technical-memory-search'),clear=add('button','Limpar registros locais','technical-memory-clear'),out=add('pre','','technical-memory-result');search.type=clear.type='button';
 const refresh=()=>{try{const state=readTechnicalMemory(localStorage);out.textContent='Experiências locais: '+state.records.length+'\n'+formatTechnical(recallTechnical(state,q.value));}catch(e){out.textContent=e.message;}};
 search.onclick=refresh;clear.onclick=()=>{if(confirm('Apagar somente experiências técnicas locais?')){try{clearTechnicalMemory(localStorage,true);refresh();}catch(e){out.textContent=e.message;}}};
 host.after(p);return {prepare(query){if(query)q.value=query;p.open=true;refresh();p.scrollIntoView({block:'nearest'});}};
}
