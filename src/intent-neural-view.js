import {mountStudy} from './study-view.js';
import {mountDeep,readDeep} from './intent-deep-view.js';
import {safeDeepPrediction} from './intent-deep.js';
import {routeIntent} from './intent-v2.js';
import {mountExpanded,readExpanded} from './intent-v2-view.js';
import {LABELS,TRAIN,HOLDOUT} from './intent-data.js';
import {INTENT_KEY,PARAMETERS,emptyState,validateIntentState,addExample,predictIntent,evaluateIntent,guardedIntent} from './intent-neural.js';
export function mountIntentNeural(){
 const $=id=>document.getElementById(id),out=$('intent-result');let worker=null,timer=null;
 function load(){try{return validateIntentState(JSON.parse(localStorage.getItem(INTENT_KEY)||'null'));}catch{return emptyState();}}
 function store(s){localStorage.setItem(INTENT_KEY,JSON.stringify(validateIntentState(s)));render();}
 function render(){const s=load();$('intent-status').textContent=PARAMETERS+' parâmetros · '+TRAIN.length+' exemplos-base · '+s.examples.length+' ensinados · '+(s.weights?'rede treinada':'rede não treinada');const root=$('intent-examples');root.replaceChildren();s.examples.forEach((e,i)=>{const p=document.createElement('p');p.textContent=e.text+' → '+e.label+' ';const b=document.createElement('button');b.textContent='Excluir';b.onclick=()=>{if(worker||!confirm('Excluir exemplo e invalidar pesos?'))return;try{const a=load();a.examples.splice(i,1);a.weights=null;store(a);out.textContent='Exemplo excluído. Treine novamente.';}catch(err){out.textContent=err.message;}};p.append(b);root.append(p);});}
 function finish(){clearTimeout(timer);timer=null;worker?.terminate();worker=null;$('intent-train').disabled=false;$('intent-stop').disabled=true;$('intent-add').disabled=false;$('intent-reset').disabled=false;}
 for(const label of LABELS){const o=document.createElement('option');o.value=label;o.textContent=({convert:'Converter',text:'Extrair texto',audit:'Auditar código',duplicates:'Duplicatas',inventory:'Inventário',analyze:'Analisar',scenes:'Cenas',unknown:'Desconhecido'})[label];$('intent-label').append(o);}
 $('intent-add').onclick=()=>{if(worker)return;try{const s=load(),examples=addExample(s.examples,$('intent-input').value,$('intent-label').value);if(!confirm('Salvar este exemplo localmente e invalidar os pesos anteriores?'))return;store({...s,examples,weights:null});out.textContent='Exemplo salvo. Treine novamente para incorporar a correção.';}catch(e){out.textContent=e.message;}};
 $('intent-train').onclick=()=>{if(worker)return;try{worker=new Worker(new URL('./intent-worker.js',import.meta.url),{type:'module'});$('intent-train').disabled=true;$('intent-stop').disabled=false;$('intent-add').disabled=true;$('intent-reset').disabled=true;out.textContent='Treinando localmente em Worker…';worker.onmessage=e=>{try{if(!e.data.ok)throw Error(e.data.error);store(e.data.state);out.textContent=JSON.stringify({perda:e.data.loss,treino:e.data.trainCount,epocas:e.data.epochs,teste:e.data.metrics},null,2);}catch(err){out.textContent=err.message;}finally{finish();}};worker.onerror=e=>{out.textContent='Falha no Worker: '+e.message;finish();};timer=setTimeout(()=>{out.textContent='Treinamento excedeu 60 segundos; pesos anteriores mantidos.';finish();},60000);worker.postMessage({examples:load().examples});}catch(e){out.textContent=e.message;finish();}};
 $('intent-stop').onclick=()=>{if(worker){finish();out.textContent='Treinamento cancelado; pesos anteriores mantidos.';}};
 $('intent-test').onclick=()=>{try{const s=load();if(!s.weights)throw Error('Treine a rede primeiro');out.textContent=JSON.stringify({previsao:predictIntent(s,$('intent-input').value),roteamento:guardedIntent($('intent-input').value,s)},null,2);}catch(e){out.textContent=e.message;}};
 $('intent-evaluate').onclick=()=>{try{const s=load();if(!s.weights)throw Error('Treine a rede primeiro');out.textContent=JSON.stringify(evaluateIntent(s),null,2);}catch(e){out.textContent=e.message;}};
 $('intent-reset').onclick=()=>{if(!worker&&confirm('Apagar exemplos e pesos locais?'))try{localStorage.removeItem(INTENT_KEY);render();out.textContent='Rede reiniciada.';}catch(e){out.textContent=e.message;}};
 render();mountExpanded();mountDeep();mountStudy();
 return {resolve(command){const b=readDeep();return routeIntent(command,load(),readExpanded(),{experimentalPredict:b.enabled?text=>safeDeepPrediction(b.model,text):null});}};
}
