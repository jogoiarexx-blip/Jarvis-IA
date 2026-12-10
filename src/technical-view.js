import {mountEmbeddings} from './embedding-view.js';
import {libraryInfo,listTechnical,searchTechnical,formatTechnical} from './technical-library.js';
export function mountTechnical(){
 const $=id=>document.getElementById(id),info=libraryInfo(),out=$('technical-result'),select=$('technical-category');
 $('technical-count').textContent=info.total+' conceitos em '+info.categories.length+' áreas · versão '+info.version;
 for(const c of info.categories){const o=document.createElement('option');o.value=o.textContent=c;select.append(o);}
 function show(){const q=$('technical-query').value.trim(),category=select.value;if(q){const rows=searchTechnical(q,{category,limit:5});out.textContent=formatTechnical(rows)||'Nenhum conceito correspondente. Tente outro termo.';}else out.textContent=listTechnical(category).map(r=>r.title+' — '+r.definition).join('\n\n');}
 $('technical-search').onclick=show;select.onchange=show;
 $('technical-query').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();show();}};
 show();mountEmbeddings();return {lookup(q){return formatTechnical(searchTechnical(q));}};
}
