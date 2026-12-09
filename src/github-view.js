import {client,decode,analyze} from './github.js';
const $=id=>document.getElementById(id),out=$('gh-result');let api=client(),loaded=null,preview=null,busy=false;
function invalidate(){loaded=null;preview=null;$('gh-commit').disabled=true;$('gh-edit').value='';$('gh-review').textContent='';}
function lock(v){busy=v;for(const id of ['gh-connect','gh-disconnect','gh-read','gh-preview','gh-repo','gh-path','gh-branch','gh-token','gh-edit','gh-message'])$(id).disabled=v;}
$('gh-connect').onclick=()=>{if(busy)return;api=client($('gh-token').value.trim());$('gh-token').value='';invalidate();out.textContent='Credencial mantida somente nesta sessão. Leia um arquivo para testar.';};
$('gh-disconnect').onclick=()=>{api=client();$('gh-token').value='';invalidate();out.textContent='Credencial descartada.';};
for(const id of ['gh-repo','gh-path','gh-branch'])$(id).oninput=invalidate;
for(const id of ['gh-edit','gh-message'])$(id).oninput=()=>{preview=null;$('gh-commit').disabled=true;$('gh-review').textContent='';};
$('gh-read').onclick=async()=>{if(busy)return;invalidate();lock(true);try{const repo=$('gh-repo').value.trim(),path=$('gh-path').value.trim(),branch=$('gh-branch').value.trim(),r=await api.read(repo,path,branch);
 if(Array.isArray(r)){out.textContent=r.map(x=>x.type+' '+x.path).join('\n');return;}
 if(r.type!=='file'||r.encoding!=='base64'||r.size>200000)throw Error('Somente arquivos textuais de até 200 KB.');
 const text=decode(r.content);if(text.includes('\0'))throw Error('Arquivo binário.');loaded={repo,path,branch,sha:r.sha,text};$('gh-edit').value=text;out.textContent=JSON.stringify(analyze(text),null,2);
 }catch(e){out.textContent=e.message;}finally{lock(false);}};
$('gh-preview').onclick=()=>{if(!loaded||busy)return;const text=$('gh-edit').value,message=$('gh-message').value.trim();if(text===loaded.text||!message||text.length>200000){out.textContent='Altere o texto e informe uma mensagem válida.';return;}preview={...loaded,text,message};$('gh-review').textContent='Destino: '+loaded.repo+' / '+loaded.branch+' / '+loaded.path+'\nSHA base: '+loaded.sha+'\nANTES:\n'+loaded.text+'\nDEPOIS:\n'+text;$('gh-commit').disabled=false;};
$('gh-commit').onclick=async()=>{if(!preview||busy)return;const p=preview;if(!confirm('Publicar alteração revisada em '+p.repo+' / '+p.branch+' / '+p.path+'?'))return;preview=null;$('gh-commit').disabled=true;lock(true);try{const r=await api.commit(p,true);out.textContent='Commit publicado: '+r.commit.sha;try{const k='jarvis-github-history-v1',h=JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify([...(Array.isArray(h)?h:[]),{repo:p.repo,path:p.path,branch:p.branch,sha:r.commit.sha,at:new Date().toISOString()}].slice(-100)));}catch{out.textContent+='\nHistórico não persistido.';}invalidate();}catch(e){out.textContent=e.message+' — releia o arquivo antes de tentar novamente.';invalidate();}finally{lock(false);}};
