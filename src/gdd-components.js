// Explicit parameter extraction, not free-form synthesis. No execution of GDD content.
import {analyzeGdd} from './gdd-understanding.js';
import {COMPONENTS,generateComponent} from './component-generation.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const specs=[
 ['health','PlayerHealth','health',/^(?:vida maxima(?: do jogador| do personagem)?|hp maximo(?: do jogador)?)\s*:\s*(\d+)(?: pontos| hp)?$/],
 ['inventory','GameInventory','inventory',/^(?:capacidade (?:total )?do inventario|inventario)\s*:\s*(?:capacidade de )?(\d+)\s*(?:itens|unidades)$/],
 ['cooldown','ActionCooldown','cooldown',/^(?:tempo de recarga|cooldown)\s*:\s*(\d+)\s*ms$/],
 ['pool','ObjectPool','pool',/^(?:capacidade do pool(?: de objetos)?|pool de objetos)\s*:\s*(\d+)\s*(?:objetos|instancias)$/],
 ['lod','GameLodSelector','lod',/^(?:distancia base (?:do|de) lod|lod)\s*:\s*(\d+)\s*(?:m|metros|unidades)$/],
 ['state','GameStateMachine','state',/^(?:limite de transicoes(?: por instancia)?|maquina de estados)\s*:\s*(\d+)\s*transicoes$/]
];
export function planGddComponents(raw,name='GDD.md'){
 const found=new Map(specs.map(([kind])=>[kind,{values:new Set(),refs:[],count:0,blocked:false}]));
 analyzeGdd(raw,{name,onRow(row){
 const s=fold(row.text.replace(/\*\*/g,'').replace(/\.$/,''));
 for(const [kind,, ,pattern] of specs){
 const m=pattern.exec(s);if(!m)continue;
 const g=found.get(kind),p=Number(m[1]);g.count++;
 if(g.refs.length<8)g.refs.push({id:row.id,line:row.line,text:row.text,section:row.section});
 if(row.flags.length||/\b(?:opcional|exemplo|rascunho|futuro|a definir|restricoes|nao implementar)\b/.test(fold(row.section)))g.blocked=true;
 const spec=COMPONENTS.find(x=>x.id===kind);
 if(!Number.isSafeInteger(p)||p<spec.min||p>spec.max)g.blocked=true;
 if(g.values.size<2)g.values.add(p);
 }
 }});
 const components=[],unresolved=[];
 for(const [kind,name,filename] of specs){
 const g=found.get(kind);if(!g.count)continue;
 if(g.blocked||g.values.size!==1){unresolved.push({kind,refs:g.refs,count:g.count,reason:'Parâmetro inválido, trecho sinalizado, contexto opcional ou valores conflitantes; exige revisão.'});continue;}
 components.push({kind,name,path:'jarvis-components/'+filename+'.mjs',parameter:[...g.values][0],refs:g.refs,count:g.count});
 }
 return {version:1,components,unresolved,warning:'Somente declarações numéricas explícitas reconhecidas. Unidades e significado devem ser revisados. Componentes separados, sem integração automática ao protótipo; demais requisitos não implementados.'};
}
export function generateGddComponents(raw,name,expected,{approved=false}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária.');
 const plan=planGddComponents(raw,name);
 if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Requisitos ou plano alterados.');
 const generated=plan.components.map(({kind,name,path,parameter})=>generateComponent({kind,name,path,parameter}));
 return {plan,generated,manifest:{version:1,format:'jarvis-gdd-components-v1',components:generated.map(({kind,name,path,parameter,contract,syntax})=>({kind,name,path,parameter,contract,syntax,refs:plan.components.find(x=>x.kind===kind).refs})),unresolved:plan.unresolved,warning:plan.warning}};
}
