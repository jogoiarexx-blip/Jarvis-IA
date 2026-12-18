import {reasonPath,reviewReasoningPath} from './reasoning-school.js';
import {listTechnical} from './technical-library.js';
import {REASONING_EDGES} from './reasoning-school-data.js';

const prefix='Relações · ';
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const ids=new Set(REASONING_EDGES.flatMap(e=>[e.from,e.to]));
const aliases={fps:['qps','quadros por segundo','taxa de quadros'],gpu:['placa grafica'],instancing:['instancias','instanced mesh'],pool:['pooling'],atlas:['atlas'],vram:['memoria da placa de video']};
const notes=listTechnical().filter(n=>ids.has(n.id));
const title=id=>notes.find(n=>n.id===id)?.title;
const terms=notes.flatMap(n=>[n.title,...n.aliases,...(aliases[n.id]||[])].map(t=>({id:n.id,key:' '+norm(t)+' '})));
function concepts(query){
 const text=' '+norm(query)+' ';
 const hits=terms.map(t=>({...t,i:text.indexOf(t.key)})).filter(t=>t.i>=0).sort((a,b)=>a.i-b.i||b.key.length-a.key.length);
 const result=[];
 let end=0;
 for(const t of hits){
  if(t.i<end)continue;
  end=t.i+t.key.length-1;
  if(!result.includes(t.id))result.push(t.id);
 }
 return result;
}
export function connections(q,prev){
 if(/\b(?:nao|n|sem|publique|publicar|execute|executar|criar|crie|remover|antes|depois|apague|ensine|analise|corrija|otimize)\b/.test(q))return null;
 const prior=prev?.topic?.startsWith(prefix)?prev.topic.slice(prefix.length).split(' '):[];
 const follow=prior.length>=2&&prior.every(id=>ids.has(id));
 if(follow&&prior.length<=4&&/^(?:e )?(?:como (?:eu )?(?:testo|verifico|meco|confirmo)(?: isso)?|como testar|como medir|testes|e na pratica|na pratica)$/.test(q)){
  const checks=new Set();
  for(const id of prior.slice(0,-1)){
   const path=reasonPath(id,prior.at(-1));
   if(reviewReasoningPath(path,id,prior.at(-1)))for(const e of path.edges)checks.add(e.check);
  }
  if(checks.size)return {topic:prev.topic,text:'Verificação de '+title(prior.at(-1))+'\n'+[...checks].map((c,i)=>(i+1)+'. '+c).join('\n')};
 }
 const linked=follow&&/^(e |agora |tbm |tambem |e se )/.test(q);
 if(!linked&&!/\b(?:pq|por que|sera q|sera que|q q|oq|tem a ver|melhora|melhoram|aumenta|aumentam|ajudam|ajuda|influenciam|impactam|muda|pesam|pesa|afetam|ganho|ganhar|aumentar|subir|baixar)\b/.test(q))return null;
 if(/^(como|de que forma) .+ (afeta|influencia|impacta|ajuda|se relaciona com) /.test(q))return null;
 const found=concepts(q);
 if(!found.length||found.length>4)return null;
 if(found.length===1&&linked){
  if(found[0]===prior.at(-1))return null;
  found.push(prior.at(-1));
 }
 if(found.length<2)return null;
 const target=found.at(-1);
 const blocks=[];
 let count=0;
 for(const id of found.slice(0,-1)){
  const path=reasonPath(id,target);
  if(!reviewReasoningPath(path,id,target)){
   blocks.push('Não encontrei uma ligação cadastrada de '+title(id)+' para '+title(target)+'.');
   continue;
  }
  count++;
  blocks.push(path.ids.map(title).join(' → ')+'\n'+path.edges.map(e=>'• '+e.claim+' '+e.condition).join('\n'));
 }
 if(!count){
  if(linked)return {topic:prev.topic,text:'Não encontrei um caminho de '+title(found[0])+' até '+title(target)+' na base local. Qual outra técnica você quer comparar?'};
  return null;
 }
 return {topic:prefix+found.join(' '),text:blocks.join('\n\n')+'\n\nEssas relações são condicionais. O resultado depende de medições. Pergunte “como eu testo isso?” para conferir cada etapa.'};
}
