import {missionEditor} from './mission.js';
import {cityEditor} from "./city-editor.js";
import {scripts,parseLogic,runLogic} from './logic.js';
import {buildLayout,symbols,verifyLayout} from './layout.js';
import {story} from './narrative.js';
import {stagePlan,targetRange,resizeChapters} from './campaign.js';
import {fresh,kinds,limits,isCanvas,palettes,isGame,fields,validate,changes,switchKind,deserialize} from './model.js';
import {makeDocument,readDesign,propose,detectKind} from './documents.js';
import {historyStack,loadShelf,saveRevision,removeProject,readDraft,stageDraft,DRAFT} from './store.js';
import {connectCity} from './city-bridge.js';
import {runtimeConfig,compile,downloadPackage} from './build.js';
import {cover} from './cover.js';

const $=id=>document.getElementById(id),all=selector=>[...document.querySelectorAll(selector)];
const modal=$('modal'),content=$('content'),frame=document.querySelector('.frame'),form=$('properties');
const props=form.elements;
const date=value=>new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const make=(tag,text,cls)=>{
 const el=document.createElement(tag);
 if(text!==undefined)el.textContent=text;
 if(cls)el.className=cls;
 return el;
};
const initialKind=new URLSearchParams(location.search).get('modelo');
let stack=historyStack(fresh(initialKind&&Object.hasOwn(kinds,initialKind)?initialKind:'corrida')),session=null,saved=stack.current,tab='visual';
let timer,pending=false,edited=false,programChanged=false,build=null,draftTimer;
const current=()=>stack.current;
const dirty=()=>pending||edited||programChanged||!saved||changes(saved,current()).length>0;
function toast(text){
 const el=$('toast');el.hidden=false;el.textContent=text;
 clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,4700);
}
function error(err){
 const message=err?.name==='QuotaExceededError'?'Armazenamento cheio. Exporte o projeto JSON antes de fechar.':err.message||String(err);
 if(modal.open)$('dialogError').textContent=message;
 else toast(message);
}
const guard=fn=>async e=>{try{await fn(e);}catch(err){error(err);}};
const on=(id,fn)=>$(id).onclick=guard(fn);
function button(title,action,cls){
 const b=make('button',title,cls);
 b.type='button';b.onclick=guard(action);return b;
}
function option(title,hint,fn){
 const b=button(title,fn,'option');b.append(make('span',hint));return b;
}
function dialog(title,...nodes){
 $('heading').textContent=title;
 $('dialogError').textContent='';
 content.replaceChildren(...nodes);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function close(){modal.close();}
on('dismiss',close);
function fileName(){
 return current().title.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60)||'jarvis';
}
function download(name,body,type='text/plain'){
 const link=make('a');
 link.download=name;
 const url=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type:type+';charset=utf-8'}));
 link.href=url;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function getBuild(){return build??=compile(current());}
