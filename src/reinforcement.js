export const size=5,start=0,goal=24,walls=[6,11,16],traps=[8,18];
export function step(s,a){
 if(!Number.isInteger(s)||s<0||s>=25||walls.includes(s)||!Number.isInteger(a)||a<0||a>3)throw Error('Estado ou ação inválida.');
 if(s===goal||traps.includes(s))return {state:s,reward:0,done:true};
 const x=s%5,y=Math.floor(s/5),dx=[0,1,0,-1][a],dy=[-1,0,1,0][a],nx=x+dx,ny=y+dy,n=ny*5+nx;
 if(nx<0||nx>=5||ny<0||ny>=5||walls.includes(n))return {state:s,reward:-3,done:false};
 return {state:n,reward:n===goal?20:traps.includes(n)?-20:-1,done:n===goal||traps.includes(n)};
}
export class Agent{
 constructor(seed=42){this.q=Array.from({length:25},()=>[0,0,0,0]);this.seed=seed>>>0;this.episodes=0;}
 random(){this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;return this.seed/4294967296;}
 greedy(s){return this.q[s].indexOf(Math.max(...this.q[s]));}
 episode(epsilon=.2,learn=true){
 let s=start,reward=0,path=[s];
 for(let i=0;i<100;i++){
 const a=learn&&this.random()<epsilon?Math.floor(this.random()*4):this.greedy(s),t=step(s,a);
 if(learn)this.q[s][a]+=.2*(t.reward+(t.done?0:.95*Math.max(...this.q[t.state]))-this.q[s][a]);
 reward+=t.reward;s=t.state;path.push(s);
 if(t.done){if(learn)this.episodes++;return {success:s===goal,reward,path};}
 }
 if(learn)this.episodes++;return {success:false,reward,path};
 }
 train(n){if(!Number.isInteger(n)||n<1||n>10000)throw Error('Número de episódios inválido.');let wins=0,total=0;for(let i=0;i<n;i++){const r=this.episode(Math.max(.05,.8*Math.exp(-this.episodes/300)));wins+=Number(r.success);total+=r.reward;}return {wins,n,mean:total/n};}
 snapshot(){return {q:this.q.map(r=>[...r]),seed:this.seed,episodes:this.episodes};}
 static restore(p){if(!p||!Array.isArray(p.q)||p.q.length!==25||!p.q.every(r=>Array.isArray(r)&&r.length===4&&r.every(v=>Number.isFinite(v)&&Math.abs(v)<=1000))||!Number.isSafeInteger(p.episodes)||p.episodes<0||!Number.isInteger(p.seed)||p.seed<0||p.seed>4294967295)throw Error('Memória Q inválida.');const a=new Agent(p.seed);a.q=p.q.map(r=>[...r]);a.episodes=p.episodes;return a;}
}
