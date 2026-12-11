import {languageFallback} from './language-understanding.js';
import {portugueseQuery,portugueseDraft,informalNegation} from './portuguese.js';
// CP46-D: bounded conversational routing. Drafts are not authorizations.
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const blocked=/\b(?:nao|nunca|sem|exceto|nem|caso|antes|enquanto|automaticamente|apagar|apague|excluir|exclua|deletar|delete|remover|remova|publicar|publique|enviar|envie|executar|execute|instalar|instale|corrigir|corrija|alterar|altere|criar|crie|desenvolver|desenvolva)\b/;
const plain=s=>s.trim().replace(/[.!?]+$/,'').trim();
const cleanTopic=s=>plain(s).slice(0,500);
export function legacyConversationalRoute(input,{topic=null,parseWorkflow}={}){
 if(typeof input!=='string'||!input.trim()||input.length>2000)return {kind:'none'};
 const raw=plain(input),s=normalize(raw);
 const recall=raw.match(/^(?:o que eu te ensinei sobre|o que voc[eê] lembra sobre|recupere minhas corre[cç][oõ]es sobre|o que corrigimos sobre)\s+(.+)$/i);if(recall)return {kind:'recall',query:cleanTopic(recall[1])};
 if(/^(?:plano|tarefa|projeto|raciocinio|agentes?|gameforge|fato|aprenda|registre|skill)\s*:/.test(s)||/^(?:aprenda que|registre que|se )/.test(s))return {kind:'none'};
 if(/^(?:quem (?:e|voce e) voce|quem e voce|qual (?:e )?seu nome|voce e (?:o )?jarvis|quem e jarvis|se apresente)$/.test(s))return {kind:'identity'};
 if(/^(?:como posso usar voce|como usar o jarvis|como voce funciona|o que podemos fazer|no que voce pode me ajudar|ajude me|me ajude)$/.test(s))return {kind:'help'};
 if(/^(?:e sobre isso|fale mais sobre isso|explique melhor|mais detalhes|continue explicando|pode detalhar|me explique melhor)$/.test(s))return topic?{kind:'knowledge',query:cleanTopic(topic),contextual:true}:{kind:'clarify',answer:'Qual assunto você quer aprofundar?'};
 // Explicit search phrases are read-only, including when the topic contains negative words.
 let m=raw.match(/^(?:o que voc[eê] sabe sobre|o que sabemos sobre|o que temos sobre|me fale sobre|fale sobre|me explique|explique(?: o que [eé])?|o que [eé]|qual [eé] o significado de|o que significa|pesquise na (?:sua )?mem[oó]ria sobre|busque na (?:sua )?mem[oó]ria sobre)\s+(.+)$/i);
 if(m)return {kind:'knowledge',query:cleanTopic(m[1])};
 m=raw.match(/^(?:o que sabemos|o que est[aá] registrado|quais informa[cç][oõ]es temos)\s+(?:no|sobre o)\s+projeto(?:\s+ativo)?(?:\s+sobre\s+(.+))?$/i);
 if(m)return {kind:'project',query:cleanTopic(m[1]||'')};
 m=raw.match(/^(?:quais (?:s[aã]o os )?bugs|quais (?:s[aã]o as )?pend[eê]ncias|como est[aá] (?:meu|o) projeto|resumo do projeto)(?:\s+(?:do|no) projeto(?: ativo)?)?$/i);
 if(m)return {kind:'project',query:/bugs/i.test(raw)?'bug':/pend[eê]ncias/i.test(raw)?'pendência':''};
 m=raw.match(/^(?:lembre que|lembre-se de que|guarde na mem[oó]ria que)\s+(.+)$/i);
 if(m&&!input.trim().endsWith('?'))return {kind:'teach',fact:plain(m[1])};
 // Never infer permission or rewrite a negative or compound request into a positive action.
 if(blocked.test(s)||/\b(?:ou|mas|se)\b/.test(s))return {kind:'none'};
 const t=s.replace(/^(?:jarvis[, ]+)?(?:por favor[, ]+)?(?:quero |preciso |gostaria de |pode |voce pode )?/,'').trim();
 if(/^(?:analise|analisar|audite|auditar|revise|revisar|investigue|investigar)\s+(?:meu|nosso|o)\s+(?:jogo|game|projeto)(?:\s+inteiro)?$/.test(t))return {kind:'draft',module:'agent-mission',mission:'audit',command:'Auditoria do projeto'};
 if(/^(?:melhorar|melhore|otimizar|otimize|investigar|investigue|analisar|analise)\s+(?:o\s+)?(?:fps|desempenho|performance)(?:\s+(?:do|de meu|do meu|do nosso) (?:jogo|game|projeto))?$/.test(t))return {kind:'draft',module:'agent-mission',mission:'performance',command:'Investigar desempenho'};
 if(/^(?:analise|analisar|importe|importar|revise|revisar)\s+(?:o\s+)?(?:backup\s+(?:do\s+)?)?gameforge$/.test(t))return {kind:'draft',module:'forge-file',command:''};
 if(/^(?:raciocine sobre|avalie o objetivo|investigue o objetivo)\s+.+/.test(t)){const command=raw.replace(/^.*?(?:raciocine sobre|avalie o objetivo|investigue o objetivo)\s+/i,'');return {kind:'reason',query:cleanTopic(command).slice(0,100)};}
 // Use the existing strict grammar. Even single tasks with a named subject go through
 // preflight (CP41 checks source type). No neural guess in unrestricted conversation.
 if(typeof parseWorkflow==='function'){
 const p=parseWorkflow(raw.replace(/^jarvis[, ]+/i,''));
 if(p.ok)return {kind:'draft',module:'flow-command',command:p.steps.map(x=>x.command).join('; ')};
 }
 return {kind:'none'};
}
export function baselineConversationalRoute(input,{topic=null,parseWorkflow}={}){
 if(typeof input!=='string'||!input.trim()||input.length>2000)return {kind:'none'};
 const s=normalize(input);
 if(/^(?:plano|tarefa|projeto|raciocinio|agentes?|gameforge|fato|aprenda|registre|skill)\s*:/.test(s)||/^(?:aprenda que|registre que|se |lembre que|lembre-se de que|guarde na memoria que)/.test(s))return legacyConversationalRoute(input,{topic,parseWorkflow});
 const q=portugueseQuery(input,topic);if(q)return q;
 const original=legacyConversationalRoute(input,{topic,parseWorkflow});
 if(original.kind!=='none'&&(original.kind!=='draft'||!informalNegation(input)))return original;
 if(informalNegation(input))return {kind:'none'};
 return portugueseDraft(input,parseWorkflow)||{kind:'none'};
}
export function conversationalRoute(input,options={}){const prior=baselineConversationalRoute(input,options);return prior.kind==='none'?(languageFallback(input,options)||prior):prior;}
const stop=new Set('a o as os de do da das dos e em um uma para por com que se no na nos nas ao sobre qual quais me mostre como voce sabe temos isso mais'.split(' '));
export function keywords(query){return [...new Set(normalize(query).match(/[a-z0-9]+/g)||[])].filter(x=>x.length>1&&!stop.has(x)).slice(0,30);}
export function retrieveFacts(data,query,limit=5){
 const q=keywords(query);if(!q.length)return [];
 const rows=[...(data.facts||[]).map(f=>({text:f,source:'Fato ensinado'})),...(data.rules||[]).map(r=>({text:'Se '+r.premises.join(' e ')+', então '+r.conclusion,source:'Regra ensinada'}))];
 return rows.map(r=>{const k=new Set(keywords(r.text));const matched=q.filter(x=>k.has(x));return {...r,matched,score:matched.length/Math.sqrt(q.length*Math.max(k.size,1))};}).filter(r=>r.matched.length&&r.score>=.18).sort((a,b)=>b.score-a.score||a.text.localeCompare(b.text)).slice(0,limit);
}
export function composeKnowledge(query,{facts=[],documents='',multimodal='',technical=''}={}){
 const parts=[];
 if(technical)parts.push(technical.slice(0,2400));
 if(facts.length)parts.push('Conhecimentos ensinados (não verificados externamente):\n'+facts.map(x=>'• '+x.text+' ['+x.source+']').join('\n'));
 if(documents)parts.push('Trechos de documentos relacionados:\n'+documents.slice(0,1600));
 if(multimodal)parts.push('Observações multimodais relacionadas:\n'+multimodal.slice(0,900));
 return parts.length?'Encontrei material relacionado a “'+query+'”.\n\n'+parts.join('\n\n')+'\n\nSão correspondências de busca, não uma resposta comprovada. Posso verificar uma afirmação específica se houver fatos e regras suficientes.':'Ainda não encontrei conhecimento local suficiente sobre “'+query+'”. Você pode me ensinar um fato, indexar um documento ou consultar a memória do projeto ativo. Não vou inventar uma resposta.';
}
