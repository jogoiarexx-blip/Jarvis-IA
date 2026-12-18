import {reasonAdvanced} from './advanced-logic.js';

const topic='Dedução na conversa';
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim();
const opposite=s=>s.startsWith('não: ')?s.slice(5):'não: '+s;
const show=s=>s.replace(/^não: /,'não é verdade que ');
function atom(raw){
 const value=fold(raw).replace(/^nao e verdade que /,'nao ');
 if(!value||value.length>130||/[^a-z0-9 -]|\b(?:se|ou|entao|talvez|exceto|sempre que|a menos|nem|e tambem)\b/.test(value))return null;
 const negative=/\b(?:nao|n)\b/g;
 if((value.match(negative)||[]).length>1)return null;
 const base=value.replace(negative,'').replace(/\s+/g,' ').trim();
 return base&&(/\b(?:nao|n)\b/.test(value)?'não: ':'')+base;
}
function parse(input){
 if(input.length>2400||!input.trim().endsWith('?'))return null;
 const sentences=input.trim().slice(0,-1).split(/[.;\n]+/).map(x=>x.trim()).filter(Boolean);
 if(sentences.length<2||sentences.length>16)return null;
 const goal=atom(sentences.pop().replace(/^(?:logo|ent[aã]o|portanto|d[aá] pra concluir que|posso concluir que)\b\s*,?\s*/i,''));
 if(!goal)return null;
 const rules=[],facts=[];
 for(const line of sentences){
  const pair=line.match(/^se\s+(.+?)(?:\s*,\s*(?:ent[aã]o\s+)?|\s+ent[aã]o\s+)(.+)$/i);
  if(!pair){const fact=atom(line);if(!fact)return null;facts.push(fact);continue;}
  const premises=pair[1].split(/\s+e\s+/).map(atom),conclusion=atom(pair[2]);
  if(!conclusion||premises.some(p=>!p)||premises.length>4)return null;
  rules.push({id:'R'+(rules.length+1),premises,conclusion});
 }
 return rules.length?{goal,rules,facts}:null;
}
function evaluate(state){
 const {goal,rules,facts}=state;
 const context={rules,facts:facts.map(atom=>({atom,kind:'declaração'})),flagged:[],excluded:0};
 const {baseline:b}=reasonAdvanced(context,goal);
 const missing=[];
 function visit(target,seen=new Set()){
  if(seen.has(target))return;
  seen.add(target);
  const options=rules.filter(r=>r.conclusion===target);
  if(!options.length){missing.push(target);return;}
  for(const r of options){
   if(r.premises.some(p=>facts.includes(opposite(p))))continue;
   for(const p of r.premises){
   if(facts.includes(p)||facts.includes(opposite(p)))continue;
    if(reasonAdvanced(context,p).baseline.status==='insuficiente')visit(p,seen);
   }
  }
 }
 if(b.status==='insuficiente')visit(goal);
 let result;
 if(b.status==='conflito'||b.status==='suspenso')result='Há conflito nas informações sobre “'+b.conflicts.join('”, “')+'”. Revise as premissas.';
 else if(b.status==='insuficiente')result='Ainda não dá para concluir. A falta de uma condição também não prova o contrário.';
 else result=(b.status==='sustentado'?'Sim':'Não')+', pelas condições informadas.\n'+b.proof.nodes.filter(x=>x.kind==='regra').reverse().map(x=>x.premises.map(show).join(' + ')+' → '+show(x.atom)).join('\n');
 const ask=missing.find(p=>p!==goal);
 const text='Hipótese em análise — '+show(goal)+'?\n'+result+(ask?'\nVocê confirma que “'+show(ask)+'”? Responda sim ou não.':'')+'\nA conclusão vale só para este cenário.';
 return {topic,text,ask};
}
export function deduction(input,turns){
 const q=fold(input).replace(/[.!?]+$/,'');
 if(/^se\s/.test(q)){
  const state=parse(input);
  return state?evaluate(state):null;
 }
 if(turns.at(-1)?.topic!==topic||!/^(sim|s|confirmo|nao|n|negativo)$/.test(q))return null;
 const chain=[];
 for(const t of turns.slice(-16).reverse()){
  if(t.topic!==topic)break;
  chain.unshift(t.input);
  if(/^se\s/.test(fold(t.input)))break;
 }
 const state=parse(chain.shift()||'');
 if(!state)return null;
 for(const value of [...chain,input]){
  const {ask}=evaluate(state);
  if(!ask)return null;
  const answer=fold(value).replace(/[.!?]+$/,'');
  if(!/^(sim|s|confirmo|nao|n|negativo)$/.test(answer))return null;
  state.facts.push(/^(sim|s|confirmo)$/.test(answer)?ask:opposite(ask));
 }
 return evaluate(state);
}
