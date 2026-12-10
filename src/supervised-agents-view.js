import {planSupervision,runSupervision,formatSupervision} from './supervised-agents.js';
import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
import {readLessons} from './lessons.js';
import {inspectInput} from './tool-router.js';
export function mountSupervision(){
 const $=id=>document.getElementById(id),out=$('supervise-result');let pending=null,result=null,busy=false,controller=null;
 const load=()=>validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));
 const request=()=>({mission:$('supervise-mission').value,goal:$('supervise-goal').value,revision:$('supervise-revision').value,budget:Number($('supervise-budget').value),symptom:$('supervise-symptom').value});
 const inputs=['supervise-mission','supervise-goal','supervise-revision','supervise-budget','supervise-symptom','supervise-file'];
 function lock(v){busy=v;for(const id of [...inputs,'supervise-plan'])$(id).disabled=v;$('supervise-run').disabled=v||!pending;$('supervise-stop').disabled=!v||!controller;$('supervise-export').disabled=v||!result;}
 function invalidate(){pending=null;result=null;out.textContent='';$('supervise-detail').textContent='';lock(false);}
 for(const id of inputs)$(id).oninput=()=>{if(!busy)invalidate();};
 $('supervise-plan').onclick=async()=>{if(busy)return;invalidate();lock(true);try{const state=load(),lessons=readLessons(localStorage),req=request(),file=$('supervise-file').files[0]||null;if(req.mission==='reason'&&file)throw Error('Remova o arquivo para missão de raciocínio');const plan=planSupervision(state,lessons,req,file?await inspectInput(file):null);pending={state,lessons,req,file,plan};out.textContent='Plano preparado para revisão. '+plan.warning;$('supervise-detail').textContent=JSON.stringify(plan,null,2);}catch(e){out.textContent=e.message;}finally{lock(false);}};
 $('supervise-run').onclick=async()=>{if(busy||!pending||!confirm('Autorizar somente as etapas locais de análise do plano revisado?'))return;const p=pending;controller=new AbortController();lock(true);try{const current=()=>JSON.stringify(load())===JSON.stringify(p.state)&&JSON.stringify(readLessons(localStorage))===JSON.stringify(p.lessons);if(!current())throw Error('Memória mudou; revise novamente');result=await runSupervision(p.state,p.lessons,p.req,p.file,{expected:p.plan,approved:true,signal:controller.signal,isCurrent:current,onProgress:x=>{out.textContent=x.attempted+'/'+x.total+' — '+x.stage+(x.agent?' | '+x.agent.role:'');}});out.textContent=formatSupervision(result);$('supervise-detail').textContent=JSON.stringify(result,null,2).slice(0,180000);}catch(e){out.textContent=e.message;}finally{controller=null;pending=null;lock(false);}};
 $('supervise-stop').onclick=()=>controller?.abort();
 $('supervise-export').onclick=()=>{if(busy||!result)return;const u=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-supervisao.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 invalidate();return {prepare(goal){if(busy)return;invalidate();$('supervise-goal').value=goal;}};
}
