// Supervised repair. Uploaded source is never evaluated by this module.
import {proposePatch,sha256} from './code-patch.js';
import {validatePatch} from './patch-validation.js';
import {diagnoseBuildLog} from './development-engine.js';
export const REPAIR_LIMITS=Object.freeze({attempts:1,maxSource:200000,maxLog:100000,maxExpected:200000});
function canonical(value){
 // JSON comparison is structural; order of object properties is not significant.
 if(Array.isArray(value))return ['array',value.map(canonical)];
 if(value!==null&&typeof value==='object')return ['object',Object.keys(value).sort().map(k=>[k,canonical(value[k])])];
 return ['scalar',value];
}
function parseContract(text){
 if(typeof text!=='string'||!text.trim()||text.length>REPAIR_LIMITS.maxExpected)throw Error('Informe o JSON esperado (até 200 mil caracteres).');
 const value=JSON.parse(text);
 // Bound nesting/size before canonicalization; no input becomes executable.
 const stack=[[value,0]];let nodes=0;
 while(stack.length){const [v,d]=stack.pop();if(++nodes>20000||d>64)throw Error('Contrato JSON excede profundidade ou quantidade de elementos.');
 if(v!==null&&typeof v==='object')for(const x of Object.values(v))stack.push([x,d+1]);
 if(typeof v==='number'&&!Number.isFinite(v))throw Error('Número fora da faixa JSON suportada.');}
 return JSON.stringify(canonical(value));
}
export async function prepareRepair({path,source,log='',expectedJson=''}){
 if(typeof log!=='string'||log.length>REPAIR_LIMITS.maxLog)throw Error('Log acima do limite.');
 if(typeof expectedJson!=='string'||expectedJson.length>REPAIR_LIMITS.maxExpected)throw Error('Contrato acima do limite.');
 const p=await proposePatch(path,source);
 const json=/\.json$/i.test(path);
 if(expectedJson.trim()&&!json)throw Error('Contrato de valores disponível somente para arquivos JSON; JS exige teste externo revisado.');
 if(expectedJson.trim())parseContract(expectedJson);
 return {version:1,path,baseSha256:p.bundle.baseSha256,candidateSha256:p.bundle.candidateSha256,logSha256:await sha256(log),expectedSha256:await sha256(expectedJson),edits:p.bundle.edits,diagnostics:log.trim()?diagnoseBuildLog(log):null,manualFindings:p.manualFindings,diff:p.diff,attemptLimit:1,policy:'REVIEW_ONLY',scope:json?'Parser real e, se fornecido, comparação estrutural com JSON esperado.':'Análise estática de JS; teste funcional externo obrigatório.'};
}
export async function reviewRepair(input,plan,{approved=false,signal}={}){
 if(approved!==true)throw Error('Confirme a tentativa de correção.');
 const stop=()=>{if(signal?.aborted)throw Error('Cancelado');};stop();
 const fresh=await prepareRepair(input);if(JSON.stringify(fresh)!==JSON.stringify(plan))throw Error('Entrada ou plano alterado; analise novamente.');
 const {path,source,expectedJson=''}=input,proposal=await proposePatch(path,source);
 const report={version:1,policy:'REVIEW_ONLY',path,baseSha256:fresh.baseSha256,candidateSha256:fresh.candidateSha256,attempts:[],status:'sem candidata',rollbackVerified:false,functional:'não executado',scope:fresh.scope,publication:'não autorizada'};
 if(!proposal.bundle.edits.length)return {report,candidate:null};
 stop();
 const checked=await validatePatch(path,source,proposal.bundle,{approved:true,signal});
 stop();
 const attempt={number:1,checks:checked.report.checks,staticStatus:checked.report.status};
 report.attempts.push(attempt);report.rollbackVerified=checked.report.rollbackVerified;
 if(!checked.ok){report.status='reprovado; original preservado';return {report,candidate:null};}
 if(/\.json$/i.test(path)){
  let baselineFailed=false;try{JSON.parse(source);}catch{baselineFailed=true;}
  const parsed=JSON.parse(checked.patch.candidate);
  attempt.checks.push({name:'regressão de parse: base falha, candidata passa',ok:baselineFailed,detail:'JSON.parse real em ambas as versões.'});
  report.functional='parse real; significado dos dados não verificado';
  if(expectedJson.trim()){
   const expected=parseContract(expectedJson),actual=parseContract(checked.patch.candidate);
   const ok=actual===expected;
   attempt.checks.push({name:'contrato estrutural JSON',ok,detail:'Comparação integral com resultado esperado fornecido antes da tentativa.'});
   report.functional=ok?'contrato JSON aprovado':'contrato JSON reprovado';
  }
  if(attempt.checks.some(x=>!x.ok)){report.status='reprovado; original preservado';return {report,candidate:null};}
  report.status=expectedJson.trim()?'aprovado no contrato JSON; revisão necessária':'aprovado no parse; revisão necessária';
 }else{report.status='aprovado estaticamente; teste funcional pendente';}
 // Only one deterministic candidate exists. No retry of the same bytes or speculative changes.
 return {report,candidate:checked.patch.candidate};
}
export async function exportRepair(input,plan,result,{approved=false}={}){
 if(approved!==true)throw Error('Aprovação explícita para exportar necessária.');
 if(!result||typeof result.candidate!=='string')throw Error('Nenhuma candidata liberada.');
 const fresh=await reviewRepair(input,plan,{approved:true});
 if(fresh.candidate!==result.candidate||JSON.stringify(fresh.report)!==JSON.stringify(result.report))throw Error('Resultado alterado; valide novamente.');
 return {format:'jarvis-repair-review',version:1,report:fresh.report,diff:plan.diff,candidate:fresh.candidate,original:input.source,warning:'Apenas revisão e cópia local. Nenhum arquivo ou repositório alterado.'};
}
