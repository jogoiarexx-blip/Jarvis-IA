import {CRITERIA,DEFAULT_WEIGHTS,COMPATIBILITY,compareSolutions,formatComparison} from './solution-comparison.js';
export function mountSolutionComparison(){
 const $=id=>document.getElementById(id),root=$('compare-alternatives'),out=$('compare-result'),weightRoot=$('compare-weights');let forms=[],last=null,seq=0;
 function clear(){last=null;out.textContent='';$('compare-detail').textContent='';$('compare-export').disabled=true;}
 const weights={};
 for(const c of CRITERIA){const l=document.createElement('label'),i=document.createElement('input');l.textContent=c.label+' (peso 0–10) ';i.type='number';i.min='0';i.max='10';i.step='1';i.value=String(DEFAULT_WEIGHTS[c.id]);i.oninput=clear;l.append(i);weightRoot.append(l);weights[c.id]=i;}
 function label(parent,title,el){const l=document.createElement('label');l.textContent=title+' ';l.append(el);parent.append(l);return el;}
 function select(values){const s=document.createElement('select');for(const v of values){const o=document.createElement('option');o.value=v;o.textContent=v;s.append(o);}return s;}
 function add(name=''){
 if(forms.length>=6)return;const id='a'+(++seq),box=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='Alternativa';box.append(legend);
 const n=label(box,'Nome',document.createElement('input'));n.maxLength=120;n.value=name;
 const compat=label(box,'Compatibilidade declarada',select(['desconhecida',...COMPATIBILITY.filter(v=>v!=='desconhecida')]));
 const basis=label(box,'Base das notas',select(['estimativa','teste declarado']));
 const ev=label(box,'Evidência ou justificativa',document.createElement('textarea'));ev.maxLength=1000;ev.rows=3;
 const scores={};for(const c of CRITERIA){const i=label(box,c.label+' (0–10; vazio = desconhecido)',document.createElement('input'));i.type='number';i.min='0';i.max='10';i.step='1';i.placeholder='Desconhecido';scores[c.id]=i;}
 const remove=document.createElement('button');remove.type='button';remove.textContent='Remover alternativa';remove.onclick=()=>{if(forms.length<=2)return;forms=forms.filter(f=>f.id!==id);box.remove();refreshButtons();clear();};box.append(remove);root.append(box);
 box.oninput=clear;box.onchange=clear;forms.push({id,n,compat,basis,ev,scores,remove});refreshButtons();clear();
 }
 function refreshButtons(){$('compare-add').disabled=forms.length>=6;for(const f of forms)f.remove.disabled=forms.length<=2;}
 function reset(problem=''){root.replaceChildren();forms=[];$('compare-problem').value=problem;for(const c of CRITERIA)weights[c.id].value=String(DEFAULT_WEIGHTS[c.id]);add();add();clear();}
 $('compare-add').onclick=()=>add();
 $('compare-problem').oninput=clear;
 $('compare-reset').onclick=()=>{if(confirm('Limpar a comparação atual?'))reset();};
 $('compare-example').onclick=()=>{if(!confirm('Substituir a comparação atual por alternativas de exemplo sem notas?'))return;reset('Otimizar renderização preservando qualidade');forms[0].n.value='LOD por distância';forms[1].n.value='Instancing por setor';add('Compressão de texturas');clear();};
 $('compare-run').onclick=()=>{try{const r=compareSolutions({problem:$('compare-problem').value,weights:Object.fromEntries(CRITERIA.map(c=>[c.id,weights[c.id].value===''?NaN:Number(weights[c.id].value)])),alternatives:forms.map(f=>({id:f.id,name:f.n.value,compatibility:f.compat.value,basis:f.basis.value,evidence:f.ev.value,scores:Object.fromEntries(CRITERIA.map(c=>[c.id,f.scores[c.id].validity.badInput?NaN:f.scores[c.id].value===''?null:Number(f.scores[c.id].value)]))}))});last=r;out.textContent=formatComparison(r);$('compare-detail').textContent=JSON.stringify(r,null,2);$('compare-export').disabled=false;}catch(e){clear();out.textContent=e.message;}};
 $('compare-export').onclick=()=>{if(!last)return;const u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-comparacao.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 reset();return {prepare(problem){reset(problem);}};
}
