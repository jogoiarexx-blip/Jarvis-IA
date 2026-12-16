import test from 'node:test';
import assert from 'node:assert/strict';
import {searchBorrowed} from '../src/borrowed-knowledge.js';
import {searchTechnical} from '../src/technical-library.js';
import {TECHNICAL_NOTES} from '../src/technical-data.js';

test('Open Ultron e Strata entram como conhecimento, sem baixar',()=>{
 const ultron=searchBorrowed('o que é open ultron');
 const strata=searchBorrowed('o que o strata ensina');
 assert.equal(ultron[0].note.id,'open-ultron');
 assert.equal(strata[0].note.id,'strata-local');
 assert.match(ultron[0].note.practice,/Não instale/);
 assert.match(strata[0].note.limit,/não baixa o Strata/i);
 assert.match(ultron[0].note.reference,/OpenUltron/);
 assert.match(strata[0].note.reference,/Niko1221\/Strata/);
});

test('não rouba a biblioteca técnica nem um cumprimento',()=>{
 assert.equal(searchBorrowed('LOD').length,0);
 assert.equal(searchBorrowed('ola bom dia').length,0);
 assert.equal(searchTechnical('LOD')[0].note.id,'lod');
 assert.equal(TECHNICAL_NOTES.length,66);
});
