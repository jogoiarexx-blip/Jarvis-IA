import {MULTILANG_LESSONS} from './multilang-lessons-data.js';
import {validateLessons} from './programming-lessons.js';
import {unsafeAction} from './portuguese.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const clean=s=>fold(s).replace(/^(?:o|a|os|as|um|uma) /,'');
let index;
const catalog=()=>index??=validateLessons(MULTILANG_LESSONS);
export function multilangLessonInfo(){const r=catalog();return {total:r.length,relations:r.reduce((n,x)=>n+x.related.length,0),words:r.reduce((n,x)=>n+[x.explanation,x.practice,x.pitfalls,x.exercise,x.expected].join(' ').split(/\s+/).length,0)};}
export function findMultilangLesson(topic){if(typeof topic!=='string'||topic.length>150)return null;return catalog().find(r=>[r.title,...r.aliases].some(a=>clean(a)===clean(topic)))??null;}
export function multilangLessonRequest(input){
 if(typeof input!=='string'||input.length>240||/[\r\n;:<>"'()]/.test(input)||unsafeAction(input))return null;
 const s=fold(input).replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'');
 if(/^(?:curriculo de linguagens especializadas|curriculo de haskell|curriculo de elixir|curriculo de zig|curriculo de fortran|curriculo de cobol|curriculo de pascal|curriculo de shaders)$/.test(s))return {mode:'catalog',filter:s.endsWith(' haskell')?'hs-':s.endsWith(' elixir')?'ex-':s.endsWith(' zig')?'zig-':s.endsWith(' fortran')?'for-':s.endsWith(' cobol')?'cobol-':s.endsWith(' pascal')?'pascal-':s.endsWith(' shaders')?'shader-group':null};
 // Exact topic matching only. Natural definition questions may access the general library.
 const m=s.match(/^(aula (?:sobre|de)|me ensina sobre|me ensine sobre|explique em detalhes|explica em detalhes|aprofundar|quero aprofundar|exercicio (?:sobre|de)|exemplo (?:sobre|de)|o que e|oq e|o que significa|como funciona|me explica) (.+)$/);
 if(!m)return null;const lesson=findMultilangLesson(m[2]);return lesson?{lesson,mode:m[1].startsWith('exercicio')?'exercise':m[1].startsWith('exemplo')?'example':'full'}:null;
}
export function answerMultilangLesson(req){
 if(!req)return null;if(req.mode==='catalog'){const selected=catalog().filter(r=>!req.filter||(req.filter==='shader-group'?/^(glsl-|hlsl-|wgsl-|shader-)/.test(r.id):r.id.startsWith(req.filter)));return {topic:null,text:'Escola de linguagens especializadas e shaders — '+selected.length+' lições aprofundadas:\n'+selected.map(r=>'• '+r.title+' ('+r.level+')').join('\n')+'\nPeça “aula sobre [tema]” ou “exercício de [tema]”.'};}
 const r=req.lesson;if(!r)return null;
 const full='Aula: '+r.title+' — nível '+r.level+'\n\nComo funciona:\n'+r.explanation+'\n\nAplicação:\n'+r.practice+'\n\nExemplo:\n'+r.example+'\n\nErros comuns e limites:\n'+r.pitfalls+'\n\nExercício:\n'+r.exercise+'\nCritério de verificação: '+r.expected+'\n\nEstude também: '+r.related.map(id=>catalog().find(x=>x.id===id).title).join(', ');
 const body=req.mode==='exercise'?'Exercício de '+r.title+'\n'+r.exercise+'\nCritério de verificação: '+r.expected:req.mode==='example'?'Exemplo de '+r.title+'\n'+r.example+'\n'+r.pitfalls:full;
 return {topic:r.title,text:body+'\n\nReferência para aprofundar: '+r.reference+'\nMaterial didático autoral. Testes de compilação/execução e SPIR-V fazem parte da suíte; WGSL é ilustrativo, sem teste gráfico. O chat não executa código arbitrário.'};
}
