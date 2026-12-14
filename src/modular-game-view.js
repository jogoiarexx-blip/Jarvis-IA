import {MODULES,planModularGame,generateModularGame,zipModularGame} from './modular-game.js';
export function mountModularGame(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='modular-panel';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Gerador de jogos modulares — Arena 2D');add('p','Combine sistemas. Dependências são incluídas automaticamente; revise o plano antes de exportar fontes e testes.');
 const field=(label,id,value,type='text',min,max)=>{const l=add('label',label),n=document.createElement('input');n.id=id;n.type=type;n.value=value;if(min!=null)n.min=min;if(max!=null)n.max=max;l.append(n);return n;};
 const title=field('Título','modular-title','Arena Modular');title.maxLength=64;
 const hp=field('Vida máxima','modular-hp','100','number',1,1000),cooldown=field('Recarga ms','modular-cooldown','500','number',100,2000),goal=field('Moedas para vencer','modular-goal','3','number',1,8);
 const checks=MODULES.map(m=>{const l=add('label',m.label+' '),n=document.createElement('input');n.type='checkbox';n.id='modular-'+m.id;n.checked=true;l.append(n);return [m.id,n];});
 const planBtn=add('button','Preparar composição','modular-plan'),exportBtn=add('button','Aprovar e baixar ZIP','modular-export'),out=add('pre','','modular-result');planBtn.type=exportBtn.type='button';let plan=null;
 const req=()=>({title:title.value,modules:checks.filter(([,n])=>n.checked).map(([id])=>id),hp:Number(hp.value),cooldown:Number(cooldown.value),goal:Number(goal.value)});
 const clear=()=>{plan=null;exportBtn.disabled=true;out.textContent='Prepare o plano.';};clear();for(const n of [title,hp,cooldown,goal,...checks.map(x=>x[1])]){n.addEventListener('input',clear);n.addEventListener('change',clear);}
 planBtn.onclick=()=>{clear();try{plan=planModularGame(req());out.textContent=JSON.stringify(plan,null,2);exportBtn.disabled=false;}catch(e){out.textContent=e.message;}};
 exportBtn.onclick=()=>{if(!plan||!confirm('Aprovar geração deste protótipo modular e seus limites?'))return;try{const r=generateModularGame(req(),plan,true),blob=zipModularGame(r),a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='jarvis-modular-game.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);out.textContent='Projeto exportado com '+Object.keys(r.files).length+' arquivos. Execute os testes e servidor indicados no README.\n'+JSON.stringify(plan,null,2);}catch(e){out.textContent=e.message;}};
 host.after(p);return {prepare(){p.open=true;p.scrollIntoView({block:'nearest'});}};
}
