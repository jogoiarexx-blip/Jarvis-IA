import {planJavaGame,generateJavaGame,zipJavaGame} from './java-game-generator.js';
export function mountJavaGame(){
 const host=document.getElementById('local-generation'),el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const panel=el('details');panel.className='chat-library';panel.id='java-game-panel';
 const summary=el('summary','Criador de jogos Java (desktop)');
 const help=el('p','Gere fontes Java2D para JDK 21, sem dependências externas. Escolha um gênero, revise e exporte ZIP. O ZIP inclui script de build Windows. A compilação ocorre no PC ou GitHub Actions, não no navegador.');
 const title=el('input');title.id='java-game-title';title.maxLength=64;title.value='Aurora Java';
 const genre=el('select');genre.id='java-game-genre';
 for(const [v,n] of [['exploracao','Exploração'],['sobrevivencia','Sobrevivência'],['corrida','Corrida'],['plataforma','Plataforma']]){const o=el('option',n);o.value=v;genre.append(o);}
 const goal=el('input');goal.type='number';goal.id='java-game-goal';goal.value=6;
 const difficulty=el('input');difficulty.type='number';difficulty.id='java-game-difficulty';difficulty.min=1;difficulty.max=5;difficulty.value=2;
 const seed=el('input');seed.type='number';seed.id='java-game-seed';seed.min=0;seed.max=4294967295;seed.value=42;
 const label=(t,n)=>{const l=el('label',t);l.append(n);return l;};
 const plan=el('button','Preparar plano'),gen=el('button','Gerar projeto'),download=el('button','Baixar ZIP Java'),out=el('pre');
 plan.id='java-game-plan';gen.id='java-game-generate';download.id='java-game-download';out.id='java-game-result';out.setAttribute('aria-live','polite');
 plan.type=gen.type=download.type='button';let pending=null,result=null;
 const clear=()=>{pending=result=null;gen.disabled=download.disabled=true;out.textContent='Revise os parâmetros e prepare o plano.';};
 const limits=()=>{const [min,max,def]=({exploracao:[1,24,6],sobrevivencia:[5,120,20],corrida:[20,120,60],plataforma:[1,1,1]})[genre.value];goal.min=min;goal.max=max;goal.value=def;clear();};
 const req=()=>({title:title.value,genre:genre.value,goal:goal.valueAsNumber,difficulty:difficulty.valueAsNumber,seed:seed.valueAsNumber});
 for(const n of [title,goal,difficulty,seed])n.oninput=clear;genre.onchange=limits;limits();
 plan.onclick=()=>{clear();try{pending=planJavaGame(req());out.textContent=JSON.stringify(pending,null,2);gen.disabled=false;}catch(e){out.textContent=e.message;}};
 gen.onclick=()=>{if(!pending||!confirm('Gerar projeto Java a partir do plano revisado? Nenhum código será executado.'))return;try{result=generateJavaGame(req(),pending,true);out.textContent='Projeto Java gerado: '+Object.keys(result.files).length+' arquivos. Código-fonte, testes e script build-windows.ps1. Compile no Windows com JDK 21 e WiX, ou use o workflow do GitHub. Nenhum EXE criado no navegador.';download.disabled=false;}catch(e){out.textContent=e.message;}};
 download.onclick=()=>{if(!result)return;try{const u=URL.createObjectURL(zipJavaGame(result)),a=el('a');a.href=u;a.download='jarvis-java-game.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}catch(e){out.textContent=e.message;}};
 const actions=el('a','Abrir compilação Windows no GitHub Actions');actions.href='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/workflows/java-windows.yml';actions.target='_blank';actions.rel='noopener noreferrer';
 const guide=el('p','No GitHub, selecione Run workflow (requer permissão), escolha o gênero e repita os parâmetros do projeto. Após sucesso, baixe o artefato jarvis-java-windows-x64. O ZIP local também contém script para seu PC. Nenhum token é solicitado.');
 const specCopy=el('button','Copiar configuração do build');specCopy.type='button';specCopy.id='java-game-copy-build';specCopy.disabled=true;
 specCopy.onclick=async()=>{if(!result)return;try{await navigator.clipboard.writeText(JSON.stringify(result.plan.spec,null,2));out.textContent='Configuração copiada. Informe esses valores manualmente no workflow.';}catch{out.textContent=JSON.stringify(result.plan.spec,null,2);}};
 for(const n of [title,goal,difficulty,seed])n.addEventListener('input',()=>{specCopy.disabled=true;});genre.addEventListener('change',()=>{specCopy.disabled=true;});plan.addEventListener('click',()=>{specCopy.disabled=true;});gen.addEventListener('click',()=>{specCopy.disabled=!result;});
 panel.append(summary,help,actions,guide,specCopy,label('Título',title),label('Gênero',genre),label('Objetivo (itens, segundos ou distância)',goal),label('Dificuldade',difficulty),label('Semente',seed),plan,gen,download,out);host.after(panel);
 return {prepare(){panel.open=true;panel.scrollIntoView({block:'nearest'});}};
}
