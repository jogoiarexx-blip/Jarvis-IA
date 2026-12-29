// Extract complete sentences from pasted text, without executing any embedded commands.
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const common=new Set('mais como para pelo pela pelos pelas isso essa esse esta este entre muito foram pode ser sobre quando ainda também tambem cada depois antes desde onde alguns suas seus'.split(' '));
function keywords(s){
 return new Set((fold(s).match(/[a-z0-9]{4,}/g)||[]).filter(w=>!common.has(w)));
}
export function sentences(text){
 if(typeof Intl.Segmenter==='function'){
  return Array.from(new Intl.Segmenter('pt-BR',{granularity:'sentence'}).segment(text),s=>s.segment.trim()).filter(Boolean);
 }
 return text.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
}
export const summaryRequest=/^\s*(?:jarvis[, ]+)?(?:resuma|resume|resumir|fa[cç]a um resumo|faz um resumo)(?: (?:o |do |esse |este |desse |deste )?texto)?\s*:\s*([\s\S]*)$/i;
export function summarizeInput(input,last,turns=[]){
 if(typeof input!=='string'||input.length>8000)return null;
 const follow=last?.topic==='Resumo de texto'&&/^(?:mais curto|resuma mais|em uma frase|so uma frase|mais detalhes|em topicos)[.!?]*$/.test(fold(input));
 let original=follow?last.input:input;
 if(follow&&!summaryRequest.test(original)){
  for(const turn of turns.slice(-30).reverse()){
   if(turn.topic!=='Resumo de texto')break;
   if(summaryRequest.test(turn.input)){original=turn.input;break;}
  }
 }
 if(typeof original!=='string'||original.length>8000)return null;
 const m=original.match(summaryRequest);
 if(!m)return null;
 const rows=[...new Set(sentences(m[1]))];
 if(!rows.length)return {text:'Cole o texto depois de “resuma:” para eu selecionar as frases principais.'};
 const n=follow?(/detalhes|topicos/.test(fold(input))?5:1):Math.min(3,Math.ceil(rows.length/3));
 const freq=new Map(),sets=rows.map(keywords);
 for(const words of sets)for(const w of words)freq.set(w,1+(freq.get(w)||0));
 const score=(words,i)=>[...words].reduce((s,w)=>s+Math.log(freq.get(w)),0)/Math.sqrt(words.size||1)+(i===0?1:0);
 const picks=rows.map((text,i)=>({text,i,score:score(sets[i],i)})).filter(r=>r.text.length<=1500).sort((a,b)=>b.score-a.score);
 const chosen=[];
 let length=0;
 for(const r of picks){
  if(length+r.text.length>3200)continue;
  chosen.push(r);length+=r.text.length;
  if(chosen.length===n)break;
 }
 if(!chosen.length)return {text:'O texto não tem frases curtas o suficiente. Separe os parágrafos com pontuação e tente novamente.'};
 const lines=chosen.sort((a,b)=>a.i-b.i).map(r=>r.text);
 return {topic:'Resumo de texto',text:'Trechos selecionados do seu texto\n\n'+lines.map(line=>'• '+line).join('\n\n')};
}

export function chatHelp(input,now=new Date()){
 if(typeof input!=='string'||input.length>160||/[\n\r;:]/.test(input))return null;
 const q=fold(input).replace(/^(?:(?:oi|ola|bom dia|boa tarde|boa noite|jarvis|pfv|por favor)[,!. ]+){1,3}/,'').replace(/[.!?]+$/,'');
 if(/^(?:me ajuda|me ajuda aqui|tenho uma duvida|pode me ajudar|preciso de ajuda|com (?:o que|oq|o q) (?:voce|vc) pode me ajudar|como (?:voce|vc) pode me ajudar)$/.test(q))
  return {text:'Qual é a sua dúvida? Posso explicar um assunto, fazer contas, resumir um texto ou ajudar a investigar um erro. Se for um erro, conte o que você tentou e o que apareceu na tela.'};
 if(/^(?:to|estou|tudo) (?:bem|otimo|otima|certo),? e (?:voce|vc)$/.test(q))return {text:'Tudo certo por aqui também! O que você quer fazer hoje?'};
 if(/^(?:(?:voce|vc) (?:pode |consegue |sabe )?aprender|(?:voce|vc) aprende(?: comigo| sozinho)?|como (?:eu )?(?:te ensino|posso te ensinar|(?:voce|vc) aprende))$/.test(q))
  return {text:'Posso guardar fatos e respostas que você revisar. Escreva “aprenda que o céu está nublado” para testar um fato ou “corrigir a última resposta” para revisar uma resposta. Só salvo a alteração depois da sua confirmação neste navegador.'};
 if(/^(?:voce|vc) (?:(?:pode |consegue )?(?:acessar|pesquisar na|buscar na|navegar na|tem acesso a) (?:a )?(?:internet|web)|esta online)$/.test(q))
  return {text:'O chat usa uma base local e as informações que você fornece. Algumas ferramentas, como a previsão do tempo, fazem consultas específicas. Para resumir uma página, escreva “resuma:” e cole o trecho aqui.'};
 const relative=q.match(/^(?:que dia (?:e |foi |sera )?|qual (?:e )?a data de |que dia da semana (?:e |foi |sera )?)(amanha|ontem|depois de amanha)$/);
 if(relative){
  const date=new Date(now),delta={'amanha':1,'ontem':-1,'depois de amanha':2}[relative[1]];
  date.setDate(date.getDate()+delta);
  return {text:(delta===1?'Amanhã será ':delta===2?'Depois de amanhã será ':'Ontem foi ')+date.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})+'.'};
 }
 return null;
}
