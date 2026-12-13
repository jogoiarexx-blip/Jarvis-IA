// CP54: deterministic, source-aware response composition, not free-form generation.
import {reviewEvidence,formatEvidenceReview} from './evidence-review.js';
const clean=s=>typeof s==='string'?s.trim():'';
const key=s=>clean(s).normalize('NFC').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
const fold=s=>key(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function modeOf(input){
 const s=fold(input).replace(/^(?:jarvis|jarves)[, ]+/,'');
 if(/^(?:resuma|resuma isso|resumo|seja breve|mais curto|em poucas palavras)$/.test(s))return 'brief';
 if(/^(?:como aplicar isso|como usar isso|na pratica|me de um exemplo pratico|como coloco isso em pratica)$/.test(s))return 'practice';
 if(/^(?:quais (?:sao )?os limites|quais (?:sao )?as limitacoes|e os limites|quais os riscos|quais as desvantagens)$/.test(s))return 'limits';
 if(/^(?:quais (?:sao )?as fontes|de onde veio isso|mostre as fontes|quais referencias)$/.test(s))return 'sources';
 return null;
}
export function contextualRequest(input,{topic=null,lastInput='',wasKnowledge=false}={}){
 if(typeof input!=='string'||input.length>1000||/[\r\n;]/.test(input))return null;
 const raw=input.trim().replace(/^(?:jarvis|jarves)[, ]+/i,'').replace(/[.!?]+$/,'').trim();
 // Explicit request for application in the active project. Read only, never prepares an edit.
 const m=raw.match(/^como (?:aplicar|usar|utilizar)\s+(.{1,400}?)\s+(?:no|na)\s+(?:meu|minha|nosso|nossa|o|a)\s*(?:jogo|game|projeto)(?: ativo)?$/i);
 if(m&&!/^(?:isso|aquilo|ele|ela)$/i.test(m[1]))return {query:m[1].trim(),mode:'practice',project:true,followup:false};
 if(m){return wasKnowledge&&topic?{query:topic,mode:'practice',project:true,followup:true}:{clarify:'Qual conceito você quer aplicar ao projeto?'};}
 const mode=modeOf(raw);if(!mode)return null;
 return wasKnowledge&&clean(topic)&&clean(lastInput)?{query:topic,mode,project:false,followup:true}:{clarify:'Qual assunto você quer aprofundar? Faça uma pergunta sobre ele primeiro.'};
}
export function isContextualFollowup(input){return !!modeOf(clean(input));}
// Only detect explicit affirmative/negative versions of the same statement. Never infer
// semantic contradictions from a shared keyword or a difference between general and local data.
export function explicitConflicts(facts){
 const positives=new Map(),negatives=new Map();
 for(const row of facts||[]){if(row.source!=='Fato ensinado'||!clean(row.text))continue;const s=key(row.text);
 const m=s.match(/^n[aã]o(?:\s*:\s*|\s+)(.+)$/i);if(m)negatives.set(key(m[1]),row.text);else positives.set(s,row.text);}
 return [...positives].filter(([k])=>negatives.has(k)).map(([k,yes])=>({yes,no:negatives.get(k)})).slice(0,3);
}
const block=(kind,text,source)=>({kind,text:clean(text),source:clean(source)});
function makeBlocks({technical=[],facts=[],documents=[],multimodal='',reviewed='',project=null,mode='normal'}){
 const rows=[];
 for(const {note:n} of technical.slice(0,3)){
 if(!n?.title)continue;
 const lines=mode==='practice'?[n.title+' — '+n.practice,'Limite: '+n.limit]:mode==='limits'?[n.title+' — '+n.limit]:mode==='brief'?[n.title+' — '+n.definition,'Limite: '+n.limit]:[n.title+' — '+n.definition,'Aplicação: '+n.practice,'Limite: '+n.limit];
 rows.push(block('technical',lines.join('\n'),'Biblioteca técnica do Jarvis (CP52): '+(n.reference||'nota autoral sem referência específica')));
 }
 if(reviewed)rows.push(block('reviewed',reviewed.slice(0,850),'Resposta revisada pelo usuário; não verificada externamente'));
 for(const f of facts.slice(0,5))rows.push(block(f.source==='Regra ensinada'?'rule':'fact',clean(f.text).slice(0,500),f.source||'Conhecimento ensinado'));
 for(const d of documents.slice(0,3))rows.push(block('document',clean(d.text).slice(0,500),String(d.name).slice(0,250)+' #'+d.part));
 if(multimodal)rows.push(block('multimodal',multimodal.slice(0,650),'Observações multimodais revisadas; correspondência de busca'));
 if(project)for(const x of (project.rows||[]).slice(0,3)){const p=x.record;rows.push(block('project',p.topic+' — '+p.claim.slice(0,450),'Projeto '+project.name+' | '+p.state+' | '+p.source+(p.revision?' | versão '+p.revision:'')+(x.conflict?' | divergência a revisar':'')));}
 return rows.filter(x=>x.text);
}
function dedupe(rows){
 const map=new Map();
 for(const row of rows){const k=key(row.text);if(!k)continue;const old=map.get(k);if(old){if(!old.sources.includes(row.source))old.sources.push(row.source);}else map.set(k,{kind:row.kind,text:row.text,sources:[row.source]});}
 return [...map.values()];
}
const labels={technical:'Conhecimento geral',reviewed:'Resposta revisada',fact:'Fato ensinado (não confirmado)',rule:'Regra ensinada (não é conclusão)',document:'Trecho de documento (não é prova)',multimodal:'Observação relacionada',project:'Registro do projeto (estado declarado)'};
export function composeContextual(query,options={}){
 const mode=['normal','brief','practice','limits','sources'].includes(options.mode)?options.mode:'normal',subject=clean(query).slice(0,500);
 const review=reviewEvidence(options),conflicts=review.conflicts.slice(0,3);
 const all=dedupe(makeBlocks({...options,facts:review.safeFacts,mode}));
 const warning=formatEvidenceReview(review);
 const scope=options.project?'Projeto ativo: '+options.project.name+(options.project.rows?.length?' (registros locais, não auditoria ao vivo).': ' — nenhum registro relacionado encontrado.'):options.projectRequested?'Nenhum projeto ativo selecionado. A explicação abaixo é geral.':'';
 const title={normal:'Sobre ',brief:'Resumo de ',practice:'Aplicação prática: ',limits:'Limites de ',sources:'Fontes sobre '}[mode]+subject;
 const footer='Informações recuperadas localmente; não comprovam o estado real do seu jogo nem substituem testes.';
 const missing='Ainda não encontrei conhecimento local suficiente. Você pode ensinar uma informação revisada ou indexar um documento. Não vou inventar uma resposta.';
 if(!all.length)return {text:[title,scope,warning,missing,mode!=='sources'?clean(options.related).slice(0,700):''].filter(Boolean).join('\n\n'),sources:[],conflicts,review:{status:review.status,blockedFacts:review.blockedFacts,projectConflicts:review.projectConflicts},omitted:0};
 const sources=[...new Set(all.flatMap(r=>r.sources))];
 const prefix=[title,scope,warning].filter(Boolean).join('\n\n');
 if(mode==='sources'){
 const rows=[];let count=0;
 for(const s of sources){const line='• '+s;if(prefix.length+rows.join('\n').length+line.length+footer.length+120>3700)break;rows.push(line);count++;}
 return {text:[prefix,'Fontes consultadas:\n'+rows.join('\n'),count<sources.length?'Outras fontes omitidas pelo limite de resposta.':'',footer].filter(Boolean).join('\n\n'),sources,conflicts,review:{status:review.status,blockedFacts:review.blockedFacts,projectConflicts:review.projectConflicts},omitted:sources.length-count};
 }
 let blocks=[],used=0;
 // Reserve footer and warning. Preserve entire blocks rather than cutting provenance mid-sentence.
 const max=mode==='brief'?1700:3700;
 const limit=mode==='brief'?3:10;
 for(const row of all){
 const text=labels[row.kind]+':\n'+row.text+'\nFonte: '+row.sources.join(' | ');
 if(blocks.length>=limit||prefix.length+blocks.join('\n\n').length+text.length+footer.length+120>max)continue;
 blocks.push(text);used++;
 }
 const omitted=all.length-used;
 return {text:[prefix,blocks.join('\n\n'),omitted?omitted+' bloco(s) adicional(is) omitido(s) pelo limite; peça fontes ou mais detalhes.':'',footer].filter(Boolean).join('\n\n').slice(0,3900),sources,conflicts,review:{status:review.status,blockedFacts:review.blockedFacts,projectConflicts:review.projectConflicts},omitted};
}
