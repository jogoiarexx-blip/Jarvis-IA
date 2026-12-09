export function dataset(rows){
 if(!Array.isArray(rows)||rows.length<2||rows.length>1000)throw Error('Forneça de 2 a 1000 exemplos.');
 const seen=new Map();
 for(const r of rows){if(!r||!Array.isArray(r.x)||r.x.length!==2||r.x.some(v=>!Number.isFinite(v)||v<0||v>1)||![0,1].includes(r.y))throw Error('Exemplo inválido: duas entradas entre 0 e 1 e alvo binário.');
 const key=JSON.stringify(r.x);if(seen.has(key)&&seen.get(key).y!==r.y)throw Error('Rótulos contraditórios.');seen.set(key,{x:[...r.x],y:r.y});}
 if(seen.size<2)throw Error('São necessários exemplos distintos.');return [...seen.values()];
}
export function split(rows,seed=42){
 const a=dataset(rows);let s=seed>>>0;
 for(let i=a.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}
 const n=Math.max(1,Math.floor(a.length*.2));return {train:a.slice(n),validation:a.slice(0,n)};
}
export function metrics(net,rows){
 if(!rows.length)throw Error('Sem exemplos para avaliação.');
 const predictions=rows.map(r=>({x:r.x,y:r.y,p:net.predict(r.x)}));
 return {count:rows.length,accuracy:predictions.filter(r=>Number(r.p>=.5)===r.y).length/rows.length,mse:predictions.reduce((s,r)=>s+(r.p-r.y)**2,0)/rows.length,predictions};
}
