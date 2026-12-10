// CP50: explicit handoff to existing GitHub review flow and GameForge backups.
import {proposePatch,sha256} from './code-patch.js';
import {validatePatch} from './patch-validation.js';
import {decodeForge,inspectForge} from './gameforge-bridge.js';
import {decode} from './github.js';
const fail=s=>{throw Error(s);};
export async function prepareGitHubPatch(loaded,bundle){
 if(!loaded||typeof loaded.text!=='string'||typeof loaded.sha!=='string'||!loaded.sha||typeof loaded.path!=='string'||loaded.path.split('/').at(-1)!==bundle?.path||/(^|\/)\.github(\/|$)/i.test(loaded.path))fail('Leia o arquivo de destino correto; workflows são protegidos.');
 const candidate=await proposePatch(bundle.path,loaded.text);
 if(!candidate.bundle.edits.length||JSON.stringify(candidate.bundle)!==JSON.stringify(bundle))fail('Patch não corresponde ao conteúdo remoto atual.');
 return {repo:loaded.repo,branch:loaded.branch,path:loaded.path,sha:loaded.sha,bundle:candidate.bundle,diff:candidate.diff};
}
export async function stageGitHubPatch(loaded,review,{approved=false,signal}={}){
 if(approved!==true)fail('Aprovação necessária para validar proposta.');
 const fresh=await prepareGitHubPatch(loaded,review?.bundle);
 if(JSON.stringify(fresh)!==JSON.stringify(review))fail('Destino ou base mudou.');
 const r=await validatePatch(review.bundle.path,loaded.text,review.bundle,{approved:true,signal});
 return {ok:r.ok,report:r.report,text:r.ok?r.patch.candidate:null};
}
export async function assertRemoteBase(api,preview){
 const r=await api.read(preview.repo,preview.path,preview.branch);
 if(r?.type!=='file'||r.encoding!=='base64'||r.sha!==preview.sha||decode(r.content)!==preview.original)fail('Arquivo remoto mudou; releia e revise novamente.');
 return true;
}
export async function planForgePatch(raw){
 const p=decodeForge(raw),report=inspectForge(p),path='game.js',text=p.files[path];
 if(!p.projectId||!text||!p.files['style.css'])fail('Backup sem identidade ou runtime completo.');
 if(report.handoff.protectedFiles.includes(path))fail('game.js protegido pelo manifesto.');
 const eligible=report.handoff.tasks.filter(t=>t.status==='base coincide; revisão necessária'&&t.targets.some(x=>x.path===path&&x.matches&&!x.protected));
 if(!eligible.length)fail('Nenhuma tarefa GF14 atual autoriza propor patch para game.js. Gere manifesto no Studio.');
 const patch=await proposePatch(path,text);
 const spec=s=>s.match(/const GAME_SPEC = (\{[^\n]*\});/)?.[0]||null;
 if(!spec(text)||spec(text)!==spec(patch.candidate))fail('GAME_SPEC ausente ou alterado.');
 return {projectId:p.projectId,name:p.name,backupSha256:await sha256(raw),bundle:patch.bundle,diff:patch.diff,agents:eligible.map(t=>t.agent),warning:'Somente proposta local; não importa no Studio automaticamente, não executa QA. Evidências anteriores ficam desatualizadas se o código for alterado.'};
}
export async function exportForgePatch(raw,expected,{approved=false,signal}={}){
 if(approved!==true)fail('Aprovação necessária');
 const fresh=await planForgePatch(raw);if(JSON.stringify(fresh)!==JSON.stringify(expected))fail('Backup ou plano mudou.');
 if(!fresh.bundle.edits.length)fail('Nenhuma correção candidata no catálogo.');
 const p=decodeForge(raw),r=await validatePatch('game.js',p.files['game.js'],fresh.bundle,{approved:true,signal});
 return {ok:r.ok,report:r.report,review:fresh,candidate:r.ok?r.patch.candidate:null,original:r.original};
}
