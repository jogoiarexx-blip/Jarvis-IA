import {activityLimit} from './activity-navigation.js';
// Rebuild progress from the user's explicit check/uncheck messages, never from assistant text.
import {lastMeaningfulTurn} from './social-dialogue.js';
import {localPhrase} from './local-language.js';
const plans={
 casa:['Construção da casa','Registrar dimensões do lote, cômodos e teto de gastos','Definir com o projetista a área construída e verificar as exigências locais','Obter cotações com os mesmos serviços e materiais','Conferir custos da obra, despesas extras e prazos','Revisar projeto e aprovações com os responsáveis antes de iniciar'],
 piso:['Compra de piso','Conferir a área líquida de cada superfície','Confirmar a sobra e o rendimento por caixa','Calcular caixas inteiras e comparar preço, desconto e frete','Conferir lote, tonalidade, prazo e política de troca'],
 receita:['Preparo da receita','Definir o prato e as porções','Conferir estoque, quantidades e restrições','Revisar a lista de compras e separar os ingredientes','Conferir utensílios e seguir as etapas da receita'],
 computador:['Computador lento','Registrar quando ocorre a lentidão','Comparar CPU, memória e disco com e sem o aplicativo aberto','Testar uma alteração reversível por vez','Repetir a mesma tarefa e comparar o tempo','Registrar o resultado e as pendências para o suporte'],
 site:['Publicação de site','Definir conteúdo, público e páginas','Organizar HTML, estilos, scripts e imagens','Conferir links, arquivos e diferenças entre maiúsculas e minúsculas','Testar celular, teclado e desktop','Revisar a versão publicada e registrar correções'],
 jogo:['Protótipo de jogo','Definir objetivo e condição de derrota','Montar uma fase de teste com controles básicos','Validar colisões, pontuação, vitória e reinício','Medir o desempenho no aparelho alvo','Coletar feedback e priorizar a próxima mudança'],
 estudos:['Plano de estudos','Escolher uma matéria e fazer um simulado inicial','Anotar erros e revisar cada conceito com um exemplo','Refazer as questões erradas sem consultar a solução','Fazer uma nova rodada e comparar os resultados']
};
const prefix='Checklist · ';
function context(topic=''){
 if(topic==='Planejar a casa')return 'casa';
 if(topic==='Calcular piso')return 'piso';
 if(topic.startsWith('Receita · '))return 'receita';
 if(topic==='Conserto · Computador lento')return 'computador';
 if(/^(?:Trilha · Sites|Trilha · Jogos)/.test(topic))return topic.includes('Sites')?'site':'jogo';
 if(/^(?:Estudo|Trilha|Simulado|Resultado do simulado) · /.test(topic))return 'estudos';
}
const begin=/^(?:(?:crie|criar|monte|montar|novo|faca|gere|quero) (?:um |o )?)?(?:checklist|lista de tarefas|plano de acao)(?: (?:d[aeo]|para|pra) (?:o |a |um |uma )?([a-z]+))?$/;
const staged=/^(?:(?:me )?(?:divida|dividir|separe|organize|planeje|quebre|monte|planejar|organizar|organiza|divide) (?:em etapas |passo a passo )?|como )(?:(?:a |o )?(?:criacao|construcao|preparo|publicacao|compra|desenvolvimento|conserto) (?:de|do|da) |criar |construir |fazer |desenvolver |publicar |preparar |consertar )?(?:(?:um|uma|meu|minha|o|a) )?(casa|piso|receita|computador|site|jogo|estudos)(?: em etapas| em passos| passo a passo)?$/;
// User-defined checklists are text only. Require explicit planning language
// and a bounded sequence, never dispatch a step as a command.
function custom(q,raw=q){
 const goal=q.match(/^(?:divida|separe|organize|divide|organiza) (?:em etapas |em passos )(.+)$/)?.[1]||
  q.match(/^(?:divida|separe|organize|divide|organiza) (.+) (?:em etapas|em passos)$/)?.[1];
 if(!goal||/\b(?:nao|nn|n|nunca|ou|senha|token|execute|apague|publique|envie|exclua|rode|comando)\b|https?[:/]/.test(goal))return null;
 const items=goal.split(/(?:, | e depois | e entao | depois | em seguida | e )(?=[a-z]{2,}(?:ar|er|ir)\b)/)
  .map(item=>item.replace(/^(?:depois |em seguida |e )/,'').trim());
 if(items.length<2||items.length>8||items.some(item=>item.length<4||item.length>90))return null;
 // Preserve spelling when the unmodified words map cleanly to the same items.
 const words=raw.trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ').split(' ');
 const offset=q.indexOf(goal);
 let cursor=q.slice(0,offset).trim().split(' ').length;
 const display=items.map(item=>{
  const n=item.split(' ').length;
  while(cursor+n<=words.length){
   const label=words.slice(cursor,cursor+n).join(' ').replace(/,$/,'');
   if(localPhrase(label)===item){cursor+=n;return label;}
   cursor++;
  }
  return item;
 });
 return ['Plano pessoal',...display,'Comparar o resultado com o objetivo inicial e registrar o que ficou pendente'];
}
function beginning(q){
 return q.match(begin)||(/\b(?:em etapas|em passos|passo a passo)\b/.test(q)&&q.match(staged))||(custom(q)?[q,'pessoal']:null);
}
const mark=/^(?:ja )?(conclui|concluir|feito|fiz|marcar|reabrir|desmarcar)(?: o| a)?(?: item| etapa| tarefa)? (\d{1,2})(?: como (?:feito|concluido))?$/;
const resume=/^retomar (?:o )?checklist$/;
function apply(checks,q,n){
 const m=q.match(mark);
 if(!m||+m[2]<1||+m[2]>n)return false;
 if(['desmarcar','reabrir'].includes(m[1]))checks.delete(+m[2]);
 else checks.add(+m[2]);
 return true;
}
export function checklist(input,turns=[]){
 if(input.length>350||/[\n\r;<>]/.test(input))return null;
 const q=localPhrase(input),start=beginning(q),back=resume.test(q);
 const recent=turns.slice(-activityLimit);
 const last=back?recent.findLast(t=>t.topic?.startsWith(prefix)):lastMeaningfulTurn(recent);
 if(!start&&!back&&(!last?.topic?.startsWith(prefix)||!mark.test(q)&&!/^(?:proxima tarefa|ver progresso|quanto falta|baixar checklist|encerrar checklist)$/.test(q)))return null;
 if(q==='encerrar checklist')return {text:'Checklist encerrado. Você pode dizer “retomar checklist”.'};
 const key=start?start[1]||context(last?.topic):last?.topic?.slice(prefix.length);
 let personal;
 if(key==='pessoal'){
  const source=start?input:recent.findLast(t=>t.topic===prefix+key&&t.input.length<=350&&custom(localPhrase(t.input)))?.input;
  personal=source&&custom(localPhrase(source),source);
  if(!personal)return {text:'Não recuperei as etapas originais. Envie o plano novamente.'};
 }
 if(!personal&&!Object.hasOwn(plans,key))return {text:back?'Nenhum checklist recente nesta conversa.':'Escolha um checklist para casa, piso, receita, computador, site, jogo ou estudos.'};
 const [name,...tasks]=personal||plans[key],checks=new Set();
 let notice='';
 if(!start){
  const commands=[];
  let found=false;
  for(const t of recent.slice().reverse()){
   if(t.topic!==prefix+key||t.input.length>350)continue;
   const cmd=localPhrase(t.input);
   if(beginning(cmd)){found=true;break;}
   commands.push(cmd);
  }
  if(!found)return {text:'O início do checklist saiu do histórico recente. Crie outro checklist para registrar o progresso.'};
  for(const cmd of commands.reverse())apply(checks,cmd,tasks.length);
  if(mark.test(q)&&!apply(checks,q,tasks.length))notice='Informe um item de 1 a '+tasks.length+'.\n';
 }
 const next=tasks.findIndex((_,i)=>!checks.has(i+1));
 const text=name+' · '+checks.size+' de '+tasks.length+' concluídas\n\n'+tasks.map((t,i)=>(checks.has(i+1)?'☑ ':'☐ ')+(i+1)+'. '+t).join('\n')+
 (next===-1?'\n\nTodas as tarefas foram marcadas como concluídas.':'\n\nPróxima tarefa — '+(next+1)+'. '+tasks[next]);
 return {topic:prefix+key,text:notice+text+'\n\nMarque com “concluí 1” ou desfaça com “reabrir 1”.',file:{name:'checklist-'+key+'.txt',type:'text/plain',content:text}};
}
