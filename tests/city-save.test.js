import test from 'node:test';
import assert from 'node:assert/strict';
import {citySaves,cityStorage} from '../src/studio/city-save.js';
import {createDistrict} from '../src/studio/district.js';
import {createWorld3d} from '../src/world3d-engine.js';
import {runtimeConfig,compile} from '../src/studio/build.js';
import {fresh} from '../src/studio/model.js';

function setup(patch={}){
 const spec=runtimeConfig({...fresh('cidade'),mission:'reparo',panelOrder:'direita',...patch});
 const start=()=>createDistrict(spec,createWorld3d);
 return {codec:citySaves(spec,start),game:start()};
}
test('Retoma dentro da Estação, completa reparo e mantém benefício e cristais',()=>{
 const {codec,game}=setup(),s=game.state;
 Object.assign(s.player,{x:s.crystals[0].x,z:s.crystals[0].z});game.step(.05);
 const go=(g,x,z)=>{Object.assign(g.state.player,{x,z});g.interact()};
 go(game,10,7);go(game,5,6);go(game,5,1);
 go(game,s.doors[1].x,s.doors[1].z);go(game,5,6);go(game,9,5);
 const raw=codec.encode(s,false);
 const {game:loaded,third}=codec.decode(raw),r=loaded.state;
 assert.equal(third,false);assert.equal(r.room,1);assert.equal(r.quest,2);
 assert.deepEqual(r.player,s.player);assert.deepEqual(r.panels,s.panels);
 assert.equal(r.collected,1);assert.deepEqual(s.crystals,r.crystals);
 assert.deepEqual(r.traffic,s.traffic);assert.equal(r.time,s.time);
 go(loaded,1,5);go(loaded,5,6);go(loaded,5,1);
 const done=codec.decode(codec.encode(r,true)).game;
 assert.equal(done.state.quest,4);assert.match(done.task(),/turbo/);
 assert.equal(codec.decode(raw).game.state.quest,2);
});
test('Retoma o carro estacionado e permite descer',()=>{
 const {codec,game}=setup();
 game.ride();
 for(let i=0;i<10;i++)game.step(.08,{forward:true});
 assert.ok(game.state.car.speed>0);
 const restored=codec.decode(codec.encode(game.state,true)).game;
 assert.equal(restored.state.car.speed,0);
 assert.deepEqual(restored.state.player,game.state.player);
 assert.equal(restored.state.driving,true);
 restored.ride();assert.equal(restored.state.driving,false);
});
test('Rejeita partidas corrompidas, mapas diferentes e progressão impossível',()=>{
 const {codec,game}=setup();
 const raw=codec.encode(game.state,true);
 for(const change of [{player:[1,0,0]},{car:[-1,2,3]},{quest:4},{panels:[true,false],quest:2},{room:5},{driving:true},{time:-1},{crystals:[true]},{traffic:[null]},{version:2}]){
  assert.throws(()=>codec.decode(JSON.stringify({...JSON.parse(raw),...change})));
 }
 for(const patch of [{seed:42},{mission:'entrega'},{prize:'ima'},{size:9}])assert.throws(()=>setup(patch).codec.decode(raw));
 assert.throws(()=>codec.decode('{'));assert.throws(()=>codec.decode(' '.repeat(4100)));
 assert.equal(game.state.quest,0);
});
test('Armazenamento separa manual e automático e preserva a partida anterior ao falhar',()=>{
 const {codec,game}=setup(),entries=new Map();
 const storage=cityStorage(codec,()=>({getItem:key=>entries.get(key)??null,setItem:(k,v)=>entries.set(k,v)}));
 const raw=codec.encode(game.state,true);
 assert.equal(storage({slot:'manual',raw}).saved,true);
 game.step(.1,{forward:true});
 storage({slot:'auto',raw:codec.encode(game.state,true)});
 assert.equal(storage({slot:'manual',raw:'{}'}).error,true);
 assert.equal(storage({slot:'manual'}).raw,raw);
 assert.notEqual(storage({slot:'auto'}).raw,raw);
 assert.equal(storage({slot:'other',raw}),null);
 assert.equal(cityStorage(codec,()=>{throw Error('indisponível')})({slot:'manual',raw}).error,true);
 assert.equal(entries.size,2);
});
test('Inclui o salvamento só em Cidade 3D',()=>{
 const built=compile(fresh('cidade'));
 assert.match(built.files['src/save.js'],/function citySaves/);
 assert.match(built.standalone,/Salvar partida/);
 assert.ok(!compile(fresh('labirinto')).files['src/save.js']);
});
