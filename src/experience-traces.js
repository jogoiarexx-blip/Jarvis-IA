// E03: lembrete local do caminho usado. Não treina modelo e não executa ação.
export const TRACE_KEY='jarvis-chat-traces-v1';
const lanes=new Set(['aula','memória','arquivos','protótipo','painel']);
const stop=new Set(['para','pelo','pela','sobre','como','este','esta','isso','aqui','uma','uns','que','com','das','dos']);
const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const words=s=>fold(s).split(' ').filter(w=>w.length>=4&&!stop.has(w));
export function readChatTraces(storage){
 try{
  const rows=JSON.parse(storage.getItem(TRACE_KEY)||'[]');
  if(!Array.isArray(rows))return [];
  return rows.filter(row=>row&&lanes.has(row.lane)&&typeof row.phrase==='string'&&row.phrase.trim()&&typeof row.at==='string').slice(-40);
 }catch{return [];}
}
export function recordChatTrace(storage,input,lane){
 if(!lanes.has(lane))throw Error('Caminho de experiência inválido');
 const phrase=String(input||'').replace(/\s+/g,' ').trim().slice(0,160);
 const rows=readChatTraces(storage).filter(row=>fold(row.phrase)!==fold(phrase));
 if(phrase.length>=4)rows.push({phrase,lane,at:new Date().toISOString()});
 const next=rows.slice(-40);
 storage.setItem(TRACE_KEY,JSON.stringify(next));
 return next;
}
export function recallChatTrace(storage,input){
 const mine=words(input);
 if(!mine.length)return null;
 let best=null,score=0;
 for(const row of readChatTraces(storage)){
  const theirs=new Set(words(row.phrase));
  const hit=mine.filter(word=>theirs.has(word)).length;
  const strong=hit>=2||mine.some(word=>word.length>=8&&theirs.has(word))||fold(row.phrase)===fold(input);
  if(strong&&hit>=score){score=Math.max(hit,1);best=row;}
 }
 return best;
}
export function formatChatTrace(row){
 const when=String(row.at||'').slice(0,10);
 return 'Da última vez, um pedido parecido foi para '+row.lane+(when?' em '+when:'')+'. Isto só lembra o caminho. Nada foi executado por esta lembrança.';
}
export function applyChatTrace(storage,input,lane,text){
 const prior=recallChatTrace(storage,input);
 recordChatTrace(storage,input,lane);
 if(!prior||fold(prior.phrase)===fold(input)&&prior.lane===lane){
  const again=prior&&fold(prior.phrase)===fold(input);
  return again?formatChatTrace(prior)+'\n\n'+text:text;
 }
 return formatChatTrace(prior)+'\n\n'+text;
}
export function listChatTraces(storage){
 const rows=readChatTraces(storage);
 if(!rows.length)return 'Ainda não há experiências deste chat neste navegador. Elas aparecem depois de uma aula, uma memória, um arquivo, um protótipo ou um painel.';
 return 'Experiências deste chat, só neste navegador. Não são testes refeitos nem ações executadas:\n'+rows.slice(-8).reverse().map(row=>row.phrase+' → '+row.lane+' | '+row.at.slice(0,10)).join('\n');
}
