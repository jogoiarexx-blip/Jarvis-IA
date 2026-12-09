import {normalize,infer,explain} from './core.js';
const $=id=>document.getElementById(id), key='jarvis-memory-v1';
let data={facts:[],rules:[]};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.facts)&&Array.isArray(saved.rules))data=saved;}catch{}
function render(){ $('memory').textContent=JSON.stringify(data,null,2); }
function save(){try{localStorage.setItem(key,JSON.stringify(data));$('result').textContent='Conhecimento registrado.';}catch{$('result').textContent='Memória temporária: não foi possível salvar no navegador.';}render();}
$('teach').onsubmit=e=>{e.preventDefault();const f=normalize($('fact').value);if(f&&!data.facts.includes(f)){data.facts.push(f);save();}e.target.reset();};
$('rules').onsubmit=e=>{e.preventDefault();const premises=$('premises').value.split(',').map(normalize).filter(Boolean),conclusion=normalize($('conclusion').value);if(premises.length&&conclusion){data.rules.push({premises,conclusion});save();}e.target.reset();};
$('ask').onsubmit=e=>{e.preventDefault();$('result').textContent=explain(infer(data.facts,data.rules),$('goal').value);};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='jarvis-memory.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};render();
