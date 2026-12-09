import {normalize,infer,explain} from './core.js';
import {diagnose} from './graph.js';
const clean=s=>normalize(s).replace(/[.!?]+$/u,'').trim();
export function interpret(input){
 if(typeof input!=='string'||input.length>2000)return {kind:'unknown'};
 const s=normalize(input), t=clean(s);
 if(/^(oi|olá|ola|bom dia|boa tarde|boa noite)$/u.test(t))return {kind:'greeting'};
 if(/^(o que você sabe|o que voce sabe|listar conhecimentos)$/u.test(t))return {kind:'list'};
 if(!s.endsWith('?')){
 const r=t.match(/^(?:aprenda(?: que)?[: ]+)?se (.+?),?\s+então (.+)$/u);
 if(r){const premises=r[1].replace(/,$/,'').split(/\s+e\s+|,\s*/u).map(clean),conclusion=clean(r[2]);if(premises.every(Boolean)&&conclusion&&!/\s+ou\s+/u.test(r[1]))return {kind:'rule',premises,conclusion};return {kind:'unknown'};}
 const f=t.match(/^(?:aprenda que|aprenda:|fato:|registre que)\s*(.+)$/u);
 if(f&&!/^se\b/u.test(f[1]))return {kind:'fact',fact:clean(f[1])};
 }
 const q=t.match(/^(?:é verdade que|e verdade que|você sabe se|voce sabe se|por que|porque|como sabe que|consulte|verifique se)\s+(.+)$/u);
 if(q)return {kind:'query',goal:clean(q[1])};
 if(s.endsWith('?')&&t&&!/^(como|qual|quais|quem|onde|quando|o que|por que)\b/u.test(t))return {kind:'query',goal:t};
 return {kind:'unknown'};
}
export function respond(data,intent){
 switch(intent.kind){
 case 'greeting':return 'Olá! Sou JARVIS. Ensine um fato ou uma regra, ou consulte meu conhecimento.';
 case 'list':return data.facts.length||data.rules.length?[...data.facts.map(f=>'Fato: '+f),...data.rules.map(r=>'Se '+r.premises.join(' e ')+', então '+r.conclusion)].slice(0,100).join('\n'):'Ainda não recebi conhecimentos.';
 case 'query':{const k=infer(data.facts,data.rules),d=diagnose(data,intent.goal);return explain(k,intent.goal)+(d.known?'':d.alternatives.length?'\nCondições diretas faltantes:\n'+d.alternatives.map(a=>a.missing.join(' + ')).join('\nOU\n'):'');}
 default:return 'Não compreendi com segurança. Use “Aprenda que ...”, “Se ... então ...” ou “É verdade que ...?”.';
 }
}
