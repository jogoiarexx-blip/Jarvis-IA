// CP59: supervised retrieval of a relevant word, not next-token prediction.
import {listTechnical} from './technical-library.js';
import {localEmbeddings} from './word-embeddings.js';
// Single-word labels tied to CP52 concepts. Held-out concepts never supply a positive training target.
const TRAIN_PAIRS=[
 ['lod','lod'],['culling','culling'],['instancing','instancing'],['atlas','atlas'],['shader','shader'],['fps','fps'],['gdd','gdd'],['collision','colisao'],['fsm','fsm'],['pathfinding','astar'],['glb','glb'],['javascript','javascript'],['ast','ast'],['worker','worker'],['wasm','wasm'],['json','json'],['git','git'],['branch','branch'],['patch','patch'],['profiling','profiling'],['mlp','mlp'],['backprop','backprop'],['overfit','overfitting'],['embedding','embedding'],['vector','vetor'],['matrix','matriz'],['logic','inferencia'],['cpu','cpu'],['gpu','gpu'],['arm','arm'],['cache','cache'],['recomp','recomp'],['ppu','ppu'],['spu','spu'],['rsx','rsx'],['hle','hle']
];
const EVAL_PAIRS=[
 ['ktx2','ktx2'],['mipmap','mipmaps'],['streaming','chunks'],['garbage','gc'],['merge','merge'],['rollback','rollback'],['loss','loss'],['attention','attention'],['vram','vram'],['ram','ram'],['decomp','decomp'],['jit','jit']
];
export function attentionCorpus(){
 const notes=new Map(listTechnical().map(x=>[x.id,x])),m=localEmbeddings();
 for(const [id,word] of [...TRAIN_PAIRS,...EVAL_PAIRS])if(!notes.has(id)||!m.word(word))throw Error('Conceito/termo indisponível: '+id+'/'+word);
 function make(pairs,variants){
 const rows=[];
 for(let i=0;i<pairs.length;i++){
 const [id,target]=pairs[i],note=notes.get(id);
 for(let j=0;j<variants;j++){
 // Use descriptions and applications, not target names as queries. Remove literal target words.
 const query=(j===0?note.definition:note.practice).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(new RegExp('\\b'+target+'\\b','g'),' ').replace(/\s+/g,' ').trim();
 const others=[pairs[(i+1+j)%pairs.length][1],pairs[(i+5+j)%pairs.length][1],pairs[(i+9+j)%pairs.length][1]];
 const at=(i+j)%4,words=others.slice();words.splice(at,0,target);
 rows.push({id,query,words,target:at});
 }}return rows;
 }
 return {train:make(TRAIN_PAIRS,2),holdout:make(EVAL_PAIRS,2)};
}
