import {continuityRequest} from './conversation-continuity.js';
// Search only the active chat. Treat quoted answers as data, never as commands.
const families=[
 'abrigo abrigos refugio refugios barraca barracas tenda tendas',
 'lona lonas tarp toldo toldos',
 'montar montagem construir construcao armar erguer',
 'temporal tempestade trovoada raios trovoes relampagos',
 'agua hidratacao beber potavel', 'purificar fervura ferver tratamento filtrar',
 'estaca estacas ancoragem fixacao fixar prender',
 'condensacao umidade umida molhada', 'rasgo rasgada remendo rasgou remendar',
 'perdido perdida desorientado resgate socorro', 'enchente enxurrada inundacao',
 'trilha trilhas caminhada trekking', 'acampamento acampar camping',
 'mochila equipamento equipamentos kit', 'orientacao navegacao bussola mapa gps',
 'jornada expediente turno horarios horario ponto', 'pausa intervalo almoco',
 'game games jogo jogos', 'fase fases niveis campanha', 'corrida corridas rally',
 'missao missoes quest quests', 'economia moedas recompensas precos',
 'salvamento checkpoint save', 'desempenho performance fps', 'texturas textura',
 'otimizar otimizacao otimiza', 'inventario mochila_virtual itens'
];
const aliases=new Map(families.flatMap(row=>row.split(' ').map(word=>[word,row.split(' ')[0]])));
const ignored=new Set('aquele aquela aquilo disso antes ainda mesmo ultima ultimo nossa nosso assunto parte conversa pedido queria lembra lembrar falou disse respondeu qual quais que uma das dos por como sobre para isso meu sua voce mais com pra tem foi ele ela quero saber pode quando onde fala explique preciso gente tinha falamos era tambem respeito hoje deu falou conversamos'.split(' '));
function words(value){
 const s=(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/https?:\/\/\S+/g,'');
 return new Set((s.match(/[a-z0-9+#]+/g)||[]).filter(w=>w.length>=3&&!ignored.has(w)));
}
const concepts=set=>new Set(Array.from(set,w=>aliases.get(w)||w));
export function closestTurn(query,history){
 const terms=words(query),wanted=concepts(terms);
 if(!wanted.size)return history[0];
 let best,high=0;
 for(const t of history){
  const title=words(t.topic),prompt=words(t.input),answer=words(t.answer);
  const groups=[title,prompt,answer].map(concepts);
  let score=0,hits=0;
  for(const w of wanted){
   const group=groups.findIndex(g=>g.has(w));
   if(group<0)continue;
   hits++;
   score+=[6,5,2][group];
  }
  for(const term of terms)if(title.has(term)||prompt.has(term)||answer.has(term))score++;
  if(hits>=Math.ceil(wanted.size/2)&&score>high){best=t;high=score;}
 }
 return best;
}
function quotation(turn){
 return 'Na conversa, você escreveu “'+turn.input.slice(0,180)+'”. Eu respondi em seguida\n\n'+turn.answer.slice(0,3700);
}
// Recover the quoted source after reloading without adding hidden state to the archive.
export function focusedTurns(turns){
 const recent=turns.filter(t=>t.topic!=='retomada');
 const last=turns.at(-1);
 if(last?.topic!=='retomada')return recent;
 const target=recent.findLast(t=>quotation(t)===last.answer);
 if(target)return recent.slice(0,recent.indexOf(target)+1);
 return recent;
}
export function recall(q,turns){
 const match=q.match(/^(?:(?:me )?(?:lembra|lembre|repita|repete|recorda) )?(?:oq|o q|o que|que) (?:vc|voce|tu|o jarvis) (?:me )?(?:tinha |ja |acabou de )?(?:falou|disse|respondeu|sugeriu|recomendou|explicou|dizer|falar)(?: (.*))?$/);
 if(q.endsWith('assunto anterior'))return null;
 const resume=q.match(/^(?:vamos |quero |pode )?(?:voltar|volta|volte|retome|retomar|voltando|me relembre|me lembra|relembre|lembra|lembra quando falamos|lembra que falamos|o que (?:a gente falou|falamos|conversamos)) (?:ao |a |na |no |sobre |do |da |de |daquele |daquela |pro |para o )?(.+)$/);
 if(resume&&continuityRequest(q,{turns,topic:turns.at(-1)?.topic})?.resume)return null;
 if(resume&&/^(?:voltar|volta|volte|retome|retomar) (?:ao |o |meu |nosso |um )*(?:jogo|game|projeto|site|estudio|plano|chat|menu)\b/.test(q))return null;
 const summary=/^(?:faz um resumo|resuma|resume|resumir) (?:da |a |nossa |a nossa |essa |esta )*(?:conversa|conversa ate aqui|do que falamos)$/.test(q);
 const ordinal=q.match(/^(?:e |explique |detalhe |qual (?:era|foi) )?(?:a |o )?(primeir|segund|terceir|quart|quint)[oa](?: (?:item|opcao|ponto|parte|sugestao))?$/);
 if(!match&&!resume&&!summary&&!ordinal&&!/^(?:repita|repete|releia|mostre) (?:a |sua |a sua )*(?:ultima resposta|resposta anterior)$/.test(q))return null;
 const history=(ordinal?focusedTurns(turns):turns).filter(t=>t.topic!=='retomada'&&t.answer?.trim()).reverse();
 if(!history.length)return {text:'Ainda não há uma resposta anterior nesta conversa.'};
 if(summary)return {topic:'retomada',text:history.slice(0,5).reverse().map(t=>'• '+t.input.slice(0,110)+' → '+t.answer.slice(0,310)).join('\n\n')};
 if(ordinal){
  if(history[0].sequence)return null;
  const lines=history[0].answer.split('\n').filter(s=>/^\s*(?:[-•*]|\d+[.)]|.{2,42} — )/.test(s));
  if(lines.length<2)return null;
  const index=['primeir','segund','terceir','quart','quint'].indexOf(ordinal[1]);
  return {topic:'retomada',text:lines[index]||'A lista anterior tem '+lines.length+' itens.'};
 }
 const tail=(match?.[1]||resume?.[1]||'').replace(/\b(agora|antes|mesmo|anteriormente|ultima vez|por ultimo|a pouco|ha pouco|pra mim|na resposta anterior|na mensagem anterior|sobre isso)\b/g,'');
 const best=closestTurn(tail,history);
 if(!best)return {topic:'retomada',text:'Não localizei esse assunto nas últimas 30 trocas desta conversa.'};
 return {topic:'retomada',text:quotation(best)};
}
