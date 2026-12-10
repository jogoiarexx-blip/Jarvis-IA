import {mountForgePatch} from './forge-patch-view.js';
import {decodeForge,inspectForge,memoryDraft} from './gameforge-bridge.js';
import {PROJECT_KEY,emptyProjects,validateProjects,recordProject} from './project-memory.js';
export function mountGameForgeBridge(){
 mountForgePatch();
 const $=id=>document.getElementById(id),out=$('forge-result');let report=null,busy=false;
 function reset(){report=null;$('forge-export').disabled=$('forge-save').disabled=true;}
 $('forge-file').onchange=()=>{if(!busy)reset();};
 $('forge-read').onclick=async()=>{if(busy)return;reset();busy=true;$('forge-read').disabled=$('forge-file').disabled=true;try{const f=$('forge-file').files[0];if(!f||f.size>20000000)throw Error('Selecione backup .gameforge.json de até 20 MB');report=inspectForge(decodeForge(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())));out.textContent=JSON.stringify(report,null,2).slice(0,180000);$('forge-export').disabled=$('forge-save').disabled=false;}catch(e){out.textContent=e.message;}finally{busy=false;$('forge-read').disabled=$('forge-file').disabled=false;}};
 $('forge-export').onclick=()=>{if(!report||busy)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-gameforge-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 $('forge-save').onclick=()=>{if(!report||busy)return;try{const s=validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects()))),p=s.projects.find(x=>x.id===s.active);if(!p)throw Error('Selecione projeto ativo na Memória de projetos');const d=memoryDraft(report);if(!confirm('Registrar observação do backup "'+report.project.name+'" no projeto ativo "'+p.name+'"? Confira correspondência e revisão.\n'+d.claim))return;localStorage.setItem(PROJECT_KEY,JSON.stringify(recordProject(s,p.id,{...d,id:crypto.randomUUID(),at:new Date().toISOString(),supersedes:null},true)));out.textContent='Resumo registrado como observação.';}catch(e){out.textContent=e.message;}};
 return {prepareFromChat(){return 'Abra Integração GameForge e selecione o backup .gameforge.json exportado pelo Studio. O relatório é somente leitura.';}};
}
