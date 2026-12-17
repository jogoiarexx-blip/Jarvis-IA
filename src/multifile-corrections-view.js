import {architectureMap,formatArchitecture} from './software-architecture.js';
import {coordinateImports,prepareCorrections,approveCorrections,formatCorrections} from './multifile-corrections.js';
export function mountMultifileCorrections(){
 const $=id=>document.getElementById(id),out=$('correction-result');let files=[],pending=null,busy=false;
 const inspect=document.createElement('button'),suggest=document.createElement('button');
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
  $('correction-edits').value=JSON.stringify([{kind:'replace',path:config,before:'const fps',after:'const frameRate'}],null,2);
  $('correction-run').click();
 };
 $('correction-files').closest('label').before(demo);
 inspect.type=suggest.type='button';inspect.id='correction-inspect';suggest.id='correction-coordinate';
 inspect.textContent='Diagnosticar arquivos';suggest.textContent='Revisar e incluir ajustes de importação';
 $('correction-run').before(inspect);out.after(suggest);suggest.hidden=true;
 function clear(){pending=null;suggest.hidden=true;$('correction-detail').textContent='';$('correction-export').disabled=true;}
 function fail(e){clear();out.textContent=e.message;}
 async function load(list){if(busy)return;busy=true;clear();files=[];try{const a=Array.from(list);if(a.length>256)throw Error('Limite de 256 entradas');let total=0;const next=[],ignored=[];
 for(const f of a){const path=f.webkitRelativePath||f.name;if(/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(path)||!/\.(js|mjs|cjs)$/.test(path)||f.size>100000||next.length>=24||total+f.size>500000){ignored.push(path);continue;}next.push({path,text:new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())});total+=f.size;}
 files=next;out.textContent=files.length+' arquivos carregados; '+ignored.length+' ignorados.\n'+files.map(f=>f.path).join('\n');}catch(e){fail(e);}finally{busy=false;}}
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
