import test from 'node:test';import assert from 'node:assert/strict';
import {parseCSV,csvText,numeric,calculate,analyzeGrid,address,xlsxParts} from '../src/spreadsheets.js';
test('CSV com aspas, separador e quebra de linha',()=>{const rows=[['nome','valor'],['A;B','a"b\nc'],['x','']];assert.deepEqual(parseCSV(csvText(rows)),rows);assert.throws(()=>parseCSV('"ab'));});
test('decimal local e fórmulas com dependências',()=>{const r=calculate([['2,5','3','=A1+B1*2'],['4','=SUM(A1:A2)','=AVERAGE(A1:A2)']]);assert.deepEqual(r.values,[['2,5','3','8.5'],['4','6.5','3.25']]);assert.equal(r.errors.length,0);});
test('bloqueia ciclo, função arbitrária e divisão por zero',()=>{const r=calculate([['=B1','=A1','=1/0','=FETCH(1)']]);assert.equal(r.errors.length,4);assert.deepEqual(r.values[0],Array(4).fill('#ERRO'));});
test('estatísticas e dados inconsistentes',()=>{const r=analyzeGrid([['x'],['2'],['4'],['4'],['texto'],['']]);assert.equal(r.duplicates,1);assert.equal(r.columns[0].missing,1);assert.equal(r.columns[0].sum,10);assert.equal(r.columns[0].mixed,true);});
test('exportação segura e XML escapado, sem fórmulas ativas',()=>{assert.equal(csvText([['@abc','-2']],';',{safe:true}),"'@abc;-2");const p=xlsxParts([['<x&>','=2+3']])['xl/worksheets/sheet1.xml'];assert.ok(p.includes('&lt;x&amp;&gt;'));assert.ok(p.includes('<v>5</v>'));assert.ok(!p.includes('<f>'));});
test('limites de referências e CSV',()=>{assert.deepEqual(address('BL1000'),[999,63]);assert.throws(()=>address('BM1'));assert.throws(()=>parseCSV('x;'.repeat(65)));assert.equal(numeric('1.234,56'),null);});
