import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const {facts}=read('facts.json'),c=read('corpus.json'),ids=new Map(facts.map(f=>[f.id,f]));
assert.equal(ids.size,facts.length);
for(const f of facts){assert.ok(f.answer&&f.category&&f.referenceStatus);assert.equal(new URL(f.reference).protocol,'https:');}
for(const x of [...c.train,...c.evaluation])assert.equal(ids.get(x.factId)?.answer,x.answer);
const all=['../k01/corpus.json','../k02/corpus.json','corpus.json'].flatMap(p=>{const a=read(p);return [...a.train,...a.evaluation];});
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
assert.equal(new Set(all.map(x=>x.id)).size,all.length);assert.equal(new Set(all.map(x=>norm(x.text))).size,all.length);
console.log('K03:',facts.length,'fatos;',all.length,'perguntas acumuladas');