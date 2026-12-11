import {localEmbeddings,approximateTechnical,formatRelated,clearLocalEmbeddings,embeddingCacheInfo} from './word-embeddings.js';
import {evaluateEmbeddings} from './embedding-evaluation.js';
export const EMBEDDING_PREF='jarvis-embedding-suggestions-v1';
export function embeddingEnabled(){try{return localStorage.getItem(EMBEDDING_PREF)==='true';}catch{return false;}}
export function mountEmbeddings(){
 const $=id=>document.getElementById(id),out=$('embedding-result');
 $('embedding-chat').checked=embeddingEnabled();
 $('embedding-chat').onchange=()=>{try{localStorage.setItem(EMBEDDING_PREF,String($('embedding-chat').checked));}catch{$('embedding-chat').checked=false;out.textContent='Não foi possível salvar preferência.';}};
 function info(){const m=localEmbeddings();$('embedding-status').textContent=m.info.vocabulary+' palavras · '+m.info.dimensions+' dimensões · '+m.info.weightBytes+' bytes de buffers de vetores e índices (antes: '+m.info.denseEquivalentBytes+' bytes; não RAM total)';return m;}
 $('embedding-release').onclick=()=>{const r=clearLocalEmbeddings();$('embedding-status').textContent='Índice temporário liberado; será reconstruído quando necessário.';out.textContent=JSON.stringify(r,null,2);};
 $('embedding-train').onclick=()=>{try{info();out.textContent='Índice de vetores aprendido das notas locais, pronto nesta sessão.';}catch(e){out.textContent=e.message;}};
 $('embedding-search').onclick=()=>{try{info();const q=$('embedding-query').value,r=approximateTechnical(q);out.textContent=r.exact?'Há correspondência exata; use a pesquisa técnica acima.':formatRelated(r)||'Evidência lexical insuficiente para sugerir um conceito.';}catch(e){out.textContent=e.message;}};
 $('embedding-neighbors').onclick=()=>{try{const m=info(),rows=m.neighbors($('embedding-query').value);out.textContent=rows.length?'Palavras que aparecem em contextos semelhantes (não necessariamente sinônimos):\n'+rows.map(x=>x.word+' — '+x.score.toFixed(3)).join('\n'):'Informe uma palavra conhecida do corpus.';}catch(e){out.textContent=e.message;}};
 $('embedding-evaluate').onclick=()=>{try{info();out.textContent=JSON.stringify(evaluateEmbeddings(),null,2);}catch(e){out.textContent=e.message;}};
}
