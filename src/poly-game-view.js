import {planPolyGame,generatePolyGame,zipPolyGame} from './poly-game.js';
export function mountPolyGame(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='poly-panel';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Gerador Rust, C# e Python — arena 2D textual');add('p','Protótipo jogável no console, não uma engine gráfica. Escolha linguagem e parâmetros. Exporte fontes e compile externamente.');
 const field=(label,tag,id,value)=>{const l=add('label',label),n=document.createElement(tag);n.id=id;if(value!=null)n.value=value;l.append(n);return n;};
 const language=field('Linguagem','select','poly-language');for(const [v,t] of [['rust','Rust'],['csharp','C# / .NET'],['python','Python']]){const o=document.createElement('option');o.value=v;o.textContent=t;language.append(o);}
 const title=field('Título','input','poly-title','Arena Aurora');title.maxLength=64;
 const numeric=(label,id,v,min,max)=>{const n=field(label,'input',id,v);n.type='number';n.min=min;n.max=max;return n;};
 const goal=numeric('Moedas','poly-goal',4,1,6),difficulty=numeric('Dificuldade','poly-difficulty',2,1,3),seed=numeric('Semente','poly-seed',42,0,4294967295);
 const prepare=add('button','Preparar projeto','poly-plan'),save=add('button','Aprovar e baixar fontes','poly-export'),out=add('pre','','poly-result');prepare.type=save.type='button';let plan=null;
 const request=()=>({language:language.value,title:title.value,goal:Number(goal.value),difficulty:Number(difficulty.value),seed:Number(seed.value)});
 const clear=()=>{plan=null;save.disabled=true;out.textContent='Prepare e revise o plano.';};clear();for(const n of [language,title,goal,difficulty,seed]){n.addEventListener('input',clear);n.addEventListener('change',clear);}
 prepare.onclick=()=>{clear();try{plan=planPolyGame(request());out.textContent=JSON.stringify(plan,null,2);save.disabled=false;}catch(e){out.textContent=e.message;}};
 save.onclick=()=>{if(!plan||!confirm('Aprovar este protótipo textual e exportar fontes?'))return;try{const r=generatePolyGame(request(),plan,true),url=URL.createObjectURL(zipPolyGame(r)),a=document.createElement('a');a.href=url;a.download='jarvis-'+plan.spec.language+'-game.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);out.textContent='Fontes exportadas. Siga o README para compilar e testar.';}catch(e){out.textContent=e.message;}};
 const link=add('a','Build Windows externo (GitHub Actions)');link.href='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/workflows/poly-windows.yml';link.target='_blank';link.rel='noopener noreferrer';
 host.after(p);return {prepare(lang){if(lang){language.value=lang;clear();}p.open=true;p.scrollIntoView({block:'nearest'});}};
}
