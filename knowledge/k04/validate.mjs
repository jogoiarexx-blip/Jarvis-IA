import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const c=read('corpus.json'),{concepts}=read('concepts.json');
const calculators=[(a,b)=>a+b,
(a,b)=>a-b,
(a,b)=>a*b,
(a,b)=>a/b,
(n,p,q)=>n*p/q,
(n,p)=>n*p/100,
(n,p)=>n*(1-p/100),
(a,b)=>a**b,
a=>Math.sqrt(a),
(a,b,c)=>(c-b)/a,
(b,h)=>b*h,
(b,h)=>b*h/2,
(a,b)=>Math.hypot(a,b),
(a,b,c,d)=>a*c+b*d,
(a,b)=>Math.hypot(a,b),
a=>Math.sin(a*Math.PI/180),
(...a)=>a.reduce((s,x)=>s+x,0)/a.length,
(a,b)=>a/b,
(a,b)=>a*b,
a=>1000/a,
(a,b,t)=>a+(b-a)*t,
(a,b,c,d)=>Math.hypot(c-a,d-b),
(n,x)=>n*x**(n-1),
(a,b,c,d)=>a*d-b*c];
for(const row of [...c.train,...c.evaluation]){const i=concepts.findIndex(x=>x.id===row.conceptId);assert.ok(i>=0);const expected=calculators[i](...row.inputs);assert.ok(Number.isFinite(expected));assert.ok(Math.abs(expected-row.answer)<=1e-9*Math.max(1,Math.abs(expected)));}
console.log('K04:',c.train.length+c.evaluation.length,'exercícios conferidos');