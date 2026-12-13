// Pure validation shared by the build tool and runtime.
const path=require('node:path');
function validId(id){return typeof id==='string'&&/^[a-z][a-z0-9-]{1,47}$/.test(id)&&!['con','prn','aux','nul','com1','lpt1'].includes(id);}
function resolveAsset(root,url){
 try{
  const u=new URL(url);
  if(u.protocol!=='jarvis-game:'||u.hostname!=='game'||u.port||u.username||u.password)return null;
  const p=decodeURIComponent(u.pathname);
  if(/[\\:\x00-\x1f\x7f]/.test(p)||p.split('/').some(s=>s==='..'||s==='.'||s.startsWith('.')))return null;
  const rel=p.replace(/^\/+/,'')||'index.html';
  const out=path.resolve(root,rel),diff=path.relative(root,out);
  return diff&&!diff.startsWith('..'+path.sep)&&diff!=='..'&&!path.isAbsolute(diff)?out:null;
 }catch{return null;}
}
function localUrl(url){try{const u=new URL(url);return u.protocol==='jarvis-game:'&&u.hostname==='game'&&!u.port&&!u.username&&!u.password;}catch{return false;}}
module.exports={validId,resolveAsset,localUrl};
