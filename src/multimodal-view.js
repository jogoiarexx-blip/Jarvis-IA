import {singleMemo} from './runtime-cache.js';
import {MULTIMODAL_KEY,validateMultimodal,makeObservation,learnObservation,removeObservation,reviseObservation,draftFromReport,buildMultimodalIndex,retrieveMultimodal,relatedObservations,summarizeMatches} from './multimodal-memory.js';
export function mountMultimodal(){
 const $=id=>document.getElementById(id),out=$('multi-result');let list=[],editing=null,extractor='manual';
 try{list=validateMultimodal(JSON.parse(localStorage.getItem(MULTIMODAL_KEY)||'[]'));}catch{out.textContent='Memória anterior inválida ou indisponível.';}
 function pairs(){try{return JSON.parse(localStorage.getItem('jarvis-associations-v1')||'[]');}catch{return [];}}
 const memo=singleMemo(buildMultimodalIndex);let revision=0;
 function index(){const p=pairs(),key=revision+':'+JSON.stringify(p);try{return memo.get(key,list,p);}catch{return memo.get(revision+':fallback',list);}}
 function save(a){const valid=validateMultimodal(a);localStorage.setItem(MULTIMODAL_KEY,JSON.stringify(valid));list=valid;revision++;memo.clear();render();}
 function fill(o){$('multi-modality').value=o.modality;$('multi-source').value=o.source;$('multi-title').value=o.title;$('multi-text').value=o.text;$('multi-tags').value=o.tags.join(', ');extractor=o.extractor;}
 function reset(){editing=null;extractor='manual';$('multi-modality').disabled=false;$('multi-source').disabled=false;fill({modality:'texto',source:'',title:'',text:'',tags:[],extractor:'manual'});$('multi-save').textContent='Aprender observação revisada';}
 function render(){const root=$('multi-list');root.replaceChildren();$('multi-count').textContent=list.length+' / 120 observações';for(const o of list){const row=document.createElement('div'),label=document.createElement('p');label.textContent=o.title+' | '+o.modality+' | '+o.source;row.append(label);
 for(const [name,fn] of [['Relacionar',()=>{out.textContent=summarizeMatches(relatedObservations(index(),o.id))||'Nenhuma associação entre modalidades.';}],['Corrigir',()=>{editing=o.id;fill(o);$('multi-modality').disabled=true;$('multi-source').disabled=true;$('multi-save').textContent='Salvar correção revisada';}],['Excluir',()=>{if(confirm('Excluir esta observação da memória multimodal?')){save(removeObservation(list,o.id));if(editing===o.id)reset();out.textContent='Observação excluída.';}}]]){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{try{fn();}catch(e){out.textContent=e.message;}};row.append(b);}root.append(row);}}
 $('multi-new').onclick=reset;
 $('multi-save').onclick=()=>{try{const d={modality:$('multi-modality').value,source:$('multi-source').value,title:$('multi-title').value,text:$('multi-text').value,tags:$('multi-tags').value.split(',').map(x=>x.trim()).filter(Boolean),extractor};
 if(!confirm('Salvar somente esta observação revisada? Ela não será tratada como fato lógico comprovado.'))return;
 if(editing)save(reviseObservation(list,editing,d,true));else save(learnObservation(list,makeObservation(d,crypto.randomUUID()),true));reset();out.textContent='Observação salva com origem identificada.';}catch(e){out.textContent=e.message;}};
 $('multi-search').onclick=()=>{try{out.textContent=summarizeMatches(retrieveMultimodal(index(),$('multi-query').value,{modality:$('multi-filter').value}))||'Nenhuma observação relacionada.';}catch(e){out.textContent=e.message;}};
 $('multi-clear').onclick=()=>{if(confirm('Apagar todas as observações multimodais?'))try{save([]);reset();out.textContent='Memória multimodal limpa.';}catch(e){out.textContent=e.message;}};
 render();reset();
 return {draft(source,tool,report){const d=draftFromReport(source,tool,report);reset();fill(d);$('multi-modality').disabled=true;$('multi-source').disabled=true;out.textContent='Rascunho recebido de '+tool+'. Revise e aprove antes de salvar.';},suggest(q){try{return summarizeMatches(retrieveMultimodal(index(),q.slice(0,500),{limit:3}));}catch{return '';}}};
}
