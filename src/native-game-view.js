import {planNativeGame,generateNativeGame,zipNativeGame} from './native-game-generator.js';
export function mountNativeGame(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.className='chat-library';p.id='native-game-panel';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Criador de jogos C++ nativos');add('p','Protótipo Win32/GDI sem JVM ou Chromium. Gere fontes e compile no Windows; Linux tem testes headless.');
 const field=(label,tag,id,value)=>{const l=add('label',label),n=document.createElement(tag);n.id=id;if(value!=null)n.value=value;l.append(n);return n;};
 const title=field('Título','input','native-title','Aurora Native');title.maxLength=64;
 const genre=field('Gênero','select','native-genre');for(const [v,t] of [['coleta','Coleta'],['sobrevivencia','Sobrevivência']]){const o=document.createElement('option');o.value=v;o.textContent=t;genre.append(o);}
 const goal=field('Objetivo','input','native-goal','8'),difficulty=field('Dificuldade','input','native-difficulty','2'),seed=field('Semente','input','native-seed','42');
 for(const n of [goal,difficulty,seed])n.type='number';
 const plan=add('button','Preparar plano','native-plan'),generate=add('button','Gerar projeto','native-generate'),download=add('button','Baixar ZIP C++','native-download'),out=add('pre','','native-result');
 for(const n of [plan,generate,download])n.type='button';
 let pending=null,result=null;
 const clear=()=>{pending=result=null;generate.disabled=download.disabled=true;out.textContent='Prepare o plano.';};
 const req=()=>({title:title.value,genre:genre.value,goal:goal.valueAsNumber,difficulty:difficulty.valueAsNumber,seed:seed.valueAsNumber});
 for(const n of [title,goal,difficulty,seed])n.oninput=clear;genre.onchange=()=>{goal.value=genre.value==='coleta'?8:20;clear();};clear();
 plan.onclick=()=>{clear();try{pending=planNativeGame(req());out.textContent=JSON.stringify(pending,null,2);generate.disabled=false;}catch(e){out.textContent=e.message;}};
 generate.onclick=()=>{if(!pending||!confirm('Gerar fontes C++ do plano revisado?'))return;try{result=generateNativeGame(req(),pending,true);download.disabled=false;out.textContent='Projeto C++ gerado: 7 arquivos. Compile conforme README; nenhum EXE criado no navegador.';}catch(e){out.textContent=e.message;}};
 download.onclick=()=>{if(!result)return;const a=document.createElement('a'),u=URL.createObjectURL(zipNativeGame(result));a.href=u;a.download='jarvis-native-game.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 const a=add('a','Compilar no GitHub Actions');a.href='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/workflows/native-windows.yml';a.target='_blank';a.rel='noopener noreferrer';
 add('p','Run workflow requer permissão. Repita os parâmetros do plano. Baixe o artefato Windows após sucesso. Sem compilação ARM neste CP.');
 host.after(p);return {prepare(){p.open=true;p.scrollIntoView({block:'nearest'});}};
}
