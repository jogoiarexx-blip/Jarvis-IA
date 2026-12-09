import {audit,correction,critique} from './audit.js';
export function mountAudit(getData,commit){
 const $=id=>document.getElementById(id),out=$('audit-result'),key='jarvis-corrections-v1';let history=[];
 try{const h=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(h))history=h.slice(-100);}catch{}
 function show(){ $('audit-history').textContent=history.map(r=>JSON.stringify(r)).join('\n');}
 $('audit-check').onclick=()=>{try{const g=$('audit-goal').value,a=audit(getData(),g);out.textContent=critique(getData(),g)+'\nContradições na base: '+JSON.stringify(a.conflicts);}catch(e){out.textContent=e.message;}};
 $('audit-fix').onclick=()=>{try{const d=getData(),old=$('audit-old').value,next=$('audit-new').value,c=correction(d,old,next);const before=audit(d,old),after=audit(c,old);if(!confirm('Substituir fato '+old+' por '+next+'? Contradições: '+before.conflicts.length+' → '+after.conflicts.length))return;commit(c);history=[...history,{old,next,before:before.conflicts.length,after:after.conflicts.length,at:new Date().toISOString()}].slice(-100);out.textContent='Correção aplicada; contradições restantes: '+after.conflicts.length;try{localStorage.setItem(key,JSON.stringify(history));}catch{out.textContent+='; histórico não persistido.';}show();}catch(e){out.textContent=e.message;}};
 show();
}
