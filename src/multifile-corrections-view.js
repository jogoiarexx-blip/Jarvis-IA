import {architectureMap,formatArchitecture} from './software-architecture.js';
import {coordinateImports,prepareCorrections,approveCorrections,formatCorrections} from './multifile-corrections.js';
export function mountMultifileCorrections(){
 const $=id=>document.getElementById(id),out=$('correction-result');let files=[],pending=null,busy=false;
 const inspect=document.createElement('button'),suggest=document.createElement('button');
 let archive=null;
 const zip=document.createElement('input'),zipLabel=document.createElement('label');
 zip.type='file';zip.accept='.zip';zip.id='correction-zip';
 zipLabel.append('Projeto ZIP · até 24 módulos JavaScript',zip);
 const save=document.createElement('button');
 save.type='button';save.id='correction-zip-export';save.hidden=true;
 save.textContent='Revisar e baixar cópia ZIP';
 $('correction-export').after(save);
 const status=document.createElement('p');
 const quick=document.createElement('details');
 quick.innerHTML='<summary>Substituir trecho sem escrever JSON</summary><label>Módulo<select id="correction-module"></select></label><label>Trecho original<textarea id="correction-before" rows="3"></textarea></label><label>Novo trecho<textarea id="correction-after" rows="3"></textarea></label><button type="button">Adicionar ao rascunho e validar</button>';
 const moduleSelect=quick.querySelector('select');
 const [original,replacement]=quick.querySelectorAll('textarea');
 $('correction-edits').closest('label').before(zipLabel,status,quick);
 function selectSources(blob=null,other=0){
  archive=blob;
  save.hidden=!blob;save.disabled=true;
  quick.hidden=!files.length;
  moduleSelect.replaceChildren(...files.map(f=>new Option(f.path,f.path)));
  original.value=replacement.value='';
  status.textContent=blob?blob.name+' · '+files.length+' módulos em revisão. '+other+' arquivos preservados fora da análise, incluindo dependências e pastas de build.':'';
 }
 selectSources();
 quick.querySelector('button').onclick=()=>{
  if(busy)return;
  try{
   const field=$('correction-edits'),edits=JSON.parse(field.value.trim()||'[]');
   if(!Array.isArray(edits)||edits.length>=12)throw Error('Use uma lista de até 12 operações.');
   const path=moduleSelect.value;
   const newline=files.find(f=>f.path===path).text.includes('\r\n')?'\r\n':'\n';
   const value=input=>input.value.replaceAll('\n',newline);
   edits.push({kind:'replace',path,before:value(original),after:value(replacement)});
   const raw=JSON.stringify(edits,null,2);
   if(raw.length>300000)throw Error('Rascunho acima do limite.');
   field.value=raw;
   $('correction-run').click();
  }catch(e){fail(e);}
 };
 zip.onchange=async()=>{
  const blob=zip.files[0];zip.value='';
  if(!blob||busy)return;
  busy=true;clear();files=[];selectSources();out.textContent='Conferindo ZIP…';
  try{
   const {readCorrectionZip}=await import('./correction-zip.js');
   const data=await readCorrectionZip(blob);
   files=data.files;selectSources(blob,data.project.files.length-files.length);
   out.textContent='Confira os caminhos e o rascunho antes de validar.\n'+files.map(f=>f.path).join('\n');
  }catch(e){fail(e);}finally{busy=false;}
 };
 save.onclick=async()=>{
  if(busy||!archive||!pending?.ready)return;
  const plan=pending;
  if(!confirm('Gerar cópia com as alterações abaixo?\n'+plan.files.map(f=>f.path).join('\n')+'\nRevise o conteúdo antes de executar. O original será preservado.'))return;
  busy=true;save.disabled=true;
  try{
   const {exportCorrectionZip}=await import('./correction-zip.js');
   const check=()=>{if(plan!==pending)throw Error('Rascunho alterado. Valide novamente.');};
   const blob=await exportCorrectionZip(archive,plan,true,check);
   check();
   const a=document.createElement('a'),url=URL.createObjectURL(blob);
   a.href=url;a.download=archive.name.replace(/\.zip$/i,'')+'-revisado.zip';a.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
   out.textContent='Cópia verificada. Teste os módulos e refaça o build se necessário.\n'+formatCorrections(plan);
  }catch(e){fail(e);}finally{busy=false;save.disabled=!pending?.ready;}
 };
 const demo=document.createElement('button');
 demo.type='button';demo.id='correction-example';demo.textContent='Testar exemplo de renomeação';
 demo.onclick=()=>{
  if(busy)return;
  if((files.length||$('correction-edits').value.trim())&&!confirm('Substituir a amostra e o rascunho deste painel pelo exemplo?'))return;
  clear();
  const config='config.js',hud='hud.js';
  const importFrom=(symbol,path)=>'import {'+symbol+'} from '+JSON.stringify('./'+path)+';\n';
  files=[
   {path:config,text:'export const fps = 60;'},
   {path:hud,text:importFrom('fps',config)+'export const label = fps + " FPS";'},
   {path:'game.js',text:importFrom('label',hud)+'export const status = label;'}
  ];
  selectSources();
  $('correction-edits').value=JSON.stringify([{kind:'replace',path:config,before:'const fps',after:'const frameRate'}],null,2);
  $('correction-run').click();
 };
 $('correction-files').closest('label').before(demo);
 inspect.type=suggest.type='button';inspect.id='correction-inspect';suggest.id='correction-coordinate';
 inspect.textContent='Diagnosticar arquivos';suggest.textContent='Revisar e incluir ajustes de importação';
 $('correction-run').before(inspect);out.after(suggest);suggest.hidden=true;
 function clear(){pending=null;save.disabled=true;suggest.hidden=true;$('correction-detail').textContent='';$('correction-export').disabled=true;}
 function fail(e){clear();out.textContent=e.message;}
 async function load(list){if(busy)return;busy=true;clear();files=[];selectSources();try{const a=Array.from(list);if(a.length>256)throw Error('Limite de 256 entradas');let total=0;const next=[],ignored=[];
 for(const f of a){const path=f.webkitRelativePath||f.name;if(/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(path)||!/\.(js|mjs|cjs)$/.test(path)||f.size>100000||next.length>=24||total+f.size>500000){ignored.push(path);continue;}next.push({path,text:new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())});total+=f.size;}
 files=next;selectSources();out.textContent=files.length+' arquivos carregados; '+ignored.length+' ignorados.\n'+files.map(f=>f.path).join('\n');}catch(e){fail(e);}finally{busy=false;}}
 for(const id of ['correction-files','correction-folder'])$(id).onchange=async()=>{try{await load($(id).files);}finally{$(id).value='';}};
 $('correction-edits').oninput=()=>{clear();out.textContent='Alterações editadas; valide novamente.';};
 inspect.onclick=()=>{
  if(busy)return;
  clear();
  try{
   const report=architectureMap(files);
   out.textContent=formatArchitecture(report);
   $('correction-detail').textContent=JSON.stringify(report,null,2);
  }catch(e){fail(e);}
 };
 function display(plan){
  pending=plan;
  out.textContent=formatCorrections(plan);
  $('correction-detail').textContent=JSON.stringify({files:plan.files,review:plan.review,checks:plan.checks,
   original:plan.before.contracts,candidate:plan.after.contracts,introduced:plan.introduced,
   suggestions:plan.suggestions,blockers:plan.blockers},null,2);
  suggest.hidden=!plan.suggestions.length;
  save.disabled=!archive||!plan.ready;
  $('correction-export').disabled=!plan.ready;
 }
 $('correction-run').onclick=()=>{
  if(busy)return;clear();
  try{
   const raw=$('correction-edits').value;
   if(raw.length>300000)throw Error('Rascunho acima do limite');
   if(!raw.trim())throw Error('Informe operações JSON ou use Diagnosticar arquivos.');
   display(prepareCorrections(files,JSON.parse(raw)));
  }catch(e){fail(e);}
 };
 suggest.onclick=()=>{
  if(busy||!pending)return;
  try{
   const updated=coordinateImports(pending,files);
   if(!confirm('Incluir '+pending.suggestions.length+' ajuste(s) no rascunho e validar novamente? Confira a equivalência dos nomes. Os arquivos originais serão preservados.'))return;
   $('correction-edits').value=JSON.stringify(updated.edits,null,2);
   display(updated);
  }catch(e){fail(e);}
 };
 $('correction-export').onclick=()=>{if(busy||!pending)return;try{if(!confirm('Aprovar exportação da candidata para revisão e testes manuais? Nenhum arquivo original será alterado.'))return;const r=approveCorrections(pending,files,true),u=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-correcoes.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}catch(e){fail(e);}};
 return {prepare(){if(pending||busy)return;out.textContent='Carregue os módulos JavaScript e use Diagnosticar arquivos. Para simular uma mudança, informe as operações JSON e valide a candidata.';}};
}
