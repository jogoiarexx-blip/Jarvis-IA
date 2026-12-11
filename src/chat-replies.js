import {unsafeAction} from './portuguese.js';
// CP46-E: explicit, local, revisable conversation corrections. Never execute retrieved text.
import {keywords} from './chat-conversation.js';
export const REPLY_KEY='jarvis-reviewed-replies-v1';
const norm=s=>s.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
const bounded=(s,n)=>{if(typeof s!=='string'||!s.trim()||s.length>n||s.includes('\0'))throw Error('Texto inválido ou acima do limite');return s.trim();};
export function validateReplies(a){
 if(!Array.isArray(a)||a.length>80)throw Error('Até 80 correções');
 const keys=new Set(),ids=new Set();let chars=0;
 return a.map(x=>{if(!x||typeof x.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(x.id)||ids.has(x.id)||typeof x.at!=='string'||x.at.length>32||!Number.isFinite(Date.parse(x.at)))throw Error('Registro inválido');
 const question=bounded(x.question,500),answer=bounded(x.answer,1600),source=bounded(x.source,160),key=norm(question);if(!key||keys.has(key))throw Error('Pergunta repetida');keys.add(key);ids.add(x.id);chars+=question.length+answer.length+source.length;if(chars>120000)throw Error('Limite de 120 mil caracteres');return {id:x.id,question,answer,source,at:x.at};});
}
export function saveReply(a,x,approved=false){if(approved!==true)throw Error('Aprovação necessária');a=validateReplies(a);const q=bounded(x.question,500);return validateReplies([...a.filter(r=>norm(r.question)!==norm(q)),x]);}
export function removeReply(a,id,approved=false){if(approved!==true)throw Error('Aprovação necessária');return validateReplies(a).filter(r=>r.id!==id);}
export function exactReply(a,q){return validateReplies(a).find(x=>norm(x.question)===norm(q))??null;}
// 0.8.4: bounded transfer of reviewed definitions across equivalent question frames.
// No similarity-only answer substitution; preserve accents, digits and subject boundaries.
export function definitionKey(q){
 if(typeof q!=='string'||q.length>500||/[\r\n;:]/.test(q)||unsafeAction(q))return null;
 const s=norm(q).replace(/^(?:jarvis|jarves)[, ]+/,'');
 const m=/^(?:o que [eé]|oq [eé]|o q [eé]|o que significa|oq significa|qual (?:[eé] )?o significado de)\s+(.+)$/u.exec(s);
 if(!m)return null;
 const subject=m[1].trim();
 if(subject.length>100||subject.split(/\s+/).length>10||!/^[\p{L}\p{N}][\p{L}\p{N} -]*$/u.test(subject)||/\b(?:isso|aquilo|isto|ele|ela|eles|elas|e|depois|tamb[eé]m|porqu[eê]|por que|como|quando|onde|qual|quais|quanto|quem|fa[çc]a|fazer|mande|mandar|mude|mudar|salve|salvar|converta|converter|analise|analisar|audite|auditar|liste|listar|extraia|extrair|encontre|encontrar)\b/u.test(subject))return null;
 return 'definition:'+subject;
}
export function matchReviewedReply(a,q){
 const rows=validateReplies(a),exact=exactReply(rows,q);
 if(exact)return {kind:'exact',record:exact};
 const key=definitionKey(q);if(!key)return null;
 const matches=rows.filter(x=>definitionKey(x.question)===key);
 // Conflicting or duplicated interpretations require exact wording or human review.
 return matches.length===1?{kind:'equivalent-definition',record:matches[0]}:null;
}
export function formatReviewedMatch(match){
 if(!match)return '';
 return (match.kind==='equivalent-definition'?'Pergunta equivalente reconhecida (definição):\n':'')+formatReplies([match.record]);
}
export function searchReplies(a,q){const terms=keywords(q);if(!terms.length)return [];return validateReplies(a).map(r=>{const k=new Set(keywords(r.question+' '+r.answer));return {r,score:terms.filter(t=>k.has(t)).length/terms.length};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.r.at.localeCompare(a.r.at)).slice(0,3).map(x=>x.r);}
export function formatReplies(rows){return rows.map(r=>'Pergunta registrada: '+r.question+'\nResposta revisada: '+r.answer+'\nFonte declarada: '+r.source+' | '+r.at.slice(0,10)).join('\n\n');}
export function neuralSuggestion(input,result){
 if(typeof input!=='string'||input.length>500||!input.trim()||/[;:\r\n?]/.test(input)||unsafeAction(input))return null;
 const s=input.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 // Suggestions only for affirmative, single, file-related requests. No use of a predicted label as authorization.
 if(/\b(?:nao|nunca|sem|ou|mas|se|caso|depois|entao|antes|tambem|nem|apague|apagar|delete|deletar|exclua|excluir|remova|remover|publique|publicar|execute|executar|envie|enviar|corrija|corrigir|altere|alterar|crie|criar|instale|instalar|otimize|otimizar|automaticamente)\b/.test(s)||/\be\s+(?:converta|converter|analise|analisar|audite|auditar|liste|listar|extraia|extrair|encontre|encontrar)\b/.test(s))return null;
 if(!/\b(?:arquivo|arquivos|imagem|foto|documento|pdf|zip|asset|assets|codigo|script|scripts|modelo|malha|video|audio|planilha|textura|texturas|glb|gltf|webp|png|jpeg|csv|xlsx|docx|txt|pptx|wav)\b/.test(s))return null;
 if(result?.method!=='neural'||!result.prediction?.label||result.intent?.kind!==result.prediction.label||result.prediction.score<.75||result.prediction.margin<.25)return null;
 const labels={convert:'converter arquivo',text:'extrair texto',audit:'auditar código',duplicates:'encontrar duplicatas',inventory:'inventariar arquivos',analyze:'analisar arquivo',scenes:'analisar cenas de vídeo'};
 const label=labels[result.intent.kind];if(!label)return null;
 if(result.intent.kind==='convert'&&!['txt','pdf','docx','html','png','jpeg','webp','wav','csv','xlsx','pptx','glb','gltf'].includes(result.intent.to))return null;
 return {label:label+(result.intent.to?' para '+result.intent.to.toUpperCase():''),command:input,score:result.prediction.score};
}
