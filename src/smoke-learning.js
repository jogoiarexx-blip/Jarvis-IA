// Turn reviewed, bounded comparison results into the existing scoped lesson memory.
// No source code, arguments, trace values or neural weights are saved.
import {emptyLessons,validateLessons,readLessons,saveLesson,LESSON_KEY} from './lessons.js';
import {sha256} from './code-patch.js';
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const statuses=new Set(['passou','falhou','erro','não suportado']);
export async function draftSmokeLesson(context,plan,report){
 if(!context||!['geral','projeto'].includes(context.scope)||(context.scope==='geral'?context.project!==null:typeof context.project!=='string'||!context.project))throw Error('Escopo inválido');
 const s=report?.behaviorTests;
 if(!s||!Array.isArray(s.rows)||!s.rows.length||s.rows.length>16)throw Error('Nenhum teste comparativo concluído');
 if(!hash(plan?.archiveSha256)||plan.archiveSha256!==report.archiveSha256||s.archiveSha256!==report.archiveSha256||!hash(report.candidateArchiveSha256)||s.candidateArchiveSha256!==report.candidateArchiveSha256)throw Error('Relatório sem vínculo com os hashes da operação');
 if(!Array.isArray(plan.patches)||!plan.patches.length||plan.patches.length>8)throw Error('Plano inválido');
 const rules=[...new Set(plan.patches.flatMap(p=>p.bundle?.edits?.map(e=>e.rule)||[]))].sort();
 if(!rules.length||rules.length>16||rules.some(x=>typeof x!=='string'||!/^[a-z0-9-]{1,60}$/.test(x)))throw Error('Regras inválidas');
 if(s.rows.some(r=>!r?.case||!statuses.has(r.before?.status)||!statuses.has(r.after?.status)))throw Error('Resultados inválidos');
 const passed=s.rows.filter(r=>r.after.status==='passou').length,improved=s.rows.filter(r=>r.before.status!=='passou'&&r.after.status==='passou').length;
 const regressions=s.rows.filter(r=>r.before.status==='passou'&&r.after.status!=='passou').length;
 if(s.ok!==(passed===s.rows.length)||s.passed!==passed||s.regressions!==regressions)throw Error('Contagem de resultados divergente');
 // Unsupported or interpreter errors are not evidence that a real game failed.
 const failed=s.rows.filter(r=>r.after.status==='falhou').length;
 const outcome=failed?'falhou':passed===s.rows.length&&improved>0?'funcionou':'inconclusivo';
 const suite=await sha256(JSON.stringify(s.rows.map(r=>r.case)));
 const attempt='Patch ZIP — testes declarativos: '+rules.join(', ');
 const evidence='Escopo: interpretador restrito; não prova funcionamento do jogo. '+passed+'/'+s.rows.length+' testes passaram; '+improved+' melhoras; '+regressions+' regressões; '+failed+' resultados divergentes; '+(s.rows.length-passed-failed)+' erros/não suportados. Base SHA-256: '+report.archiveSha256+'; candidata SHA-256: '+report.candidateArchiveSha256+'; testes SHA-256: '+suite+'. Sem código, argumentos ou trace persistidos.';
 const draft={project:context.project,problem:context.problem,attempt,evidence,revision:context.revision?.trim()||'ZIP '+report.archiveSha256,outcome};
 // Validate using the same schema as other experiences, without saving.
 const [checked]=validateLessons({...emptyLessons(),entries:[{...draft,id:'preview',at:'2000-01-01T00:00:00Z'}]}).entries;
 const {id,at,...result}=checked;
 return result;
}
export function persistSmokeLesson(storage,draft,{approved=false,id,at}={}){
 if(approved!==true)throw Error('Revisão necessária');
 const next=saveLesson(readLessons(storage),{...draft,id,at},true);
 storage.setItem(LESSON_KEY,JSON.stringify(next));return next;
}
