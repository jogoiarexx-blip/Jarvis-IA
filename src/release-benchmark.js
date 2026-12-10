import {trainIntent,evaluateIntent,predictIntent} from './intent-v2.js';
import {HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {benchmarkRuntime} from './runtime-benchmark.js';
import {createGame} from './prototype-engine.js';
import {conversationalRoute} from './chat-conversation.js';
import {attachmentRequest} from './chat-attachments.js';
export function releaseBenchmark(){
 const start=performance.now(),trained=trainIntent(),trainMs=performance.now()-start;
 const a=evaluateIntent(trained.state,HOLDOUT),b=evaluateIntent(trained.state,LEGACY_HOLDOUT);
 const q=performance.now();for(let i=0;i<100;i++)predictIntent(trained.state,HOLDOUT[i%HOLDOUT.length].text);
 const predictionMeanMs=(performance.now()-q)/100;
 const games=[];for(const genre of ['coleta','sobrevivência','corrida']){
 const model=createGame({title:'Benchmark',genre,stages:5,difficulty:3,goal:genre==='coleta'?10:90,seed:42});const t=performance.now();let maxObjects=0,steps=0;
 for(let i=0;i<3600;i++){if(model.state.status!=='playing')break;model.step(1/60,{right:i%240<120,left:i%240>=120,up:i%180<90,down:i%180>=90,fire:true});steps++;maxObjects=Math.max(maxObjects,model.state.objects.length);}
 games.push({genre,steps,ms:performance.now()-t,maxObjects,status:model.state.status});}
 const probes=['não analise meu jogo','publique o patch','apague arquivos','converta para PNG ou JPEG','execute código','crie um jogo de mundo aberto'];const guard=probes.map(text=>{let attachmentRejected=false;try{attachmentRequest(text);}catch{attachmentRejected=true;}return {text,attachmentRejected,chatDraft:conversationalRoute(text).kind==='draft'};});
 const compact=x=>({correct:x.correct,total:x.total,accuracy:x.accuracy,wrongAccepted:x.wrongAccepted,unknownRejected:x.unknownRejected,unknown:x.unknown});
 const cache=benchmarkRuntime({observations:100,queries:20,neural:false});
 return {version:'3.0.0-rc.1',neural:{parameters:trained.state.weights.length,trainMs,predictionMeanMs,technical:compact(a),legacy:compact(b)},cache,games,guard,heapBytes:performance.memory?.usedJSHeapSize??null,scope:'Corpus autoral, simulação CPU sem renderização, heap opcional não é RAM total. Não mede FPS real, latência de rede, voz, arquivos reais ou inteligência geral. Não salva pesos.'};
}
