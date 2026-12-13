import {prepareDevelopment,exportDevelopment,diagnoseBuildLog,forgeDevelopmentReview} from './development-engine.js';
export function mountDevelopmentEngine(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='development-panel';p.className='chat-library';
 const add=(tag,text,id)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(id)n.id=id;p.append(n);return n;};
 add('summary','Jarvis Build Engine — desenvolvimento supervisionado');
 add('p','Cole um GDD ou descreva o jogo. Escolha destino e gênero. A análise sugere tecnologia e mostra limitações; não implementa todo o GDD.');
 const field=(label,tag,id,value)=>{const l=add('label',label),n=document.createElement(tag);n.id=id;if(value!=null)n.value=value;l.append(n);return n;};
 const gdd=field('GDD','textarea','dev-gdd','# Aurora\n- Jogo 2D de coleta de itens.');
 gdd.maxLength=100000;gdd.rows=6;
 const title=field('Título do protótipo','input','dev-title','Aurora');title.maxLength=64;
 const select=(label,id,opts)=>{const n=field(label,'select',id);for(const [v,t] of opts){const o=document.createElement('option');o.value=v;o.textContent=t;n.append(o);}return n;};
 const platform=select('Plataforma','dev-platform',[['windows','Windows x64'],['web','Web'],['arm','ARM (roteiro)']]);
 const genre=select('Gênero','dev-genre',[['coleta','Coleta'],['exploracao','Exploração'],['sobrevivencia','Sobrevivência'],['corrida','Corrida'],['plataforma','Plataforma']]);
 const priority=select('Prioridade','dev-priority',[['leveza','Leveza'],['funcionalidades','Funcionalidades']]);
 const existing=field('Já existe um jogo web?','input','dev-existing');existing.type='checkbox';
 const planBtn=add('button','Analisar GDD e preparar plano','dev-plan'),exportBtn=add('button','Aprovar e exportar projeto','dev-export'),out=add('pre','','dev-result');
 const log=field('Log de compilação (texto, sem segredos)','textarea','dev-log');log.rows=5;log.maxLength=100000;
 const diagBtn=add('button','Analisar erros','dev-diagnose'),diagOut=add('pre','','dev-diagnostics');
 const backup=field('Backup GameForge v1 para revisão','input','dev-forge');backup.type='file';backup.accept='.json';
 const exchange=add('button','Exportar revisão GameForge','dev-exchange');
 for(const b of [planBtn,exportBtn,diagBtn,exchange])b.type='button';
 let plan=null,diagnosis=null,busy=false;
 const req=()=>({gdd:gdd.value,title:title.value,platform:platform.value,genre:genre.value,priority:priority.value,existingWeb:existing.checked,difficulty:2,seed:42});
 function clear(){plan=null;exportBtn.disabled=exchange.disabled=true;out.textContent='Prepare e revise o plano.';}
 for(const n of [gdd,title,platform,genre,priority,existing]){n.addEventListener('input',clear);n.addEventListener('change',clear);}
 clear();log.oninput=()=>{diagnosis=null;diagOut.textContent='Analise o log novamente.';};
 const download=(blob,name)=>{const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 planBtn.onclick=()=>{clear();try{plan=prepareDevelopment(req());out.textContent=JSON.stringify(plan,null,2);exportBtn.disabled=!plan.plan;exchange.disabled=false;}catch(e){out.textContent=e.message;}};
 exportBtn.onclick=()=>{if(!plan||!confirm('Aprovar apenas o protótipo proposto, com os requisitos pendentes indicados?'))return;try{const r=exportDevelopment(req(),plan,true);download(r.blob,r.filename);out.textContent='Projeto exportado. Build e publicação ainda exigem aprovação e execução externa.\n'+JSON.stringify(plan,null,2);}catch(e){out.textContent=e.message;}};
 diagBtn.onclick=()=>{try{diagnosis=diagnoseBuildLog(log.value);diagOut.textContent=JSON.stringify(diagnosis,null,2);}catch(e){diagnosis=null;diagOut.textContent=e.message;}};
 exchange.onclick=async()=>{if(!plan||busy||!confirm('Exportar revisão vinculada ao backup, sem aplicar alterações?'))return;const captured=plan;busy=true;exchange.disabled=true;try{const f=backup.files[0];if(!f||f.size>20000000)throw Error('Selecione backup de até 20 MB.');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());const r=await forgeDevelopmentReview(raw,captured,diagnosis);if(plan!==captured)throw Error('Plano mudou durante leitura; revise novamente.');download(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}),'jarvis-gameforge-exchange.json');out.textContent='Revisão exportada; importe no GameForge com o mesmo projeto aberto.';}catch(e){out.textContent=e.message;}finally{busy=false;exchange.disabled=!plan;}};
 for(const [name,workflow] of [['Build Java Windows','java-windows.yml'],['Build C++ Windows','native-windows.yml'],['Build web desktop','web-desktop.yml']]){const a=add('a',name);a.href='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/workflows/'+workflow;a.target='_blank';a.rel='noopener noreferrer';}
 add('p','Builds exigem permissões e configuração manual no GitHub. O projeto ZIP usa parâmetros padrão (dificuldade 2, semente 42). Nenhum token ou comando externo é executado pelo painel.');
 host.after(p);return {prepare(){p.open=true;p.scrollIntoView({block:'nearest'});}};
}
