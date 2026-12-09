import test from 'node:test';import assert from 'node:assert/strict';import {generate,validateOutput,registerDocumentConverters} from '../src/document-converters.js';import {createRegistry} from '../src/files.js';
test('TXT preserva acentos',async()=>assert.equal(await (await generate('ação','txt')).text(),'ação'));
test('HTML não executa conteúdo',async()=>{const s=await (await generate('<script>alert(1)</script>','html')).text();assert.ok(s.includes('&lt;script&gt;'));assert.ok(!s.includes('<script>'));});
test('rejeita assinatura errada',async()=>assert.rejects(validateOutput(new Blob(['abc']),'pdf')));
test('registro de conversores',()=>{const r=createRegistry();registerDocumentConverters(r);assert.ok(r.capabilities('pdf').convert.includes('docx'));});
test('rejeita texto vazio',async()=>assert.rejects(generate(' ','docx')));
