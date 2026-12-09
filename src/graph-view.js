import {buildGraph,diagnose} from './graph.js';
export function renderGraph(root,data,filter=''){
 const g=buildGraph(data), q=filter.trim().toLowerCase(), byId=new Map(g.nodes.map(n=>[n.id,n]));
 const matches=new Set(g.nodes.filter(n=>n.kind!=='rule'&&n.label.includes(q)).map(n=>n.id));
 const rules=g.nodes.filter(n=>n.kind==='rule'&&g.edges.some(e=>(e.from===n.id&&matches.has(e.to))||(e.to===n.id&&matches.has(e.from))));
 root.replaceChildren();
 const summary=document.createElement('p');summary.textContent=g.nodes.filter(n=>n.kind!=='rule').length+' conceitos · '+g.edges.length+' conexões';root.append(summary);
 const list=document.createElement('ul');
 for(const n of g.nodes.filter(n=>matches.has(n.id)).slice(0,100)){const li=document.createElement('li');li.textContent=n.label+' — '+({fact:'fato',inferred:'inferido',unknown:'não comprovado'}[n.kind]);list.append(li);}root.append(list);
 const ns='http://www.w3.org/2000/svg';
 for(const r of rules.slice(0,50)){
 const inputs=g.edges.filter(e=>e.to===r.id).map(e=>byId.get(e.from).label),output=byId.get(g.edges.find(e=>e.from===r.id).to).label;
 const line=document.createElement('div');line.style.cssText='padding:8px;border:1px solid #24556b;margin:6px 0;overflow-wrap:anywhere';
 line.textContent=inputs.join(' + ')+' → [E] → '+output+' | '+(r.active?'regra satisfeita':'regra pendente');root.append(line);
 }
 if(matches.size>100||rules.length>50){const p=document.createElement('p');p.textContent='Visualização limitada a 100 conceitos e 50 regras; use a busca.';root.append(p);}
}
export function missingText(data,goal){const d=diagnose(data,goal);return d.known?'':d.alternatives.length?'\nCondições diretas faltantes:\n'+d.alternatives.map(a=>a.missing.join(' + ')).join('\nOU\n'):'\nNenhuma regra direta ensinada para este objetivo.';}