let disconnectCity;
function stop(){
 disconnectCity?.();disconnectCity=null;$('preview').onload=null;
 const f=$('preview');if(!f.hidden)f.removeAttribute('srcdoc');
 f.hidden=true;$('poster').hidden=false;$('stop').hidden=true;$('mode').hidden=false;
 frame.classList.remove('running','expanded');
 $('run').disabled=false;$('frameStatus').textContent='Capa';
}
function refreshCap(){
 const s=current();
 const {details,help}=cover(s,$('poster'));
 $('metrics').textContent=details;
 $('runHelp').textContent=help;
 $('viewport').classList.toggle('site',!isGame(s));
 $('mode').textContent=isGame(s)?(isCanvas(s)?'Canvas 2D':'WebGL'):'Responsivo';
 $('idea').placeholder=s.kind==='cidade'?'Ex.: carro azul, prédios altos, missão de entrega e 6 cristais':s.kind==='labirinto'?'Ex.: 6 cristais, tema neon e semente 218':isGame(s)?'Ex.: adicione 2 fases, tema neon e 5 vidas':s.kind==='cardapio'?'Ex.: adicione item Trufa | Doces | Chocolate | 5,90':'Ex.: renomear para Estúdio Horizonte, tema azul';
}
function status(){
 $('projectStatus').textContent=session?'Versão '+session.number+(dirty()?' · Em edição':' · Salva'):'Rascunho local';
 $('name').textContent=current().title;
 $('undo').disabled=!stack.canUndo&&!pending&&!edited;
 $('redo').disabled=!stack.canRedo||pending||edited;
}
function updateFields(){
 const s=current(),game=isGame(s);
 $('kind').replaceChildren();
 for(const [value,title] of Object.entries(kinds))if(isGame({kind:value})===game)$('kind').add(new Option(title,value));
 for(const el of form.querySelectorAll('[name]'))el.value=s[el.name];
 for(const b of all('[data-theme]'))b.setAttribute('aria-pressed',String(s.theme===b.dataset.theme));
 $('gameKind').setAttribute('aria-pressed',String(game));
 $('siteKind').setAttribute('aria-pressed',String(!game));
 for(const label of all('[data-for]')){
  const modes=label.dataset.for.split(' ');
  label.hidden=!modes.includes(s.kind)&&!modes.includes(game?'game':'site')&&!(isCanvas(s)&&modes.includes('canvas'));
 }
 props.goal.min=String(['cidade','labirinto'].includes(s.kind)?2:1);
 props.goal.max=String(['cidade','labirinto'].includes(s.kind)?8:12);
 $('durationLabel').firstElementChild.textContent=s.kind==='corrida'?'Trecho (s base)':'Duração (s)';
 $('format').textContent='Uma linha por item. Nome | Categoria | Descrição'+(s.kind==='cardapio'?' | Preço':'');
 $('narrative').hidden=!game;
 for(const id of ['hero','premise','ending']){
  $(id).value=s[id];
  if(game)$(id).placeholder=story(s)[id];
 }
 $('notes').value=s.notes;$('rules').value=s.rules;
 $('ruleBox').hidden=$('logicPanel').hidden=!isCanvas(s);
 $('logic').value=s.logic;$('logicReport').textContent='';programChanged=false;
 $('editLevels').hidden=!isCanvas(s);
 $('editMission').hidden=$('editCity').hidden=s.kind!=='cidade';
 props.size.disabled=props.goal.disabled=s.kind==='cidade'&&!!s.cityMap;
 $('editSite').hidden=game;
 props.items.readOnly=Object.keys(s.photos).some(k=>k!=='hero');
 if(props.items.readOnly)$('format').textContent='Edite os cartões pelo botão de conteúdo para manter as fotos na ordem correta.';
 $('docTab').textContent=game?'GDD':'Briefing';
 $('docName').textContent=game?'Documento de design':'Briefing do site';
 $('docEdit').hidden=!game;
 $('notesHelp').textContent=game?'Altere os parâmetros pelos ajustes ou pelo GDD. Novas ideias em texto ficam como anotações.':'As anotações entram no briefing, sem aparecer no site.';
 $('settingsError').textContent='';
}
function suggestDraft(){
 clearTimeout(draftTimer);
 if(!$('autoDraft').checked)return;
 draftTimer=setTimeout(()=>{try{stageDraft(localStorage,session,current());}catch(e){error(e);}},500);
}
function display({sync=true}={}){
 stop();build=null;pending=false;edited=false;status();
 if(sync)updateFields();
 refreshCap();
 if(tab==='doc')$('documentText').textContent=makeDocument(current());
 if(tab==='code')showCode();
 if(tab==='versions')showVersions();
}
function apply(next){
 stack.change(next);display();suggestDraft();
}
function commit(){
 if(programChanged)throw Error('Aplique a lógica em edição ou descarte o texto para continuar.');
 if(edited)throw Error('Revise o JSON em Código ou descarte a edição antes de continuar.');
 if(!pending)return;
 const data={...current()};
 for(const el of form.querySelectorAll('[name]'))data[el.name]=Object.hasOwn(limits,el.name)?el.valueAsNumber:el.value;
 data.chapters=resizeChapters(data.chapters,data.stages);
 for(const id of ['hero','premise','ending'])data[id]=$(id).value;
 data.notes=$('notes').value;
 data.rules=$('rules').value;
 try{
  stack.change(data);display();suggestDraft();
 }catch(err){
  $('settingsError').textContent=err.message;
  throw err;
 }
}
function reset(project,ref=null,checkpoint=null){
 const next=historyStack(project);
 stack=next;session=ref;saved=checkpoint;
 clearTimeout(draftTimer);
 $('autoDraft').checked=false;
 $('idea').value='';$('editor').value='';
 tab='visual';close();display();switchTab('visual');
}
function discardOK(){
 return !dirty()||confirm('Descartar as alterações que ainda não foram salvas?');
}
function setKind(kind){
 commit();
 if(current().kind===kind)return;
 const next=switchKind(current(),kind);
 if(isGame(next)!==isGame(current())||!isGame(next)){
  review(next,'O modelo troca o conteúdo de demonstração. Use Desfazer para voltar.');
 }else apply(next);
}
function switchTab(key){
 if(key==='settings'&&matchMedia('(min-width:901px)').matches)key='visual';
 commit();
 if(key!=='visual')stop();
 tab=key;
 document.querySelector('.work').classList.toggle('edit',tab==='settings');
 for(const el of all('[data-tab]'))el.setAttribute('aria-pressed',String(tab===el.dataset.tab));
 for(const pane of all('.pane'))pane.hidden=pane.id!==tab;
 if(tab==='doc')$('documentText').textContent=makeDocument(current());
 if(tab==='code')showCode();
 if(tab==='versions')showVersions();
}
for(const el of all('[data-tab]'))el.onclick=guard(()=>switchTab(el.dataset.tab));
matchMedia('(min-width:901px)').addEventListener('change',e=>{if(e.matches&&tab==='settings')switchTab('visual');});
for(const [key,[min,max]] of Object.entries(limits)){props[key].min=min;props[key].max=max;}
for(const [theme,[label,ink,shade,hot,sun,mint]] of Object.entries(palettes)){
 const b=button(label,()=>{commit();apply({...current(),theme});});
 const colors=make('i');colors.style.background='linear-gradient(135deg,'+shade+' 30%,'+hot+' 30% 55%,'+sun+' 55% 80%,'+mint+' 80%)';
 b.prepend(colors);b.dataset.theme=theme;$('themes').append(b);
}
form.onsubmit=e=>{e.preventDefault();guard(commit)();};
$('kind').onchange=guard(()=>{
 const kind=$('kind').value;$('kind').value=current().kind;
 setKind(kind);
});
on('gameKind',()=>{if(!isGame(current()))setKind('corrida');});
on('siteKind',()=>{if(isGame(current()))setKind('portfolio');});
for(const el of [...form.querySelectorAll('input,textarea,select:not(#kind)'),$('notes'),$('rules'),$('hero'),$('premise'),$('ending')]){
 el.addEventListener('input',()=>{pending=true;stop();status();});
 el.addEventListener('change',guard(commit));
}
function restoreInput(direction){
 if(programChanged)throw Error('Aplique ou descarte a lógica em edição.');
 if(edited||pending){pending=false;edited=false;display();return;}
 stack[direction]();display();suggestDraft();
}
on('undo',()=>restoreInput('undo'));
on('redo',()=>restoreInput('redo'));
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue='';}});
function runPreview(start=1){
 $('toast').hidden=true;
 switchTab('visual');
 const result=start===1?getBuild():compile(current(),{start}),f=$('preview');
 $('poster').hidden=true;f.hidden=false;
 const spec=current().kind==='cidade'?runtimeConfig(current()):null;
 f.onload=()=>{
  if(f.hidden)return;
  disconnectCity?.();disconnectCity=spec?connectCity(f,spec):null;
  f.focus();
 };
 f.srcdoc=result.standalone;
 $('run').disabled=true;
 $('stop').hidden=false;$('mode').hidden=true;
 $('frameStatus').textContent='Prévia isolada';frame.classList.add('running');

 if(innerWidth<700)frame.classList.add('expanded');
}
on('run',()=>runPreview());
on('stop',stop);
on('expand',()=>frame.classList.toggle('expanded'));
function viewport(mobile){
 $('viewport').classList.toggle('mobile',mobile);
 $('mobile').setAttribute('aria-pressed',String(mobile));
 $('desktop').setAttribute('aria-pressed',String(!mobile));
 if($('preview').hidden)toast('Clique em Executar para testar o tamanho escolhido.');
}
on('desktop',()=>viewport(false));on('mobile',()=>viewport(true));
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape')frame.classList.remove('expanded');
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('saveProject').click();}
});

