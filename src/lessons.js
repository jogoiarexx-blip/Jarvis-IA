// CP64: explicitly reviewed experiences. No automatic execution or neural training.
export const LESSON_KEY='jarvis-lessons-v1';
export const emptyLessons=()=>({version:1,entries:[]});
const outcomes=['falhou','funcionou','inconclusivo'];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const words=s=>new Set(norm(s).match(/[a-z0-9_-]{2,}/g)?.filter(x=>!['de','do','da','dos','das','um','uma','que','com','para','por','em','no','na','os','as','como'].includes(x))||[]);
function field(s,max){if(typeof s!=='string'||!s.trim()||s.length>max||s.includes('\0'))throw Error('Campo inválido ou acima do limite');return s.trim();}
function id(s){if(typeof s!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(s))throw Error('Identificador inválido');return s;}
export function validateLessons(s){
 if(!s||s.version!==1||!Array.isArray(s.entries)||s.entries.length>120)throw Error('Memória de experiências inválida');
 const ids=new Set(),keys=new Set();let chars=0;
 const entries=s.entries.map(x=>{
 if(!x||!outcomes.includes(x.outcome)||typeof x.at!=='string'||x.at.length>32||!Number.isFinite(Date.parse(x.at)))throw Error('Resultado ou data inválida');
 const r={id:id(x.id),project:x.project===null?null:id(x.project),problem:field(x.problem,500),attempt:field(x.attempt,1000),evidence:field(x.evidence,1000),revision:field(x.revision,120),outcome:x.outcome,at:x.at};
 const k=JSON.stringify([r.project,norm(r.problem),norm(r.attempt),norm(r.evidence),norm(r.revision),r.outcome]);
 if(ids.has(r.id)||keys.has(k))throw Error('Experiência duplicada');ids.add(r.id);keys.add(k);
 chars+=r.problem.length+r.attempt.length+r.evidence.length+r.revision.length;
 if(chars>120000)throw Error('Limite de 120 mil caracteres');
 return r;});
 return {version:1,entries};
}
export function readLessons(storage){const raw=storage.getItem(LESSON_KEY);return raw===null?emptyLessons():validateLessons(JSON.parse(raw));}
export function saveLesson(s,row,approved){if(approved!==true)throw Error('Revisão necessária');s=validateLessons(s);return validateLessons({...s,entries:[...s.entries,row]});}
export function deleteLesson(s,id,project,approved){if(approved!==true)throw Error('Revisão necessária');s=validateLessons(s);if(!s.entries.some(x=>x.id===id&&x.project===project))throw Error('Experiência fora do escopo');return {...s,entries:s.entries.filter(x=>x.id!==id)};}
export function recallLessons(s,project,query){
 s=validateLessons(s);if(project!==null)id(project);query=field(query,500);const q=words(query);if(!q.size)return [];
 return s.entries.filter(r=>r.project===project).map(r=>{const p=words(r.problem),hits=[...q].filter(t=>p.has(t)).length;return {r,score:hits/q.size,hits};}).filter(x=>norm(x.r.problem)===norm(query)||(x.hits>=2&&x.score>=0.6)).sort((a,b)=>b.score-a.score||b.r.at.localeCompare(a.r.at)).slice(0,8).map(x=>x.r);
}
export function formatLessons(rows){if(!rows.length)return 'Nenhuma experiência revisada relacionada neste escopo.';
 return 'Experiências declaradas pelo usuário (não são garantias; confira a revisão e repita os testes):\n\n'+rows.map(r=>(r.outcome==='falhou'?'ATENÇÃO — tentativa falhou':r.outcome==='funcionou'?'CANDIDATA — funcionou no teste declarado':'INCONCLUSIVO — não recomendado como solução')+'\nProblema: '+r.problem+'\nTentativa: '+r.attempt+'\nEvidência: '+r.evidence+'\nRevisão: '+r.revision+' | '+r.at.slice(0,10)).join('\n\n');
}
export function lessonRequest(input){const m=input.match(/^\s*(?:jarvis[, ]+)?(?:experi[eê]ncias|li[cç][oõ]es)(\s+do projeto)?\s*:\s*(.+)$/i);return m?{project:!!m[1],query:m[2].trim()}:null;}
