import {NeuralNetwork} from './neural.js';
import {split,metrics} from './supervised.js';
const $=id=>document.getElementById(id),out=$('sup-result'),key='jarvis-supervised-v1';
let net=new NeuralNetwork(),busy=false;
try{const raw=localStorage.getItem(key);if(raw)net=NeuralNetwork.restore(JSON.parse(raw));}catch{}
function lock(v){busy=v;for(const id of ['sup-train','sup-data','sup-epochs','sup-rate','sup-import','sup-export','sup-predict'])$(id).disabled=v;}
$('sup-train').onclick=async()=>{if(busy)return;lock(true);try{
 const {train,validation}=split(JSON.parse($('sup-data').value)),epochs=Number($('sup-epochs').value),rate=Number($('sup-rate').value);
 if(!Number.isInteger(epochs)||epochs<1||epochs>5000||!Number.isFinite(rate)||rate<=0||rate>1)throw Error('Parâmetros inválidos.');
 const candidate=new NeuralNetwork();
 for(let e=0;e<epochs;){const n=Math.min(10,epochs-e);candidate.train(train,n,rate);e+=n;out.textContent='Época '+e+'/'+epochs+' | erro treino '+candidate.loss(train).toFixed(5);await new Promise(r=>setTimeout(r,0));}
 const a=metrics(candidate,train),b=metrics(candidate,validation);net=candidate;
 out.textContent='Treino: '+a.count+' exemplos | acurácia '+(a.accuracy*100).toFixed(1)+'% | MSE '+a.mse.toFixed(5)+'\nValidação: '+b.count+' exemplos | acurácia '+(b.accuracy*100).toFixed(1)+'% | MSE '+b.mse.toFixed(5)+'\nAmostras pequenas não comprovam generalização.\n'+b.predictions.map(r=>r.x.join(', ')+' → '+r.p.toFixed(4)+' (alvo '+r.y+')').join('\n');
 try{localStorage.setItem(key,JSON.stringify(net.snapshot()));}catch{out.textContent+='\nPesos não persistidos.';}
 }catch(e){out.textContent=e.message;}finally{lock(false);}};
$('sup-predict').onclick=()=>{try{out.textContent='Previsão: '+net.predict([Number($('sup-x1').value),Number($('sup-x2').value)]).toFixed(5);}catch(e){out.textContent=e.message;}};
$('sup-export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(net.snapshot())],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='jarvis-supervised-weights.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
$('sup-import').onchange=async e=>{if(busy)return;lock(true);try{const f=e.target.files[0];if(!f)return;if(f.size>100000)throw Error('Arquivo muito grande.');const n=NeuralNetwork.restore(JSON.parse(await f.text()));localStorage.setItem(key,JSON.stringify(n.snapshot()));net=n;out.textContent='Pesos importados; desempenho não avaliado.';}catch(err){out.textContent=err.message;}finally{e.target.value='';lock(false);}};