function review(next,notice='',asNew=false){
 const data=validate(next),list=changes(current(),data);
 if(!list.length&&!asNew)throw Error('Nenhuma mudança reconhecida. Tente nome, tema, número de fases, vidas, semente, velocidade ou dificuldade.');
 const diff=make('div');
 for(const k of Object.keys(fields)){
  if(!asNew&&!list.includes(fields[k]))continue;
  if(asNew&&(!['title','kind','theme','summary','notes'].includes(k)&&JSON.stringify(fresh(data.kind)[k])===JSON.stringify(data[k])))continue;
  const row=make('div',undefined,'listItem'),info=make('div');
  const val=s=>k==='photos'?Object.keys(s.photos).length+' foto(s)':k==='chapters'?JSON.stringify(s.chapters):k==='kind'?kinds[s.kind]:k==='theme'?palettes[s.theme][0]:String(s[k]||'—');
  const short=text=>text.length>360?text.slice(0,357)+'…':text;
  info.append(make('b',fields[k]),make('p',(asNew?'':short(val(current()))+' → ')+short(val(data))));
  if(val(data).length>360){
   const detail=make('details');detail.append(make('summary','Mostrar campo completo'),make('pre',val(data)));info.append(detail);
  }
  row.append(info);diff.append(row);
 }
 const confirmButton=button(asNew?'Criar projeto':'Aplicar alterações',()=>{
  if(asNew){
   if(!discardOK())return;
   reset(data);
  }else{edited=false;apply(data);close();}
  $('idea').value='';toast('Projeto atualizado. Use Executar quando quiser testar.');
 },'primary');
 dialog(asNew?'Revisar novo projeto':'Revisar alterações',make('p',notice,'help'),diff,confirmButton);
}
on('suggest',()=>{
 commit();
 review(propose($('idea').value,current()),'Confira os campos reconhecidos. O restante do pedido não altera o código.');
});
function newStarter(initial=''){
 const idea=make('textarea');
 idea.placeholder='Ex.: um jogo de plataforma chamado Lua com 4 fases, 5 vidas e tema neon';
 idea.value=initial;idea.rows=4;idea.maxLength=2000;
 const kind=make('select');
 kind.setAttribute('aria-label','Modelo do novo projeto');
 kind.add(new Option('Identificar pelo pedido',''));
 for(const [k,v] of Object.entries(kinds))kind.add(new Option(v,k));
 const gallery=make('div',undefined,'templates');
 const highlight=()=>{
  const marked=kind.value||detectKind(idea.value);
  for(const b of gallery.children)b.setAttribute('aria-pressed',String(marked===b.dataset.kind));
 };
 for(const [id,name] of Object.entries(kinds)){
  const sample=fresh(id);
  const b=button('',()=>{kind.value=kind.value===id?'':id;highlight();});
  b.dataset.kind=id;
  const preview=make('div',undefined,'thumbnail');
  preview.innerHTML='<canvas width="320" height="180"></canvas><div id="caption" hidden><small></small><strong></strong></div>';
  cover(sample,preview);preview.querySelector('#caption').remove();
  b.append(preview,make('span',name));gallery.append(b);
 }
 kind.onchange=idea.oninput=highlight;
 highlight();
 const next=button('Revisar projeto',()=>{
  if(!kind.value&&!detectKind(idea.value))throw Error('Escolha um modelo compatível com sua ideia.');
  const base=kind.value||detectKind(idea.value);
  let next=fresh(base);
  if(idea.value.trim()){
   next=propose(idea.value);
   if(kind.value&&kind.value!==next.kind){
    const chosen=fresh(kind.value),before=fresh(next.kind);
    next={...chosen,...Object.fromEntries(Object.entries(next).filter(([k,v])=>k!=='kind'&&v!==before[k]))};
   }
  }
  if(['cidade','labirinto'].includes(next.kind))next.stages=1;
  review(next,'O modelo interpreta os parâmetros disponíveis. Confira os dados e ajuste o conteúdo de exemplo.',true);
 },'primary');
 dialog('Novo projeto',make('p','Descreva a ideia ou escolha um dos nove modelos.','help'),idea,gallery,kind,next,
  option('A partir de um GDD','Carregar .md ou .txt e conferir os campos reconhecidos.',()=>pick('design',true)),
  option('Continuar de um arquivo','Reabrir o ZIP ou JSON exportado pelo Estúdio.',()=>pick('json')));
}
on('newProject',()=>newStarter());
on('models',()=>newStarter());
function docDownload(){commit();download(isGame(current())?'GDD.md':'BRIEFING.md',makeDocument(current()),'text/markdown');}
on('downloadDoc',docDownload);
function documentEditor(raw,asNew){
 const text=make('textarea',undefined,'mono');text.value=raw;text.rows=18;text.maxLength=90000;
 text.setAttribute('aria-label','GDD em Markdown');
 const desc=make('p','Edite os campos no início e as anotações no fim. As seções de sistemas e progressão são reconstruídas pelos parâmetros.','note');
 const next=button('Ler parâmetros',()=>{
  const {project,recognized,unmapped}=readDesign(text.value,asNew?fresh('coleta'):current());
  if(!recognized.length)throw Error('Inclua campos como Título: Lua e Gênero: plataforma.');
  review(project,recognized.length+' campos reconhecidos. '+unmapped+' linhas de conteúdo fora dos campos de configuração. Confira as anotações antes de salvar.',asNew);
 },'primary');
 dialog('Revisar GDD',desc,text,next);
}
on('editDoc',()=>{commit();documentEditor(makeDocument(current()),false);});
on('loadDoc',()=>pick('design'));
function pick(type,asNew=false){
 const input=$('file');
 input.accept=type==='design'?'.txt,.md,.markdown':'.json,.zip';input.value='';
 input.onchange=guard(async()=>{
  const f=input.files[0];if(!f)return;
  if(type==='design'){
   if(f.size>240000)throw Error('Arquivo grande demais para o editor.');
   documentEditor(await f.text(),asNew);
  }else{
   const {readProjectFile}=await import('./project-import.js');
   review(await readProjectFile(f),'O projeto abre como cópia independente. Em ZIP, só os dados de projeto.json são lidos. Edições externas no código não são importadas.',true);
  }
 });
 input.click();
}
function showCode(){
 const files=getBuild().files;
 const last=$('source').value;const select=$('source');
 select.replaceChildren();
 for(const file of ['projeto.json',...Object.keys(files).filter(x=>x!=='projeto.json')])select.add(new Option(file,file));
 if(Object.hasOwn(files,last))select.value=last;
 readSource();
 $('checks').textContent='';
}
function readSource(){
 const file=$('source').value;
 const json=file==='projeto.json';
 $('editor').value=getBuild().files[file];$('editor').readOnly=!json;
 $('applyConfig').hidden=!json;
 $('codeInfo').textContent=json?'Edite os dados e revise as alterações antes de executar. O conteúdo precisa seguir o esquema do projeto.':'Fonte gerada para consulta. Exporte o ZIP para editar os arquivos HTML, CSS e JavaScript separadamente.';
 edited=false;status();
}
$('editor').oninput=()=>{edited=true;status();};
$('source').onchange=()=>{if(edited&&!confirm('Descartar edição do JSON?')){$('source').value='projeto.json';return;}readSource();};
on('applyConfig',()=>{
 if(programChanged)throw Error('Aplique ou descarte o programa de eventos.');
 review(deserialize($('editor').value),'Confira as diferenças no projeto. Código externo não é importado.');
});
on('copy',async()=>{
 try{await navigator.clipboard.writeText($('editor').value);toast('Arquivo copiado.');}
 catch{$('editor').select();toast('Texto selecionado. Use Copiar no dispositivo.');}
});
on('check',()=>{
 commit();
 const result=getBuild();
 $('checks').textContent=['Estrutura válida · '+Object.keys(result.files).length+' arquivos de projeto',
  ...result.reports.map(x=>'✓ '+x.file+' · '+x.lines+' linhas · '+x.functions+' funções'),
  'HTML independente · '+(result.bytes/1024).toFixed(1)+' KiB',
  'Sintaxe verificada com Acorn. Execute para conferir o comportamento.'].join('\n');
});
for(const b of all('[data-rule]'))b.onclick=guard(()=>{
 commit();
 const s=current();
 apply({...s,rules:[s.rules,b.dataset.rule].filter(Boolean).join('\n')});
});
async function gamePage(s){
 const {publicPage,publicPackage}=await import('./showcase.js');
 const photo=$('cover').toDataURL('image/webp',.92);
 const f=make('iframe');
 f.title='Apresentação pública do jogo';
 f.setAttribute('sandbox','');f.srcdoc=publicPage(s,photo,true);
 dialog('Site do jogo',make('p','Confira a apresentação. Os botões Jogar e Baixar funcionam no ZIP extraído. As notas de desenvolvimento ficam fora do site.','help'),f,
  button('Baixar site com jogo',()=>download(fileName()+'-site.zip',publicPackage(s,photo)),'primary'),
  button('Voltar à exportação',exportMenu));
}
function exportMenu(){
 commit();
 const s=current(),build=getBuild();
 dialog('Exportar '+s.title,
  option('Projeto completo · ZIP','Arquivos editáveis, HTML independente, documento e JSON.',()=>download(fileName()+'.zip',downloadPackage(build))),
  ...(isGame(s)?[option('Site do jogo · ZIP','Página de apresentação com capa, história, controles e acesso ao jogo.',()=>gamePage(s))]:[]),
  option('Abrir offline · HTML','Um arquivo independente, sem instalação. '+(build.bytes/1024).toFixed(1)+' KiB.',()=>download(fileName()+'.html',build.standalone,'text/html')),
  option('Continuar depois · JSON','Reabra o projeto em qualquer outro navegador com o Jarvis.',()=>download('projeto.json',build.files['projeto.json'],'application/json')),
  option((isGame(s)?'GDD':'Briefing')+' · Markdown','Inclui suas anotações de desenvolvimento.',docDownload),
  make('p','O ZIP inclui conteúdo e notas. Confira os dados antes de compartilhar.','note'));
}
on('download',exportMenu);
function saveDialog(copy=false){
 commit();
 const name=make('input');name.value=copy?(current().title.slice(0,55)+' • Cópia'):current().title;name.maxLength=64;
 name.setAttribute('aria-label','Título');
 const label=make('input');label.placeholder='Ex.: curva de dificuldade e HUD';label.maxLength=120;label.setAttribute('aria-label','Resumo da versão');
 const save=button(copy?'Criar cópia':'Salvar versão',()=>{
  const project=validate({...current(),title:name.value});
  const ref=saveRevision(localStorage,copy?null:session,project,label.value);
  stack.change(project);saved=project;session=ref;
  close();display();toast('Versão '+ref.number+' salva neste navegador.');
  suggestDraft();
 },'primary');
 dialog(copy?'Duplicar projeto':'Salvar versão',make('p','Nome do projeto'),name,make('p','O que mudou? (opcional)'),label,save,
  make('p','O histórico local guarda até 12 versões por projeto. Para trocar de dispositivo, exporte o JSON.','note'));
}
on('saveProject',()=>saveDialog());
on('fork',()=>saveDialog(true));
function showVersions(){
 const box=$('timeline');box.replaceChildren();
 const record=session&&loadShelf(localStorage).find(x=>x.id===session.id);
 if(!record){box.append(make('p','Use Salvar para criar a primeira versão.'));return;}
 for(const v of [...record.history].reverse()){
  const row=make('div',undefined,'listItem'),info=make('div');
  info.append(make('b','v'+v.number+' · '+v.label),make('small',date(v.date)));
  const diff=changes(current(),v.project);
  info.append(make('small',diff.length?'Diferenças: '+diff.join(', '):'Igual ao rascunho'));
  const restore=button('Restaurar',()=>review(v.project,'Trazer a versão '+v.number+' para o editor sem apagar o histórico.'));
  restore.disabled=!diff.length;
  row.append(info,restore);box.append(row);
 }
}
function projectMenu(){
 const body=make('div');
 dialog('Seus projetos',option('Importar ZIP ou projeto.json','Abrir uma cópia exportada.',()=>pick('json')),body);
 const draft=readDraft(localStorage);
 if(draft)body.append(option('Recuperar rascunho · '+draft.project.title,date(draft.date),()=>{
  if(!discardOK())return;
  const ref=draft.session;
  const last=ref&&loadShelf(localStorage).find(x=>x.id===ref.id)?.history.at(-1);
  reset(draft.project,last?.number===ref?.number&&last?ref:null,last?.project||null);
 }));
 const list=loadShelf(localStorage);
 if(!list.length)body.append(make('p','Seus projetos aparecerão aqui quando você salvar uma versão.','help'));
 for(const item of list){
  const v=item.history.at(-1),ref={id:item.id,number:v.number};
  const row=make('div',undefined,'listItem'),info=make('div');
  info.append(make('b',v.project.title),make('small',kinds[v.project.kind]+' · v'+v.number+' · '+date(v.date)));
  row.append(info,button('Abrir',()=>{if(discardOK())reset(v.project,ref,v.project);}),
   button('Excluir',()=>{
    if(!confirm('Excluir “'+v.project.title+'” e suas versões deste navegador?'))return;
    removeProject(localStorage,ref);
    if(session?.id===ref.id){session=null;saved=null;status();if(tab==='versions')showVersions();}
    if(draft?.session?.id===ref.id)localStorage.removeItem(DRAFT);
    projectMenu();
   },'danger'));
  body.append(row);
 }
}
on('projects',projectMenu);
$('autoDraft').onchange=guard(()=>{
 if($('autoDraft').checked){
  if(readDraft(localStorage)&&!confirm('Substituir o último rascunho automático por este?')){$('autoDraft').checked=false;return;}
  commit();suggestDraft();
 }else clearTimeout(draftTimer);
});
display();


