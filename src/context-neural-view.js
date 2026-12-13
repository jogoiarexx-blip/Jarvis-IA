import {compareContext,predictContext,CONTEXT_PARAMETERS} from './context-neural.js';
import {trainDialogueSchool} from './context-school.js';
export function mountContextLab(getConversation){
 const $=id=>document.getElementById(id),out=$('context-neural-result');let model=null;
 $('context-neural-train').onclick=()=>{try{const start=performance.now(),r=compareContext();model=r.full;const trim=({details,...m})=>m;out.textContent=JSON.stringify({parameters:CONTEXT_PARAMETERS,examples:model.examples,trainingMs:performance.now()-start,curve:model.curve,withHistory:trim(r.withHistory),withoutHistory:trim(r.withoutHistory),warning:'Corpus autoral, não avaliação independente. Não modifica o roteador.'},null,2);$('context-neural-test').disabled=false;}catch(e){out.textContent=e.message;}};
 $('context-school-train').onclick=()=>{try{const r=trainDialogueSchool();model=r.model;const {model:_,...report}=r;out.textContent=JSON.stringify(report,null,2);$('context-neural-test').disabled=false;}catch(e){out.textContent=e.message;}};
 // The experimental semantic model is intentionally isolated from chat and saved replies.
 const section=document.createElement('div'),heading=document.createElement('h3'),description=document.createElement('p'),train=document.createElement('button'),a=document.createElement('textarea'),b=document.createElement('textarea'),compare=document.createElement('button'),result=document.createElement('pre');
 heading.textContent='Escola de equivalência semântica';description.textContent='Experimento supervisionado: 54 pares de treino, 22 pares reservados, qualificadores e distinção de subtipos. Pode confundir conceitos relacionados; nunca substitui respostas nem autoriza tarefas.';
 train.type=compare.type='button';train.textContent='Treinar e avaliar pares';compare.textContent='Comparar perguntas';compare.disabled=true;
 a.maxLength=b.maxLength=500;a.rows=b.rows=2;a.placeholder='Primeira pergunta';b.placeholder='Segunda pergunta';a.setAttribute('aria-label','Primeira pergunta');b.setAttribute('aria-label','Segunda pergunta');result.setAttribute('aria-live','polite');
 section.append(heading,description,train,a,b,compare,result);out.after(section);
 let semantic=null;
 train.onclick=async()=>{train.disabled=true;compare.disabled=true;semantic=null;try{const m=await import('./semantic-pairs.js');semantic={api:m,model:m.trainSemanticPairs()};result.textContent=JSON.stringify(m.evaluateSemanticPairs(semantic.model),null,2);}catch(e){result.textContent=e.message;}finally{train.disabled=false;compare.disabled=!semantic;}};
 compare.onclick=()=>{if(!semantic)return;try{result.textContent=JSON.stringify(semantic.api.compareSemanticPair(semantic.model,a.value,b.value),null,2);}catch(e){result.textContent=e.message;}};
 $('context-neural-copy').onclick=()=>{$('context-neural-topic').value=String(getConversation().topic||'').slice(0,500);$('context-neural-message').focus();};
 $('context-neural-test').onclick=()=>{if(!model)return;try{const r=predictContext(model,$('context-neural-topic').value,$('context-neural-message').value);out.textContent=JSON.stringify(r,null,2)+'\nClassificação experimental; não resolve referências nem autoriza tarefas.';}catch(e){out.textContent=e.message;}};
}
