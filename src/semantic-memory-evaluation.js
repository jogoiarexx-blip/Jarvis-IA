import {semanticLong} from './semantic-memory.js';
import {recallLong,emptyLongMemory,saveLongNote} from './long-memory.js';
// Synthetic notes are deliberately not saved to the user's browser.
const samples=[
 ['lod','LOD','Configurar LOD','versões detalhadas objetos'],
 ['vram','VRAM','Limite de VRAM','recursos gráficos residente'],
 ['fsm','FSM','Usar FSM','patrulha perseguição ataque'],
 ['atlas','Atlas','Configurar atlas','regiões selecionadas UV'],
 ['jit','JIT','Avaliar JIT','recompilação dinâmica'],
 ['collision','Colisão','Revisar colisão','contato sobreposição volumes'],
 ['backprop','Backpropagation','Validar backpropagation','gradientes operações rede'],
 ['big-o','Big O','Analisar big O','crescimento assintótico custo'],
 ['glb','GLB','Revisar GLB','gltf contêiner binário'],
 ['mipmap','Mipmaps','Ativar mipmaps','amostragem escalas menores']
];
export function evaluateSemanticMemory(){
 let state=emptyLongMemory();
 for(const [id,topic,text] of samples)state=saveLongNote(state,{id,topic,text,source:'Exemplo sintético CP62',at:'2026-12-10T00:00:00.000Z'},true);
 const queries=[...samples.map(([id,,,query])=>({id,query})),...['zzzx qqq','nome cachorro','receita bolo chocolate','programa','disputa futebol','lod zzzx qqq jjj'].map(query=>({id:null,query}))];
 const details=queries.map(({id,query})=>({id,query,lexical:recallLong(state,query,{limit:3}).map(x=>x.note.id),hybrid:semanticLong(state,query,{limit:3}).rows.map(x=>x.note.id)}));
 const known=details.filter(x=>x.id),unknown=details.filter(x=>!x.id),metrics=k=>({top1:known.filter(x=>x[k][0]===x.id).length,top3:known.filter(x=>x[k].includes(x.id)).length,known:known.length,rejected:unknown.filter(x=>!x[k].length).length,unknown:unknown.length});
 return {lexical:metrics('lexical'),hybrid:metrics('hybrid'),details,note:'Notas sintéticas, consultas autorais ligadas à biblioteca CP52. Não é avaliação independente; similaridade não prova sinonímia.'};
}