async function fromChat(){
 const key='jarvis.studio.transfer.1';
 const raw=sessionStorage.getItem(key);
 if(!raw){if(location.hash==='#novo')newStarter();else if(location.hash==='#projetos')projectMenu();return;}
 sessionStorage.removeItem(key);
 const request=JSON.parse(raw);
 if(typeof request.idea!=='string'||request.idea.length>90000)return;
 if(request.mode==='resume')return projectMenu();
 if(request.mode==='edit'){
  const {resumeCommand,matchProject}=await import('./chat.js');
  const command=resumeCommand(request.idea);
  if(!command)return;
  const matches=matchProject(loadShelf(localStorage),command);
  if(matches.length!==1){
   projectMenu();
   $('dialogError').textContent=matches.length?'Há vários projetos com esse nome. Selecione uma versão.':'Projeto não localizado. Abra um projeto salvo ou importe o ZIP.';
   return;
  }
  const {id,history}=matches[0],v=history.at(-1);
  reset(v.project,{id,number:v.number},v.project);
  if(command.change){
   $('idea').value=command.change;
   review(propose(command.change,v.project),'Proposta para a versão '+v.number+'. Confira os dados antes de aplicar e salvar.');
  }
  return;
 }
 if(request.mode==='new')return newStarter(request.idea);
 if(request.mode==='import')return documentEditor(request.idea,true);
 if(['proposal','document','refine'].includes(request.mode)){
  const s=request.mode==='refine'?deserialize(request.idea):propose(request.idea);
  review(s,'Proposta do chat. Revise os parâmetros antes de testar o projeto.',true);
  if(request.mode==='document'||request.document===true){
   const b=content.lastElementChild,action=b.onclick;
   b.onclick=async e=>{await action(e);if(!modal.open)switchTab('doc');};
  }
 }
}
fromChat().catch(error);

