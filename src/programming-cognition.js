// Read-only technical reasoning. Neural intent is advisory; no action dispatch.
import {analyzeProgrammingRequest} from './programming-planner.js';
import {retrieveKnowledge} from './knowledge-rag.js';
import {recallTechnical,validateTechnicalMemory,TECH_RECIPES} from './technical-experience.js';
import {predictProgramming,evaluateProgramming} from './programming-neural.js';
import {PROGRAMMING_MODEL} from './programming-model.js';
const topics={
 'native-rust':'ownership','native-cpp':'raii','java':'bytebuffer','web':'histerese lod','godot':'gdscript','python':'cprofile','csharp':'native aot','platform-win':'abi x64','platform-arm':'sysroot','performance':'localidade de dados','assets':'recursos three.js','world':'streaming three.js','save':'transações sql','ui':'css grid hud'
};
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const blocked=/\b(?:n|nn|nao|nunca|nem|sem|caso|se|ou|publicar|publique|publica|apagar|apague|deletar|delete|executar|execute|instalar|instale|enviar|envie)\b/;
export function reasonProgramming(input,state={version:1,records:[]}){
 state=validateTechnicalMemory(state);const plan=analyzeProgrammingRequest(input);
 const included=plan.clauses.map(c=>c.text).join('\n');
 const neural=predictProgramming(PROGRAMMING_MODEL.weights,included);
 const review=plan.clauses.length!==1||plan.conflicts.length>0||plan.clauses.some(c=>c.flags.length>0)||blocked.test(fold(included))||plan.excludedLines>0;
 const intent={...neural,label:review?'desconhecido':neural.label,advisory:true,reason:review?'Escopo composto, restrição, condição ou conteúdo excluído; revisar antes de interpretar.':'Sugestão neural, não autorização nem probabilidade calibrada.'};
 const knowledge=[],ids=new Set();
 function retrieve(topic,refs){
  if(!topic||knowledge.length>=5)return;
  for(const row of retrieveKnowledge(topic).evidence){if(knowledge.length>=5)break;if(ids.has(row.id))continue;ids.add(row.id);knowledge.push({id:row.id,title:row.title,text:row.text,reference:row.reference,kind:row.kind,refs});}
 }
 for(const s of plan.subjects)retrieve(topics[s.id],s.refs);
 const experiences=[];
 for(const r of TECH_RECIPES){
  const refs=plan.clauses.filter(c=>r.language==='JSON'?/\bvirgulas? (?:final|finais)\b/.test(fold(c.text)):c.text.includes(r.problem)).map(c=>c.id);
  if(!refs.length)continue;
  const row=recallTechnical(state,r.id).find(x=>x.recipe.id===r.id);if(row)experiences.push({...row,refs});
 }
 return {version:1,policy:'REVIEW_ONLY',intent,plan,knowledge,experiences,conclusion:'Hipóteses e referências recuperadas. Nenhum código executado, teste realizado ou publicação autorizada.',limits:'Classificador pequeno de intenções e recuperação por temas conhecidos; não é LLM, não aprende pesos de conversas e pode errar fora da amostra.'};
}
export function formatProgrammingReason(report){
 const {intent,plan,knowledge,experiences}=report;
 const sections=['Raciocínio técnico — análise supervisionada','Intenção sugerida: '+intent.label+' | '+intent.reason,'Requisitos: '+plan.clauses.length+' trechos, '+plan.subjects.length+' temas, '+plan.conflicts.length+' conflitos candidatos.'];
 if(knowledge.length)sections.push('Conhecimento recuperado:\n'+knowledge.map(r=>r.title+' ['+r.refs.join(', ')+']\n'+r.text.slice(0,480)+'\nFonte: '+(r.reference||'biblioteca local')).join('\n\n'));
 if(experiences.length)sections.push('Experiências relacionadas:\n'+experiences.map(({recipe:r,localRecords,refs})=>r.problem+' → '+r.solution+' ['+refs.join(', ')+']\n'+r.validation+'\n'+r.evidence+'\nRegistros locais: '+localRecords+'; fonte: '+r.source).join('\n\n'));
 sections.push('Verificações propostas:\n'+plan.subjects.map(s=>s.label+': '+s.acceptance).join('\n'),report.conclusion);
 return sections.join('\n\n').slice(0,3900);
}
export function programmingEvaluation(){const {details,...metrics}=evaluateProgramming(PROGRAMMING_MODEL.weights);return {...metrics,trainCount:PROGRAMMING_MODEL.trainCount,epochs:PROGRAMMING_MODEL.epochs,scope:'Frases autorais reservadas; não é avaliação independente ou medida geral de inteligência.'};}
