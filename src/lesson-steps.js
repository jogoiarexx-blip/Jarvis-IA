import {searchLessons,lessonPath} from './lesson-search.js';
import {unsafeAction} from './portuguese.js';

const goals=[
 {
  match:/^(?:como )?(?:reduzir|diminuir|otimizar) (?:as )?draw calls(?: (?:do|no) (?:meu )?jogo)?$/,
  topics:['Profiling de jogos','Draw calls','InstancedMesh'],
  check:'Repita o percurso com a mesma câmera. Compare chamadas, tempo por quadro e objetos visíveis. Se houver menos chamadas e o tempo não cair, investigue outros gargalos.'
 },
 {
  match:/^(?:como )?(?:transformar|converter|empacotar|exportar) (?:o |um |meu )?(?:jogo |projeto )?(?:em )?java (?:em|para) (?:um )?(?:\.exe|exe|executavel)(?: (?:para |do )?windows)?$/,
  topics:['javac','JAR','jpackage'],
  check:'Teste a distribuição completa em outro Windows. Se o JAR falhar, resolva a classe principal e as dependências antes de avaliar o instalador.'
 },
 {
  match:/^(?:como )?(?:evitar|reduzir|identificar|detectar) (?:o )?(?:overfitting|sobreajuste)(?: (?:da|na) (?:minha )?(?:ia|rede neural))?$/,
  topics:['Treinamento e dados','overfitting','Avaliação de modelos'],
  check:'Compare treino e validação em dados separados. Uma diferença persistente sugere sobreajuste, mas verifique também se a distribuição dos dados mudou.'
 },
 {
  match:/^(?:como )?(?:entender|usar|estudar) (?:o )?(?:ownership|emprestimos|referencias|lifetimes)(?: (?:em|no) rust)?$/,
  topics:['ownership','borrowing','lifetimes'],
  check:'Confirme no compilador que o dono sobrevive ao último uso da referência. Se o dado nasce na função e precisa sair dela, considere retornar o valor por propriedade.'
 }
];

function resolve(term){
 const matches=searchLessons(term);
 const [first,second]=matches;
 if(!first)return {error:'Não encontrei a aula “'+term+'”. Informe um título ou termo mais específico.'};
 if(second&&second.score>=first.score*.8){
  return {error:'Qual aula você quis dizer com “'+term+'”?\n'+matches.map(x=>'• '+x.lesson.title).join('\n')};
 }
 if(!first.exact&&!first.confident)return {error:'Preciso do título da aula sobre “'+term+'” para confirmar a ligação.'};
 return {lesson:first.lesson};
}

function guide(topics,check){
 const lessons=[];
 for(const term of topics){
  const {lesson,error}=resolve(term);
  if(error)return {topic:null,text:error};
  if(lessons.includes(lesson))return {topic:null,text:'Escolha duas aulas diferentes para montar a sequência.'};
  lessons.push(lesson);
 }
 const path=check?lessons:lessonPath(...lessons);
 if(!path||path.slice(1).some((row,i)=>lessonPath(path[i],row)?.length!==2)){
  return {topic:null,text:'Não encontrei uma ligação de até três passos entre essas aulas no mesmo catálogo. Tente indicar um tema intermediário.'};
 }
 const topic=path.map(x=>x.title).join(' → ');
 const steps=path.map((x,i)=>(i+1)+'. '+x.title+'\n'+x.practice);
 const review=check||'Essas aulas têm temas relacionados. A sequência é uma sugestão de estudo.\nExercício final — '+path.at(-1).exercise+'\nCritério de conferência — '+path.at(-1).expected;
 return {topic,text:[topic,...steps,'Como conferir\n'+review,'Referências das aulas\n'+path.map((x,i)=>(i+1)+'. '+x.reference).join('\n')].join('\n\n')};
}

const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
function change(before,after){
 if(before===after)return 'sem mudança';
 const direction=after>before?'aumento':'queda';
 if(!before)return direction+' a partir de zero';
 const pct=Math.abs((after-before)/before)*100;
 return direction+' de '+(pct<.01?'menos de 0,01':number.format(pct))+'%';
}
function compareFrames(q){
 const m=q.match(/^antes\s*:?\s*(\d{1,4}(?:[.,]\d{1,2})?) fps(?: e (\d{1,9}) draw calls)?[, ]+depois\s*:?\s*(\d{1,4}(?:[.,]\d{1,2})?) fps(?: e (\d{1,9}) draw calls)?(?:[,. ]+melhorou)?$/);
 if(!m)return null;
 const [f0,d0,f1,d1]=m.slice(1).map(x=>x===undefined?null:Number(x.replace(',','.')));
 if(!f0||!f1)return {topic:null,text:'Informe FPS positivos nas duas medições para calcular o tempo de quadro.'};
 const lines=['FPS — '+number.format(f0)+' → '+number.format(f1)+' ('+change(f0,f1)+')',
  'Tempo equivalente por quadro (1000 ÷ FPS) — '+number.format(1000/f0)+' → '+number.format(1000/f1)+' ms'];
 if(d0!==null&&d1!==null){
  lines.push('Draw calls — '+number.format(d0)+' → '+number.format(d1)+' ('+change(d0,d1)+')');
  if(d1<d0&&f1<=f0)lines.push('Houve menos chamadas de desenho, mas o FPS não aumentou.');
 }else if(d0!==d1)lines.push('Falta a contagem de draw calls de '+(d0===null?'antes':'depois')+'.');
 lines.push('O FPS '+(f1>f0?'subiu':f1<f0?'caiu':'ficou igual')+' nas medições informadas. Para investigar a causa, repita a mesma cena e resolução, altere uma técnica por vez e compare tempos de CPU e GPU.');
 return {topic:'Profiling de jogos',text:lines.join('\n\n')};
}

export function lessonSteps(input){
 if(typeof input!=='string'||input.length>400||/[;\r\n<>]/.test(input))return null;
 const q=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
  .replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ');
 // The complete numeric grammar consumes both samples and cannot request an action.
 if(q.startsWith('antes'))return compareFrames(q);
 if(unsafeAction(input))return null;
 const prefix=/^(?:(?:me )?(?:explique|explica|mostre|ensine) )?(?:em etapas|passo a passo)[:, ]+/;
 const suffix=/[, ]+(?:em etapas|passo a passo)$/;
 const task=q.replace(prefix,'').replace(suffix,'');
 if(task===q)return null;
 const goal=goals.find(g=>g.match.test(task));
 if(goal)return guide(goal.topics,goal.check);
 const pair=task.match(/^(?:como (?:ir|passar) )?(?:de|do|da) (.{1,110}?) (?:ate (?:o |a )?|ao )(.{1,110})$/);
 return pair?guide(pair.slice(1)):null;
}
