import {prepareRepair,reviewRepair,exportRepair} from './repair-cycle.js';
export function mountRepairCycle(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='repair-panel';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Autocorreção supervisionada — revisão e regressão');add('p','Cole um arquivo JS ou JSON. O Jarvis sugere correções restritas e valida sintaxe sem executar código enviado. JSON pode ser comparado com um resultado esperado. JS exige teste funcional externo.');
 const field=(label,tag,id,value,max)=>{const l=add('label',label),n=document.createElement(tag);n.id=id;n.value=value;n.maxLength=max;if(tag==='textarea')n.rows=5;l.append(n);return n;};
 const path=field('Nome do arquivo','input','repair-path','data.json',120),source=field('Original','textarea','repair-source','{"hp":42,}',200000),expected=field('JSON esperado (opcional; somente JSON)','textarea','repair-expected','{"hp":42}',200000),log=field('Log sem segredos (opcional)','textarea','repair-log','',100000);
 const planBtn=add('button','Diagnosticar e preparar correção','repair-plan'),runBtn=add('button','Aprovar e validar tentativa','repair-run'),saveBtn=add('button','Exportar revisão e original','repair-export'),out=add('pre','','repair-result');for(const b of [planBtn,runBtn,saveBtn])b.type='button';
 let plan=null,result=null,revision=0,busy=false;
 const input=()=>({path:path.value,source:source.value,log:log.value,expectedJson:expected.value});
 const sync=()=>{planBtn.disabled=busy;runBtn.disabled=busy||!plan?.edits.length;saveBtn.disabled=busy||!result?.candidate;};
 const clear=()=>{revision++;plan=result=null;out.textContent='Prepare o diagnóstico.';sync();};clear();for(const n of [path,source,expected,log])n.addEventListener('input',clear);
 async function task(fn){if(busy)return;const version=revision;busy=true;sync();try{await fn(version);}catch(e){if(version===revision)out.textContent=e.message;}finally{busy=false;sync();}}
 planBtn.onclick=()=>task(async v=>{plan=result=null;const next=await prepareRepair(input());if(v!==revision)return;plan=next;out.textContent=JSON.stringify(next,null,2);});
 runBtn.onclick=()=>task(async v=>{if(!plan||!confirm('Validar uma tentativa na cópia, sem executar JS enviado?'))return;result=null;const next=await reviewRepair(input(),plan,{approved:true});if(v!==revision)return;result=next;out.textContent=JSON.stringify(next.report,null,2)+(next.candidate?'\nCandidata:\n'+next.candidate:'');});
 saveBtn.onclick=()=>task(async v=>{if(!result||!confirm('Exportar somente a revisão e preservar o original?'))return;const data=await exportRepair(input(),plan,result,{approved:true});if(v!==revision)return;const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download='jarvis-repair-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 const link=add('a','Laboratório de regressão real no GitHub');link.href='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/workflows/repair-lab.yml';link.target='_blank';link.rel='noopener noreferrer';
 host.after(p);return {prepare(){p.open=true;p.scrollIntoView({block:'nearest'});}};
}
