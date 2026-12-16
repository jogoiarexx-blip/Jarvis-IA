import {situations} from './study-vocabulary.js';
// Independent sparse-input neural classifier. Weights start locally from a fixed seed.
// One hidden tanh layer, sampled softmax SGD. No queries, tests or conversations in the base train set.
export const WIDTH=8192,HIDDEN=112;
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const stop=new Set('a o e um os as uma uns umas eu da das de do dos na no nos nas por que como qual quais sobre pra para quando onde muito saber quero posso fazer tem acho isso me voce vc pelo pela porque pode mais entender ajuda tipo ao com em meu minha esse essa sao entre um jogo jogos oque oq na tela uma mas faz ta ficam fica está esta ja foi'.split(' '));
const replacements={vetores:'vetor',jogadores:'jogador',desistiu:'desistencia',tremendo:'treme',seguir:'seguimento',cliquei:'clique',clico:'clique',previsoes:'previsao',proprietario:'dono',comparar:'comparacao',repetir:'repetida',js:'javascript',ts:'typescript',cpp:'c++',exe:'executavel',win:'windows',treinamento:'treino',game:'jogo',games:'jogo',fps:'fps',frames:'quadro',frame:'quadro',imagem:'imagem',imagens:'imagem',pular:'salto',pulo:'salto',objetos:'objeto',camera:'camera',boneco:'personagem',grana:'dinheiro',lag:'travada',engasgo:'travada',travadinha:'travada',travando:'travada',reusar:'reutilizar',reaproveitar:'reutilizar',fotos:'foto',fotografia:'foto',cel:'celular',diminuir:'reduzir',npcs:'npc',dados:'dados'};
export function tokens(text){
 const a=fold(text).match(/c\+\+|c#|three\.js|[a-z0-9]+/g)||[];
 return [...new Set(a.filter(x=>!stop.has(x)&&x.length<48).map(x=>{
  let word=Object.hasOwn(replacements,x)?replacements[x]:x;
  if(word.length>4&&!['dados','windows','css','canvas','javascript','nodejs','three.js'].includes(word))word=word.replace(/oes$/,'ao').replace(/s$/,'');
  return Object.hasOwn(replacements,word)?replacements[word]:word;
 }).filter(x=>!stop.has(x)))].slice(0,60);
}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h&(WIDTH-1);};
function features(words){
 const counts=new Map();
 function add(key,value){const i=hash(key);counts.set(i,(counts.get(i)||0)+value);}
 for(let i=0;i<words.length;i++){
  const t=words[i],u='^'+t+'$';
  add('w:'+t,2);
  if(i)add(words[i-1]+' '+t,0.7);
  for(let j=0;j<u.length-2;j++)add(u.slice(j,j+3),0.46);
 }
 const norm=Math.hypot(...counts.values())||1;
 return [...counts].map(([i,v])=>[i*HIDDEN,v/norm]);
}
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
export function train(rows,personal=[],progress=()=>{}){
 const rand=random(6581),n=rows.length,entries=[],keys=new Set();
 const a=new Float32Array(WIDTH*HIDDEN),b=new Float32Array(n*HIDDEN);
 const h=new Float32Array(HIDDEN),delta=h.slice(),ids=new Int32Array(24),prob=new Float64Array(ids.length);
 if(n<24||n>600||personal.length>120)throw Error('Tamanho fora do intervalo de treinamento.');
 for(const array of [a,b])for(let i=0;i<array.length;i++)array[i]=(rand()-.5)*.22;
 function include(text,y,weight){
  const ts=tokens(text),key=y+':'+ts.join(' ');
  if(!ts.length||keys.has(key))return;
  keys.add(key);entries.push({x:features(ts),y,weight});
 }
 rows.forEach((r,y)=>{
  for(const s of [r.title,...r.aliases,...(situations.get(r.title)||[])])include(s,y,1);
  include(r.explanation,y,.7);
  include(r.practice,y,.5);
  include(r.example,y,.6);
  include(r.pitfalls,y,.45);
 });
 for(const e of personal){
  const id=rows.findIndex(x=>x.id===e.id&&x.title===e.title);
  if(id<0||typeof e.text!=='string'||e.text.length>200)throw Error('Exemplo pessoal inválido.');
  include(e.text,id,1.5);
 }
 function forward(x){
  h.fill(0);
  for(const [p,v] of x)for(let j=0;j<HIDDEN;j++)h[j]+=a[p+j]*v;
  for(let j=0;j<HIDDEN;j++)h[j]=Math.tanh(h[j]);
 }
 function score(id){
  let z=0;
  for(let j=0,k=id*HIDDEN;j<HIDDEN;j++)z+=h[j]*b[k+j];
  return z;
 }
 // Sample each class at most once per update without creating a subarray per draw.
 const drawn=new Uint32Array(n);
 let round=0;
 const epochs=10;
 for(let epoch=0;epoch<epochs;epoch++){
  const lr=.29-.15*epoch/epochs;
  for(let i=entries.length-1;i>0;i--){
   const j=Math.floor(rand()*(i+1));
   [entries[i],entries[j]]=[entries[j],entries[i]];
  }
  for(const {x,y,weight} of entries){
   forward(x);delta.fill(0);ids[0]=y;drawn[y]=++round;
   let peak=-Infinity;
   for(let i=0;i<ids.length;i++){
    if(i){
     let k;
     do{k=Math.floor(rand()*n);}while(drawn[k]===round);
     drawn[k]=round;
     ids[i]=k;
    }
    prob[i]=score(ids[i]);peak=Math.max(peak,prob[i]);
   }
   let sum=0;
   for(let i=0;i<ids.length;i++)sum+=prob[i]=Math.exp(prob[i]-peak);
   for(let i=0;i<ids.length;i++){
    const d=weight*lr*((i===0?1:0)-prob[i]/sum);
    for(let k=ids[i]*HIDDEN,j=0;j<HIDDEN;j++){
     delta[j]+=d*b[k+j];b[k+j]+=d*h[j];
    }
   }
   for(let j=0;j<HIDDEN;j++)delta[j]*=1-h[j]*h[j];
   for(const [p,v] of x)for(let j=0;j<HIDDEN;j++)a[p+j]+=v*delta[j];
  }
  progress(epoch+1,epochs);
 }
 return {a,b,epochs,examples:entries.length};
}
export function infer(model,ts,n){
 const h=new Float32Array(HIDDEN);
 for(const [p,v] of features(ts))for(let j=0;j<HIDDEN;j++)h[j]+=model.a[p+j]*v;
 for(let j=0;j<HIDDEN;j++)h[j]=Math.tanh(h[j]);
 return Array.from({length:n},(_,i)=>{
  let z=0;for(let j=0;j<HIDDEN;j++)z+=h[j]*model.b[i*HIDDEN+j];return z;
 });
}
