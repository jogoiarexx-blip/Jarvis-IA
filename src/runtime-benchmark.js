import {clock,singleMemo} from './runtime-cache.js';
import {buildMultimodalIndex,retrieveMultimodal} from './multimodal-memory.js';
import {TRAIN} from './intent-data.js';
import {trainIntent,evaluateIntent,predictIntent} from './intent-neural.js';
export function benchmarkRuntime({observations=100,queries=20,neural=true}={}){
 if(!Number.isInteger(observations)||observations<1||observations>120||!Number.isInteger(queries)||queries<1||queries>30)throw Error('Limite de benchmark');
 const data=Array.from({length:observations},(_,i)=>({id:'bench-'+i,source:'asset-'+i+'.glb',title:'Modelo '+i,modality:i%2?'modelo 3D':'imagem',extractor:'manual',text:'carro textura geometria material iluminação triângulos '.repeat(18)+'setor '+i,tags:['carro','asset'],at:'2026-12-09T00:00:00.000Z'}));
 const pairs=[['carro','veiculo']],query=i=>'carro textura setor '+i%observations;
 const a=clock();let reference=[];for(let i=0;i<queries;i++)reference.push(retrieveMultimodal(buildMultimodalIndex(data,pairs),query(i)).map(x=>x.observation.id));const cold=clock()-a;
 const memo=singleMemo(buildMultimodalIndex),b=clock();let cached=[];for(let i=0;i<queries;i++)cached.push(retrieveMultimodal(memo.get('fixture',data,pairs),query(i)).map(x=>x.observation.id));const warm=clock()-b;
 if(JSON.stringify(reference)!==JSON.stringify(cached))throw Error('Regressão de busca');
 const result={observations,queries,rebuildMs:cold,cachedMs:warm,ratio:warm>0?cold/warm:null,identical:true,cache:memo.stats()};
 if(neural){const t=clock(),trained=trainIntent(),trainMs=clock()-t,evalResult=evaluateIntent(trained.state),p=clock();for(let i=0;i<100;i++)predictIntent(trained.state,TRAIN[i%TRAIN.length].text);result.neural={trainMs,predictionMeanMs:(clock()-p)/100,accuracy:evalResult.accuracy,examples:evalResult.total,parameters:trained.state.weights.length};}
 return result;
}
