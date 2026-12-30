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
// Separate intent families: a definition is not a procedure, risk or example.
const frames=[
 ['definition',/^(?:o que [eé]|oq [eé]|o q [eé]|como (?:vc |voc[eê] )?define|defina|me (?:explique|explica|diga) o que [eé]|(?:vc |voc[eê] )?(?:pode |sabe )?me (?:dizer|explicar) (?:oq|o que|o q) [eé]|o que significa|oq significa|qual (?:[eé] )?o significado de)\s+(.+)$/u],
 ['purpose',/^(?:pra que serve|para que serve|qual (?:[eé] )?a fun[cç][aã]o de)\s+(.+)$/u],
 ['application',/^(?:como (?:posso )?(?:usar|utilizar|aplicar)(?: na pr[aá]tica)?)\s+(.+)$/u],
 ['example',/^(?:me (?:d[aá]|d[eê]|mostre|mostra) um exemplo(?: pr[aá]tico)? de|qual (?:[eé] )?um exemplo de)\s+(.+)$/u],
 ['limits',/^(?:quais (?:s[aã]o )?(?:os limites|as limita[cç][oõ]es) de|qual (?:[eé] )?o limite de)\s+(.+)$/u],
 ['risks',/^(?:quais (?:s[aã]o )?os riscos de|qual (?:[eé] )?o risco de)\s+(.+)$/u],
 ['sources',/^(?:quais (?:s[aã]o )?as (?:fontes|refer[eê]ncias) (?:de|sobre)|onde (?:posso )?(?:estudar|aprender sobre))\s+(.+)$/u]
];
const types={definition:'definição',purpose:'finalidade',application:'aplicação',example:'exemplo',limits:'limites',risks:'riscos',sources:'fontes'};
export function questionFrame(q){
 if(typeof q!=='string'||q.length>500||/[\r\n;:]/.test(q)||unsafeAction(q))return null;
 const s=norm(q).replace(/^(?:jarvis|jarves)[, ]+/,'');
 for(const [mode,re] of frames){const m=re.exec(s);if(!m)continue;
  const subject=m[1].trim();
  if(subject.length>100||subject.split(/\s+/).length>10||!/^[\p{L}\p{N}][\p{L}\p{N} -]*$/u.test(subject)||/\b(?:isso|aquilo|isto|ele|ela|eles|elas|e|depois|tamb[eé]m|porqu[eê]|por que|como|quando|onde|qual|quais|quanto|quem|fa[çc]a|fazer|mande|mandar|mude|mudar|salve|salvar|converta|converter|analise|analisar|audite|auditar|liste|listar|extraia|extrair|encontre|encontrar|meu|minha|nosso|nossa|projeto ativo|agora|hoje|amanh[aã]|ontem)\b/u.test(subject))return null;
  return {mode,subject,key:mode+':'+subject};
 }
 return null;
}
export function definitionKey(q){const f=questionFrame(q);return f?.mode==='definition'?f.key:null;}
export function equivalentReplies(a,q){const rows=validateReplies(a),frame=questionFrame(q);return frame?rows.filter(x=>questionFrame(x.question)?.key===frame.key):[];}
export function matchReviewedReply(a,q){
 const rows=validateReplies(a),exact=exactReply(rows,q);
 if(exact)return {kind:'exact',record:exact};
 const frame=questionFrame(q);if(!frame)return null;
 const matches=equivalentReplies(rows,q);
 // Multiple independently reviewed records require explicit wording; never resolve conflicts by recency.
 return matches.length===1?{kind:frame.mode==='definition'?'equivalent-definition':'equivalent-question',mode:frame.mode,record:matches[0]}:null;
}
export function formatReviewedMatch(match){
 if(!match)return '';
 const label=match.kind==='equivalent-definition'?'definição':match.kind==='equivalent-question'?types[match.mode]:null;
 return (label?'Pergunta equivalente reconhecida ('+label+'):\n':'')+formatReplies([match.record]);
}
export function correctionRequest(input){
 if(typeof input!=='string'||input.length>120)return false;
 return /^(?:jarvis[, ]+)?(?:corrigir (?:a )?[úu]ltima resposta|quero corrigir (?:a )?[úu]ltima resposta|vou te ensinar (?:a )?resposta|ensinar (?:a )?resposta correta)[.!?]*$/i.test(input.trim());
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
