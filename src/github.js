export function target(repo,path='',branch='main'){
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||repo.split('/').some(s=>s==='.'||s==='..'))throw Error('Repositório inválido.');
 if(typeof path!=='string'||path.length>1000||path.split('/').some(s=>s==='.'||s==='..')||path.startsWith('/'))throw Error('Caminho inválido.');
 if(!branch||branch.length>200)throw Error('Branch inválida.');
 return 'https://api.github.com/repos/'+repo.split('/').map(encodeURIComponent).join('/')+'/contents'+(path?'/'+path.split('/').map(encodeURIComponent).join('/'):'');
}
export function encode(text){return btoa(Array.from(new TextEncoder().encode(text),b=>String.fromCharCode(b)).join(''));}
export function decode(text){return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(text.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
export function analyze(text){return {lines:text.split('\n').length,characters:text.length,headings:text.split('\n').filter(l=>/^#{1,6} /.test(l)).slice(0,30),markers:text.split('\n').map((l,i)=>({line:i+1,text:l})).filter(r=>/\b(TODO|FIXME)\b/.test(r.text)).slice(0,30)};}
export function client(token='',transport=fetch){
 async function request(url,method='GET',body){
 const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};if(token)headers.Authorization='Bearer '+token;
 if(body)headers['Content-Type']='application/json';
 const r=await transport(url,{method,headers,body:body?JSON.stringify(body):undefined,redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('GitHub HTTP '+r.status);return r.json();
 }
 return {read:(repo,path,branch)=>request(target(repo,path,branch)+'?ref='+encodeURIComponent(branch)),
 async commit(p,approved){
 if(approved!==true||!token)throw Error('Autorização e credencial necessárias.');
 if(!p.path||!p.sha||!p.message.trim()||p.message.length>200||typeof p.text!=='string'||p.text.length>200000)throw Error('Alteração inválida.');
 if(/(^|\/)\.github(\/|$)/i.test(p.path))throw Error('Alterações em .github não permitidas.');
 return request(target(p.repo,p.path,p.branch),'PUT',{message:p.message,content:encode(p.text),sha:p.sha,branch:p.branch});
 }};
}
