import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const a=read('../k01/corpus.json'),b=read('corpus.json'),d=read('dialogues.json').dialogues;
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const rows=[...a.train,...a.evaluation,...b.train,...b.evaluation];
assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
assert.equal(new Set(rows.map(x=>norm(x.text))).size,rows.length);
for(const x of b.evaluation)assert.ok(b.train.some(t=>t.intent===x.intent));
assert.equal(new Set(d.map(x=>x.id)).size,d.length);
for(const x of d){assert.ok(['train','evaluation'].includes(x.split));assert.deepEqual(x.turns.map(t=>t.role),['user','assistant','user','assistant']);assert.ok(x.policy&&Array.isArray(x.requires));}
console.log('K01/K02:',rows.length,'frases;',d.length,'diálogos');