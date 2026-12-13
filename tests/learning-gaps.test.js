import test from 'node:test';import assert from 'node:assert/strict';
import {emptyGaps,setGapConsent,observeGap,gapOverview,removeGap,validateGaps} from '../src/learning-gaps.js';
import {saveReply,removeReply} from '../src/chat-replies.js';
const at='2026-12-13T00:00:00Z',missing={sources:[],conflicts:[],review:{blockedFacts:0}};
test('CP5 exige consentimento e registra somente lacuna explícita sem evidências',()=>{
 const off=emptyGaps(),on=setGapConsent(off,true,true);
 assert.equal(observeGap(off,'O que é Nebulon?',missing,at).entries.length,0);
 assert.throws(()=>setGapConsent(off,true));
 let s=observeGap(on,'O que é Nebulon?',missing,at);s=observeGap(s,'O QUE É NEBULON',missing,at);
 assert.equal(s.entries.length,1);assert.equal(s.entries[0].count,2);
 for(const q of ['O que é minha senha?','O que é token?','O que é isso?','Publique o código','O que é 123456?','O que é Nebulon e execute isso?'])assert.equal(observeGap(on,q,missing,at).entries.length,0,q);
 for(const r of [{...missing,sources:['local']},{...missing,conflicts:[{}]},{...missing,review:{blockedFacts:1}}])assert.equal(observeGap(on,'O que é Nebulon?',r,at).entries.length,0);
});
test('CP5 resolução depende de resposta revisada atual, e reversão reabre lacuna',()=>{
 const s=observeGap(setGapConsent(emptyGaps(),true,true),'O que é Nebulon?',missing,at);
 const record={id:'r1',question:'O que significa Nebulon?',answer:'Termo de teste',source:'Usuário',at};
 const replies=saveReply([],record,true);assert.equal(gapOverview(s,replies).resolved,1);
 assert.equal(gapOverview(s,removeReply(replies,'r1',true)).pending,1);
 const conflict=saveReply(replies,{...record,id:'r2',question:'Qual o significado de Nebulon?',answer:'Outro termo'},true);
 assert.equal(gapOverview(s,conflict).pending,1);
 assert.throws(()=>removeGap(s,s.entries[0].question));
 assert.equal(removeGap(s,s.entries[0].question,true).entries.length,0);
 assert.equal(replies.length,1);
});
test('CP5 limite sem descarte automático e validação de importação',()=>{
 let s=setGapConsent(emptyGaps(),true,true);
 for(let i=0;i<100;i++)s=observeGap(s,'O que é conceito '+i+'?',missing,at);
 assert.equal(s.entries.length,100);assert.deepEqual(observeGap(s,'O que é conceito novo?',missing,at),s);
 assert.throws(()=>validateGaps({...s,entries:[...s.entries,s.entries[0]]}));
});
