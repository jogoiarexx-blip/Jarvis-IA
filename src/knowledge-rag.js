// CP6 knowledge: retrieval over native teaching material; no training or network lookup.
import {MULTILANG_LESSONS} from './multilang-lessons-data.js';
import {WEBDEV_LESSONS} from './webdev-lessons-data.js';
import {SERVICE_LESSONS} from './service-lessons-data.js';
import {MANAGED_LESSONS} from './managed-lessons-data.js';
import {LOWLEVEL_LESSONS} from './lowlevel-lessons-data.js';
import {RUST_LESSONS} from './rust-lessons-data.js';
import {NATIVE_LESSONS} from './native-lessons-data.js';
import {JAVA_LESSONS} from './java-lessons-data.js';
import {PROGRAMMING_LESSONS} from './programming-lessons-data.js';
import {GAME_LESSONS} from './game-lessons-data.js';
import {EMULATION_LESSONS} from './emulation-lessons-data.js';
import {AI_LESSONS} from './ai-lessons-data.js';
import {GENERAL_LESSONS} from './general-lessons-data.js';
import {listTechnical} from './technical-library.js';
import {parseReasoningSchool,answerReasoningSchool} from './reasoning-school.js';
import {unsafeAction} from './portuguese.js';
import {lastMeaningfulTurn} from './social-dialogue.js';
import {matchReviewedReply} from './chat-replies.js';
import {reviewEvidence} from './evidence-review.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const key=s=>fold(s).replace(/^(?:o|a|os|as|um|uma) /,'').replace(/[.!?]+$/,'').trim();
const catalogs=[['programacao',PROGRAMMING_LESSONS],['jogos',GAME_LESSONS],['emulacao',EMULATION_LESSONS],['ia',AI_LESSONS],['geral',GENERAL_LESSONS],['java',JAVA_LESSONS],['native',NATIVE_LESSONS],['rust',RUST_LESSONS],['lowlevel',LOWLEVEL_LESSONS],['managed',MANAGED_LESSONS],['service',SERVICE_LESSONS],['webdev',WEBDEV_LESSONS],['multilang',MULTILANG_LESSONS]];
const safeText=(s,max)=>typeof s==='string'&&s.trim()&&!s.includes('\0')?s.trim().slice(0,max):'';
export const MAX_EVIDENCE=3;
const lessons=catalogs.flatMap(([scope,rows])=>rows.map(r=>({...r,scope,sourceId:scope+'/'+r.id,terms:[...new Set([r.title,...r.aliases].map(key))]})));
const technical=listTechnical().map(r=>({...r,sourceId:'tecnica/'+r.id,terms:[...new Set([r.title,...r.aliases].map(key))]}));
export function ragInfo(){return {lessons:lessons.length,technical:technical.length,domains:catalogs.length};}
export function ragRequest(input){
 if(typeof input!=='string'||input.length>1000||/[\r\n;]/.test(input))return null;
 const m=input.trim().match(/^(?:jarvis[, ]+)?(responder com conhecimento|gerar resposta com fontes|responder com mem[oó]ria)\s*:\s*(.{1,500})$/i);
 if(!m)return null;const query=m[2].trim();
 return query?{mode:/mem[oó]ria/i.test(m[1])?'memory':/^gerar/i.test(m[1])?'generate':'retrieve',query}:null;
}
function exact(topic){
 const k=key(topic);
 const deep=lessons.filter(r=>r.terms.includes(k));
 if(deep.length===1)return deep[0];
 if(deep.length>1)return null;
 const brief=technical.filter(r=>r.terms.includes(k));
 return brief.length===1?brief[0]:null;
}
function source(r,mode){
 const isDeep=!!r.explanation;
 const text=isDeep?(mode==='practice'?r.practice+'\nExemplo: '+r.example+'\nLimites: '+r.pitfalls:mode==='limits'?r.pitfalls:mode==='example'?r.example+'\nLimites: '+r.pitfalls:mode==='exercise'?r.exercise+'\nCritério: '+r.expected:r.explanation+'\nAplicação: '+r.practice+'\nLimites: '+r.pitfalls):r.definition+'\nAplicação: '+r.practice+'\nLimites: '+r.limit;
 return {id:r.sourceId,title:r.title,text:safeText(text,1050),reference:r.reference||null,kind:isDeep?'lição autoral':'nota técnica autoral'};
}
function resolveQuestion(query,context){
 const s=fold(query.replace(/^(?:jarvis|jarves)[, ]+/i,'')).replace(/[.!?]+$/,'').trim();
 const follow=[['practice',/^(?:como eu uso isso|como aplicar isso|na pratica)$/],['limits',/^(?:e os limites|quais os limites disso|quais sao os riscos disso)$/],['example',/^(?:me da um exemplo disso|me de um exemplo disso|exemplo disso)$/],['normal',/^(?:explica melhor|me explica melhor|continue explicando|resume isso)$/]];
 for(const [mode,re] of follow)if(re.test(s)){
  const active=lastMeaningfulTurn(context.turns||[]),topic=context.topic;
  if(!topic||active?.topic!==topic)return null;
  const r=exact(topic);return r?{rows:[r],mode,topic:r.title}:null;
 }
 const direct=exact(s);if(direct)return {rows:[direct],mode:'normal',topic:direct.title};
 const frames=[['practice',/^(?:como (?:posso )?(?:usar|aplicar|utilizar)|para que serve|pra que serve) (.+)$/],['limits',/^(?:quais (?:sao )?(?:os limites|os riscos|as desvantagens)|quais as limitacoes) de (.+)$/],['example',/^(?:exemplo (?:de|sobre)|me da um exemplo de|me de um exemplo de) (.+)$/],['exercise',/^(?:exercicio (?:de|sobre)) (.+)$/],['normal',/^(?:o que e|oq e|o que significa|como funciona|me explica|me explique|explique|aula sobre|aprofundar|fale sobre) (.+)$/]];
 for(const [mode,re] of frames){const m=s.match(re);if(!m)continue;const r=exact(m[1]);return r?{rows:[r],mode,topic:r.title}:null;}
 const cmp=s.match(/^(?:compare|qual (?:e )?a diferenca entre|diferenca entre) (.+?) e (.+)$/);
 if(cmp){const a=exact(cmp[1]),b=exact(cmp[2]);if(a&&b&&a.sourceId!==b.sourceId)return {rows:[a,b],mode:'compare',topic:a.title+' e '+b.title};}
 return null;
}
export function retrieveKnowledge(query,context={}){
 if(typeof query!=='string'||!query.trim()||query.length>500||/[\r\n;:<>"'()]/.test(query)||unsafeAction(query))return {topic:null,evidence:[],mode:'none'};
 const plan=parseReasoningSchool(query),reason=answerReasoningSchool(plan);
 if(reason&&reason.segments.every(s=>s.path)){
  const edges=reason.segments.flatMap(s=>s.path.edges);
  if(edges.length<=MAX_EVIDENCE)return {topic:reason.topic,mode:'reason',evidence:edges.map(e=>({id:'relacao/'+e.from+'-'+e.to,title:e.from+' → '+e.to,text:e.claim+'\nCondição: '+e.condition+'\nComo verificar: '+e.check,reference:null,kind:'relação condicional autoral'}))};
 }
 const found=resolveQuestion(query,context);
 if(!found)return {topic:null,evidence:[],mode:'none'};
 return {topic:found.topic,mode:found.mode,evidence:found.rows.map(r=>source(r,found.mode))};
}
// User memories never enter the model. Explicit local-only query, exact reviewed question or note topic.
export function retrieveMemory(query,{replies=[],notes=[],facts=[]}={}){
 if(typeof query!=='string'||!query.trim()||query.length>500||/[\r\n;]/.test(query))return {evidence:[],conflicts:false};
 const match=matchReviewedReply(replies,query);
 const matchedNotes=notes.filter(n=>typeof n?.topic==='string'&&key(n.topic)===key(query)&&n.id!=='chat-response-length');
 const selected=facts.filter(f=>typeof f==='string'&&(key(f)===key(query)||key(f.replace(/^(?:não|nao)(?:\s*:\s*|\s+)/i,''))===key(query))).map(text=>({text,source:'Fato ensinado'}));
 const review=reviewEvidence({facts:selected,memoryFacts:facts});
 const evidence=[];
 if(match)evidence.push({id:'memoria/resposta',title:'Resposta revisada pelo usuário',text:match.record.answer,reference:null,kind:'fonte declarada: '+match.record.source});
 for(const n of matchedNotes.slice(0,3))evidence.push({id:'memoria/nota-'+evidence.length,title:n.topic,text:n.text,reference:null,kind:'anotação do usuário: '+n.source});
 for(const f of review.safeFacts)evidence.push({id:'memoria/fato-'+evidence.length,title:'Fato ensinado',text:f.text,reference:null,kind:'não verificado externamente'});
 return {evidence:evidence.slice(0,3),conflicts:review.conflicts.length>0};
}
const sourceLine=(e,i)=>'['+(i+1)+'] '+e.title+' — '+e.kind+(e.reference?' | Referência para aprofundar: '+e.reference:'');
export function formatRetrieved(result,{generated=null,unavailable=false,memory=false}={}){
 if(!result.evidence.length)return (result.conflicts?'Há afirmações conflitantes na memória; não escolhi uma como verdadeira. ':'')+'Não encontrei evidência local suficiente para responder. Informe um conceito conhecido ou ensine uma informação revisada. Nenhum texto foi inventado.';
 const prefix=memory?'Memória local declarada pelo usuário (não verificada externamente; não enviada ao modelo).':generated?'Sugestão generativa experimental baseada no material recuperado; não verificada.':'Resposta fundamentada na biblioteca local (sem geração).';
 const body=generated?safeText(generated,1800):result.evidence.map((e,i)=>'['+(i+1)+'] '+e.title+'\n'+safeText(e.text,1050)).join('\n\n');
 const snippets=generated?'\n\nTrechos recuperados:\n'+result.evidence.map((e,i)=>'['+(i+1)+'] '+safeText(e.text,220)).join('\n'):'';
 const sources='\n\nFontes recuperadas:\n'+result.evidence.map(sourceLine).join('\n');
 const footer=(unavailable?'\nModelo local indisponível; usei recuperação determinística.':'')+(result.conflicts?'\nAfirmações explicitamente conflitantes foram excluídas.':'')+(memory?'\nRegistros pessoais não são fatos confirmados.':'\nReferências são indicações para estudo, não páginas consultadas ao vivo. Relações são condicionais; não comprovam diagnóstico.');
 return [prefix,body+snippets+sources+footer].join('\n\n').slice(0,3900);
}

// Recognize unique lesson names anywhere in a long question, preserving mention order.
export function lessonMentions(input){
 if(typeof input!=='string'||input.length>8000)return [];
 const words=' '+fold(input).replace(/[^a-z0-9+#*]+/g,' ')+' ';
 const hits=[];
 for(const row of lessons){
  for(const term of row.terms){
   if(term.length<4&&!['lod','css','sql','gpu','cpu','dom'].includes(term))continue;
   const i=words.indexOf(' '+term+' ');
   if(i<0||exact(term)!==row)continue;
   hits.push({i,end:i+term.length,row});
  }
 }
 const chosen=[];
 for(const hit of hits.sort((a,b)=>a.i-b.i||b.end-a.end)){
  if(chosen.some(h=>h.row===hit.row||hit.i<h.end))continue;
  chosen.push(hit);
  if(chosen.length===3)break;
 }
 return chosen.map(h=>source(h.row,'normal'));
}
