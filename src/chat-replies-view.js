import {reviewedContext,correctionTurn,followupPrefix} from './review-context.js';
import {REPLY_KEY,validateReplies,saveReply,removeReply,exactReply,searchReplies,formatReplies,matchReviewedReply,formatReviewedMatch,equivalentReplies} from './chat-replies.js';
export function mountReviewedReplies({conversation,isBusy=()=>false}){
 const $=id=>document.getElementById(id),out=$('reply-status');let undo=null;
 function clearUndo(){undo=null;$('reply-undo').disabled=true;}
 function load(){return validateReplies(JSON.parse(localStorage.getItem(REPLY_KEY)||'[]'));}
 function changed(){clearReview();window.dispatchEvent(new Event('jarvis-replies-updated'));}
 function persist(a){localStorage.setItem(REPLY_KEY,JSON.stringify(validateReplies(a)));render();changed();}
 function render(){const root=$('reply-list');root.replaceChildren();let a;try{a=load();}catch(e){out.textContent='Memória inválida: '+e.message;return;}for(const x of a){const row=document.createElement('div'),p=document.createElement('p'),edit=document.createElement('button'),del=document.createElement('button');p.textContent=x.question+' — '+x.answer+'\nFonte declarada: '+x.source;edit.type=del.type='button';edit.textContent='Revisar';edit.onclick=()=>{if(isBusy())return;clearReview();$('reply-question').value=x.question;$('reply-answer').value=x.answer;$('reply-source').value=x.source;};del.textContent='Excluir';del.onclick=()=>{if(isBusy()||!confirm('Excluir esta resposta revisada?'))return;try{persist(removeReply(load(),x.id,true));clearUndo();}catch(e){out.textContent=e.message;}};row.append(p,edit,del);root.append(row);}$('reply-count').textContent=a.length+' / 80 respostas revisadas';}
 const review=document.createElement('div');
 review.id='review-context';review.hidden=true;
 $('reply-last').after(review);
 function clearReview(){review.replaceChildren();review.hidden=true;}
 function reveal(){
  if($('jarvis-sidebar').inert)$('sidebar-toggle').click();
  $('settings-menu').open=true;
  $('reply-question').closest('details').open=true;
 }
 function compare(question){
  clearReview();reveal();
  const choices=equivalentReplies(load(),question);
  if(!choices.length){out.textContent='As correções mudaram. Repita a consulta.';return;}
  const heading=document.createElement('h3');heading.textContent='Respostas revisadas';review.append(heading);
  for(const item of choices){
   const row=document.createElement('article'),label=document.createElement('p'),edit=document.createElement('button');
   label.textContent=formatReplies([item]);
   edit.type='button';edit.textContent='Revisar esta versão';
   edit.onclick=()=>{
    if(isBusy())return;
    const current=load().find(x=>x.id===item.id);
    if(JSON.stringify(current)!==JSON.stringify(item)){out.textContent='Esta versão mudou. Repita a consulta.';return;}
    $('reply-question').value=item.question;$('reply-answer').value=item.answer;$('reply-source').value=item.source;
    $('reply-answer').focus();
   };
   row.append(label,edit);review.append(row);
  }
  review.hidden=false;
  review.scrollIntoView({block:'center'});
 }
 function prepareCorrection(t,history=false){clearReview();reveal();if(!t?.input){out.textContent='Não há uma pergunta com assunto claro. Escreva a pergunta completa.';return false;}if(t.input.length>500||/[\r\n]/.test(t.input)){out.textContent='Resuma a pergunta em uma linha de até 500 caracteres antes de ensinar.';return false;}
 if(history){review.textContent='Resposta antiga para conferir (não validada)\n'+t.answer;review.hidden=false;}
 $('reply-question').value=t.input;$('reply-answer').value='';$('reply-source').value='Correção fornecida pelo usuário';if(history)review.scrollIntoView({block:'center'});else $('reply-answer').focus();return true;}
 $('reply-last').onclick=()=>{if(!isBusy())prepareCorrection(correctionTurn(conversation.turns));};
 $('reply-save').onclick=()=>{if(isBusy())return;try{const previous=localStorage.getItem(REPLY_KEY),question=$('reply-question').value,answer=$('reply-answer').value,source=$('reply-source').value,a=load(),old=exactReply(a,question);if(followupPrefix(question)&&!old)throw Error('Inclua o assunto na pergunta antes de ensinar. Exemplo: Como usar LOD?');const equivalent=equivalentReplies(a,question).filter(x=>x.id!==old?.id);if(!confirm((old?'Substituir':'Salvar')+' esta resposta como informação fornecida por você, não como fato comprovado? Não inclua senhas ou tokens.'+(equivalent.length?' Há '+equivalent.length+' registro(s) equivalente(s). Se as respostas divergirem, uma pergunta indireta abrirá a opção de comparar. Nenhum outro registro será alterado.':'')))return;if(localStorage.getItem(REPLY_KEY)!==previous)throw Error('A memória mudou; revise novamente.');persist(saveReply(a,{id:old?.id||crypto.randomUUID(),question,answer,source,at:new Date().toISOString()},true));undo={previous,next:localStorage.getItem(REPLY_KEY)};$('reply-undo').disabled=false;out.textContent='Resposta revisada salva localmente.';}catch(e){out.textContent=e.message;}};
 $('reply-clear').onclick=()=>{if(isBusy()||!confirm('Apagar todas as respostas revisadas?'))return;try{localStorage.removeItem(REPLY_KEY);clearUndo();render();changed();out.textContent='Memória de respostas limpa.';}catch(e){out.textContent=e.message;}};
 $('reply-undo').onclick=()=>{if(isBusy()||!undo||!confirm('Desfazer a última correção salva nesta sessão?'))return;try{if(localStorage.getItem(REPLY_KEY)!==undo.next)throw Error('Memória alterada desde a correção; não sobrescrever.');if(undo.previous===null)localStorage.removeItem(REPLY_KEY);else localStorage.setItem(REPLY_KEY,undo.previous);clearUndo();render();changed();out.textContent='Correção anterior restaurada.';}catch(e){out.textContent=e.message;}};
 function reviewDraft({question,answer}){
  if(isBusy())return;
  if(($('reply-answer').value||$('reply-question').value)&&!confirm('Substituir o texto do editor pela nova proposta? As respostas salvas serão mantidas até você confirmar.'))return;
  if(!prepareCorrection({input:question}))return;
  $('reply-answer').value=answer;
  const old=exact(question);
  review.textContent=old?'Versão salva para comparar\n'+old:'Proposta ainda não salva. Revise a pergunta, a resposta e a fonte.';
  review.hidden=false;
  $('reply-answer').focus();
 }
 function exact(q){try{const x=exactReply(load(),q);return x?formatReplies([x]):'';}catch{return '';}}
 render();return {reviewDraft,prepareCorrection,compare,clearReview,context(input,turns){try{return reviewedContext(load(),input,turns);}catch{return null;}},match(q){try{return formatReviewedMatch(matchReviewedReply(load(),q));}catch{return '';}},recall(q){try{return formatReplies(searchReplies(load(),q));}catch{return ''; }},exact};
}
