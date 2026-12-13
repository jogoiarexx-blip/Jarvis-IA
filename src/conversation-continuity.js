// CP2: read-only conversational continuity. No inferred authorization or cross-chat recall.
import {lastMeaningfulTurn} from './social-dialogue.js';
import {listTechnical} from './technical-library.js';
import {unsafeAction} from './portuguese.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const clean=s=>typeof s==='string'?s.trim():'';
const strip=s=>s.replace(/^(?:o|a|os|as|um|uma) /,'');
let aliases;
function conceptKey(topic){
 const q=strip(fold(topic));
 aliases??=listTechnical().map(n=>({id:n.id,terms:[n.title,...n.aliases].map(fold)}));
 const rows=aliases.filter(n=>n.terms.includes(q));
 return rows.length===1?'concept:'+rows[0].id:'topic:'+q;
}
function topics(turns){
 const seen=new Set(),result=[];
 for(const turn of turns.slice(-30).reverse()){
 const topic=clean(turn?.topic);
 if(!topic||topic.length>500)continue;
 const key=conceptKey(topic);if(seen.has(key))continue;
 seen.add(key);result.push({key,topic});
 }
 return result;
}
const followups=[
 ['brief',/^(?:e |entao )?(?:resume isso|resume pra mim|me da um resumo disso|me explica em poucas palavras|explica de forma resumida|da pra resumir isso)$/],
 ['practice',/^(?:e |entao )?(?:como eu uso isso|como eu aplico isso|como uso isso na pratica|me mostra um exemplo disso|me da um exemplo disso|me de um exemplo disso|como funciona na pratica)$/],
 ['limits',/^(?:e |entao )?(?:quais (?:sao )?os pontos fracos disso|quais (?:sao )?os riscos disso|que cuidados devo ter com isso|isso tem alguma limitacao|o que pode dar errado com isso)$/],
 ['sources',/^(?:e |entao )?(?:onde eu posso estudar isso|onde posso aprender mais sobre isso|de onde voce tirou essa informacao|tem alguma referencia sobre isso|me mostra a fonte disso)$/]
];
export function continuityRequest(input,{turns=[],topic=null}={}){
 if(typeof input!=='string'||input.length>240||!input.trim()||/[\r\n;:<>"'()]/.test(input)||unsafeAction(input)||!Array.isArray(turns))return null;
 const s=fold(input).replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'');
 if(/[?!]/.test(s))return null;
 const active=lastMeaningfulTurn(turns),current=clean(topic);
 const grounded=!!current&&clean(active?.topic)===current;
 const recent=topics(turns);
 for(const [mode,re] of followups)if(re.test(s)){
  return grounded?{kind:'query',query:current,mode}:{kind:'clarify',text:'Qual assunto você quer aprofundar? Diga o nome do conceito para eu não usar um contexto antigo.'};
 }
 if(/^(?:quais assuntos (?:ja )?conversamos|sobre o que ja falamos|quais temas ja vimos|quais assuntos discutimos)$/.test(s)){
  return {kind:'recap',text:recent.length?'Assuntos identificados nesta conversa, dos mais recentes aos mais antigos:\n'+recent.slice(0,6).map((r,i)=>(i+1)+'. '+r.topic).join('\n')+'\nDiga qual assunto quer retomar.':'Ainda não identifiquei assuntos de conhecimento nesta conversa.'};
 }
 if(/^(?:vamos voltar ao assunto anterior|volta ao assunto anterior|volte ao assunto anterior|retome o assunto anterior|qual era o assunto anterior)$/.test(s)){
  if(!grounded)return {kind:'clarify',text:'Não há um assunto atual confirmado. Diga qual tema quer retomar.'};
  const earlier=recent.find(x=>x.key!==conceptKey(current));
  if(!earlier)return {kind:'clarify',text:'Não encontrei outro assunto nesta conversa. Qual tema quer discutir?'};
  return s.startsWith('qual')?{kind:'recap',text:'O assunto anterior identificado foi '+earlier.topic+'.'}:{kind:'query',query:earlier.topic,mode:'normal',resume:true};
 }
 const m=s.match(/^(?:vamos voltar (?:a|ao|para|pra)|volta (?:a|ao|para|pra)|volte (?:a|ao|para|pra)|retome (?:o assunto )?|quero voltar a falar de|vamos retomar) (.{1,100})$/);
 // Named recall requires an exact topic or a unique technical alias actually seen in this chat.
 if(m){
  const key=conceptKey(m[1]),hit=recent.find(x=>x.key===key);
  return hit?{kind:'query',query:hit.topic,mode:'normal',resume:true}:{kind:'clarify',text:'Não encontrei esse assunto entre os temas recentes desta conversa. Faça uma pergunta explícita sobre ele.'};
 }
 return null;
}
