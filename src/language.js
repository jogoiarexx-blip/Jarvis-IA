import {normalize,infer,explain} from './core.js';
import {diagnose} from './graph.js';
const clean=s=>normalize(s).replace(/[.!?]+$/u,'').trim();
export function interpret(input){
 if(typeof input!=='string'||input.length>2000)return {kind:'unknown'};
 const s=normalize(input), t=clean(s);
 if(/^(?:oi|olá|ola|bom dia|boa tarde|boa noite)(?:[, ]+jarvis)?$/u.test(t))return {kind:'greeting'};
 if(/^(obrigado|obrigada|valeu|muito obrigado|muito obrigada)$/u.test(t))return {kind:'thanks'};
 if(/^(como vai|tudo bem|como você está|como voce esta)$/u.test(t))return {kind:'checkin'};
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
 case 'greeting':return 'Olá! Sou JARVIS. Como posso ajudar? Posso consultar conhecimentos, analisar projetos e preparar tarefas.';
 case 'thanks':return 'De nada! Estou disponível para a próxima tarefa.';
 case 'checkin':return 'Estou disponível para conversar e trabalhar com as ferramentas locais. O que vamos fazer?';
 case 'list':return data.facts.length||data.rules.length?[...data.facts.map(f=>'Fato: '+f),...data.rules.map(r=>'Se '+r.premises.join(' e ')+', então '+r.conclusion)].slice(0,100).join('\n'):'Ainda não recebi conhecimentos.';
 case 'query':{const k=infer(data.facts,data.rules),d=diagnose(data,intent.goal);return explain(k,intent.goal)+(d.known?'':d.alternatives.length?'\nCondições diretas faltantes:\n'+d.alternatives.map(a=>a.missing.join(' + ')).join('\nOU\n'):'');}
 default:return 'Ainda não entendi o que você precisa. Pode explicar de outra forma ou dizer o assunto? Posso conversar, consultar conhecimentos locais, calcular contas simples e preparar análises de arquivos ou projetos.';
 }
}
