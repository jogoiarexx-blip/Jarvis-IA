import {associations,search} from './semantic.js';
export function mountSemantic(getData){
 const $=id=>document.getElementById(id),key='jarvis-associations-v1';let pairs=[];
 try{const p=JSON.parse(localStorage.getItem(key)||'[]');associations(p);pairs=p;}catch{}
 function show(){ $('semantic-pairs').textContent=pairs.map(p=>p.join(' ↔ ')).join('\n')||'Nenhuma associação ensinada.';}
 function query(){try{const rows=search(getData(),$('semantic-query').value,pairs);$('semantic-result').textContent=rows.map(r=>r.label+' | '+r.kind+' | '+r.source+' | '+r.score.toFixed(3)).join('\n')||'Nenhum conhecimento relacionado.';}catch(e){$('semantic-result').textContent=e.message;}}
 $('semantic-search').onclick=query;
 $('semantic-teach').onclick=()=>{try{const next=[...pairs,[$('semantic-a').value,$('semantic-b').value]];associations(next);localStorage.setItem(key,JSON.stringify(next));pairs=next;show();query();}catch(e){$('semantic-result').textContent=e.message;}};
 $('semantic-clear').onclick=()=>{if(!confirm('Apagar associações ensinadas?'))return;try{localStorage.removeItem(key);pairs=[];show();query();}catch(e){$('semantic-result').textContent=e.message;}};
 show();return {query,suggest:goal=>search(getData(),goal,pairs,3).map(r=>r.label+' ('+r.kind+')').join('; ')};
}
