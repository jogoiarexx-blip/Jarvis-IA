import {EXAMPLE,planPrototype,generatePrototype} from './prototype-generator.js';
export function mountPrototype(){
 const $=id=>document.getElementById(id),out=$('prototype-result');let pending=null;
 function clear(){pending=null;$('prototype-generate').disabled=true;$('prototype-downloads').replaceChildren();}
 $('prototype-gdd').value=EXAMPLE;$('prototype-gdd').oninput=clear;
 $('prototype-example').onclick=()=>{$('prototype-gdd').value=EXAMPLE;clear();};
 $('prototype-plan').onclick=()=>{clear();try{const gdd=$('prototype-gdd').value,plan=planPrototype(gdd);pending={gdd,plan};out.textContent=JSON.stringify(plan,null,2);$('prototype-generate').disabled=false;}catch(e){out.textContent=e.message;}};
 $('prototype-generate').onclick=()=>{if(!pending||!confirm('Gerar arquivos locais a partir deste plano?'))return;try{const r=generatePrototype($('prototype-gdd').value,pending.plan,{approved:true}),root=$('prototype-downloads');root.replaceChildren();for(const [name,text,type] of [['index.html',r.html,'text/html'],['jarvis-prototype.json',JSON.stringify(r.manifest,null,2),'application/json'],['GDD.md',r.gdd,'text/plain']]){const b=document.createElement('button');b.textContent='Baixar '+name;b.onclick=()=>{const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};root.append(b);}out.textContent='Protótipo gerado. Baixe index.html e abra no navegador. '+r.manifest.plan.warning;}catch(e){out.textContent=e.message;}};
 return {prepareFromChat(){return 'Abri o caminho para o Criador de protótipos. Escolha gênero e requisitos no GDD estruturado, revise e gere os arquivos. Você também pode anexar o GDD TXT/MD no chat e pedir “criar protótipo”.';}};
}
