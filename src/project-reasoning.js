// CP43: bounded symbolic reasoning over explicit, reviewed project evidence.
// A rule is a conditional model supplied by the user or a diagnostic hypothesis; never external truth.
import {validateProjects,activeRecords,projectConflicts} from './project-memory.js';
const MAX_RULES=64,MAX_DEPTH=12,MAX_VISITS=6000;
const norm=s=>s.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
export function atom(s){if(typeof s!=='string'||s.length>100||!s.trim()||/[\x00-\x1f<>+=]/.test(s))throw Error('Proposição inválida');const a=norm(s);if(a==='não:'||a==='não '||a==='não'||a.startsWith('não: não:'))throw Error('Negação inválida');return a.startsWith('não:')?'não: '+a.slice(4).trim():a;}
export const opposite=a=>a.startsWith('não: ')?a.slice(5):'não: '+a;
const base=a=>a.startsWith('não: ')?a.slice(5):a;
export const DIAGNOSTICS=Object.freeze([
 {id:'gpu',premises:['gpu saturada','ganho ao reduzir resolução'],conclusion:'hipótese de gargalo de gpu',note:'Compare resolução e tempo de GPU com a mesma cena; correlação não é causa definitiva.'},
 {id:'cpu',premises:['tempo de cpu elevado','gpu com folga'],conclusion:'hipótese de gargalo de cpu',note:'Meça tempo de CPU e GPU separadamente na mesma cena.'},
 {id:'draw',premises:['draw calls elevadas','ganho ao agrupar malhas'],conclusion:'hipótese de custo de draw calls',note:'Compare agrupamento por setor e material, preservando culling.'},
 {id:'textures',premises:['pressão de memória de texturas','ganho ao reduzir texturas'],conclusion:'hipótese de pressão de memória gráfica',note:'Meça memória e qualidade visual; teste KTX2 e mipmaps.'},
 {id:'load',premises:['assets pesados','tempo de leitura elevado'],conclusion:'hipótese de gargalo de carregamento',note:'Separe download, descompressão e inicialização.'},
 {id:'lod',premises:['hipótese de gargalo de gpu','malhas distantes complexas','lod compatível'],conclusion:'candidato a teste de lod',note:'Teste A/B por distância e compare aparência, FPS e estabilidade.'},
 {id:'batch',premises:['hipótese de custo de draw calls','materiais compartilháveis'],conclusion:'candidato a teste de agrupamento',note:'Não agrupe toda a cidade numa única malha.'},
 {id:'compress',premises:['hipótese de pressão de memória gráfica','compressão compatível'],conclusion:'candidato a teste de compressão de texturas',note:'Compare qualidade e tempo de transcodificação.'},
 {id:'boot',premises:['erro reproduzível','log de inicialização disponível'],conclusion:'candidato a investigação de inicialização',note:'Reproduza o erro e identifique a primeira falha; não adivinhe a causa.'},
 {id:'validate',premises:['baseline registrada','build candidata disponível','teste reproduzível'],conclusion:'pronto para comparar builds',note:'Compare métricas no mesmo hardware e cenário, sem alterar a baseline.'},
 {id:'publish',premises:['testes aprovados','regressões revisadas','alterações revisadas'],conclusion:'candidato a publicação',note:'É uma recomendação, não autorização para publicar.'}
].map(r=>Object.freeze({...r,premises:Object.freeze(r.premises)})));
export function parseRules(text){
 if(typeof text!=='string'||text.length>12000)throw Error('Regras acima do limite');
 const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
 if(lines.length>MAX_RULES)throw Error('Até 64 regras');
 return lines.map((line,i)=>{const sides=line.split('=>');if(sides.length!==2)throw Error('Regra '+(i+1)+': use condição + condição => objetivo');
 const premises=[...new Set(sides[0].split('+').map(atom))];if(!premises.length||premises.length>6)throw Error('Regra com até seis condições');return {id:'user-'+(i+1),premises,conclusion:atom(sides[1]),note:'Regra condicional fornecida nesta sessão.'};});
}
export function collectEvidence(state,pid,{revision=''}={}){
 state=validateProjects(state);const project=state.projects.find(p=>p.id===pid);if(!project)throw Error('Selecione um projeto');
 if(typeof revision!=='string'||revision.length>100)throw Error('Versão inválida');
 const active=activeRecords(project),divergent=new Set(projectConflicts(project).flatMap(c=>c.ids)),facts=[],excluded=[];
 for(const r of active){
 if(revision&&r.revision!==revision){excluded.push({id:r.id,reason:'versão diferente ou ausente'});continue;}
 if(r.state!=='verificado pelo usuário'){excluded.push({id:r.id,reason:'não verificado pelo usuário'});continue;}
 if(!['sim','não','nao'].includes(norm(r.claim))){excluded.push({id:r.id,reason:'conteúdo não é declaração explícita sim/não'});continue;}
 let a;try{a=atom(r.topic);if(a.startsWith('não: '))throw Error('use assunto afirmativo');}catch{excluded.push({id:r.id,reason:'assunto inválido'});continue;}
 if(norm(r.claim)!=='sim')a=opposite(a);
 facts.push({atom:a,id:r.id,source:r.source,revision:r.revision,at:r.at,flagged:divergent.has(r.id)});
 }
 return {project:project.name,facts,excluded,revision};
}
function closure(facts,rules,blocked=new Set()){
 const map=new Map();
 for(const f of facts){if(blocked.has(base(f.atom)))continue;if(!map.has(f.atom))map.set(f.atom,{kind:'evidence',sources:[]});map.get(f.atom).sources.push({id:f.id,source:f.source,revision:f.revision,at:f.at});}
 let changed=true;
 while(changed){changed=false;for(const r of rules){if(blocked.has(base(r.conclusion))||map.has(r.conclusion)||!r.premises.every(p=>map.has(p)))continue;map.set(r.conclusion,{kind:'rule',rule:r.id,premises:r.premises,note:r.note});changed=true;}}
 return map;
}
function proof(map,goal){const nodes=[],seen=new Set(),stack=[goal];while(stack.length){const a=stack.pop();if(seen.has(a))continue;seen.add(a);const p=map.get(a);if(!p)continue;nodes.push({atom:a,...p});if(p.kind==='rule')stack.push(...p.premises);}return nodes;}
function missingPlans(goal,rules,known,blocked){
 let visits=0,truncated=false;
 function walk(g,path,depth){
 if(++visits>MAX_VISITS||depth>MAX_DEPTH){truncated=true;return [{missing:[],blocked:[],cycles:[],limited:true,steps:[]}];}
 if(blocked.has(base(g)))return [{missing:[],blocked:[base(g)],cycles:[],steps:[]}];
 if(known.has(g))return [{missing:[],blocked:[],cycles:[],steps:[]}];
 if(known.has(opposite(g)))return [{missing:[],blocked:[g+' (negação sustentada)'],cycles:[],steps:[]}];
 if(path.has(g))return [{missing:[],blocked:[],cycles:[g],steps:[]}];
 const rs=rules.filter(r=>r.conclusion===g);if(!rs.length)return [{missing:[g],blocked:[],cycles:[],steps:[]}];
 const next=new Set(path).add(g),out=[];
 for(const r of rs){
 let partial=[{missing:[],blocked:[],cycles:[],steps:[]}];
 for(const p of r.premises){const alternatives=walk(p,next,depth+1),joined=[];
 for(const x of partial)for(const y of alternatives){joined.push({missing:[...new Set([...x.missing,...y.missing])],blocked:[...new Set([...x.blocked,...y.blocked])],cycles:[...new Set([...x.cycles,...y.cycles])],limited:!!(x.limited||y.limited),steps:[...new Set([...x.steps,...y.steps])]});if(joined.length>=32)break;}
 partial=rank(joined).slice(0,6);}
 for(const x of partial)out.push({...x,steps:[...new Set([...x.steps,r.id])]});
 }
 return rank(out).slice(0,6);
 }
 function rank(a){return a.sort((x,y)=>Number(!!x.limited)-Number(!!y.limited)||x.blocked.length-y.blocked.length||x.cycles.length-y.cycles.length||x.missing.length-y.missing.length||x.steps.length-y.steps.length);}
 const a=walk(goal,new Set(),0);return {alternatives:a,visits,truncated};
}
export function reasonProject(state,pid,goal,{revision='',customRules='',diagnostics=true}={}){
 goal=atom(goal);const evidence=collectEvidence(state,pid,{revision}),rules=[...(diagnostics?DIAGNOSTICS:[]),...parseRules(customRules)];
 // Compute full closure for contradiction discovery, then suspend all conflicting atoms and dependent paths.
 const raw=closure(evidence.facts,rules),blocked=new Set(evidence.facts.filter(f=>f.flagged).map(f=>base(f.atom)));
 for(const a of raw.keys())if(raw.has(opposite(a)))blocked.add(base(a));
 const known=closure(evidence.facts,rules,blocked),status=blocked.has(base(goal))?'suspenso por divergência':known.has(goal)?'sustentado condicionalmente':known.has(opposite(goal))?'negação sustentada':raw.has(goal)||raw.has(opposite(goal))?'suspenso por evidência conflitante':'insuficiente';
 const chosen=known.has(goal)?goal:known.has(opposite(goal))?opposite(goal):null;
 const gaps=chosen&&!blocked.has(base(goal))?{alternatives:[],visits:0,truncated:false}:missingPlans(goal,rules,known,blocked);
 return {project:evidence.project,revision:revision||'todas as versões (podem divergir)',goal,status,proof:chosen&&!blocked.has(base(goal))?proof(known,chosen):[],conflicts:[...blocked],alternatives:gaps.alternatives,searchVisits:gaps.visits,truncated:gaps.truncated,evidenceUsed:evidence.facts.length,excluded:evidence.excluded,ruleCount:rules.length,warning:'Conclusões condicionais às declarações e regras; não comprovam causa, desempenho ou verdade externa. Prioridade por quantidade de lacunas, não por impacto real. Nenhuma ação executada.'};
}
