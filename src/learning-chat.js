import {simpler,nearLabel} from './local-language.js';
import {recipeOptions} from './kitchen-chat.js';
import {repairOptions} from './house-repairs.js';
import {everydayChat} from './everyday-chat.js';
import {cards} from './learning-cards.js';
import {lastMeaningfulTurn} from './social-dialogue.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const clean=s=>fold(s).replace(/^(?:(?:oi|bom dia|ola|jarvis|jarves|pfv|por favor)[,!. ]+){1,4}/,'').replace(/[.!?]+$/,'').replace(/,? (?:pfv|por favor)$/,'');
const subject=s=>s.replace(/^(?:a|o|as|os|um|uma) /,'');
const small=new Map();
for(const r of cards)for(const word of [r.title,...r.aliases])small.set(subject(fold(word)),r);
let library;
const searchTopic='Busca de conhecimentos';
const studyTopic='Estudo · ',practiceTopic='Prática · ',keyTopic='Gabarito · ';
const stem=t=>t.length>4?t.replace(/oes$/,'ao').replace(/s$/,''):t;
const skip=new Set('a o e de do da dos das para com em aos sobre um os uma no na nos nas por as'.split(' '));
const terms=s=>[...new Set((s.match(/[a-z0-9+#]+/g)||[]).filter(t=>!skip.has(t)).map(stem))];
async function index(){
 if(!library){
  const {curriculum}=await import('./lesson-search.js');
  const items=[...cards,...curriculum()];
  const titles=new Map(items.map(r=>[fold(r.title),r]));
  const aliases=new Map();
  const entries=items.map(r=>{
   const labels=[r.title,...r.aliases,r.category||''].map(fold);
   for(const word of labels.slice(0,-1))if(!titles.has(word))aliases.set(word,aliases.has(word)?null:r);
   return {r,labels};
  });
  library={titles,aliases,entries};
 }
 return library;
}
async function lookup(name){
 const q=fold(name),card=small.get(subject(q));
 if(card)return card;
 const {titles,aliases}=await index();
 return titles.get(q)||aliases.get(q)||titles.get(subject(q))||aliases.get(subject(q));
}
const practical=rows=>rows.map(([title,question])=>({title,open:()=>everydayChat(question)}));
async function suggestions(q){
 if(q.length>56||!/^[a-z ]{5,}$/.test(q))return [];
 const {entries,titles,aliases}=await index();
 if(titles.has(q)||aliases.has(q))return [];
 return entries.filter(({labels})=>labels.slice(0,-1).some(x=>nearLabel(q,x))).slice(0,5).map(({r})=>r);
}
const uncertain=/^(?:o que e|oq e|o q e|me explica|me explique|defina|quero estudar|quero aprender sobre) (.+)$/;
async function matches(query){
 let q=fold(query).replace(/^(?:os |as )?(?:conhecimentos|conteudos|aulas|assuntos|temas|materias) (?:de |do |da |sobre )?/,'').replace(/^(?:a |o )/,'');
 if(/^(?:cozinha|culinaria|receitas?)$/.test(q))return recipeOptions();
 if(/^(?:consertos?|manutencao domestica|reparos?)$/.test(q))return repairOptions();
 if(/^(?:construcao|casa|obra|reforma)$/.test(q))return practical([
  ['Planejar uma casa','Quero construir uma casa'],['Orçamento da obra','Quanto custa construir uma casa?'],
  ['Piso e caixas','Preciso calcular piso'],['Pintura da parede','Quanto de tinta preciso para pintar a parede?'],
  ['Etapas da obra','Etapas da obra']
 ]);
 if(/^(?:arquivos?|conversoes|formatos)$/.test(q))return practical([
  ['Foto para PDF','foto para pdf'],['PDF para Word','pdf para word'],['Planilha para CSV','xlsx para csv'],
  ['Tabela HTML','csv para html'],['Escolher formato de imagem','webp ou png']
 ]);
 if(q==='inteligencia artificial')q='ia';
 const words=terms(q);
 if(!words.length||words.length>12)return [];
 const hits=[];
 for(const entry of (await index()).entries){
  // Exact title and alias lookups don't need the full text index.
  const {r,labels}=entry;
  const name=entry.name??=new Set(terms(labels.join(' ')));
  const body=entry.body??=new Set(terms(fold(r.explanation+' '+(r.practice||'')+' '+r.example)));
  const a=words.filter(t=>name.has(t)).length;
  const n=words.filter(t=>name.has(t)||body.has(t)).length;
  const exact=labels.includes(q);
  if(!exact&&(!n||n/words.length<.6||(!a&&words.length>1&&n<2)))continue;
  hits.push({r,score:100*Number(labels[0]===q)+50*Number(exact)+a*5+n});
 }
 if(!hits.length)return suggestions(q);
 return hits.sort((a,b)=>b.score-a.score).map(x=>x.r);
}
export async function searchLibrary(query){
 return (await matches(query)).slice(0,5);
}
function menu(rows,page){
 const pages=Math.ceil(rows.length/5);
 const items=rows.slice(page*5,page*5+5).map((r,i)=>(i+1)+'. '+r.title);
 const note=pages>1?'\n\nPágina '+(page+1)+' de '+pages+(page+1<pages?' · Diga “mais opções” para avançar.':''):'';
 return {topic:searchTopic,text:'Escolha pelo número ou diga “a primeira”.\n\n'+items.join('\n')+note};
}
const shift=q=>/^(?:(?:me )?(?:mostra|mostre|quero|ver) )?(?:mais opcoes|mais resultados|proxima pagina|proximas opcoes|mais aulas)$/.test(q)?1:/^(?:pagina anterior|voltar pagina)$/.test(q)?-1:0;
const returnToMenu=/^(?:quero )?(?:voltar|volta|volte|retornar|retorne)(?: para| pra)?(?: a| ao)? (?:lista|resultados|busca|menu de aulas)(?: anterior)?$/;
const menuChild=t=>/^(?:Estudo · |Prática · |Gabarito · |Receita · |Conserto · |Planejar a casa|Calcular piso|Calcular tinta|Converter arquivos)/.test(t?.topic||'');
async function previousMenu(turns,back=false){
 const steps=[];
 let end=turns.length;
 while(end>0&&steps.length<30){
  const t=lastMeaningfulTurn(turns.slice(0,end));
  if(back&&menuChild(t)){end=turns.lastIndexOf(t,end-1);continue;}
  if(t?.topic!==searchTopic)break;
  back=false;
  const q=clean(t.input),original=q.match(search);
  if(original){
   const rows=await matches(original[1]);
   if(!rows.length)return null;
   const move=(p,s)=>Math.max(0,Math.min(Math.ceil(rows.length/5)-1,p+s));
   return {rows,move,page:steps.reverse().reduce(move,0)};
  }
  const possible=q.match(uncertain);
  if(possible)return {rows:await suggestions(subject(possible[1])),page:0,move:()=>0};
  if(returnToMenu.test(q)){back=true;end=turns.lastIndexOf(t,end-1);continue;}
  const delta=shift(q);
  if(!delta)break;
  steps.push(delta);
  end=turns.lastIndexOf(t,end-1);
 }
 return null;
}
const origin=r=>'Origem — catálogo local do Jarvis. '+(r.reference?'Referência cadastrada, sem consulta em tempo real\n'+r.reference:'Material didático interno, sem referência externa cadastrada.');
const open=r=>({topic:studyTopic+r.title,text:r.title+'\n\n'+r.explanation+'\n\nExemplo\n'+r.example+'\n\n'+origin(r)});
const natural=/^(?:(?:me )?(?:explique|explica)(?: o que e| como funciona)?|(?:pra|para) que serve|o que e|oq e|o q e|como funciona) (.+)$/;
export async function explainLesson(q){
 const match=q.match(natural);
 if(!match)return null;
 const raw=match[1].replace(/ (?:de (?:um jeito|forma) (?:bem )?(?:simples|facil)|para iniciantes)$/,'');
 const label=raw.replace(/ (?:em jogos|nos jogos|em javascript|no javascript|na programacao)$/,'');
 // Keep legacy routes for plain curriculum questions. Resolve exact titles before aliases.
 const r=await lookup(raw)||label!==raw&&await lookup(label);
 return r?open(r):null;
}
const task=r=>({topic:practiceTopic+r.title,text:'Exercício · '+r.title+'\n\n'+r.exercise+'\n\nTente resolver. Peça uma dica ou o gabarito para conferir.'});
const search=/^(?:me (?:mostra|mostre|liste) (?:os |as )?(?:aulas|assuntos|temas|conteudos)(?: de| sobre)?|(?:quero |me ajude a |me ajuda a )?estudar para (?:uma |a )?(?:prova|avaliacao) de|(?:pesquise|pesquisar|busque|buscar|procure|procurar) (?:na |nos )?(?:biblioteca|conhecimentos|aulas)(?: por| sobre| de)?|explorar|explore|pesquisa local) (.+)$/;
const quiz=/^(?:(?:me )?(?:faca|faz|mande|manda|de|da) (?:um exercicio|uma pergunta)|me teste|quero praticar|praticar|teste meus conhecimentos)(?: (?:sobre|de|em) (.+))?$/;
export async function learningChat(input,turns=[]){
 if(typeof input!=='string'||input.length>220||/[\n\r;<>]/.test(input))return null;
 const q=clean(input),last=lastMeaningfulTurn(turns),topic=last?.topic||'';
 if(!q||/^(?:aprenda|registre|publique|apague|salve|resuma|tarefa|execute|rode|envie|nao quero)\b/.test(q))return null;
 if(returnToMenu.test(q)&&menuChild(last)){
  const state=await previousMenu(turns,true);
  return state?menu(state.rows,state.page):{text:'Diga qual lista deseja abrir, por exemplo “explorar tecnologia”.'};
 }
 if(topic.startsWith('Trilha · ')||/^(?:quero aprender|quero comecar|me |ensina|ensine|como |iniciar trilha|trilha )/.test(q)){
  const {guidedStudy}=await import('./guided-study.js');
  const route=guidedStudy(q,last);
  if(route)return route;
 }
 const query=q.match(search);
 if(query){
  const rows=await matches(query[1]);
  if(!rows.length)return {text:'Não encontrei uma aula para essa busca. Tente palavras mais específicas, como “explorar colisão” ou “explorar português”.'};
  return menu(rows,0);
 }
 if(topic===searchTopic&&shift(q)){
  const state=await previousMenu(turns);
  if(!state)return {text:'Repita a busca para recuperar as opções.'};
  return menu(state.rows,state.move(state.page,shift(q)));
 }
 const pick=q.match(/^(?:(?:quero|abrir|abra|explique|me explica|escolho) )?(?:a |o )?(primeir[oa]|segund[oa]|terceir[oa]|quart[oa]|quint[oa]|[1-5])(?: opcao| aula)?$/);
 if(topic===searchTopic&&pick){
  const state=await previousMenu(turns);
  if(!state)return null;
  const rows=state.rows.slice(state.page*5,state.page*5+5);
  const n=Number(pick[1])||1+['primeir','segund','terceir','quart','quint'].indexOf(pick[1].slice(0,-1));
  if(!rows[n-1])return {text:'Essa opção não apareceu. Repita a busca e escolha um dos números da lista.'};
  const selected=rows[n-1];
  return selected.open?selected.open():open(selected);
 }
 const compare=/^(?:e )?(?:(?:qual (?:e )?|(?:me )?(?:explica|explique|diga) )?(?:a )?diferenca entre|compare) (.+?) (?:e|com|vs) (.+)$/;
 const pair=q.match(compare);
 if(pair){
  const get=s=>small.get(subject(s)==='tempo'?'tempo atmosferico':subject(s));
  const a=get(pair[1]),b=get(pair[2]);
  if(a&&b&&a!==b)return {topic:'Comparação de conceitos',text:[a,b].map((r,i)=>(i+1)+'. '+r.title+'\n'+r.explanation+'\n'+r.example).join('\n\n')};
 }
 if(pick&&topic==='Comparação de conceitos'){
  const prior=clean(last.input).match(compare);
  const x=prior?.[/^(?:primeir|1)/.test(pick[1])?1:/^(?:segund|2)/.test(pick[1])?2:3];
  const r=x&&small.get(subject(x)==='tempo'?'tempo atmosferico':subject(x));
  return r?open(r):null;
 }
 const mode=[studyTopic,practiceTopic,keyTopic].find(t=>topic.startsWith(t));
 const name=mode?topic.slice(mode.length):topic;
 if(topic&&!last.sequence&&/^(?:qual (?:e )?a fonte|fonte|de onde (?:veio|vem|saiu|tirou) (?:isso|essa explicacao|essa informacao)|(?:tem |quais (?:sao )?as )?(?:alguma )?limitac(?:ao|oes))$/.test(q)){
  const r=await lookup(name);
  if(r&&(mode||r.title===topic))return {topic,text:r.title+'\n\n'+(/limitac/.test(q)?(r.pitfalls||'Não há limitações específicas registradas nesta aula.')+'\n\n':'')+origin(r)};
 }
 if(topic&&!last.sequence&&/^(?:(?:me )?(?:mostra|mostre|de|da)|tem|pode dar) (?:algum|um) exemplo(?: em codigo| de codigo| disso)?$/.test(q)){
  const r=await lookup(name);
  if(r&&(mode||r.title===topic))return {topic,text:r.title+'\n\n'+r.example};
 }
 if(mode&&simpler.test(q)){
  const r=await lookup(name);
  if(r)return {topic,text:r.title+'\n\n'+r.explanation.split(/(?<=[.!?])\s/)[0]+'\n\nVeja na prática\n'+r.example};
 }
 if(mode===practiceTopic&&/^(?:minha resposta(?: e)?|eu acho que|respondo)[: ]+.{1,160}$/.test(q)){
  const r=await lookup(name);
  if(r)return {topic:keyTopic+r.title,text:'Compare sua resposta com o gabarito de '+r.title+'.\n\n'+r.expected+'\n\nA correção é por comparação. Não atribuí nota automática.'};
 }
 const ask=q.match(quiz);
 if(ask){
  const requested=ask[1]&&!/^(?:isso|esse assunto|este tema)$/.test(ask[1])?ask[1]:name;
  const r=requested&&await lookup(requested);
  return r?task(r):{text:'Sobre qual assunto? Diga “me faça uma pergunta sobre crase” ou “praticar sobre redes neurais”.'};
 }
 if(mode&&/^(?:e )?(?:mais simples|explique melhor|explica mais facil|resuma|resuma isso|mais curto|(?:me )?(?:mostra |mostre |da |de )?(?:um )?exemplo(?: pratico| disso| em codigo| de codigo)?|(?:me )?(?:da |de )?(?:uma )?dica|(?:ver |mostrar |mostre |mostra |qual e )?(?:o |a )?(?:resposta|gabarito|solucao)|conferir|dica|ver exemplo|aplicacao|como aplicar|quais os cuidados|voltar a aula|rever aula)$/.test(q)){
  const r=await lookup(name);
  if(!r)return null;
  if(/gabarito|resposta|conferir|solucao/.test(q))return {topic:keyTopic+r.title,text:'Gabarito · '+r.title+'\n\n'+r.expected+'\n\nPergunta\n'+r.exercise};
  if(/rever|voltar/.test(q))return open(r);
  if(/dica/.test(q))return {topic,text:'Dica · '+r.title+'\n\n'+(r.practice||r.explanation)+'\n\n'+r.exercise};
  const txt=/exemplo/.test(q)?r.example:/cuidados/.test(q)?r.pitfalls||r.explanation:/aplic/.test(q)?r.practice||r.example:r.explanation.split(/(?<=[.!?])\s/)[0];
  return {topic,text:r.title+'\n\n'+txt};
 }
 const m=q.match(/^(?:(?:e )?(?:(?:vc |voce )?(?:sabe |pode )?me (?:dizer|explicar) (?:oq|o que|o q) e|(?:o que|oq|o q) (?:vc|voce) (?:sabe|conhece) sobre|(?:vc |voce )?(?:pode |consegue )?me explicar(?: o que e)?|o que e|oq e|o q e|oque e|o que significa|como funciona|como usar|como usar corretamente|me explica|me explique|explique|defina|me ensina|quero aprender|quero estudar|estudar|fale|me fale)(?: sobre)? |e (?:sobre )?)(.+)$/);
 const term=subject(m?.[1]||q);
 const r=small.get(term);
 if(r&&(m||q===term&&q!=='clima'))return open(r);
 if(natural.test(q)&&(/^(?:(?:pra|para) que serve|(?:me )?explic(?:a|que) (?:como funciona|o que e)) /.test(q)||/ (?:em jogos|nos jogos|em javascript|no javascript|na programacao|simples|facil|para iniciantes)$/.test(q))){
  const lesson=await explainLesson(q);
  if(lesson)return lesson;
 }
 if(uncertain.test(q)&&!/(?:nao|sem|ou| e |meu|minha|publique|apague|execute)/.test(term)){
  const rows=await suggestions(term);
  if(rows.length){
   const result=menu(rows,0);
   result.text='Você quis dizer uma destas opções? Escolha pelo número.'+result.text.slice(result.text.indexOf('\n'));
   return result;
  }
 }
 return null;
}
