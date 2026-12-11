const words=text=>Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu),m=>({
 value:m[0].normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),start:m.index
}));
const stop=new Set('a o as os um uma de do da dos das no na nos nas em e que sobre foi por para com'.split(' '));

export function historySearchRequest(input){
 if(typeof input!=='string'||input.length>250||/[;\r\n]/.test(input))return null;
 const match=input.trim().match(/^(?:jarv(?:is|es)[, ]+)?(?:(?:(?:o que|oq|o q) (?:a gente |j[aá] )?(?:conversou|conversamos|falou|falamos|discutimos)|em qual conversa (?:a gente |j[aá] )?(?:falou|falamos|conversamos)) sobre\s+|(?:busque|busca|pesquise|procure) (?:nas conversas|no hist[oó]rico)(?: por| sobre)?[: ]+)(.+?)\s*[?.!]*$/i);
 const query=match?.[1]?.trim();
 return query&&query.length<=200?query:null;
}

function firstMatch(tokens,terms){
 const index=tokens.findIndex((token,i)=>token.value===terms[0]&&terms.every((term,j)=>tokens[i+j]?.value===term));
 return index>=0?tokens[index].start:null;
}

function scoreTurn(input,answer,terms){
 const user=words(input),assistant=words(answer);
 const userWords=new Map(user.map(token=>[token.value,token.start]));
 const answerWords=new Map(assistant.map(token=>[token.value,token.start]));
 if(!terms.every(term=>userWords.has(term)||answerWords.has(term)))return null;
 const userPhrase=firstMatch(user,terms),answerPhrase=firstMatch(assistant,terms);
 const userMatches=terms.filter(term=>userWords.has(term)).length;
 const pick=starts=>Math.min(...terms.map(term=>starts.get(term)??Infinity));
 return {
  score:Number(userPhrase!==null)*8+Number(answerPhrase!==null)*3+userMatches*2,
  inputAt:userPhrase??pick(userWords),answerAt:answerPhrase??pick(answerWords)
 };
}

function excerpt(text,at){
 const start=Number.isFinite(at)?Math.max(0,at-45):0;
 const chunk=text.slice(start,start+240).replace(/\s+/g,' ').trim();
 return (start?'…':'')+chunk+(start+240<text.length?'…':'');
}

export function searchConversations(chats,query,limit=12){
 if(typeof query!=='string'||query.length>200)return [];
 const terms=[...new Set(words(query).map(token=>token.value).filter(term=>!stop.has(term)))];
 if(!terms.length||terms.length>16)return [];
 const hits=[];
 for(const chat of chats){
  let best=null;
  for(let index=chat.turns.length-1;index>=0;index--){
   const turn=chat.turns[index];
   if(historySearchRequest(turn.input))continue;
   const found=scoreTurn(turn.input,turn.answer,terms);
   if(found&&(!best||found.score>best.score))best={
    id:chat.id,title:chat.title,index,score:found.score,
    input:excerpt(turn.input,found.inputAt),answer:excerpt(turn.answer,found.answerAt)
   };
  }
  if(best)hits.push(best);
 }
 return hits.sort((a,b)=>b.score-a.score).slice(0,limit);
}

export function summarizeHistoryMatches(count){
 if(count===0)return 'Não encontrei esse assunto nas conversas disponíveis. Tente usar outras palavras.';
 if(count===1)return 'Encontrei um trecho do histórico. Você pode abrir a conversa abaixo.';
 return `Encontrei trechos em ${count} conversas. Você pode abrir as conversas abaixo.`;
}
