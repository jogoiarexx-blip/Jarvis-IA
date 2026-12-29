import {situations} from './study-vocabulary.js';
import {tokens,infer} from './semantic-net.js';
import {curriculum,searchLessons,neighbors} from './lesson-search.js';
import {unsafeAction} from './portuguese.js';

// The neural score ranks candidates. Evidence still needs identifiable words.
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/[?! .]+$/,'');
const langs=new Set('java javascript typescript rust python c++ c# kotlin lua swift go ruby php sql dart zig pascal cobol gdscript haskell elixir fortran'.split(' '));
const filler=new Set('bom boa posso minha meu certo deixar melhorar aprender ideia projeto fazer acontece acontecendo erro tudo saber melhor novo novos coisa grande me dar ajuda voce consegue gente alguma parte conseguir colocar'.split(' '));
export function safeQuestion(input){
 return typeof input==='string'&&input.trim().length>=3&&input.length<=220&&!/[\r\n;:<>"{}=()@]/.test(input)&&!unsafeAction(input)&&
 !/\b(?:ignore|rode|rodar|salve|salvar|baixe|baixar|carregue|importe|abra|troque|mude|excluir|copiar|comando|ensinar resposta)\b/.test(fold(input));
}
export function validatePersonal(input){
 if(!Array.isArray(input)||input.length>120)throw Error('Use até 120 exemplos.');
 const unique=new Set(),rows=curriculum();
 return input.map(e=>{
  if(!safeQuestion(e?.text)||!tokens(e.text).length||!rows.some(r=>r.title===e.title&&r.id===e.id))throw Error('Escolha uma pergunta de estudo curta, sem comandos, e uma aula disponível.');
  const key=fold(e.text);
  if(unique.has(key)||searchLessons(key).some(x=>x.exact))throw Error('Essa frase já tem uma associação. Escolha outra ou exclua a anterior.');
  unique.add(key);
  return {text:e.text.trim(),id:e.id,title:e.title};
 });
}
export function buildIndex(examples=[]){
 const rows=curriculum(),df=new Map(),postings=new Map();
 const data=rows.map((r,i)=>{
  const aliases=[r.title,...r.aliases,...(situations.get(r.title)||[]),...examples.filter(e=>e.id===r.id&&e.title===r.title).map(e=>e.text)];
  const title=new Set(aliases.flatMap(tokens));
  const body=new Set([...title,...tokens(r.explanation),...tokens(r.practice),...tokens(r.pitfalls)]);
  for(const t of body)df.set(t,(df.get(t)||0)+1);
  const sample=new Set(tokens(r.example));
  for(const t of sample)if(!body.has(t))df.set(t,(df.get(t)||0)+1);
  for(const word of new Set([...body,...sample])){
   let ids=postings.get(word);
   if(!ids)postings.set(word,ids=[]);
   ids.push(i);
  }
  return {r,i,title,body,sample};
 });
 return {rows,data,df,examples,postings};
}
export function rank(input,index,model){
 if(!safeQuestion(input))return [];
 const {rows,data,df,examples}=index;
 const exact=searchLessons(input).filter(x=>x.exact);
 if(exact.length)return exact.map(({lesson})=>({lesson,exact:true,score:100,terms:[lesson.title]}));
 const personal=examples.find(x=>fold(x.text)===fold(input));
 if(personal)return [{lesson:rows.find(r=>r.id===personal.id&&r.title===personal.title),personal:true,score:100,terms:['exemplo pessoal']}];
 const ts=tokens(input).filter(t=>!filler.has(t)),n=ts.length;
 if(n<2||n>24)return [];
 const known=ts.filter(t=>df.has(t));
 if(known.length<2||known.length/n<.5)return [];
 // An untrained search can offer choices, but has no neural confidence.
 const logits=model?infer(model,ts,rows.length):new Float32Array(rows.length);
 // A single compound identifier is not two independent clues.
 const identifiers=fold(input).match(/[a-z0-9]+(?:_[a-z0-9]+)+/g)?.map(tokens)||[];
 const results=[];
 // At least two distinct input terms must match, so rows with fewer hits
 // cannot pass the existing evidence threshold. Keep catalog order for ties.
 const counts=new Uint8Array(data.length);
 for(const word of known)for(const id of index.postings.get(word))counts[id]++;
 for(const {r,i,title,body,sample} of data){
  if(counts[i]<2)continue;
  if(ts.some(t=>langs.has(t)&&!title.has(t)))continue;
  const hits=known.filter(t=>body.has(t)||sample.has(t));
  if(hits.length<2||hits.length/known.length<.36||!hits.some(t=>df.get(t)<48&&!langs.has(t)))continue;
  // Worked examples can surface options, but cannot alone authorize a direct lesson.
  const evidence=hits.reduce((sum,t)=>sum+Math.log(1+rows.length/df.get(t))*(title.has(t)?1.45:body.has(t)?1:.78),0);
  const score=evidence+logits[i]*1.2;
  if(score<7.5)continue;
  results.push({lesson:r,score,terms:hits,signal:logits[i],coverage:hits.filter(t=>body.has(t)).length/n,identifierOnly:identifiers.some(parts=>hits.every(t=>parts.includes(t))),anchors:hits.filter(t=>title.has(t)).length});
 }
 return results.sort((a,b)=>b.score-a.score).slice(0,3);
}
export function answerFor(list){
 if(!list.length)return null;
 const [best,next]=list;
 const r=best.lesson;
 // Closeness in either ranking and identical evidence require a human choice.
 const ambiguous=next&&(next.score>best.score*.84||
  next.signal>=best.signal*.92&&next.score>best.score*.65||
  best.terms.length>=3&&best.terms.every(t=>next.terms.includes(t)));
 if(!best.personal&&!best.exact&&(ambiguous||best.identifierOnly||best.coverage<.5||best.signal<3.5||best.score<16||best.anchors<2)){
  return {topic:null,options:list.map(x=>x.lesson.title),text:'Encontrei temas próximos. Qual você quer explorar?\n'+list.map(x=>'• '+x.lesson.title+'  ·  '+x.terms.join(', ')).join('\n')};
 }
 return {topic:r.title,text:[(best.personal?'Associação pessoal':best.exact?'Aula':'Aula sugerida pela busca neural')+' — '+r.title,
  r.explanation,'Aplicação\n'+r.practice,'Exemplo\n'+r.example,'Cuidados\n'+r.pitfalls,
  'Para estudar\n'+r.reference,'Diga “continua” para praticar ou “assuntos relacionados” para explorar.'].join('\n\n')};
}
export function compareTopics(input,previous,{numbered=false}={}){
 if(!safeQuestion(input))return null;
 const find=q=>searchLessons(q).find(x=>x.exact)?.lesson;
 const match=input.trim().replace(/[?!.]+$/,'').match(/^(?:compare|comparar|(?:qual )?a? ?diferen[cç]a entre) (.+?) (?:com|versus|vs|e) (.+)$/i);
 const context=input.trim().replace(/[?!.]+$/,'').match(/^compare (?:isso )?com (.+)$/i);
 if(!match&&!context)return null;
 const a=find(context?previous?.topic||'':match[1]),b=find(context?context[1]:match[2]);
 if(!a||!b||a===b)return null;
 const describe=(x,n)=>[(numbered?n+'. ':'')+x.title,x.explanation,'Quando usar\n'+x.practice,'Atenção\n'+x.pitfalls,x.reference].join('\n');
 const common=tokens(a.explanation).filter(t=>t.length>4&&tokens(b.explanation).includes(t)).slice(0,4);
 return {topic:null,options:[a.title,b.title],text:[describe(a,1),describe(b,2),common.length?'Termos em comum · '+common.join(', '):'Para aprofundar, selecione uma das aulas.'].join('\n\n')};
}
export function related(previous){
 const title=previous?.topic;
 const current=title&&searchLessons(title).find(x=>x.exact)?.lesson;
 if(!current)return null;
 const options=neighbors(current).map(r=>r.title).slice(0,5);
 return options.length?{topic:title,options,text:'Para continuar '+title+'\n'+options.map(t=>'• '+t).join('\n')}:null;
}
