// CP5: supervised learning queue, separate from facts, replies and neural weights.
import {questionFrame,matchReviewedReply,validateReplies} from './chat-replies.js';
export const GAP_KEY='jarvis-learning-gaps-v1',MAX_GAPS=100;
export const emptyGaps=()=>({version:1,enabled:false,entries:[]});
const key=q=>q.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').replace(/[.!?]+$/,'');
function eligible(q){
 return typeof q==='string'&&q.length<=240&&!!questionFrame(q)&&
 !/\b(?:senha|password|token|api[ -]?key|cpf|cnpj|segredo|credencial|chave privada|meu email|meu telefone)\b/i.test(q)&&!/\d{5,}|@/.test(q);
}
const date=s=>typeof s==='string'&&s.length<=32&&Number.isFinite(Date.parse(s));
export function validateGaps(s){
 if(!s||s.version!==1||typeof s.enabled!=='boolean'||!Array.isArray(s.entries)||s.entries.length>MAX_GAPS)throw Error('Fila de aprendizado inválida');
 const seen=new Set();
 const entries=s.entries.map(r=>{
  if(!r||!eligible(r.question)||!date(r.first)||!date(r.last)||Date.parse(r.first)>Date.parse(r.last)||!Number.isSafeInteger(r.count)||r.count<1||r.count>100000||seen.has(key(r.question)))throw Error('Registro de lacuna inválido');
  seen.add(key(r.question));return {question:r.question.trim(),first:r.first,last:r.last,count:r.count};
 });
 return {version:1,enabled:s.enabled,entries};
}
export function readGaps(storage){const raw=storage.getItem(GAP_KEY);return raw===null?emptyGaps():validateGaps(JSON.parse(raw));}
export function setGapConsent(state,enabled,approved=false){
 if(approved!==true||typeof enabled!=='boolean')throw Error('Confirmação necessária');
 return {...validateGaps(state),enabled};
}
export function observeGap(state,question,result,at){
 state=validateGaps(state);
 // A lookup with no material is not proof of falsehood; never inspect or store the generated answer.
 if(!state.enabled||!eligible(question)||!Array.isArray(result?.sources)||result.sources.length!==0||
 !Array.isArray(result?.conflicts)||result.conflicts.length!==0||result.review?.blockedFacts>0||!date(at))return state;
 const q=question.trim(),k=key(q),old=state.entries.find(r=>key(r.question)===k);
 if(old)return validateGaps({...state,entries:state.entries.map(r=>r===old?{...r,last:Date.parse(at)>Date.parse(r.last)?at:r.last,count:Math.min(100000,r.count+1)}:r)});
 if(state.entries.length>=MAX_GAPS)return state; // Never evict old questions silently.
 return validateGaps({...state,entries:[...state.entries,{question:q,first:at,last:at,count:1}]});
}
export function removeGap(state,question,approved=false){
 if(approved!==true)throw Error('Confirmação necessária');
 state=validateGaps(state);return {...state,entries:state.entries.filter(r=>key(r.question)!==key(question))};
}
export function gapOverview(state,replies){
 state=validateGaps(state);replies=validateReplies(replies);
 const rows=state.entries.map(r=>({...r,resolved:!!matchReviewedReply(replies,r.question)})).sort((a,b)=>Number(a.resolved)-Number(b.resolved)||b.count-a.count||b.last.localeCompare(a.last));
 return {enabled:state.enabled,total:rows.length,pending:rows.filter(r=>!r.resolved).length,resolved:rows.filter(r=>r.resolved).length,rows};
}
export function formatGapOverview(g){
 return 'Escola de aprendizado contínuo — '+(g.enabled?'registro autorizado':'registro desativado')+'.\n'+g.pending+' lacuna(s) sem resposta revisada; '+g.resolved+' com resposta revisada pelo usuário.\n'+g.rows.filter(r=>!r.resolved).slice(0,5).map(r=>'• '+r.question+' ('+r.count+' ocorrência(s))').join('\n')+'\nAs lacunas não são fatos nem exemplos de treinamento neural. Abra a escola no painel de conversa para revisar.';
}
