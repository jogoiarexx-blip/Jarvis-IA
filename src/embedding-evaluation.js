// Authored retrieval checks, not an independent semantic benchmark.
import {localEmbeddings,approximateTechnical} from './word-embeddings.js';
import {searchTechnical} from './technical-library.js';
export const QUERIES=Object.freeze([
 ['versões detalhadas objetos','lod'],['volume visível ocluídos','culling'],['comandos desenho submetidos','draw-calls'],['regiões selecionadas UV','atlas'],['escalas menores amostragem','mipmap'],['contato sobreposição volumes','collision'],['patrulha perseguição ataque','fsm'],['custo acumulado estimativa restante','pathfinding'],['recarrega regiões conforme relevância','streaming'],['gradientes operações rede','backprop'],['crescimento assintótico custo','big-o'],['instruções durante execução blocos','jit'],
 ['nome do meu cachorro',null],['receita bolo chocolate',null],['zzzx qqq jjj',null],['programa',null],['preço do carro hoje',null],['disputa futebol',null]
].map(([query,id])=>Object.freeze({query,id})));
export function evaluateEmbeddings(){
 const model=localEmbeddings(),details=QUERIES.map(({query,id})=>{const exact=searchTechnical(query),approx=model.search(query).matches;return {query,expected:id,exact:exact.map(x=>x.note.id),vector:approx.map(x=>x.id),topScore:approx[0]?.score??0};});
 const known=details.filter(x=>x.expected),unknown=details.filter(x=>!x.expected);
 const metrics=k=>({top1:known.filter(x=>x[k][0]===x.expected).length,top3:known.filter(x=>x[k].includes(x.expected)).length,known:known.length,rejected:unknown.filter(x=>!x[k].length).length,unknown:unknown.length});
 return {model:model.info,exact:metrics('exact'),vector:metrics('vector'),details,note:'Consultas autorais de desenvolvimento, algumas usam palavras do próprio corpus. Não mede compreensão geral nem equivalência semântica.'};
}
