// Prepare an offline desktop application from a reviewed, already-built web directory.
// No npm install, build scripts, or game code executed by this command.
import {mkdirSync,readdirSync,lstatSync,copyFileSync,existsSync,writeFileSync,readFileSync,realpathSync} from 'node:fs';
import {join,resolve,relative,dirname,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import policy from '../desktop/web/desktop-policy.cjs';
export const ELECTRON_VERSION='45.7.0';
export function prepareDesktop(source,id,out){
 if(!policy.validId(id))throw Error('ID inválido: use letras minúsculas, números e hífen.');
 const src=realpathSync(source),dst=resolve(out),rel=relative(src,dst);
 if(existsSync(dst)||!rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))throw Error('Destino deve ser novo e externo à origem.');
 const files=[];let total=0;
 function walk(dir,base=''){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
   const name=entry.name,p=join(dir,name),r=base?base+'/'+name:name,st=lstatSync(p);
   if(name.startsWith('.')||/[\x00-\x1f\\:]/.test(name)||/[. ]$/.test(name)||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name))throw Error('Nome não suportado: '+r);
   if(st.isSymbolicLink())throw Error('Link simbólico bloqueado: '+r);
   if(st.isDirectory()){if(r.split('/').length>20)throw Error('Diretórios profundos demais');walk(p,r);continue;}
   if(!st.isFile()||/\.(?:exe|dll|msi|bat|cmd|ps1|sh|node|so|dylib|lnk|vbs|scr)$/i.test(name))throw Error('Arquivo não web: '+r);
   total+=st.size;if(files.length>=20000||total>1024*1024*1024)throw Error('Limite de 20 mil arquivos ou 1 GiB');
   files.push({path:r,source:p,bytes:st.size});
  }
 }
 walk(src);
 if(!files.some(f=>f.path==='index.html'))throw Error('index.html ausente na raiz compilada.');
 // Detect case-insensitive collisions on Windows before copying.
 const keys=new Set();for(const f of files){const k=f.path.toLowerCase();if(keys.has(k))throw Error('Colisão de nomes: '+f.path);keys.add(k);}
 mkdirSync(dst,{recursive:true});
 const runtime=dirname(fileURLToPath(new URL('../desktop/web/main.cjs',import.meta.url)));
 for(const n of ['main.cjs','desktop-policy.cjs'])copyFileSync(join(runtime,n),join(dst,n));
 for(const f of files){const target=join(dst,'game',f.path);mkdirSync(dirname(target),{recursive:true});copyFileSync(f.source,target);}
 writeFileSync(join(dst,'package.json'),JSON.stringify({name:id,version:'1.0.0',main:'main.cjs',private:true},null,2));
 return {id,files:files.length,bytes:total,engine:'Electron '+ELECTRON_VERSION,offline:true};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==5)throw Error('Uso: node scripts/prepare-web-desktop.mjs <dist> <id> <destino>');
 console.log('DESKTOP_PREPARED '+JSON.stringify(prepareDesktop(...process.argv.slice(2))));
}
