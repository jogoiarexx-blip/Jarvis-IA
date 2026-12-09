import {parseDocument,extract,indexDocuments,retrieve,validateLibrary} from './documents.js';
export function mountDocuments(learn){
 const $=id=>document.getElementById(id),key='jarvis-documents-v1',out=$('doc-result');let docs=[],index=[],pending=null,busy=false;
 try{docs=validateLibrary(JSON.parse(localStorage.getItem(key)||'[]'));}catch{}
 function render(){index=indexDocuments(docs);const root=$('doc-list');root.replaceChildren();docs.forEach((d,i)=>{const row=document.createElement('div'),b=document.createElement('button');row.textContent=d.name+' · '+d.chunks.length+' trechos ';b.textContent='Excluir';b.onclick=()=>{if(busy||!confirm('Excluir documento do índice? Fatos já aprovados permanecem na memória.'))return;try{save(docs.filter((_,j)=>j!==i));}catch(e){out.textContent=e.message;}};row.append(b);root.append(row);});}
 function save(next){validateLibrary(next);localStorage.setItem(key,JSON.stringify(next));docs=next;render();}
 $('doc-file').onchange=async e=>{if(busy)return;busy=true;pending=null;$('doc-save').disabled=true;$('doc-learn').disabled=true;try{const f=e.target.files[0];if(!f)return;if(f.size>400000)throw Error('Arquivo muito grande.');pending=parseDocument(f.name,await f.text());out.textContent='Prévia: '+pending.name+'\n'+pending.chunks.slice(0,3).join('\n\n');$('doc-save').disabled=false;}catch(err){out.textContent=err.message;}finally{busy=false;e.target.value='';}};
 $('doc-save').onclick=()=>{if(!pending||busy)return;try{save([...docs,pending]);out.textContent='Documento indexado: '+pending.name;const k=extract(pending);$('doc-candidates').value=JSON.stringify(k,null,2);$('doc-learn').disabled=!k.facts.length&&!k.rules.length;pending=null;$('doc-save').disabled=true;}catch(e){out.textContent=e.message;}};
 $('doc-learn').onclick=()=>{try{const k=JSON.parse($('doc-candidates').value);if(!confirm('Adicionar os fatos e regras revisados à memória?'))return;learn(k);out.textContent='Conhecimentos aprovados adicionados.';$('doc-learn').disabled=true;}catch(e){out.textContent=e.message;}};
 $('doc-search').onclick=()=>{out.textContent=retrieve(index,$('doc-query').value).map(r=>r.name+' #'+r.part+'\n'+r.text).join('\n\n')||'Nenhum trecho relacionado.';};
 render();return {suggest:q=>retrieve(index,q,3).map(r=>r.name+' #'+r.part+': '+r.text.slice(0,500)).join('\n')};
}
