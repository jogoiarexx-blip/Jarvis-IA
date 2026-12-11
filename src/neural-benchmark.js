// CP86: paired local benchmark, same data/seed/epochs, no speed threshold.
import {trainIntent,predictIntent,createIntentPredictor,evaluateIntent,HIDDEN,OUTPUT} from './intent-neural.js';
import {TRAIN,HOLDOUT} from './intent-data.js';
import {clock} from './runtime-cache.js';
export function sampleMedian(a){if(!Array.isArray(a)||!a.length||a.some(x=>!Number.isFinite(x)||x<0))throw Error('Amostras inválidas');const s=[...a].sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:s[i-1]+(s[i]-s[i-1])/2;}
const median=sampleMedian;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function benchmarkNeural({epochs=20,queries=120,pairs=3}={}){
 if(!Number.isInteger(epochs)||epochs<1||epochs>40||!Number.isInteger(queries)||queries<16||queries>300||!Number.isInteger(pairs)||pairs<1||pairs>5)throw Error('Limites de benchmark inválidos');
 const baseline=[],optimized=[],single=[],prepared=[];let state=null;
 // Warm up both paths; do not include warmup in the recorded samples.
 trainIntent([],{epochs:2,reuseBuffers:false});trainIntent([],{epochs:2,reuseBuffers:true});
 for(let i=0;i<pairs;i++){let a,b;const run=reuse=>{const t=clock(),r=trainIntent([],{epochs,seed:37,reuseBuffers:reuse});(reuse?optimized:baseline).push(clock()-t);return r;};
 if(i%2){b=run(true);a=run(false);}else{a=run(false);b=run(true);}
 if(!same(a,b))throw Error('Regressão nos pesos, perda ou estado treinado');state=b.state;}
 const inputs=Array.from({length:queries},(_,i)=>HOLDOUT[i%HOLDOUT.length].text);
 const warm=createIntentPredictor(state);warm(inputs[0]);predictIntent(state,inputs[0]);
 for(let i=0;i<pairs;i++){let a,b;const run=reuse=>{const t=clock(),predict=reuse?createIntentPredictor(state):text=>predictIntent(state,text),r=inputs.map(predict);(reuse?prepared:single).push(clock()-t);return r;};if(i%2){b=run(true);a=run(false);}else{a=run(false);b=run(true);}if(!same(a,b))throw Error('Regressão nas previsões');}
 const compare=(a,b)=>({baselineMs:a,optimizedMs:b,baselineMedianMs:median(a),optimizedMedianMs:median(b),speedup:median(b)>0?median(a)/median(b):null});
 const evaluation=evaluateIntent(state);
 return {version:1,epochs,pairs,queries,examples:TRAIN.length,identical:true,training:compare(baseline,optimized),inference:compare(single,prepared),workspace:{baselineActivationArraysPerTraining:2*TRAIN.length*epochs,optimizedActivationArraysPerTraining:2,bytesPerPair:(HIDDEN+OUTPUT)*8},holdout:{accuracy:evaluation.accuracy,correct:evaluation.correct,total:evaluation.total},warning:'Benchmark sintético local de rede pequena; resultados variam com CPU, JIT e carga. Contagem de arrays de ativação não é medida de RAM total. Inferência preparada reutiliza snapshot apenas dentro de um lote. Não mede desempenho geral do Jarvis nem de jogos.'};
}
