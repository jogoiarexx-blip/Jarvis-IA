import {proposeImports} from './module-contracts.js';
// CP74: reviewable atomic candidate bundles; no repository writes or source execution.
import {architectureMap,impactMap} from './software-architecture.js';
import {validPath} from './code-audit.js';
const MAX_EDITS=12,MAX_TOTAL=500000;
const source=(s,max=100000)=>{if(typeof s!=='string'||s.length>max||s.includes('\0'))throw Error('Texto inválido ou acima do limite');return s;};
const pathOf=p=>{p=validPath(p);if(!/\.(js|mjs|cjs)$/.test(p))throw Error('Apenas arquivos JavaScript');return p;};
function snapshot(input){
 if(!Array.isArray(input)||!input.length||input.length>24)throw Error('Amostra de 1 a 24 arquivos');
 let total=0;const seen=new Set();
 return input.map(f=>{const path=pathOf(f?.path),text=source(f.text);if(seen.has(path.toLowerCase())||(total+=text.length)>MAX_TOTAL)throw Error('Arquivo duplicado ou limite da amostra');seen.add(path.toLowerCase());return {path,text};}).sort((a,b)=>a.path.localeCompare(b.path));
}
const key=x=>JSON.stringify(x);
function extra(after,before,identity){const counts=new Map();for(const v of before){const k=identity(v);counts.set(k,(counts.get(k)||0)+1);}return after.filter(v=>{const k=identity(v),n=counts.get(k)||0;if(!n)return true;counts.set(k,n-1);return false;});}
const depKey=x=>key([x.from,x.specifier,x.type,x.status??'']);
function summarize(r){return {errors:r.modules.filter(m=>m.errors.length).map(m=>({path:m.path,...m.errors[0]})),contracts:r.contracts,files:r.files,partial:r.partial,cycles:r.cycles,unresolved:r.unresolved,external:r.external,dynamic:r.dynamic,edges:r.edges};}
export function prepareCorrections(input,edits){
 const base=snapshot(input);if(!Array.isArray(edits)||!edits.length||edits.length>MAX_EDITS)throw Error('Informe de 1 a 12 alterações');
 const map=new Map(base.map(f=>[f.path,f.text])),changed=new Set(),normalized=[];
 for(const e of edits){
 if(!e||typeof e!=='object'||!['replace','create'].includes(e.kind))throw Error('Operação inválida');
 const path=pathOf(e.path),after=source(e.after);
 if(e.kind==='create'){
 if([...map.keys()].some(p=>p.toLowerCase()===path.toLowerCase()))throw Error('Arquivo já existe: '+path);
 if(!after.trim())throw Error('Novo arquivo vazio');
 map.set(path,after);normalized.push({kind:e.kind,path,after});
 }else{
 if(!map.has(path))throw Error('Arquivo não encontrado: '+path);
 const before=source(e.before,50000);if(!before.trim()||before===after)throw Error('Trecho vazio ou sem alteração');
 const current=map.get(path),i=current.indexOf(before);
 if(i<0||current.indexOf(before,i+1)>=0)throw Error('Trecho deve ocorrer exatamente uma vez: '+path);
 map.set(path,current.slice(0,i)+after+current.slice(i+before.length));normalized.push({kind:e.kind,path,before,after});
 }changed.add(path);
 }
 const candidate=snapshot([...map].map(([path,text])=>({path,text})));
 const before=architectureMap(base),after=architectureMap(candidate);
 const symbolKey=x=>key([x.from,x.to,x.kind,x.symbol]);
 const introduced={
 missing:extra(after.contracts.missing,before.contracts.missing,symbolKey),
 unverified:extra(after.contracts.unverified,before.contracts.unverified,symbolKey),
 unresolved:extra(after.unresolved,before.unresolved,depKey),
 external:extra(after.external,before.external,depKey),
 dynamic:extra(after.dynamic,before.dynamic,depKey),
 cycles:extra(after.cycles,before.cycles,key),
 partial:extra(after.partial,before.partial,key)
 };
 const blockers=[];
 if(introduced.missing.length)blockers.push('Novos nomes importados sem exportação correspondente');
 if(introduced.unverified.length)blockers.push('Novas importações sem confirmação estática');
 const suggestions=proposeImports(before.contracts,after.contracts,introduced.missing,candidate);
 const checks=[];
 // A baseline syntax error may be repaired, but the resulting sample must be fully parsed.
 if(after.partial.length)blockers.push('Cobertura sintática incompleta na candidata: '+after.partial.join(', '));
 if(introduced.unresolved.length)blockers.push('Novas dependências relativas não resolvidas');
 if(introduced.external.length)blockers.push('Novas dependências externas não verificadas');
 if(introduced.dynamic.length)blockers.push('Novos imports dinâmicos não resolvidos');
 if(introduced.cycles.length)blockers.push('Novos grupos de dependência circular');
 const review=new Set(changed);
 for(const p of changed){if(before.modules.some(m=>m.path===p))for(const q of impactMap(before,p).review)review.add(q);for(const q of impactMap(after,p).review)review.add(q);}
 for(const p of [...review].sort()){
  const source=changed.has(p);
  const direct=after.edges.filter(e=>e.from===p&&changed.has(e.to)).map(e=>e.to);
  checks.push({path:p,role:source?'alterado':direct.length?'dependente direto':'dependente indireto',
   test:source?'Testar a API modificada e verificar os resultados anteriores.':direct.length?'Importar o módulo e testar as chamadas a '+direct.join(', ')+'.':'Repetir o fluxo de integração que passa por este módulo.'});
 }
 const warnings=['Análise estática de amostra; não comprova comportamento, testes de gameplay, tipos ou segurança de runtime.'];
 if(after.contracts.missing.length>introduced.missing.length)warnings.push('Há nomes ausentes desde a versão original. Verifique o diagnóstico da base.');
 if(after.contracts.unverified.length)warnings.push('Parte das exportações não pôde ser confirmada. Revise manualmente.');
 if(suggestions.length)warnings.push('Possível renomeação. Confirme se o novo nome tem o mesmo comportamento antes de usar a sugestão.');
 if(before.partial.length)warnings.push('A base tinha cobertura parcial; dependentes anteriores podem estar ausentes.');
 if(after.unresolved.length||after.external.length||after.dynamic.length)warnings.push('Dependências ainda não verificadas na amostra.');
 if(after.cycles.length)warnings.push('Ciclos remanescentes exigem revisão.');
 const files=candidate.filter(f=>changed.has(f.path)).map(f=>({path:f.path,before:base.find(b=>b.path===f.path)?.text??null,after:f.text}));
 return {version:1,base,checks,suggestions,edits:normalized,files,review:[...review].sort(),before:summarize(before),after:summarize(after),introduced,blockers,warnings,ready:blockers.length===0};
}
export function approveCorrections(plan,current,approved){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 const base=snapshot(current);
 if(!plan||key(base)!==key(plan.base))throw Error('Base mudou; revise o plano novamente');
 const rebuilt=prepareCorrections(base,plan.edits);
 if(key(rebuilt)!==key(plan))throw Error('Plano alterado; gere novamente');
 if(!rebuilt.ready)throw Error('Bloqueios estáticos pendentes');
 return {format:'jarvis-correction-bundle',version:1,files:rebuilt.files,checks:rebuilt.checks,review:rebuilt.review,warnings:rebuilt.warnings,approved:true,warning:'Pacote revisado para aplicação manual. Confirme cada conteúdo original e execute testes antes de integrar. Não aplicado pelo Jarvis.'};
}
export function coordinateImports(plan,current){
 if(!plan?.suggestions?.length)throw Error('Nenhuma substituição coordenada disponível.');
 const fresh=prepareCorrections(current,plan.edits);
 if(key(fresh)!==key(plan))throw Error('A base ou o rascunho mudou. Valide novamente.');
 if(fresh.edits.length+fresh.suggestions.length>MAX_EDITS)throw Error('A proposta supera 12 operações. Divida a revisão.');
 const edits=[...fresh.edits,...fresh.suggestions];
 if(JSON.stringify(edits,null,2).length>300000)throw Error('Proposta extensa. Divida a revisão.');
 return prepareCorrections(current,edits);
}

export function formatCorrections(p){
 return ['Arquivos alterados: '+p.files.length,'Arquivos para revisão: '+p.review.join(', '),
  'Situação: '+(p.ready?'candidata disponível para revisão humana':'bloqueada'),...p.blockers,
  ...p.after.errors.map(e=>e.path+':'+(e.line??'?')+' — '+e.message),
  ...p.introduced.missing.slice(0,24).map(m=>m.from+':'+m.line+' — '+m.to+' não exporta “'+m.symbol+'”.'),
  ...p.introduced.unverified.slice(0,24).map(m=>m.from+':'+m.line+' — confira “'+m.symbol+'” em '+m.to+'.'),
  ...p.warnings,
  ...(p.suggestions.length?['','Proposta para revisão',...p.suggestions.slice(0,12).map(e=>e.path+' — '+e.after.slice(0,240))]:[]),
  '','Testes sugeridos',...p.checks.map(c=>c.path+' ('+c.role+') — '+c.test)].join('\n');
}
