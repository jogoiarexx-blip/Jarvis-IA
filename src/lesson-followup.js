import {lastMeaningfulTurn} from './social-dialogue.js';
import {lessonSearchReply,searchLessons,lessonPath} from './lesson-search.js';

// These are related subjects, not automatic code translations.
export const subjectGroups=[
 {java:'Game loop Java',rust:'Game loop e colisões Rust','c++':'Game loop C++'},
 {java:'jpackage e executável Windows',rust:'Compilação Rust para Windows e ARM'},
 {java:'JUnit',rust:'Testes automatizados Rust',python:'Testes e validação Python',javascript:'Testes unitários'},
 {java:'Collections Java',rust:'Vec e HashMap Rust',javascript:'JavaScript — Map, Set e identidade',kotlin:'Coleções e sequences Kotlin'},
 {java:'Threads Java',rust:'Concorrência e Send/Sync Rust','c++':'Threads e atomics C++',go:'Goroutines, channels e cancelamento Go',swift:'Async, actors e Sendable Swift'},
 {rust:'Async e Future Rust',javascript:'Promises e async/await','c#':'Async, await e Task C#',dart:'Future, Stream e concorrência Dart'},
 {java:'Tipos e variáveis Java',rust:'Tipos e conversões Rust',python:'Python: tipos, funções e contratos',typescript:'TypeScript — tipos estruturais e narrowing',go:'Go: tipos, structs e interfaces',swift:'Swift e tipos de valor',dart:'Dart — null safety e classes'},
 {java:'Arquivos e recursos Java',python:'Python pathlib, JSON e automação local',ruby:'Ruby JSON, arquivos e ferramentas de build'},
 {java:'Generics Java',typescript:'Generics e contratos TypeScript'},
 {java:'Gradle Java',rust:'Cargo, manifestos e dependências','c++':'CMake e builds C++',go:'Go modules e builds multiplataforma',swift:'Swift Package Manager e jogos Apple'}
];
const aliases=new Map([['js','javascript'],['ts','typescript'],['cpp','c++'],['csharp','c#'],['py','python']]);
const targets=new Set([...subjectGroups.flatMap(row=>Object.keys(row)),'lua','c','php','zig','gdscript','haskell','elixir','pascal','fortran','cobol','sql','r']);
function exact(topic){
 const hits=searchLessons(topic).filter(x=>x.exact);
 return hits.length===1?hits[0].lesson:null;
}
function request(input){
 if(typeof input!=='string'||input.length>140||/[;:\r\n]/.test(input))return null;
 const s=input.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase().replace(/\s+/g,' ')
  .replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'').replace(/,? por favor$/,'');
 if(/^(?:continue|continua|proxim[ao]|prox|procima|pode continuar|vamos continuar)(?: etapa)?$/.test(s))return 'next';
 if(/^(?:me )?(?:explica|explique) melhor(?: isso)?$|^(?:detalha mais|me conta mais)$/.test(s))return 'details';
 if(/^(?:e )?como (?:eu )?(?:aplico|aplicar|uso|usar|implemento|implementar) (?:isso )?(?:no|em) (?:meu |um )?(?:jogo|game|projeto)$/.test(s))return 'practice';
 if(/^(?:me )?(?:da|de|mostre|mostra|tem|pode dar) (?:um |algum )?exemplo(?: disso| em codigo| de codigo)?$/.test(s))return 'example';
 // Explicit tutoring turns use the active lesson, never invent grading or an answer.
 if(/^(?:(?:me )?(?:da|de|passe|passa|mostre|mostra|proponha) (?:um )?exercicio|quero (?:um )?exercicio|vamos praticar|qual (?:e )?o exercicio)(?: (?:desta aula|sobre isso))?$/.test(s))return 'exercise';
 if(/^(?:(?:me )?(?:da|de|mostre|mostra) (?:uma )?dica|preciso de uma dica|qual (?:e )?a dica)(?: (?:do exercicio|sobre isso))?$/.test(s))return 'hint';
 if(/^(?:como (?:eu )?(?:confiro|conferir|verifico|verificar) (?:minha resposta|o resultado|o exercicio)|como (?:confiro|conferir|verifico|verificar)|qual (?:e )?a resposta(?: (?:correta|esperada|do exercicio))?|mostre (?:a )?resposta(?: esperada)?|como saber se acertei)$/.test(s))return 'check';

 const match=s.match(/^(?:e |agora )?(?:em|no|na) ([a-z+#]+)$/);
 if(!match)return null;
 const lang=aliases.get(match[1])??match[1];
 return targets.has(lang)?lang:null;
}
function progress(turns,topic){
 let count=0;
 while(turns.length){
  const turn=lastMeaningfulTurn(turns);
  if(!turn||turn.topic!==topic||turn.sequence)break;
  const mode=request(turn.input);
  if(!mode||targets.has(mode))break;
  if(mode==='next')count++;
  turns=turns.slice(0,turns.lastIndexOf(turn));
 }
 return count;
}
const clarify=()=>({topic:null,text:'Qual assunto você quer aprofundar? Diga o tema ou escolha uma aula.'});
function switchLanguage(lesson,lang){
 const group=subjectGroups.find(row=>Object.values(row).includes(lesson.title));
 const target=group?.[lang]&&exact(group[lang]);
 if(!target){
  const options=group?' Opções desta família de aulas — '+Object.keys(group).join(', ')+'.':' Diga o conceito e a linguagem para fazer outra busca.';
  return {topic:lesson.title,text:'Não encontrei uma aula correspondente a “'+lesson.title+'” em '+lang+'.'+options};
 }
 return {topic:target.title,text:[target.title,target.explanation,target.practice,'Exemplo da aula\n'+target.example,target.reference].join('\n\n')};
}

export function lessonFollowup(input,{turns=[],topic=null}={}){
 const mode=request(input);
 if(!mode||!Array.isArray(turns))return null;
 const recent=turns.slice(-30),last=lastMeaningfulTurn(recent);
 if(last?.sequence)return null;
 // Recompute the suggestions so archived answers are never used as lesson data.
 if(targets.has(mode)&&last&&!last.topic){
  const choices=lessonSearchReply(last.input);
  if(choices?.choices&&choices.text===last.answer){
   const lessons=choices.choices.map(exact);
   const candidates=lessons.filter(x=>x&&subjectGroups.some(row=>row[mode]===x.title));
   if(candidates.length===1)return switchLanguage(candidates[0],mode);
  }
 }
 if(!last||typeof topic!=='string'||!topic||topic!==last.topic){
  return mode==='next'?null:clarify();
 }
 const path=topic.split(' → ').map(exact);
 if(path.length>4||path.some((x,i)=>!x||(i&&lessonPath(path[i-1],x)?.length!==2))){
  return targets.has(mode)||mode==='practice'||mode==='details'&&/^explica melhor/i.test(input)?clarify():null;
 }
 const n=progress(recent,topic);
 const index=path.length===1?0:Math.min(path.length-1,Math.max(0,n-(mode==='next'?0:1)));
 const item=targets.has(mode)&&n===0?path.at(-1):path[index];
 if(targets.has(mode))return switchLanguage(item,mode);
 const title=item.title;
 if(mode==='next'){
  if(path.length>1){
   if(n>=path.length)return {topic,text:'Você concluiu as '+path.length+' etapas. Para revisar, peça “explica melhor” ou indique outra aula.'};
   return {topic,text:['Etapa '+(index+1)+' de '+path.length+' — '+title,item.explanation,item.practice,'Exercício\n'+item.exercise,item.reference].join('\n\n')};
  }
  const sections=[['Aplicação',item.practice,item.example],['Exercício',item.exercise],['Como conferir',item.expected,item.pitfalls]];
  if(n>=sections.length)return {topic,text:'Você chegou ao fim da aula sobre '+title+'. Escolha outro assunto ou peça um exemplo.'};
  const [heading,...body]=sections[n];
  return {topic,text:[heading+' — '+title,...body,item.reference].join('\n\n')};
 }
 if(mode==='exercise')return {topic,text:['Exercício — '+title,item.exercise,'Tente resolver primeiro. Peça “me dá uma dica” ou “como confiro?” quando quiser.'].join('\n\n')};
 if(mode==='hint')return {topic,text:['Orientação — '+title,item.practice,'Tente aplicar esta orientação ao exercício. Posso mostrar o critério de conferência quando você pedir.'].join('\n\n')};
 if(mode==='check')return {topic,text:['Como conferir — '+title,item.expected,'Cuidados — '+item.pitfalls,'Compare sua solução com esses critérios. Não avaliei sua resposta nem executei código.',item.reference].join('\n\n')};
 const fields=mode==='details'?[item.explanation,item.example,item.pitfalls]:
  mode==='practice'?[item.practice,'Teste sugerido\n'+item.exercise,'Como conferir\n'+item.expected]:[item.example,item.pitfalls];
 return {topic,text:[title,...fields,item.reference].join('\n\n')};
}
