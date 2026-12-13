const {app,BrowserWindow,protocol,session}=require('electron');
const fs=require('node:fs');const path=require('node:path');const {Readable}=require('node:stream');
const {resolveAsset,localUrl}=require('./desktop-policy.cjs');
const root=path.join(__dirname,'game');
const smoke=process.argv.includes('--jarvis-smoke'),reportPath=process.env.JARVIS_DESKTOP_REPORT;
const cargo=process.argv.includes('--jarvis-cargo-smoke');
const meta=require('./package.json');
app.setName(meta.name);
if(smoke&&process.env.JARVIS_DESKTOP_PROFILE)app.setPath('userData',process.env.JARVIS_DESKTOP_PROFILE);
if(smoke&&process.env.JARVIS_SOFTWARE_GL==='1'){app.commandLine.appendSwitch('use-angle','swiftshader');app.commandLine.appendSwitch('enable-unsafe-swiftshader');}
protocol.registerSchemesAsPrivileged([{scheme:'jarvis-game',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,corsEnabled:true}}]);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.mp4':'video/mp4','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.wasm':'application/wasm','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
function fail(error){const message=String(error?.stack||error);if(smoke&&reportPath){try{fs.writeFileSync(reportPath+'.error.txt',message);}catch{}}console.error(message);app.exit(1);}
function assetResponse(real,req){
 const size=fs.statSync(real).size,headers={'Content-Type':mime[path.extname(real).toLowerCase()]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':String(size)};
 const range=req.headers.get('range');
 let start=0,end=size-1,status=200;
 if(range){
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match||(!match[1]&&!match[2])||size===0)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  if(!match[1]){start=Math.max(0,size-Number(match[2]));}else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  status=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+size;headers['Content-Length']=String(end-start+1);
 }
 return new Response(req.method==='HEAD'||size===0?null:Readable.toWeb(fs.createReadStream(real,{start,end})),{status,headers});
}
async function run(){
 const ses=session.defaultSession;
 ses.protocol.handle('jarvis-game',async req=>{
  const target=resolveAsset(root,req.url);
  if(!target||!['GET','HEAD'].includes(req.method))return new Response('Denied',{status:403});
  try{
   const real=fs.realpathSync(target),diff=path.relative(fs.realpathSync(root),real);
   if(diff==='..'||diff.startsWith('..'+path.sep)||path.isAbsolute(diff)||!fs.statSync(real).isFile())return new Response('Not found',{status:404});
   return assetResponse(real,req);
  }catch{return new Response('Not found',{status:404});}
 });
 ses.webRequest.onBeforeRequest((details,callback)=>callback({cancel:!(localUrl(details.url)||/^(?:data|blob):/.test(details.url))}));
 ses.setPermissionRequestHandler((wc,permission,cb)=>cb(localUrl(wc.getURL())&&['fullscreen','pointerLock'].includes(permission)));
 ses.setPermissionCheckHandler((wc,permission,origin)=>localUrl(origin)&&['fullscreen','pointerLock'].includes(permission));
 const win=new BrowserWindow({width:1280,height:720,minWidth:640,minHeight:360,show:!smoke,autoHideMenuBar:true,backgroundColor:'#101923',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,webviewTag:false}});
 const wc=win.webContents,errors=[];
 wc.setWindowOpenHandler(()=>({action:'deny'}));
 wc.on('will-navigate',(e,url)=>{if(!localUrl(url))e.preventDefault();});
 wc.on('will-redirect',(e,url)=>{if(!localUrl(url))e.preventDefault();});
 wc.on('will-attach-webview',e=>e.preventDefault());
 wc.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){e.preventDefault();win.setFullScreen(!win.isFullScreen());}if(i.type==='keyDown'&&i.key==='Escape'&&win.isFullScreen()){win.setFullScreen(false);}});
 wc.on('render-process-gone',(_,d)=>{if(smoke)fail('Renderer gone: '+d.reason);});
 wc.on('console-message',(_e,details,...legacy)=>{const level=typeof details==='object'?details.level:details;const message=typeof details==='object'?details.message:legacy[0];if(level==='error'||level===3)errors.push(String(message).slice(0,400));});
 await win.loadURL('jarvis-game://game/index.html');
 if(!smoke)return;
 if(!reportPath)throw Error('JARVIS_DESKTOP_REPORT obrigatório no smoke');
 await pause(2200);
 const state=await wc.executeJavaScript("(()=>({title:document.title,canvas:[...document.querySelectorAll('canvas')].map(c=>({id:c.id,width:c.width,height:c.height})),node:typeof require,storage:(localStorage.setItem('jarvis-desktop-smoke','ok'),localStorage.getItem('jarvis-desktop-smoke')),screen:document.body.dataset.screen||''}))()");
 if(state.node!=='undefined'||state.storage!=='ok'||!state.title)throw Error('Isolamento ou armazenamento falhou');
 if(cargo&&(!state.title.includes('Carga Pesada')||!state.canvas.some(c=>c.id==='world'&&c.width>300&&c.height>200)))throw Error('Cena Carga Pesada não inicializada: '+JSON.stringify(state));
 const checks=await wc.executeJavaScript("(async()=>({offlineBlocked:await fetch('https://example.com/').then(()=>false,()=>true),missing:(await fetch('./__jarvis_missing__.txt')).status}))()");
 if(!checks.offlineBlocked||checks.missing!==404)throw Error('Política de rede ou arquivos falhou');
 await new Promise((resolve,reject)=>{wc.once('did-finish-load',resolve);wc.once('did-fail-load',(_e,_c,description)=>reject(Error(description)));wc.reload();});
 await pause(1800);
 const restored=await wc.executeJavaScript("(()=>{let ok=localStorage.getItem('jarvis-desktop-smoke')==='ok';localStorage.removeItem('jarvis-desktop-smoke');return ok;})()");
 if(!restored)throw Error('Save local não persistiu após reload');
 const image=await wc.capturePage();if(image.isEmpty())throw Error('Captura vazia');
 fs.writeFileSync(path.join(path.dirname(reportPath),'desktop-preview.png'),image.toPNG());
 const report={format:'jarvis-desktop-smoke-v1',engine:process.versions.electron,platform:process.platform,arch:process.arch,state,checks,storageAfterReload:restored,consoleErrors:errors,visualGameplay:'not-run',softwareGL:process.env.JARVIS_SOFTWARE_GL==='1'};
 fs.writeFileSync(reportPath,JSON.stringify(report,null,2));console.log('DESKTOP_SMOKE_OK '+JSON.stringify(report));app.exit(0);
}
app.whenReady().then(run).catch(fail);
app.on('window-all-closed',()=>app.quit());
if(smoke)setTimeout(()=>fail('Timeout interno do smoke'),45000).unref();
