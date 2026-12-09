import {NeuralNetwork,xor} from './neural.js';
const $=id=>document.getElementById(id),key='jarvis-neural-v1';
let net=new NeuralNetwork(),busy=false;
try{const raw=localStorage.getItem(key);if(raw)net=NeuralNetwork.restore(JSON.parse(raw));}catch{}
function show(){ $('neural-result').textContent='Erro médio quadrático: '+net.loss(xor).toFixed(6)+'\n'+xor.map(r=>r.x.join(', ')+' → '+net.predict(r.x).toFixed(4)+' (alvo '+r.y+')').join('\n');}
$('neural-train').onclick=async()=>{if(busy)return;busy=true;$('neural-train').disabled=$('neural-reset').disabled=true;try{for(let i=0;i<20;i++){net.train(xor,250);show();await new Promise(r=>setTimeout(r,0));}try{localStorage.setItem(key,JSON.stringify(net.snapshot()));}catch{$('neural-result').textContent+='\nPesos não persistidos.';}}finally{busy=false;$('neural-train').disabled=$('neural-reset').disabled=false;}};
$('neural-reset').onclick=()=>{if(busy||!confirm('Reiniciar pesos da rede neural?'))return;net=new NeuralNetwork();show();try{localStorage.removeItem(key);}catch{$('neural-result').textContent+='\nNão foi possível apagar pesos persistidos.';}};
show();