function editCampaign(){
 commit();
 const base=current(),rows=stagePlan(base);
 if(!isCanvas(base))return;
 const defaults=stagePlan({...base,chapters:{}});
 const targetLabel=base.kind==='corrida'?'Distância (m)':base.kind==='sobrevivencia'?'Tempo (s)':'Cristais';
 const [min,max]=targetRange(base.kind);
 const picker=make('select');picker.setAttribute('aria-label','Escolher fase');
 const section=make('div',undefined,'numbers chapter');
 const stages=rows.map(row=>({...row}));
 const controls={};
 const tileMode=['coleta','sobrevivencia'].includes(base.kind);
 const custom=rows.map(x=>!!base.chapters[x.level]?.layout);
 const canvas=make('div',undefined,'tileEdit');
 const tileBar=make('div',undefined,'tileBar');
 const grid=make('div',undefined,'tileGrid');
 const validation=make('p',undefined,'note');
 let index=0,brush='C';
 const paint=i=>{
  const stage=stages[index];
  const cells=stage.layout.split('');
  if(cells[i]===brush)return;
  if(cells[i]==='P'||cells[i]==='E')throw Error('Para mover o início ou a saída, selecione a ferramenta e toque em uma casa vazia.');
  if(brush==='P'||brush==='E')cells[cells.indexOf(brush)]='.';
  cells[i]=brush;stage.layout=cells.join('');custom[index]=true;
  drawGrid();
 };
 function drawGrid(){
  if(!tileMode)return;
  const stage=stages[index];
  $('dialogError').textContent='';
  if(!custom[index]){
   if(!Number.isSafeInteger(stage.seed)||!Number.isSafeInteger(stage.target)||stage.target>max||stage.target<min||!Number.isSafeInteger(stage.pressure))return;
   stage.layout=buildLayout(base.kind,stage);
  }
  grid.replaceChildren();
  for(const [i,mark] of stage.layout.split('').entries()){
   const [icon,label]=symbols[mark];
   const b=button(icon,()=>paint(i));
   b.setAttribute('aria-label',label+' na coluna '+(1+i%9)+', linha '+(1+Math.floor(i/9)));
   b.dataset.mark=mark;
   grid.append(b);
  }
  if(base.kind==='coleta'){
   controls.target.readOnly=custom[index];
   if(custom[index])controls.target.value=stage.target=stage.layout.split('C').length-1;
  }
  try{
   const info=verifyLayout(stage.layout,base.kind);
   validation.className='note';
   validation.textContent=(custom[index]?'Manual':'Pela semente')+' · '+info.gems+' cristais · '+info.guards+' guardas · Caminhos acessíveis';
  }catch(err){validation.className='error';validation.textContent=err.message;}
 }
 if(tileMode){
  for(const [key,[icon,name]] of Object.entries(symbols)){
   if(key==='E'&&base.kind!=='coleta')continue;
   const b=button(icon+' '+name,()=>{
    brush=key;
    for(const control of tileBar.children)control.setAttribute('aria-pressed',String(control===b));
   });
   b.dataset.brush=key;b.setAttribute('aria-pressed',String(key===brush));tileBar.append(b);
  }
  canvas.append(make('b','Mapa da fase'),make('p','Escolha um objeto e toque nas casas. O mapa manual substitui a distribuição da semente.','note'),tileBar,grid,validation);
 }else canvas.hidden=true;
 function field(key,name,type='text',low,high){
  const el=make(type==='select'?'select':'input');
  const label=make('label',name);
  if(type==='select')for(const [key,value] of Object.entries(palettes))el.add(new Option(value[0],key));
  else el.type=type;
  if(type==='number'){el.min=low;el.max=high;}
  if(type==='text')el.maxLength=44;
  el.dataset.chapter=key;controls[key]=el;
  el.oninput=()=>{stages[index][key]=type==='number'?el.valueAsNumber:el.value;if(['seed','target','pressure'].includes(key))drawGrid();};
  label.append(el);section.append(label);
 }
 field('name','Nome da fase');field('theme','Tema','select');
 field('target',targetLabel,'number',min,max);
 field('pressure','Pressão (1–10)','number',1,10);
 field('seed','Semente','number',1,9999999);
 function draw(){
  picker.replaceChildren();
  for(const item of stages)picker.add(new Option(item.level+' · '+item.name,item.level));
  picker.selectedIndex=index;
  for(const [key,el] of Object.entries(controls))el.value=stages[index][key];
  drawGrid();
 }
 function collect(){
  const chapters={};
  for(let i=0;i<stages.length;i++){
   const overrides=Object.fromEntries(Object.entries(stages[i]).filter(([k,v])=>defaults[i][k]!==v));
   if(tileMode){
    if(!custom[i])delete overrides.layout;
    else{
     overrides.layout=stages[i].layout;
     if(base.kind==='coleta')delete overrides.target;
    }
   }
   if(Object.keys(overrides).length)chapters[i+1]=overrides;
  }
  return validate({...base,chapters});
 }
 picker.onchange=()=>{index=picker.selectedIndex;draw();};
 draw();
 const actions=make('div',undefined,'actions');
 actions.append(button('Usar padrão',()=>{stages[index]={...defaults[index]};custom[index]=false;draw();}),
  button('Testar fase',()=>{
   const test=collect();
   apply(test);close();runPreview(index+1);
  }),button('Aplicar fases',()=>{apply(collect());close();toast('Campanha atualizada.');},'primary'));
 dialog('Direção de fases',make('p','Mude uma fase por vez. Valores personalizados substituem os ajustes gerais dessa fase. Testar aplica as edições e inicia uma prévia a partir da fase escolhida.','help'),picker,section,canvas,actions);
}
on('editLevels',editCampaign);
on('editSite',async()=>{
 commit();
 const {editSite}=await import('./site-editor.js');
 editSite(current(),{make,button,dialog,close,apply});
});

