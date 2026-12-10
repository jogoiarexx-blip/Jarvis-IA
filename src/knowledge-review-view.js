import {REVIEW_KEY,readReviews,readReviewContext,auditKnowledge,reviewStatus,recordReview,formatReview} from './knowledge-review.js';
export function mountKnowledgeReview(){
 const $=id=>document.getElementById(id),out=$('review-result'),list=$('review-list');let candidates=[],selected=null;
 const current=()=>auditKnowledge(readReviewContext(localStorage),$('review-scope').value,{days:Number($('review-days').value)});
 function run(fn){try{fn();}catch(e){out.textContent=e.message;}}
 function refresh(){list.replaceChildren();$('review-reason').value='';$('review-status').value='retestar';$('review-detail').textContent='';$('review-select').replaceChildren();selected=null;candidates=[];$('review-save').disabled=true;
 run(()=>{const a=current(),s=readReviews(localStorage);candidates=a.findings;out.textContent=formatReview(a,s);
 const select=$('review-select');const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Selecione um candidato';select.append(placeholder);
 for(const [i,f] of candidates.entries()){const opt=document.createElement('option');opt.value=String(i);opt.textContent=f.kind+' — '+f.rows[0].topic+(reviewStatus(s,f)?' [revisado]':'');select.append(opt);}
 });}
 $('review-select').onchange=()=>run(()=>{const v=$('review-select').value;selected=v===''?null:candidates[Number(v)];$('review-save').disabled=!selected;
 const r=selected?reviewStatus(readReviews(localStorage),selected):null;
 $('review-detail').textContent=selected?selected.reason+'\n\n'+selected.rows.map(x=>x.ref+' | '+x.state+' | '+x.revision+' | '+x.at+'\n'+x.content+'\nFonte/evidência: '+x.source).join('\n\n')+(r?'\n\nDecisão anterior: '+r.status+' — '+r.reason:''):'';
 $('review-reason').value=r?.reason??'';$('review-status').value=r?.status??'retestar';
 });
 $('review-save').onclick=()=>run(()=>{if(!selected)throw Error('Selecione um candidato');const next=recordReview(readReviews(localStorage),current(),selected,{status:$('review-status').value,reason:$('review-reason').value,at:new Date().toISOString()},true);
 if(!confirm('Registrar decisão de revisão sem alterar os conhecimentos originais?'))return;localStorage.setItem(REVIEW_KEY,JSON.stringify(next));refresh();$('review-reason').value='';});
 $('review-scope').onchange=$('review-days').onchange=$('review-run').onclick=()=>{refresh();$('review-reason').value='';};refresh();return {refresh};
}
