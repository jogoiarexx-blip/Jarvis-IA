// CP48: independent syntax gate, static regression comparison and automatic discard.
import {applyPatch,rollbackPatch,sha256} from './code-patch.js';
import {analyzeCode} from './code-audit.js';
import {checkSyntax,syntaxModes} from './patch-syntax.js';
function checked(result,path){
 const expected=syntaxModes(path);
 if(!result||typeof result.engine!=='string'||!Array.isArray(result.modes)||result.modes.length!==expected.length||expected.some(mode=>result.modes.filter(x=>x.mode===mode&&typeof x.valid==='boolean').length!==1))throw Error('Resultado de parser inválido');
 return result;
}
const key=f=>f.id+':'+f.line+':'+f.severity;
function addedFindings(before,after){const old=new Set(before.findings.map(key));return after.findings.filter(x=>!old.has(key(x)));}
export async function validatePatch(path,text,bundle,{approved=false,signal,onProgress=()=>{},syntax=checkSyntax}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 const stop=()=>{if(signal?.aborted)throw Error('Cancelado');};
 stop();const p=await applyPatch(path,text,bundle,{approved:true});const report={version:1,path,baseSha256:bundle.baseSha256,candidateSha256:bundle.candidateSha256,rules:[...new Set(bundle.edits.map(e=>e.rule))],checks:[],status:'reprovado',scope:'Sintaxe e verificações estáticas; não executa o programa, não mede FPS nem comprova equivalência funcional.'};
 const add=(name,ok,detail)=>report.checks.push({name,ok,detail});
 const restore=await rollbackPatch(path,p.candidate,bundle,{approved:true});add('reversão exata',restore===text&&await sha256(restore)===bundle.baseSha256,'SHA-256 e conteúdo original');
 stop();onProgress('Comparando auditorias estáticas');
 const before=analyzeCode(path,text),after=analyzeCode(path,p.candidate),added=addedFindings(before,after);
 add('alertas novos',added.length===0,added);
 add('dependências preservadas',JSON.stringify(before.dependencies)===JSON.stringify(after.dependencies),{before:before.dependencies,after:after.dependencies});
 add('linhas preservadas',before.lines===after.lines,{before:before.lines,after:after.lines});
 report.before={findings:before.findings.length,lines:before.lines};report.after={findings:after.findings.length,lines:after.lines};
 stop();onProgress('Validando sintaxe sem executar código');
 if(/\.json$/i.test(path)){let valid=false;try{JSON.parse(p.candidate);valid=true;}catch{}add('parser JSON',valid,'JSON.parse');}
 else{
 try{const a=checked(await syntax(path,text,{signal}),path);stop();const b=checked(await syntax(path,p.candidate,{signal}),path);stop();report.syntax={before:a,after:b};const supported=a.modes.filter(x=>x.valid).map(x=>x.mode);add('sintaxe JS',supported.length>0&&supported.every(mode=>b.modes.some(x=>x.mode===mode&&x.valid)),supported.length?'Todos os modos válidos da base continuam válidos.':'Base sem sintaxe válida; correção automática recusada.');}
 catch(e){stop();add('sintaxe JS',false,String(e.message||e).slice(0,300));}
 }
 stop();const ok=report.checks.every(x=>x.ok);report.status=ok?'aprovado estaticamente':'reprovado; candidata descartada';report.rollbackVerified=report.checks[0].ok;
 return {ok,report,patch:ok?p:null,original:restore};
}
