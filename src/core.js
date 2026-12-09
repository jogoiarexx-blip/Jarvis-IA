export const normalize = s => s.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
export function infer(facts,rules){
 const known=new Map(facts.map(f=>[normalize(f),null]));
 let changed=true;
 while(changed){changed=false;for(const rule of rules){
 const c=normalize(rule.conclusion), p=rule.premises.map(normalize);
 if(c&&p.length&&p.every(x=>known.has(x))&&!known.has(c)){known.set(c,p);changed=true;}
 }}
 return known;
}
export function explain(known,goal){const g=normalize(goal);if(!known.has(g))return 'Ainda não tenho conhecimento suficiente.';const lines=[],seen=new Set();function visit(x){if(seen.has(x))return;seen.add(x);const p=known.get(x);if(p){p.forEach(visit);lines.push(x+' ← '+p.join(' + '));}else lines.push(x+' (fato ensinado)');}visit(g);return lines.join('\n');}
