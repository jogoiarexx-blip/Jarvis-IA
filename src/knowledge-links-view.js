import {LINKS_KEY,readAssociationContext,buildAssociations,reviewLink,deleteLink,exploreAssociations,formatAssociations} from './knowledge-links.js';
export function mountKnowledgeLinks(){
 const $=id=>document.getElementById(id),out=$('links-result');let graph=null;
 const context=()=>readAssociationContext(localStorage,$('links-scope').value);
 function refresh(){try{const c=context();graph=buildAssociations(c);$('links-stats').textContent=graph.nodes.length+' conhecimentos · '+graph.edges.length+' relações · '+graph.stale+' antigas/inativas neste escopo';for(const id of ['links-from','links-to']){const select=$(id),old=select.value;select.replaceChildren();for(const n of graph.nodes){const o=document.createElement('option');o.value=n.id;o.textContent=n.label+' ['+n.kind+']';select.append(o);}if(graph.nodes.some(n=>n.id===old))select.value=old;}
 const list=$('links-list');list.replaceChildren();const active=c.projects.active;
 for(const l of c.links.links.filter(x=>$('links-scope').value==='global'?![x.from,x.to].some(id=>id.startsWith('p:')):active&&[x.from,x.to].some(id=>id.startsWith('p:'+active+':')))){
 const row=document.createElement('p'),a=graph.nodes.find(n=>n.id===l.from),b=graph.nodes.find(n=>n.id===l.to),btn=document.createElement('button');row.textContent=(a?.label||l.from)+' → '+l.type+' → '+(b?.label||l.to)+' | revisão '+l.strength+'/3'+(a?.stamp!==l.fromStamp||b?.stamp!==l.toStamp?' | antiga/inativa':'')+' | '+l.source+' ';btn.type='button';btn.textContent='Excluir';btn.onclick=()=>{if(confirm('Excluir relação revisada?'))try{localStorage.setItem(LINKS_KEY,JSON.stringify(deleteLink(context().links,l.id,true)));refresh();out.textContent='Relação excluída.';}catch(e){out.textContent=e.message;}};row.append(btn);list.append(row);}
 }catch(e){out.textContent=e.message;graph=null;}}
 $('links-scope').onchange=refresh;
 $('links-search').onclick=()=>{try{out.textContent=formatAssociations(exploreAssociations(context(),$('links-query').value));}catch(e){out.textContent=e.message;}};
 $('links-experience').onclick=async()=>{try{const {queryExperience}=await import('./experience-retrieval.js');out.textContent=queryExperience(localStorage,$('links-scope').value,$('links-query').value);}catch(e){out.textContent=e.message;}};
 $('links-recommend').onclick=async()=>{try{const {queryRecommendations}=await import('./experience-recommendations.js');out.textContent=queryRecommendations(localStorage,$('links-scope').value,$('links-query').value);}catch(e){out.textContent=e.message;}};
 $('links-save').onclick=()=>{try{const c=context(),g=buildAssociations(c),draft={id:crypto.randomUUID(),from:$('links-from').value,to:$('links-to').value,type:$('links-type').value,source:$('links-source').value,at:new Date().toISOString()};const next=reviewLink(c.links,g,draft,true);if(!confirm('Registrar ou reforçar esta relação revisada? Isso não comprova causalidade nem executa tarefas.'))return;localStorage.setItem(LINKS_KEY,JSON.stringify(next));refresh();out.textContent='Relação revisada salva.';}catch(e){out.textContent=e.message;}};
 refresh();return {refresh};
}
