// CP47: bounded, review-only candidate patches. No execution of source.
import {analyzeCode,maskSource,language} from './code-audit.js';
const LIMIT=200000,MAX_EDITS=16;
const fail=s=>{throw Error(s);};
function source(path,text){
 if(typeof path!=='string'||!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,119}\.(?:js|mjs|cjs|json)$/i.test(path)||/^(?:package(?:-lock)?\.json|manifest\.json|engine-3d\.js)$/i.test(path))fail('Arquivo não suportado ou protegido. Use um JS ou JSON de dados com nome simples.');
 if(typeof text!=='string'||!text.length||text.length>LIMIT||text.includes('\0')||text.charCodeAt(0)===0xfeff||/\r(?!\n)/.test(text))fail('Código vazio, inválido, BOM ou acima de 200 mil caracteres.');
 return text;
}
export async function sha256(text){const data=new TextEncoder().encode(text),hash=await crypto.subtle.digest('SHA-256',data);return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');}
const lineAt=(t,i)=>t.slice(0,i).split('\n').length;
const rules=Object.freeze([
 {id:'math-pi-mixed',from:'Math.Pi',to:'Math.PI',note:'Constante padrão Math.PI; confirme o objeto Math.'},
 {id:'math-pi',from:'Math.pi',to:'Math.PI',note:'Constante padrão Math.PI; confirme que Math não foi redefinido.'},
 {id:'math-e',from:'Math.e',to:'Math.E',note:'Constante padrão Math.E; confirme que Math não foi redefinido.'},
 {id:'number-infinity',from:'Number.positiveInfinity',to:'Number.POSITIVE_INFINITY',note:'Constante padrão Number.POSITIVE_INFINITY; confirme o objeto Number.'},
 {id:'number-nan',from:'Number.Nan',to:'Number.NaN',note:'Constante padrão Number.NaN; confirme o objeto Number.'},
 {id:'console-warn',from:'console.warning',to:'console.warn',note:'Método padrão console.warn; confirme que console não é um objeto personalizado.'}
]);
function jsonCandidates(text){
 try{JSON.parse(text);return [];}catch{}
 // JSON strings are lexed independently; comments and other repairs are not supported.
 let quoted=false,escaped=false;const edits=[];
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}if(c==='"'){quoted=true;continue;}if(c!==',')continue;let j=i+1;while(j<text.length&&/[ \t\r\n]/.test(text[j]))j++;if(text[j]===']'||text[j]==='}')edits.push({rule:'json-trailing-comma',start:i,before:',',after:'',line:lineAt(text,i),note:'Remover vírgula final inválida fora de string JSON.'});}
 if(!edits.length||edits.length>MAX_EDITS)return [];
 try{JSON.parse(applyEdits(text,edits));return edits;}catch{return [];}
}
function jsCandidates(path,text){
 const m=maskSource(text,language(path));if(m.unfinished)return [];
 // CP31's lexical mask is not a JS parser. Restrict candidates to complete, simple lines.
 // Do not match regex literals, member chains, strings, comments, templates, or compound expressions.
 const edits=[];let offset=0;
 const lines=text.split('\n'),masked=m.code.split('\n');
 for(let i=0;i<lines.length;i++){const l=lines[i],v=masked[i];
 for(const rule of rules){
 const escaped=rule.from.replace('.','\\.');
 const re=rule.id==='console-warn'?new RegExp('^\\s*('+escaped+')\\(\\s*(?:(?:[A-Za-z_$][\\w$]*)|(?:[0-9]+)|\\s*)\\s*\\);\\s*$'):new RegExp('^\\s*(?:(?:const|let|var)\\s+[A-Za-z_$][\\w$]*\\s*=\\s*|return\\s+)('+escaped+');\\s*$');
 const match=re.exec(v);if(!match)continue;const start=offset+v.indexOf(rule.from);
 if(l.slice(start-offset,start-offset+rule.from.length)!==rule.from)continue;
 // Refuse lines containing masked non-whitespace (comments/strings), ambiguous surrounding context or nonliteral syntax.
 if(l.trim()!==v.trim())continue;
 edits.push({rule:rule.id,start,before:rule.from,after:rule.to,line:i+1,note:rule.note});
 if(edits.length>MAX_EDITS)return [];
 }offset+=l.length+1;}
 return edits;
}
function applyEdits(text,edits){let end=0,out='';for(const e of edits){if(!Number.isInteger(e.start)||e.start<end||text.slice(e.start,e.start+e.before.length)!==e.before)fail('Conflito de trecho original');out+=text.slice(end,e.start)+e.after;end=e.start+e.before.length;}return out+text.slice(end);}
function lineDiff(path,before,after){
 const a=before.split('\n'),b=after.split('\n');if(a.length!==b.length)fail('Mudança de linhas não suportada');
 const rows=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])rows.push({line:i+1,before:a[i],after:b[i]});
 let diff='--- a/'+path+'\n+++ b/'+path+'\n';
 for(const row of rows){diff+='@@ -'+row.line+',1 +'+row.line+',1 @@\n-'+row.before+'\n';if(row.line===a.length&&!before.endsWith('\n'))diff+='\\ No newline at end of file\n';diff+='+'+row.after+'\n';if(row.line===b.length&&!after.endsWith('\n'))diff+='\\ No newline at end of file\n';}
 return {rows,diff};
}
export async function proposePatch(path,text){
 source(path,text);const before=analyzeCode(path,text),edits=/\.json$/i.test(path)?jsonCandidates(text):jsCandidates(path,text);
 const candidate=applyEdits(text,edits),after=analyzeCode(path,candidate),{rows,diff}=lineDiff(path,text,candidate);
 const bundle={format:'jarvis-candidate-patch',version:1,path,baseSha256:await sha256(text),candidateSha256:await sha256(candidate),edits};
 return {bundle,rows,diff,candidate,manualFindings:before.findings.filter(f=>!edits.some(e=>e.line===f.line&&e.rule==='json-trailing-comma'&&f.id==='invalid-json')),validation:{jsonParsed:/\.json$/i.test(path)?(()=>{try{JSON.parse(candidate);return true;}catch{return false;}})():null,heuristicBefore:before.findings.length,heuristicAfter:after.findings.length,unchangedLineCount:before.lines===after.lines,warning:'Propostas por padrões restritos. JS não compilado nem executado; não comprova semântica, FPS ou preservação de funcionalidades. Revisão e testes reais necessários.'}};
}
export async function applyPatch(path,text,bundle,{approved=false}={}){
 if(approved!==true)fail('Aprovação explícita necessária');
 const p=await proposePatch(path,text);
 if(!p.bundle.edits.length)fail('Nenhuma correção candidata');
 if(JSON.stringify(p.bundle)!==JSON.stringify(bundle))fail('Patch divergente da base ou alterado; gere novamente');
 return p;
}
export async function rollbackPatch(path,modified,bundle,{approved=false}={}){
 if(approved!==true)fail('Aprovação explícita necessária');source(path,modified);
 if(!bundle||bundle.format!=='jarvis-candidate-patch'||bundle.version!==1||bundle.path!==path||!Array.isArray(bundle.edits)||bundle.edits.length<1||bundle.edits.length>MAX_EDITS||await sha256(modified)!==bundle.candidateSha256)fail('Base modificada ou patch incompatível');
 let delta=0;const inverse=[];
 for(const e of bundle.edits){if(!Number.isInteger(e.start)||typeof e.before!=='string'||typeof e.after!=='string'||e.before.length>40||e.after.length>40||!e.before.length)fail('Operação inválida');inverse.push({start:e.start+delta,before:e.after,after:e.before});delta+=e.after.length-e.before.length;}
 const original=applyEdits(modified,inverse);const p=await proposePatch(path,original);
 if(JSON.stringify(p.bundle)!==JSON.stringify(bundle)||await sha256(original)!==bundle.baseSha256)fail('Reversão não verificada');
 return original;
}
