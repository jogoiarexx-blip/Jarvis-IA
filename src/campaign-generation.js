// CP79: deterministic campaign content, connected maps and verifiable objectives.
import {createWorld3d} from './world3d-engine.js';
export function planCampaign(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>80||/[\x00-\x1f]/.test(input.title))throw Error('Título inválido');
 const spec={title:input.title.trim()};
 for(const [k,a,b] of [['stages',2,6],['difficulty',1,3],['seed',0,4294967295]]){if(!Number.isSafeInteger(input[k])||input[k]<a||input[k]>b)throw Error('Parâmetro inválido: '+k);spec[k]=input[k];}
 return {version:1,spec,features:['Mapas conectados por fase','Objetivos principais de coleta e extração','Missão secundária de recuperação','Recompensas e desbloqueio sequencial'],limits:'Campanha parametrizada de exploração; prévia tática 2D, dados de mapas reutilizáveis. Não implementa livremente qualquer GDD nem integra automaticamente ao GameForge.'};
}
const cellOf=(p,cell)=>({x:Math.floor(p.x/cell),z:Math.floor(p.z/cell)});
const key=p=>p.x+','+p.z;
export function reachable(grid,start){
 const q=[{...start,distance:0}],seen=new Set([key(start)]);
 for(let i=0;i<q.length;i++){const {x,z,distance}=q[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const p={x:x+dx,z:z+dz};if(grid[p.z]?.[p.x]===0&&!seen.has(key(p))){seen.add(key(p));q.push({...p,distance:distance+1});}}}return q;
}
export function generateCampaign(input,expected,approved){
 if(approved!==true)throw Error('Aprovação necessária');const plan=planCampaign(input);if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano mudou; revise novamente');
 const {spec}=plan,stages=[];
 for(let i=0;i<spec.stages;i++){
 const level=Math.min(4,spec.difficulty-1+i),size=9+2*level,crystals=2+level,seed=(spec.seed+Math.imul(i,2654435761))>>>0;
 const world=createWorld3d({size,crystals,seed}).state,grid=world.grid,start=cellOf(world.player,world.cell),exit=cellOf(world.exit,world.cell),targets=world.crystals.map(c=>cellOf(c,world.cell)),walk=reachable(grid,start);
 const occupied=new Set([start,exit,...targets].map(key));const options=walk.filter(p=>!occupied.has(key(p))).sort((a,b)=>b.distance-a.distance||a.z-b.z||a.x-b.x);
 if(!options.length||walk.length!==grid.flat().filter(v=>v===0).length||[exit,...targets].some(p=>!walk.some(c=>key(c)===key(p))))throw Error('Mapa inválido ou objetivo inacessível');
 const side={x:options[0].x,z:options[0].z},id='F'+(i+1),required=id+'-principal',bonus=id+'-extra';
 stages.push({id,name:'Setor '+String(i+1).padStart(2,'0'),seed,size,cellSize:world.cell,difficulty:level+1,grid,start,exit,targets,side,requires:i?['F'+i+'-principal']:[],missions:[{id:required,type:'principal',required:true,objective:'Coletar '+crystals+' cristais e alcançar a extração',reward:100*(i+1),dependsOn:i?['F'+i+'-principal']:[]},{id:bonus,type:'secundária',required:false,objective:'Recuperar suprimento opcional antes da extração',reward:40*(i+1),dependsOn:i?['F'+i+'-principal']:[]}],validation:{walkable:walk.length,reachable:true,exitDistance:walk.find(p=>key(p)===key(exit)).distance}});
 }
 return {format:'jarvis-campaign',version:1,plan,stages,warning:'Conectividade em grade verificada; qualidade de gameplay, balanceamento e compatibilidade com outros motores exigem testes.'};
}
export function createCampaignSession(campaign){
 const state={stage:0,position:{...campaign.stages[0].start},collected:[],completed:[],score:0,status:'playing',steps:0};
 function stage(){return campaign.stages[state.stage];}
 function reward(m){if(state.completed.includes(m.id))return;state.completed.push(m.id);state.score+=m.reward;}
 function move(dx,dz){if(state.status!=='playing'||!Number.isInteger(dx)||!Number.isInteger(dz)||Math.abs(dx)+Math.abs(dz)!==1)return false;const s=stage(),p={x:state.position.x+dx,z:state.position.z+dz};if(s.grid[p.z]?.[p.x]!==0)return false;
 state.position=p;state.steps++;
 const i=s.targets.findIndex(t=>key(t)===key(p));if(i>=0&&!state.collected.includes(i))state.collected.push(i);
 if(key(p)===key(s.side))reward(s.missions[1]);
 if(key(p)===key(s.exit)&&state.collected.length===s.targets.length){reward(s.missions[0]);state.status=state.stage===campaign.stages.length-1?'won':'next';}return true;}
 function advance(){if(state.status!=='next')return false;const next=campaign.stages[state.stage+1];if(!next.requires.every(id=>state.completed.includes(id)))return false;state.stage++;state.position={...next.start};state.collected=[];state.status='playing';return true;}
 return {state,stage,move,advance};
}
export function formatCampaign(c){return [c.plan.spec.title+' — '+c.stages.length+' fases',...c.stages.map(s=>s.name+' | '+s.size+'×'+s.size+' | Dificuldade '+s.difficulty+' | '+s.targets.length+' cristais | '+s.validation.walkable+' células acessíveis'),c.warning].join('\n');}
