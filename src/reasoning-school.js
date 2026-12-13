import {listTechnical} from './technical-library.js';
import {REASONING_EDGES} from './reasoning-school-data.js';
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const strip=s=>s.trim().replace(/^(?:o|a|os|as|um|uma)\s+/i,'');
function concepts(){
 const notes=listTechnical(),byId=new Map(notes.map(n=>[n.id,n])),aliases=new Map();
 for(const n of notes)for(const a of new Set([n.title,...n.aliases].map(norm))){if(!aliases.has(a))aliases.set(a,new Set());aliases.get(a).add(n.id);}
 return {byId,resolve(term){const ids=aliases.get(norm(strip(term)));return ids?.size===1?[...ids][0]:null;}};
}
export function reasonPath(from,to,{maxDepth=3}={}){
 if(!Number.isInteger(maxDepth)||maxDepth<1||maxDepth>3)throw Error('Profundidade inválida');
 const {byId}=concepts();if(!byId.has(from)||!byId.has(to)||from===to)return null;
 const queue=[{ids:[from],edges:[]}];let visited=0;
 for(let i=0;i<queue.length&&i<256;i++){
  const current=queue[i];visited++;
  if(current.ids.at(-1)===to)return {ids:current.ids,edges:current.edges,visited,conditions:current.edges.map(e=>e.condition),checks:current.edges.map(e=>e.check)};
  if(current.edges.length>=maxDepth)continue;
  for(const edge of REASONING_EDGES)if(edge.from===current.ids.at(-1)&&!current.ids.includes(edge.to)&&queue.length<256)queue.push({ids:[...current.ids,edge.to],edges:[...current.edges,edge]});
 }
 return null;
}
export function parseReasoningSchool(input){
 if(typeof input!=='string'||input.length>500||/[;:\r\n]/.test(input))return null;
 const s=input.trim().replace(/^(?:jarvis|jarves)[, ]+/i,'').replace(/[.!?]+$/,'').trim();
 if(/[?!]/.test(s))return null;
 let terms;
 const pair=s.match(/^(?:como|de que forma)\s+(.{1,100}?)\s+(?:afeta|influencia|impacta|ajuda(?: a melhorar)?|se relaciona com)\s+(.{1,100})$/i);
 const chain=s.match(/^(?:qual (?:é )?a rela[cç][aã]o entre|como se relacionam)\s+(.+)$/i)||s.match(/^como\s+(.+?)\s+se relacionam$/i);
 if(pair)terms=[pair[1],pair[2]];else if(chain)terms=chain[1].split(/\s*,\s*|\s+e\s+/i);else return null;
 if(terms.length<2||terms.length>4||terms.some(x=>!x.trim()||x.length>100))return null;
 const c=concepts(),ids=terms.map(c.resolve);
 if(ids.some(x=>!x)||new Set(ids).size!==ids.length)return null;
 return {ids,topic:ids.map(x=>c.byId.get(x).title).join(' e ')};
}
export function answerReasoningSchool(plan){
 if(!plan||!Array.isArray(plan.ids)||plan.ids.length<2||plan.ids.length>4)return null;
 const {byId}=concepts();if(new Set(plan.ids).size!==plan.ids.length||plan.ids.some(x=>!byId.has(x)))return null;
 const title=id=>byId.get(id).title;
 const segments=plan.ids.slice(1).map((id,i)=>({from:plan.ids[i],to:id,path:reasonPath(plan.ids[i],id)}));
 if(!segments.some(x=>x.path))return null;
 const parts=['Relação técnica: '+plan.ids.map(title).join(' → ')];
 for(const seg of segments){
  if(!seg.path){parts.push('Não encontrei cadeia direcionada cadastrada de '+title(seg.from)+' para '+title(seg.to)+'. Não vou presumir a ligação.');continue;}
  parts.push('Cadeia de explicação: '+seg.path.ids.map(title).join(' → '));
  for(const [i,e] of seg.path.edges.entries())parts.push((i+1)+'. '+e.claim+'\nCondição: '+e.condition+'\nComo verificar: '+e.check);
 }
 const references=[...new Set(segments.flatMap(s=>s.path?.ids||[]).map(id=>byId.get(id).reference).filter(Boolean))];
 const footer='Fonte: relações técnicas autorais e biblioteca local do Jarvis.'+(references.length?' Referências para aprofundar: '+references.join(' | '):'')+'\nAs etapas são condicionais, não prova de causalidade transitiva, nem diagnóstico do seu projeto. Verifique cada condição com medições reais.';
 const body=parts.join('\n\n');return {topic:plan.ids.map(title).join(' e '),text:(body.length>2900?body.slice(0,2900)+'…\nCadeia exibida parcialmente.':body)+'\n\n'+footer,segments};
}
