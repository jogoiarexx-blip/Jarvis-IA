import {COMPONENTS,generateComponent,formatComponent} from './component-generation.js';
export function mountComponentGeneration(){
 const $=id=>document.getElementById(id),out=$('component-result');let result=null;
 for(const c of COMPONENTS){const o=document.createElement('option');o.value=c.id;o.textContent=c.label;$('component-kind').append(o);}
 function clear(){result=null;out.textContent='';$('component-code').value='';$('component-export').disabled=true;}
 function preset(){const c=COMPONENTS.find(x=>x.id===$('component-kind').value);$('component-param-label').textContent=c.parameter+' ('+c.min+'–'+c.max+')';$('component-param').min=c.min;$('component-param').max=c.max;$('component-param').value=c.initial;clear();}
 $('component-kind').onchange=preset;
 for(const id of ['component-name','component-path','component-param','component-existing'])$(id).oninput=clear;
 $('component-run').onclick=()=>{clear();try{result=generateComponent({kind:$('component-kind').value,name:$('component-name').value.trim(),path:$('component-path').value.trim(),parameter:Number($('component-param').value),existingPaths:$('component-existing').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)});out.textContent=formatComponent(result);$('component-code').value=result.code;$('component-export').disabled=false;}catch(e){out.textContent=e.message;}};
 $('component-export').onclick=()=>{if(!result)return;const u=URL.createObjectURL(new Blob([result.code],{type:'text/javascript'})),a=document.createElement('a');a.href=u;a.download=result.path.split('/').at(-1);a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 preset();return {prepare(){out.textContent='Escolha um componente, nome, caminho e parâmetro para gerar e validar.';}};
}
