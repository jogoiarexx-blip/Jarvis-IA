import {openGameZip,packProject} from './game-zip.js';
import {approveCorrections} from './multifile-corrections.js';
import {validPath} from './code-audit.js';

const excluded=/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i;
export async function readCorrectionZip(blob){
 const project=await openGameZip(blob);
 const files=[],decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
 let total=0;
 for(const f of project.files){
  const path=f.webkitRelativePath;
  if(excluded.test(path)||!/[.](js|mjs|cjs)$/.test(path))continue;
  if(files.length>=24||f.size>100000||(total+=f.size)>500000)
   throw Error('Reduza o ZIP a 24 módulos, 100 mil bytes por módulo e 500 mil no total.');
  const text=decoder.decode(await f.arrayBuffer());
  if(text.includes('\0'))throw Error('Módulo inválido: '+path);
  files.push({path:validPath(path),text});
 }
 if(!files.length)throw Error('Nenhum módulo JavaScript disponível para revisão.');
 return {files,project};
}

export async function exportCorrectionZip(blob,plan,approved,check=()=>{}){
 if(approved!==true)throw Error('Aprove a cópia primeiro.');
 const {files,project}=await readCorrectionZip(blob);
 check();
 const bundle=approveCorrections(plan,files,approved);
 const changes=Object.create(null),added=[];
 for(const {path,before,after} of bundle.files){
  if(excluded.test(path))throw Error('Pasta excluída da revisão: '+path);
  if(/\p{Surrogate}/u.test(after))throw Error('Unicode inválido em '+path);
  if(before===null)added.push(path);
  changes[path]=after;
 }
 return packProject(project,changes,added,check,files);
}
