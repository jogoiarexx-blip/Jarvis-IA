import {workHours} from './work-hours.js';
import {historySearchRequest} from './chat-history-search.js';
import {recall,focusedTurns} from './conversation-recall.js';
import {cardRequest} from './time-card.js';
import {fieldGuide} from './field-guide.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const clean=s=>fold(s).replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'');
const systems=[
 ['Economia e progressão',/\b(economia|loja|moedas|precos|recompensas)\b/,'Calcule quantas partidas custará cada melhoria. Se uma vitória paga 30 e a primeira peça custa 90, são três vitórias. Meça também quanto tempo leva para quem perde.','Simule 10 partidas com taxas de vitória de 30%, 60% e 90%. Registre saldo, primeira compra e o tempo até a próxima decisão.'],
 ['Missões',/\b(missoes|missao|quests?)\b/,'Separe condição de início, objetivo, progresso, conclusão e entrega da recompensa. Dê um identificador estável a cada missão.','Salve logo antes da entrega, restaure e acione o mesmo evento duas vezes. O saldo só pode aumentar uma vez.'],
 ['Controles de plataforma',/\b(pulo|salto|pular|plataforma)\b/,'Use pequenas janelas de tolerância ao sair da borda e ao apertar salto pouco antes de tocar o chão. Meça em segundos para manter a sensação entre aparelhos.','Comece com 0,09 s de tolerância e 0,12 s de espera pelo chão. Consuma a entrada uma única vez. Teste a 30 e 60 FPS.'],
 ['Corrida arcade',/\b(corrida|curvas|derrapagem|turbo)\b/,'Separe a velocidade longitudinal da lateral. Ajuste a aderência lateral nas curvas e sinalize quando o turbo estiver disponível.','Registre tempo de volta e colisões na mesma pista com e sem turbo. Se usá-lo o tempo todo for sempre melhor, limite a recarga.'],
 ['Salvamento',/\b(save|salvamento|checkpoint|salvar progresso)\b/,'Guarde a versão do formato, a fase, os objetivos e os identificadores coletados. Valide antes de substituir o último progresso válido.','Interrompa uma gravação no teste. Reabra o último estado válido e confira inventário, posição e recompensas.'],
 ['Fases',/\b(fases|level design|mapas|dificuldade)\b/,'Apresente uma habilidade em ambiente simples, depois combine obstáculos conhecidos. Altere uma variável por vez e ofereça um ponto de recuperação.','Registre onde os jogadores falham e quanto demoram para tentar de novo. Ajuste o trecho de maior abandono antes de aumentar a dificuldade geral.']
];
async function gameHelp(q,prev){
 const linked=prev?.topic?.startsWith('Desenvolvimento · ')&&/^(e |como |me |agora |mais |exemplo|continue|continua|explique)/.test(q);
 if(!linked&&/^como (?:eu )?(?:aplico|aplicar|usar) .+ no (?:meu )?jogo/.test(q))return null;
 if(!linked&&!/\b(jogos?|games?|gameplay|game design|level design)\b/.test(q))return null;
 if(!linked&&!/\b(como|ensina|ensine|saber|funciona|explica|explique|dicas|quais|aprend\w+|entender|tecnicas)\b/.test(q))return null;
 const {GAME_LESSONS}=await import('./game-lessons-data.js');
 const rows=[...systems,...GAME_LESSONS.map(r=>[r.title,[r.title,...r.aliases],r.explanation,r.practice+' '+r.exercise])];
 const hits=rows.filter(([,k])=>Array.isArray(k)?k.some(alias=>alias.length>=3&&(' '+q.replace(/[^a-z0-9*]+/g,' ')+' ').includes(' '+fold(alias)+' ')):k.test(q));
 if(!hits.length&&linked)hits.push(...rows.filter(r=>prev.topic.slice(18).split(' | ').includes(r[0])));
 if(!hits.length)return null;
 const picks=hits.slice(0,3);
 return {topic:'Desenvolvimento · '+picks.map(r=>r[0]).join(' | '),text:picks.map(([title,,intro,practice])=>title+' — '+(linked||/exemplo|teste|pratica/.test(q)?practice:intro)).join('\n\n').slice(0,3900)};
}
export async function practicalChat(input,turns){
 const q=clean(input);
 if(historySearchRequest(input))return null;
 if(!q||input.length>8000||/^(?:aprenda|fato|regra|projeto|tarefa|plano|gerar resposta|responder com|busca neural|pesquisar conversas|buscar aula|memorize|lembre que|registre que)\b/.test(q))return null;
 turns=turns.slice(-30);
 if(/\b(me perdi|estou perdid[oa]|to perdid[oa]|rio subindo|enxurrada)\b/.test(q)&&!/^((oq|o que) (vc|voce) |me lembre)/.test(q)){
  const emergency=fieldGuide(q,turns);
  if(emergency)return emergency;
 }
 if(/^se\s/.test(q)||turns.at(-1)?.topic==='Dedução na conversa'){
  const {deduction}=await import('./chat-deduction.js');
  const answer=deduction(input,turns);
  if(answer)return answer;
 }
 const result=recall(q,turns);
 if(result)return result;
 const recent=focusedTurns(turns);
 const prev=recent.at(-1);
 if(/^(?:tema |fase \d|titulo:|mostre o gdd|slogan:)/.test(q)&&prev?.topic?.endsWith('do estúdio'))return null;
 const guide=fieldGuide(q,recent);
 if(guide&&/\b(me perdi|estou perdid[oa]|to perdid[oa]|rio subindo|enxurrada)\b/.test(q))return guide;
 const hours=workHours(input,recent);
 if(hours)return hours;
 const card=cardRequest(q,recent);
 if(card)return card;
 if(guide)return guide;

 if(/\b(jogos?|games?|gdd)\b/.test(q)&&/\b(cri[ea]|criar|monte|montar|gere|gerar|desenvolva|desenvolver|faca|fazer)\b/.test(q)&&!/^como /.test(q))return null;
 if(prev?.topic?.startsWith('Relações · ')||/\b(pq|por que|sera|oq|tem a ver|melhoram?|aumentam?|ajudam?|influenciam|impactam|muda|pesam?|afetam|ganho|ganhar|aumentar|subir|baixar)\b/.test(q)){
  const {connections}=await import('./chat-connections.js');
  const answer=connections(q,prev);
  if(answer)return answer;
 }
 const game=await gameHelp(q,prev);
 if(game)return game;
 if(q.length>=100&&/\b(como|entender|explica|explique|duvida|aprender|ensina|ensine|saber|entendi|estudando)\b/.test(q)&&!/\b(execute|publique|apague|instale|envie|exclua|altere|crie)\b/.test(q)){
  const {lessonMentions}=await import('./knowledge-rag.js');
  const lessons=lessonMentions(q);
  if(lessons.length)return {topic:lessons[0].title,text:'Encontrei estes assuntos nas aulas locais.\n\n'+lessons.map((r,i)=>(i+1)+'. '+r.title+' — '+r.text).join('\n\n')};
 }
 return null;
}
