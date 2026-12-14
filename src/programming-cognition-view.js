import {reasonProgramming,formatProgrammingReason,programmingEvaluation} from './programming-cognition.js';
import {readTechnicalMemory} from './technical-experience.js';
export function mountProgrammingCognition(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='cognition-panel';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Raciocínio técnico — intenção, conhecimento e experiência');add('p','Classificador neural de seis categorias e análise supervisionada. Nenhuma execução ou alteração automática. O resultado é um rascunho, não uma prova.');
 const label=add('label','Pedido de programação'),input=document.createElement('textarea');input.id='cognition-input';input.rows=5;input.maxLength=12000;label.append(input);
 const run=add('button','Analisar e recuperar evidências','cognition-run'),evaluate=add('button','Avaliar classificador','cognition-evaluate'),out=add('pre','','cognition-result');run.type=evaluate.type='button';
 const analyze=()=>{try{const report=reasonProgramming(input.value,readTechnicalMemory(localStorage));out.textContent=formatProgrammingReason(report)+'\n\nRelatório detalhado:\n'+JSON.stringify(report,null,2);return report;}catch(e){out.textContent=e.message;return null;}};
 run.onclick=analyze;evaluate.onclick=()=>{const m=programmingEvaluation();out.textContent='Avaliação neural em frases reservadas:\n'+JSON.stringify(m,null,2);};
 input.oninput=()=>{out.textContent='Pedido alterado; analise novamente.';};
 host.after(p);return {prepare(text){p.open=true;p.scrollIntoView({block:'nearest'});if(text){input.value=text;return analyze();}return null;}};
}
