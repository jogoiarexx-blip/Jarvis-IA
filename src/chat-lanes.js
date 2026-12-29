// Aulas ficam fora do arquivo principal do chat. A ordem é a mesma de antes.
const lanes=[
 ['multilang-lessons.js','multilangLessonRequest','answerMultilangLesson'],
 ['webdev-lessons.js','webdevLessonRequest','answerWebdevLesson'],
 ['service-lessons.js','serviceLessonRequest','answerServiceLesson'],
 ['managed-lessons.js','managedLessonRequest','answerManagedLesson'],
 ['lowlevel-lessons.js','lowlevelLessonRequest','answerLowlevelLesson'],
 ['rust-lessons.js','rustLessonRequest','answerRustLesson'],
 ['native-lessons.js','nativeLessonRequest','answerNativeLesson'],
 ['java-lessons.js','javaLessonRequest','answerJavaLesson'],
 ['general-lessons.js','generalLessonRequest','answerGeneralLesson'],
 ['ai-lessons.js','aiLessonRequest','answerAILesson'],
 ['emulation-lessons.js','emulationLessonRequest','answerEmulationLesson'],
 ['game-lessons.js','gameLessonRequest','answerGameLesson'],
 ['programming-lessons.js','lessonRequest','answerLesson']
];
export async function answerCurriculum(input){
 // Start independent imports together, retaining the catalog priority.
 const modules=await Promise.all(lanes.map(([file])=>import('./'+file)));
 for(const [i,[,ask,answer]] of lanes.entries()){
  const mod=modules[i];
  const result=mod[answer](mod[ask](input));
  if(result)return result;
 }
 return null;
}
export async function answerMemory(input,{storage,turns}={}){
 if(typeof input!=='string'||!/^\s*(?:jarvis[, ]+)?mem[oó]ria(?:\s|:)/i.test(input))return null;
 const mixed=(await import('./hybrid-memory.js')).recallHybrid(input,{storage,turns});
 if(mixed)return mixed;
 const m=await import('./long-memory.js');
 if(/^\s*(?:jarvis[, ]+)?mem[oó]ria sem[aâ]ntica\b/i.test(input)){
  const s=await import('./semantic-memory.js'),req=s.semanticRequest(input);
  if(req){
   let result;
   if(req.scope==='working')result=s.semanticWorking(turns,req.query);
   else if(req.scope==='long')result=s.semanticLong(m.readLongMemory(storage),req.query);
   else{const p=await import('./project-memory.js');result=s.semanticProject(p.validateProjects(JSON.parse(storage.getItem(p.PROJECT_KEY)||JSON.stringify(p.emptyProjects()))),req.query);}
   return s.formatSemanticMemory(result,req.scope);
  }
 }
 const request=m.memoryRequest(input);
 if(!request)return null;
 if(request.scope==='working')return m.formatWorking(m.recallWorking(turns,request.query));
 if(request.scope==='long')return m.formatLong(m.recallLong(m.readLongMemory(storage),request.query));
 const p=await import('./project-memory.js'),state=p.validateProjects(JSON.parse(storage.getItem(p.PROJECT_KEY)||JSON.stringify(p.emptyProjects()))),active=state.projects.find(x=>x.id===state.active);
 return active?'Memória do projeto ativo: '+active.name+'\n\n'+(p.formatProjectMatches(p.retrieveProject(state,active.id,request.query,{limit:4}))||'Nenhum registro relacionado.'):'Nenhum projeto ativo selecionado.';
}
export function fileLane(input){
 if(typeof input!=='string')return null;
 if(/^\s*plano\s*:/i.test(input)||/^\s*tarefa\s*:[\s\S]*(?:;|\bdepois\b|\bem seguida\b|\bentão\b)/i.test(input))return {module:'flow-command',label:'Abrir plano',command:input.replace(/^\s*(?:plano|tarefa)\s*:/i,'').trim()};
 if(/^\s*tarefa\s*:/i.test(input))return {module:'tool-command',label:'Abrir ferramenta',command:input.replace(/^\s*tarefa\s*:/i,'').trim()};
 return null;
}
export function gameLane(input){
 if(typeof input!=='string')return null;
 if(/^\s*(?:jarvis[, ]+)?(?:criar prot[oó]tipo|crie um prot[oó]tipo|gerar prot[oó]tipo|criar jogo a partir do gdd)[.!?\s]*$/i.test(input))return {module:'prototype-gdd',label:'Abrir criador de protótipos'};
 return null;
}
