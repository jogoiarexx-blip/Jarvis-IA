const sigmoid=x=>1/(1+Math.exp(-x));
export class NeuralNetwork{
 constructor(seed=42){
 let s=seed>>>0;const random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296*2-1;};
 this.w=Array.from({length:4},()=>[random(),random()]);this.b=Array(4).fill(0);this.v=Array.from({length:4},random);this.c=0;
 }
 forward(x){if(!Array.isArray(x)||x.length!==2||x.some(v=>!Number.isFinite(v)||v<0||v>1))throw Error('Use duas entradas entre 0 e 1.');const h=this.w.map((w,i)=>sigmoid(w[0]*x[0]+w[1]*x[1]+this.b[i]));return {h,y:sigmoid(h.reduce((s,v,i)=>s+v*this.v[i],this.c))};}
 predict(x){return this.forward(x).y;}
 train(rows,epochs=100,rate=0.8){
 if(!Array.isArray(rows)||!rows.length||rows.length>1000||!Number.isInteger(epochs)||epochs<1||epochs>10000||!Number.isFinite(rate)||rate<=0||rate>1)throw Error('Parâmetros inválidos.');
 for(const r of rows){if(!Array.isArray(r?.x)||r.x.length!==2||r.x.some(v=>!Number.isFinite(v)||v<0||v>1))throw Error('Use duas entradas entre 0 e 1.');if(!Number.isFinite(r.y)||r.y<0||r.y>1)throw Error('Alvo inválido.');}
 const h=new Float64Array(4),dh=new Float64Array(4);
 for(let e=0;e<epochs;e++)for(const {x,y} of rows){let sum=this.c;for(let i=0;i<4;i++){h[i]=sigmoid(this.w[i][0]*x[0]+this.w[i][1]*x[1]+this.b[i]);sum+=h[i]*this.v[i];}const prediction=sigmoid(sum),d=(prediction-y)*prediction*(1-prediction);for(let i=0;i<4;i++)dh[i]=d*this.v[i]*h[i]*(1-h[i]);for(let i=0;i<4;i++){this.v[i]-=rate*d*h[i];this.b[i]-=rate*dh[i];for(let j=0;j<2;j++)this.w[i][j]-=rate*dh[i]*x[j];}this.c-=rate*d;}
 return this.loss(rows);
 }
 loss(rows){return rows.reduce((s,r)=>s+(this.predict(r.x)-r.y)**2,0)/rows.length;}
 snapshot(){return JSON.parse(JSON.stringify({w:this.w,b:this.b,v:this.v,c:this.c}));}
 static restore(p){const valid=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite);if(!p||!Array.isArray(p.w)||p.w.length!==4||!p.w.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite))||!valid(p.b)||!valid(p.v)||!Number.isFinite(p.c))throw Error('Pesos inválidos.');const n=new NeuralNetwork();Object.assign(n,JSON.parse(JSON.stringify({w:p.w,b:p.b,v:p.v,c:p.c})));return n;}
}
export const xor=[{x:[0,0],y:0},{x:[0,1],y:1},{x:[1,0],y:1},{x:[1,1],y:0}];
