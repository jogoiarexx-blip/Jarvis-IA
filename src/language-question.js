// CP linguagem 1: bounded, read-only parsing with exact concept IDs and transparent typo suggestions.
import {listTechnical} from './technical-library.js';
import {unsafeAction} from './portuguese.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const frames=[
 ['definition',/^(?:o que e|oq e|o q e|o que significa|oq significa|me explica|me explique|explique|qual o significado de) (.+)$/,false],
 ['definition',/^(?:qual a definicao de|qual e a definicao de|me ajuda a entender|me ajude a entender|queria entender|quero entender|me explica o conceito de|me explique o conceito de) (.+)$/,true],
 ['purpose',/^(?:pra que serve|para que serve|qual a funcao de) (.+)$/,false],
 ['purpose',/^(?:qual (?:e )?a utilidade de|qual (?:e )?o objetivo de|para que se usa|pra que se usa) (.+)$/,true],
 ['practice',/^(?:como (?:posso )?(?:usar|aplicar|utilizar)|me da um exemplo de|me de um exemplo de) (.+)$/,false],
 ['practice',/^(?:como (?:eu )?(?:uso|aplico|utilizo)|como (?:eu )?uso na pratica|como colocar em pratica|de que maneira posso usar|me mostra um exemplo de) (.+)$/,true],
 ['limits',/^(?:quais (?:sao )?(?:os limites|as limitacoes|as desvantagens|os riscos) de) (.+)$/,false],
 ['limits',/^quais (?:sao )?(?:os limites|as limitacoes|as desvantagens|os riscos) (disso|disto)$/,true],
 ['limits',/^(?:quais (?:sao )?os pontos fracos de|o que pode dar errado com|que cuidados devo ter com) (.+)$/,true],
 ['sources',/^(?:onde (?:posso )?(?:estudar|aprender sobre)|quais (?:sao )?as fontes de) (.+)$/,false],
 ['sources',/^(?:onde (?:eu )?(?:acho|encontro) (?:referencias|documentacao) (?:de|sobre)|onde posso me aprofundar em) (.+)$/,true]
];
const strip=s=>s.replace(/^(?:o|a|os|as|um|uma) /,'');
function oneEdit(a,b){
 if(a===b||Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){const diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);
 return diff.length===1||(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]);}
 if(a.length>b.length)[a,b]=[b,a];
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 return a.slice(i)===b.slice(i+1);
}
let index;
function getIndex(){return index??=listTechnical().map(n=>({note:n,aliases:[...new Set([n.title,...n.aliases].map(fold))]}));}
function resolve(subject){
 const q=strip(subject),rows=getIndex(),exact=rows.filter(r=>r.aliases.includes(q));
 if(exact.length===1)return {note:exact[0].note,corrected:false,subject:q};
 if(exact.length||!/^[a-z]{5,30}$/.test(q))return null;
 // A typo never silently selects a concept or changes an acronym, number or compound.
 const near=rows.filter(r=>r.aliases.some(a=>/^[a-z]{5,30}$/.test(a)&&oneEdit(q,a)));
 return near.length===1?{note:near[0].note,corrected:true,subject:q}:null;
}
function parsePart(text,prior){
 for(const [mode,re,novel] of frames){
 const m=re.exec(text);if(!m)continue;
 const subject=strip(m[1]);
 const hit=/^(?:isso|isto|disso|disto|esse conceito|essa tecnica)$/.test(subject)?prior&&!prior.corrected?{...prior,subject,corrected:false}:null:resolve(subject);
 if(hit)return {...hit,mode,novel};
 }
 return null;
}
export function parseLanguageQuestion(input){
 if(typeof input!=='string'||!input.trim()||input.length>500||/[\r\n;:<>"'()]/.test(input)||unsafeAction(input))return null;
 const s=fold(input).replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/^(?:por favor|pfv)[, ]+/,'').replace(/[, ]+(?:por favor|pfv)[.!?]*$/,'').replace(/[.!?]+$/,'');
 // Split only before another question frame; never discard a trailing instruction.
 const clauses=s.split(/\?\s*(?:e\s+)?|(?:,\s*|\s+e\s+)(?=(?:o que|oq|o q|qual|quais|como|onde|pra que|para que|me explica|me explique|me da|me de|me mostra|que cuidados|de que maneira)\b)/);
 if(clauses.length>3||clauses.some(x=>!x.trim()))return null;
 const parts=[];
 for(const clause of clauses){const p=parsePart(clause.trim(),parts.at(-1));if(!p)return null;parts.push(p);}
 if(parts.every(p=>p.mode==='definition'&&!p.novel&&!p.corrected))return null; // Preserve CP53 definition compounds.
 if(parts.length===1&&!parts[0].novel&&!parts[0].corrected)return null; // Preserve existing canonical routes.
 if(parts.some(p=>p.corrected)&&parts.length>1)return null; // No guessing in compound questions.
 return {parts};
}
export function answerLanguageQuestion(plan){
 if(!plan?.parts?.length)return null;
 const {parts}=plan;
 if(parts[0].corrected)return {text:'Você quis dizer '+parts[0].note.title+'? Encontrei uma grafia próxima de “'+parts[0].subject+'”. Confirme escrevendo o nome do conceito na pergunta. Não vou assumir que são a mesma coisa.',topic:null};
 const labels={definition:'Definição',purpose:'Finalidade',practice:'Aplicação prática',limits:'Limites e cuidados',sources:'Referências'};
 const sections=parts.map((p,i)=>{
 const n=p.note,body=p.mode==='practice'?n.practice:p.mode==='limits'?n.limit:p.mode==='sources'?(n.reference||'Não tenho referência externa específica para esta nota.'):n.definition;
 return (parts.length>1?(i+1)+'. ':'')+labels[p.mode]+' — '+n.title+'\n'+body+(p.mode!=='sources'&&n.reference?'\nReferência para aprofundar: '+n.reference:'');
 });
 return {text:sections.join('\n\n')+'\n\nFonte: biblioteca técnica local do Jarvis. Explicação geral, não diagnóstico ou verificação externa.',topic:[...new Set(parts.map(p=>p.note.title))].join(' e ')};
}
