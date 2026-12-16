import {curriculum} from './lesson-search.js';
import {answerFor,validatePersonal} from './semantic-search.js';
import {examples,KEY,reset,ready,search,observe} from './study-service.js';

export function mountStudy(){
 const $=id=>document.getElementById(id);
 const result=$('study-result'),input=$('study-input'),target=$('study-target'),list=$('study-personal');
 const rows=curriculum();
 const option=(title,value)=>{const op=document.createElement('option');op.value=String(value);op.textContent=title;return op;};
 target.replaceChildren(...rows.map((r,i)=>option(r.title,i)).sort((a,b)=>a.textContent.localeCompare(b.textContent,'pt-BR')));
 function refresh(){
  try{
   const data=examples();
   list.replaceChildren(...data.map((x,i)=>option(x.text+' → '+x.title,i)));
   $('study-count').textContent=data.length+' de 120 exemplos pessoais neste navegador';
   $('study-delete').disabled=!data.length;
  }catch(e){result.textContent=e.message;}
 }
 observe(msg=>$('study-status').textContent=msg);
 function run(fn){return async()=>{try{await fn();}catch(e){result.textContent=e.message;}};}
 $('study-train').onclick=run(async()=>{reset();await ready();result.textContent='Rede de busca treinada nesta aba.';});
 $('study-stop').onclick=()=>{reset();result.textContent='Rede liberada da memória. Os exemplos salvos continuam disponíveis.';};
 $('study-test').onclick=run(async()=>{
  const text=input.value.trim();
  const hits=await search(text);
  if(text!==input.value.trim())return;
  const decision=answerFor(hits);
  const heading=decision?.topic?'Aula sugerida · '+decision.topic:
   hits.length?'Confira as opções antes de escolher uma aula.':'Use uma pergunta de estudo com termos mais específicos, sem comandos.';
  const details=hits.map((x,i)=>{
   const reason=x.exact?'Título ou nome alternativo':x.personal?'Exemplo ensinado':
    'Termos em comum · '+x.terms.join(', ')+'\nPontuação de ordenação · '+x.score.toFixed(2)+' · sinal neural · '+x.signal.toFixed(2);
   return (i+1)+'. '+x.lesson.title+'\n'+reason;
  });
  result.textContent=[heading,...details].join('\n\n');
  if(hits.length)target.value=String(rows.indexOf(hits[0].lesson));
 });
 $('study-add').onclick=run(async()=>{
  const r=rows[Number(target.value)],text=input.value.trim();
  const data=validatePersonal([...examples(),{text,title:r.title,id:r.id}]);
  if(!confirm('Salvar esta associação neste navegador e treinar com a aula “'+r.title+'”?'))return;
  localStorage.setItem(KEY,JSON.stringify(data));refresh();reset();
  await ready();result.textContent='Exemplo salvo e treino concluído. Teste outra formulação.';
 });
 $('study-delete').onclick=run(async()=>{
  const item=list.selectedOptions[0],data=examples(),n=Number(item?.value);
  if(!data[n]||item.textContent!==data[n].text+' → '+data[n].title){refresh();return;}
  if(!confirm('Excluir o exemplo selecionado deste navegador?'))return;
  data.splice(n,1);
  if(data.length)localStorage.setItem(KEY,JSON.stringify(data));else localStorage.removeItem(KEY);
  reset();refresh();result.textContent='Exemplo excluído. A próxima consulta refaz o treino.';
 });
 window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){reset();refresh();}});
 refresh();
}
