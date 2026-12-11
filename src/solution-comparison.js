// CP68: transparent weighted decision matrix; estimates are not measured facts.
export const CRITERIA=Object.freeze([
 ['performance','Desempenho'],['quality','Preservação da qualidade'],['memory','Economia de memória'],
 ['simplicity','Facilidade de implementação'],['safety','Baixo risco de regressão']
].map(([id,label])=>Object.freeze({id,label})));
export const DEFAULT_WEIGHTS=Object.freeze(Object.fromEntries(CRITERIA.map(c=>[c.id,1])));
export const COMPATIBILITY=Object.freeze(['compatível','incompatível','desconhecida']);
const text=(s,max,empty=false)=>{if(typeof s!=='string'||s.length>max||s.includes('\0')||(!empty&&!s.trim()))throw Error('Campo inválido');return s.trim();};
const norm=s=>s.normalize('NFC').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').trim();
export function compareSolutions({problem,weights=DEFAULT_WEIGHTS,alternatives}){
 problem=text(problem,500);
 if(!weights||typeof weights!=='object'||Array.isArray(weights)||Object.keys(weights).some(k=>!CRITERIA.some(c=>c.id===k)))throw Error('Pesos inválidos');
 const w=Object.fromEntries(CRITERIA.map(c=>{const x=weights[c.id];if(!Number.isInteger(x)||x<0||x>10)throw Error('Pesos inteiros entre 0 e 10');return [c.id,x];}));
 const total=Object.values(w).reduce((a,b)=>a+b,0);if(!total)throw Error('Escolha pelo menos um peso positivo');
 if(!Array.isArray(alternatives)||alternatives.length<2||alternatives.length>6)throw Error('Compare de 2 a 6 alternativas');
 const names=new Set(),ids=new Set();
 const rows=alternatives.map(a=>{
 if(!a||typeof a.id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(a.id)||ids.has(a.id)||!COMPATIBILITY.includes(a.compatibility))throw Error('Alternativa inválida');
 const name=text(a.name,120),key=norm(name);if(names.has(key))throw Error('Alternativa repetida');names.add(key);ids.add(a.id);
 const evidence=text(a.evidence,1000,true);
 if(!['estimativa','teste declarado'].includes(a.basis))throw Error('Base inválida');
 if(a.basis==='teste declarado'&&!evidence)throw Error('Informe evidência para teste declarado');
 if(a.compatibility!=='desconhecida'&&!evidence)throw Error('Justifique a compatibilidade');
 if(!a.scores||typeof a.scores!=='object'||Array.isArray(a.scores)||Object.keys(a.scores).some(k=>!CRITERIA.some(c=>c.id===k)))throw Error('Notas inválidas');
 const scores=Object.fromEntries(CRITERIA.map(c=>{const v=a.scores[c.id];if(v!==null&&(!Number.isInteger(v)||v<0||v>10))throw Error('Notas inteiras de 0 a 10 ou desconhecidas');return [c.id,v];}));
 const missing=CRITERIA.filter(c=>w[c.id]>0&&scores[c.id]===null).map(c=>c.id);
 const eligible=a.compatibility==='compatível'&&!missing.length;
 const numerator=eligible?CRITERIA.reduce((sum,c)=>sum+(scores[c.id]??0)*w[c.id],0):null;
 return {id:a.id,name,compatibility:a.compatibility,basis:a.basis,evidence,scores,missing,eligible,numerator,score:eligible?numerator/total:null};
 });
 const ranked=rows.filter(r=>r.eligible).sort((a,b)=>b.numerator-a.numerator||a.id.localeCompare(b.id));
 const pending=rows.filter(r=>r.compatibility==='desconhecida'||(r.compatibility==='compatível'&&r.missing.length));
 const leaders=ranked.length?ranked.filter(r=>r.numerator===ranked[0].numerator).map(r=>r.id):[];
 const status=ranked.length<2?'comparação insuficiente':pending.length?'classificação parcial':leaders.length>1?'empate':'classificação completa';
 // Strict Pareto dominance across all positively weighted criteria, among eligible candidates only.
 const enabled=CRITERIA.filter(c=>w[c.id]>0);
 const dominated=ranked.flatMap(b=>ranked.filter(a=>a.id!==b.id&&enabled.every(c=>a.scores[c.id]>=b.scores[c.id])&&enabled.some(c=>a.scores[c.id]>b.scores[c.id])).map(a=>({better:a.id,worse:b.id})));
 return {problem,weights:w,total,rows,ranked:ranked.map(r=>r.id),leaders:ranked.length>=2?leaders:[],pending:pending.map(r=>r.id),status,dominated,warning:'Notas e compatibilidade declaradas pelo usuário; 10 é sempre melhor. Pontuação ponderada não é probabilidade nem benchmark. Uma opção incompatível ou incompleta não recebe classificação. Reavalie pesos e faça testes A/B antes de aplicar. Nenhuma ação executada.'};
}
export function formatComparison(r){
 const labels=Object.fromEntries(CRITERIA.map(c=>[c.id,c.label]));
 const byId=new Map(r.rows.map(x=>[x.id,x]));
 const lines=['Problema: '+r.problem,'Situação: '+r.status,'Pesos: '+CRITERIA.map(c=>c.label+' '+r.weights[c.id]).join(' | ')];
 for(const id of r.ranked){const a=byId.get(id);lines.push(a.name+' — '+a.score.toFixed(2)+'/10 ('+a.basis+')');}
 for(const a of r.rows.filter(x=>!x.eligible))lines.push(a.name+' — sem classificação: '+a.compatibility+(a.missing.length?' | faltam '+a.missing.map(k=>labels[k]).join(', '):''));
 if(r.leaders.length)lines.push('Maior pontuação entre elegíveis: '+r.leaders.map(id=>byId.get(id).name).join(' / '));
 if(r.pending.length)lines.push('Ainda há opções pendentes de avaliação; não escolha um vencedor definitivo.');
 return lines.join('\n').slice(0,3500)+'\n\n'+r.warning;
}
export function comparisonRequest(input){const m=input.match(/^\s*(?:jarvis[, ]+)?comparar solu[cç][oõ]es\s*:\s*(.{1,500})$/i);return m?{problem:text(m[1],500)}:null;}
