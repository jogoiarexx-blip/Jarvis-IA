import {predict,prepare} from './cognition.js';
import {loadHistory} from './experience.js';
export function mountCognition(getData){
 const $=id=>document.getElementById(id);
 $('cog-check').onclick=()=>{try{const goal=$('cog-goal').value,p=prepare(getData(),goal,loadHistory(localStorage));$('cog-result').textContent=JSON.stringify(p,null,2);}catch(e){$('cog-result').textContent=e.message;}};
 $('cog-predict').onclick=()=>{try{const raw=localStorage.getItem('jarvis-supervised-v1');if(!raw)throw Error('Treine ou importe pesos no laboratório supervisionado primeiro.');const r=predict(JSON.parse(raw),[Number($('cog-x1').value),Number($('cog-x2').value)],getData(),$('cog-goal').value);$('cog-result').textContent=JSON.stringify(r,null,2);}catch(e){$('cog-result').textContent=e.message;}};
}
