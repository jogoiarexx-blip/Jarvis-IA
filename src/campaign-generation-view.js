import {planCampaign,generateCampaign,createCampaignSession,formatCampaign} from './campaign-generation.js';
export function mountCampaign(){
 const $=id=>document.getElementById(id),out=$('campaign-result'),canvas=$('campaign-map'),ctx=canvas.getContext('2d');let pending=null,campaign=null,session=null;
 const req=()=>({title:$('campaign-title').value,stages:Number($('campaign-stages').value),difficulty:Number($('campaign-difficulty').value),seed:$('campaign-seed').value===''?NaN:Number($('campaign-seed').value)});
 function clear(){pending=campaign=session=null;$('campaign-generate').disabled=$('campaign-download').disabled=$('campaign-next').disabled=true;out.textContent='';$('campaign-hud').textContent='';ctx.clearRect(0,0,canvas.width,canvas.height);}
 function draw(){if(!session)return;const s=session.stage(),p=session.state,u=canvas.width/s.size;ctx.fillStyle='#101c26';ctx.fillRect(0,0,canvas.width,canvas.height);for(let z=0;z<s.size;z++)for(let x=0;x<s.size;x++){ctx.fillStyle=s.grid[z][x]?'#34495b':'#172d39';ctx.fillRect(x*u,z*u,u-1,u-1);}
 const marker=(p,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc((p.x+.5)*u,(p.z+.5)*u,u*.29,0,Math.PI*2);ctx.fill();};
 for(let i=0;i<s.targets.length;i++)if(!p.collected.includes(i))marker(s.targets[i],'#60d5e8');if(!p.completed.includes(s.missions[1].id))marker(s.side,'#fde68a');marker(s.exit,p.collected.length===s.targets.length?'#4ade80':'#f87171');marker(p.position,'#fff');
 $('campaign-hud').textContent=s.name+' | Cristais '+p.collected.length+'/'+s.targets.length+' | Pontos '+p.score+' | '+(p.status==='won'?'Campanha concluída':p.status==='next'?'Extração concluída': 'Explore');$('campaign-next').disabled=p.status!=='next';}
 for(const k of ['title','stages','difficulty','seed'])$('campaign-'+k).oninput=clear;
 $('campaign-plan').onclick=()=>{clear();try{pending=planCampaign(req());out.textContent=JSON.stringify(pending,null,2);$('campaign-generate').disabled=false;}catch(e){out.textContent=e.message;}};
 $('campaign-generate').onclick=()=>{if(!pending||!confirm('Gerar campanha local e prévia tática?'))return;try{campaign=generateCampaign(req(),pending,true);session=createCampaignSession(campaign);out.textContent=formatCampaign(campaign);$('campaign-download').disabled=false;draw();}catch(e){out.textContent=e.message;}};
 for(const b of document.querySelectorAll('[data-campaign-move]'))b.onclick=()=>{if(session){session.move(...b.dataset.campaignMove.split(',').map(Number));draw();}};
 $('campaign-next').onclick=()=>{if(session){session.advance();draw();}};
 $('campaign-download').onclick=()=>{if(!campaign)return;const u=URL.createObjectURL(new Blob([JSON.stringify(campaign,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-campanha.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){out.textContent='Configure as fases, dificuldade e semente; revise o plano e gere.';}};
}