function logicChanged(){
 programChanged=$('logic').value.trim()!==current().logic;
 $('logicReport').textContent='';
 status();
}
$('logic').oninput=logicChanged;
for(const b of all('[data-hook]'))b.onclick=guard(()=>{
 const code=scripts[b.dataset.hook];
 const area=$('logic');
 if(area.value.includes(code.split('(')[0]))throw Error('Esta função já está no editor.');
 area.value=[area.value.trim(),code].filter(Boolean).join('\n\n');
 area.focus();logicChanged();
});
function testLogic(){
 const source=$('logic').value,report=$('logicReport');
 try{
  const program=parseLogic(source);
  report.classList.remove('bad');
  const lines=[];
  for(const [event,code] of Object.entries(program)){
   for(const level of [1,3]){
    const state={level,life:1,points:0,shield:0,count:3,clock:16,events:{'sofrer dano':2}};
    runLogic(code,state);
    lines.push('Fase '+level+' · '+event+' → '+state.points+' pts · '+state.life+' vida(s) · escudo '+state.shield+' s');
   }
  }
  report.textContent=lines.length?'Exemplo com 1 vida, 3 cristais, 2 danos, 16 segundos e zero pontos.\n'+lines.join('\n'):'Nenhum evento programado.';
  return true;
 }catch(err){report.textContent=err.message;report.classList.add('bad');return false;}
}
on('testLogic',testLogic);
on('useLogic',()=>{
 if(edited||pending)throw Error('Conclua as outras edições primeiro.');
 if(!testLogic())return;
 apply({...current(),logic:$('logic').value});testLogic();
 toast('Programa aplicado. Execute uma prévia para jogar.');
});
on('discardLogic',()=>{$('logic').value=current().logic;logicChanged();});

on('editCity',()=>{
 commit();
 if(current().kind!=='cidade')return;
 dialog('Mapa da cidade',...cityEditor(current(),{make,button,save:next=>{
  apply(validate(next));close();toast('Mapa atualizado. Use Executar para explorar.');
 }}));
});

on('editMission',()=>{
 commit();
 if(current().kind!=='cidade')return;
 dialog('Missão e diálogos',...missionEditor(current(),{make,button,save:next=>{
  apply(validate(next));close();toast('Missão aplicada. Execute a cidade para testar.');
 }}));
});
