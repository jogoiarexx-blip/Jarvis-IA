import {dependencyChanges} from './game-structure.js';
import {rebuildGameZip} from './game-zip.js';
import {planFixes,manualEdit,validateFixes,exportFixes} from './game-fixes.js';

export function mountGameFixes(){
 const $=id=>document.getElementById(id);
 const make=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
 const status=$('fix-status'),choose=$('fix-file'),editor=$('fix-editor'),list=$('fix-list');
 const approve=$('fix-approve'),download=$('fix-zip'),validate=$('fix-validate');
 const all=$('fix-project');
 let project=null,revision=0;
 let files=[],findings=[],plan=null,reviewed=null,dirty=false;
 const manual=new Map(),selected=new Set();
 const file=()=>files[choose.selectedIndex];
 function invalidate(message=''){
  revision++;all.disabled=true;reviewed=null;approve.checked=false;approve.disabled=true;download.disabled=true;
  validate.disabled=dirty||!selected.size;
  $('fix-imports').textContent='';status.textContent=message;
 }
 function load(){
  const f=file();
  const entry=manual.get(f.path);
  editor.value=(entry?entry.text:f.text).replace(/^\uFEFF/,'');
  dirty=false;choose.disabled=false;
 }
 function draw(){
  list.replaceChildren();
  const rows=[...manual.values()].map(item=>item.edit).concat(plan.edits.filter(e=>!manual.has(e.path)));
  $('fix-count').textContent=rows.length+' proposta(s) · '+selected.size+' marcada(s). '+(plan.total>plan.edits.length?'Exibindo até 100 sugestões automáticas. ':'')+
   (plan.issues.length?plan.issues.length+' arquivo(s) incompatíveis com a análise automática. ':'')+
   (rows.length?'Selecione as diferenças desejadas.':'Nenhuma correção automática disponível. Você pode editar a cópia acima.');
  for(const e of rows){
   const row=make('article',''),label=make('label',''),box=document.createElement('input');
   box.type='checkbox';box.checked=selected.has(e);
   box.onchange=()=>{
    if(box.checked)selected.add(e);else selected.delete(e);
    invalidate(dirty?'Finalize ou restaure a edição em andamento.':'');
    $('fix-count').textContent=$('fix-count').textContent.replace(/· \d+ marcada/,'· '+selected.size+' marcada');
   };
   label.append(box,document.createTextNode(' '+e.title));
   const code=make('div','');
   code.append(make('pre','Antes\n'+(e.before||'∅')),make('pre','Depois\n'+(e.after||'∅')));
   row.append(label,make('small',e.path+' · linha '+e.line+', coluna '+e.column),code,make('p',e.note));
   list.append(row);
  }
  invalidate();
 }
 $('fix-plan').onclick=()=>{
  try{
   plan=planFixes(files,findings);
   choose.replaceChildren(...files.map(f=>make('option',f.path)));
   load();draw();$('fix-body').hidden=false;$('fix-plan').hidden=true;
  }catch(e){status.textContent=e.message;}
 };
 choose.onchange=()=>{load();invalidate();};
 editor.oninput=()=>{
  dirty=true;choose.disabled=true;invalidate('Proponha a edição ou restaure o original para continuar.');
 };
 function replace(entry){
  const path=file().path;
  for(const e of selected)if(e.path===path)selected.delete(e);
  if(entry)manual.set(path,entry);else manual.delete(path);
  load();draw();
 }
 $('fix-stage').onclick=()=>{
  try{replace({edit:manualEdit(file(),editor.value),text:editor.value});$('fix-manual').open=false;}
  catch(e){invalidate(e.message);}
 };
 $('fix-revert').onclick=()=>replace(null);
 validate.onclick=()=>{
  invalidate();
  if(dirty)return;
  try{
   reviewed=validateFixes(files,[...selected]);
   status.textContent='Sintaxe válida em '+Object.keys(reviewed).length+' arquivo(s). Confira a lógica no jogo após exportar. Nenhum código foi executado.';
   if(project){
    const diff=dependencyChanges(project.files,files,reviewed);
    const missing=diff.filter(x=>x.status==='ausente na seleção');
    const others=diff.filter(x=>x.status!=='ausente na seleção');
    if(diff.length)$('fix-imports').textContent='Confira as dependências · '+diff.length+' mudanças, '+missing.length+' ausentes.\n'+
     [...missing,...others].slice(0,30).map(x=>x.path+':'+x.line+' · '+x.ref+' · '+x.status).join('\n')+
     (diff.length>30?'\nPrévia limitada a 30 mudanças.':'');
   }
   approve.disabled=false;
  }catch(e){status.textContent=e.message;}
 };
 approve.onchange=()=>{revision++;all.disabled=!project||!reviewed||!approve.checked;download.disabled=!reviewed||!approve.checked;};
 download.onclick=()=>{
  try{
   const blob=exportFixes(files,[...selected],reviewed,approve.checked);
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jarvis-corrigidos.zip';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
   invalidate('ZIP gerado. Os arquivos originais foram preservados.');
  }catch(e){invalidate(e.message);}
 };
 all.onclick=async()=>{
  if(!project||!reviewed||!approve.checked||all.disabled)return;
  if(!confirm('Gerar uma cópia completa, incluindo arquivos não analisados, com as alterações aprovadas?'))return;
  const ticket=++revision;
  const check=()=>{if(ticket!==revision||!approve.checked)throw Error('A seleção mudou.');};
  all.disabled=true;download.disabled=true;status.textContent='Recriando e conferindo o projeto…';
  try{
   const blob=await rebuildGameZip(project,files,[...selected],reviewed,true,check);
   check();
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jarvis-projeto-completo.zip';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
   invalidate('Projeto conferido e exportado · '+project.files.length+' arquivo(s). O original foi preservado.');
  }catch(e){if(ticket===revision)invalidate(e.message);}
 };
 function mount(sources,rows=[],archive=null){
  project=archive;$('fix-entire').hidden=!project;
  files=sources;findings=rows;manual.clear();selected.clear();plan=null;
  dirty=false;choose.replaceChildren();editor.value='';list.replaceChildren();invalidate();
  $('fix-panel').hidden=!files.length;$('fix-body').hidden=true;$('fix-plan').hidden=false;$('fix-manual').open=false;
 };

 mount.open=path=>{
  if(dirty){status.textContent='Proponha ou restaure a edição em andamento antes de trocar de arquivo.';editor.focus();return;}
  if(!files.some(f=>f.path===path))return;
  if(!plan)$('fix-plan').click();
  if(!plan)return;
  choose.value=path;choose.onchange();
  $('fix-manual').open=true;editor.focus();editor.scrollIntoView({block:'center'});
 };
 return mount;
}
