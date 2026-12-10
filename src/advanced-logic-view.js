import {logicContext,reasonAdvanced,formatLogic} from './advanced-logic.js';
export function mountAdvancedLogic(getData){
 const $=id=>document.getElementById(id),out=$('logic-result');
 function run(){try{const r=reasonAdvanced(logicContext(localStorage,getData(),$('logic-scope').value,$('logic-revision').value),$('logic-goal').value,{customRules:$('logic-rules').value,assumptions:$('logic-assumptions').value});out.textContent=formatLogic(r);$('logic-detail').textContent=JSON.stringify(r,null,2);}catch(e){out.textContent=e.message;$('logic-detail').textContent='';}}
 $('logic-run').onclick=run;
 for(const id of ['logic-scope','logic-goal','logic-revision','logic-rules','logic-assumptions'])$(id).oninput=()=>{out.textContent='';$('logic-detail').textContent='';};
 return {run};
}
