import {compareContext,predictContext,CONTEXT_PARAMETERS} from './context-neural.js';
import {trainDialogueSchool} from './context-school.js';
export function mountContextLab(getConversation){
 const $=id=>document.getElementById(id),out=$('context-neural-result');let model=null;
 $('context-neural-train').onclick=()=>{try{const start=performance.now(),r=compareContext();model=r.full;const trim=({details,...m})=>m;out.textContent=JSON.stringify({parameters:CONTEXT_PARAMETERS,examples:model.examples,trainingMs:performance.now()-start,curve:model.curve,withHistory:trim(r.withHistory),withoutHistory:trim(r.withoutHistory),warning:'Corpus autoral, não avaliação independente. Não modifica o roteador.'},null,2);$('context-neural-test').disabled=false;}catch(e){out.textContent=e.message;}};
 $('context-school-train').onclick=()=>{try{const r=trainDialogueSchool();model=r.model;const {model:_,...report}=r;out.textContent=JSON.stringify(report,null,2);$('context-neural-test').disabled=false;}catch(e){out.textContent=e.message;}};
 $('context-neural-copy').onclick=()=>{$('context-neural-topic').value=String(getConversation().topic||'').slice(0,500);$('context-neural-message').focus();};
 $('context-neural-test').onclick=()=>{if(!model)return;try{const r=predictContext(model,$('context-neural-topic').value,$('context-neural-message').value);out.textContent=JSON.stringify(r,null,2)+'\nClassificação experimental; não resolve referências nem autoriza tarefas.';}catch(e){out.textContent=e.message;}};
}
