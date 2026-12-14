// Technical memory: local evidence metadata, never source code or executable commands.
import {prepareRepair,reviewRepair} from './repair-cycle.js';
export const TECH_MEMORY_KEY='jarvis-technical-experience-v1';
export const MAX_EXPERIENCES=100;
const lab='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/49304832985';
const recipes=[
 ['math-pi','JavaScript','Math.pi','Math.PI','Confirme que Math é o objeto padrão; execute teste numérico.'],
 ['math-pi-mixed','JavaScript','Math.Pi','Math.PI','Confirme que Math é o objeto padrão; execute teste numérico.'],
 ['math-e','JavaScript','Math.e','Math.E','Confirme que Math é o objeto padrão; execute teste numérico.'],
 ['number-nan','JavaScript','Number.Nan','Number.NaN','Confirme Number padrão; teste com Number.isNaN.'],
 ['number-infinity','JavaScript','Number.positiveInfinity','Number.POSITIVE_INFINITY','Confirme Number padrão; teste o valor e os limites.'],
 ['console-warn','JavaScript','console.warning','console.warn','Confirme console padrão e teste o efeito do aviso.'],
 ['json-trailing-comma','JSON','vírgula final inválida','remover vírgula final fora de string','Reproduza falha de JSON.parse e compare todos os dados com contrato esperado.']
].map(([id,language,problem,solution,validation])=>Object.freeze({id,language,problem,solution,validation,evidence:'Regressão aprovada em fixture própria do CP3; não comprova código de terceiros.',source:lab}));
export const TECH_RECIPES=Object.freeze(recipes);
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const empty=()=>({version:1,records:[]});
export function validateTechnicalMemory(state){
 if(!state||state.version!==1||!Array.isArray(state.records)||state.records.length>MAX_EXPERIENCES)throw Error('Memória técnica inválida ou limite atingido.');
 const seen=new Set();
 const records=state.records.map(r=>{
  if(!r||!hex(r.base)||!hex(r.candidate)||!hex(r.contract)||r.base===r.candidate||r.rule!=='json-trailing-comma'||r.evidence!=='local-json-contract'||!Number.isSafeInteger(r.edits)||r.edits<1||r.edits>16||typeof r.at!=='string'||r.at.length!==24||!Number.isFinite(Date.parse(r.at))||new Date(r.at).toISOString()!==r.at)throw Error('Registro técnico inválido.');
  const key=r.base+':'+r.candidate+':'+r.contract;if(seen.has(key))throw Error('Experiência duplicada.');seen.add(key);
  return {base:r.base,candidate:r.candidate,contract:r.contract,rule:r.rule,edits:r.edits,evidence:r.evidence,at:r.at};
 });
 return {version:1,records};
}
export function readTechnicalMemory(storage){
 const raw=storage.getItem(TECH_MEMORY_KEY);if(raw===null)return empty();if(typeof raw!=='string'||raw.length>100000)throw Error('Memória técnica acima do limite.');return validateTechnicalMemory(JSON.parse(raw));
}
export async function rememberValidatedRepair(storage,input,plan,result,{approved=false}={}){
 if(approved!==true)throw Error('Autorize guardar a experiência técnica.');
 if(!result||typeof result.candidate!=='string'||!/\.json$/i.test(input?.path||'')||!input.expectedJson?.trim())throw Error('Somente JSON com contrato explícito e aprovado pode ser aprendido localmente.');
 const fresh=await prepareRepair(input);
 if(JSON.stringify(fresh)!==JSON.stringify(plan))throw Error('Plano divergente.');
 const verified=await reviewRepair(input,fresh,{approved:true});
 if(verified.candidate!==result.candidate||JSON.stringify(verified.report)!==JSON.stringify(result.report)||verified.report.functional!=='contrato JSON aprovado'||!verified.report.rollbackVerified||!fresh.edits.length||!fresh.edits.every(e=>e.rule==='json-trailing-comma'))throw Error('Evidência insuficiente ou resultado divergente.');
 const record={base:fresh.baseSha256,candidate:fresh.candidateSha256,contract:fresh.expectedSha256,rule:'json-trailing-comma',edits:fresh.edits.length,evidence:'local-json-contract',at:new Date().toISOString()};
 // Re-read after asynchronous work to avoid overwriting changes from another task.
 const state=readTechnicalMemory(storage);
 if(state.records.some(r=>r.base===record.base&&r.candidate===record.candidate&&r.contract===record.contract))return {saved:false,total:state.records.length};
 const next=validateTechnicalMemory({version:1,records:[...state.records,record]});
 storage.setItem(TECH_MEMORY_KEY,JSON.stringify(next));return {saved:true,total:next.records.length};
}
export function clearTechnicalMemory(storage,approved=false){if(approved!==true)throw Error('Autorização necessária.');storage.removeItem(TECH_MEMORY_KEY);}
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export function recallTechnical(state,query){
 state=validateTechnicalMemory(state);
 if(typeof query!=='string'||!query.trim()||query.length>300||/[\0\r\n;]/.test(query))throw Error('Consulta técnica de 1 a 300 caracteres, em uma linha.');
 const q=norm(query),words=q.split(/\s+/).filter(Boolean);
 const all=q==='todos'||q==='todas';
 return TECH_RECIPES.map(recipe=>{
  const exact=[recipe.problem,recipe.solution,recipe.id].some(s=>norm(s)===q);
  const body=norm([recipe.id,recipe.language,recipe.problem,recipe.solution,recipe.validation].join(' '));
  const score=exact?2:words.every(w=>body.includes(w))?1:0;
  return {recipe,score,localRecords:state.records.filter(r=>r.rule===recipe.id).length};
 }).filter(r=>all||r.score>0).sort((a,b)=>b.score-a.score||a.recipe.id.localeCompare(b.recipe.id));
}
export function formatTechnical(rows){
 if(!rows.length)return 'Nenhuma experiência técnica correspondente. Não há correção comprovada para esse pedido nesta memória.';
 return 'Memória técnica — exemplos de laboratório e registros locais revisados; não são garantia de correção de outro projeto.\n\n'+rows.map(({recipe:r,localRecords:n})=>r.problem+' → '+r.solution+'\n'+r.validation+'\n'+r.evidence+'\nRegistros locais de contrato: '+n+' (metadados, sem código; não são prova independente).\nFonte: '+r.source).join('\n\n');
}
export function repairExperienceHints(state,plan){
 state=validateTechnicalMemory(state);if(!plan||!Array.isArray(plan.edits))return [];
 const ids=new Set(plan.edits.map(e=>e.rule));
 return TECH_RECIPES.filter(r=>ids.has(r.id)).map(recipe=>({recipe,localRecords:state.records.filter(r=>r.rule===recipe.id).length}));
}
