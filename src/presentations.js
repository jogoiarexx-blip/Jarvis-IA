// CP30: deterministic slide authoring; no external AI.
const MAX=40,LINES=6,LINE=180,TITLE=100;
const zipLoad=()=>import('https://cdn.jsdelivr.net/npm/@zip.js/zip.js@2.7.57/+esm');
export function validateSlides(a){
 if(!Array.isArray(a)||!a.length||a.length>MAX)throw Error('Use de 1 a 40 slides');
 return a.map(s=>{if(typeof s?.title!=='string'||!s.title.trim()||s.title.length>TITLE||/[\r\n]/.test(s.title)||!Array.isArray(s.lines)||s.lines.length>LINES||s.lines.some(x=>typeof x!=='string'||x.length>LINE||/[\r\n]/.test(x)))throw Error('Título até 100 caracteres e até 6 linhas de 180 caracteres');return {title:s.title.trim(),lines:s.lines.map(x=>x.trim()).filter(Boolean)};});
}
export function parseOutline(t){
 if(typeof t!=='string'||t.length>50000)throw Error('Roteiro acima do limite');
 const a=[];let s;for(const raw of t.split(/\r?\n/)){const l=raw.trim();if(!l)continue;if(l.startsWith('# ')){s={title:l.slice(2),lines:[]};a.push(s);}else{if(!s)throw Error('Comece com # Título');s.lines.push(l.replace(/^[-*]\s+/,''));}}return validateSlides(a);
}
export function outlineText(a){return validateSlides(a).map(s=>'# '+s.title+'\n'+s.lines.map(x=>'- '+x).join('\n')).join('\n\n');}
function wrap(t){const a=[];let s='';for(const w of t.trim().split(/\s+/)){if(!w)continue;if(w.length>LINE){if(s){a.push(s);s='';}for(let i=0;i<w.length;i+=LINE)a.push(w.slice(i,i+LINE));continue;}if(s&&s.length+w.length+1>LINE){a.push(s);s='';}s+=(s?' ':'')+w;}if(s)a.push(s);return a;}
export function fromText(title,t){
 if(typeof title!=='string'||!title.trim()||typeof t!=='string'||!t.trim()||t.length>200000)throw Error('Informe título e texto válido');
 title=title.trim().replace(/\s+/g,' ');const lines=t.split(/\r?\n/).flatMap(wrap);if(lines.length>MAX*LINES)throw Error('Conteúdo longo; selecione um trecho menor');
 const a=[];for(let i=0;i<lines.length;i+=LINES){const suffix=i?' — parte '+(i/LINES+1):'';a.push({title:title.slice(0,TITLE-suffix.length)+suffix,lines:lines.slice(i,i+LINES)});}return validateSlides(a);
}
export function fromStats(s){
 if(!s||!Array.isArray(s.columns)||!Array.isArray(s.errors))throw Error('Resumo inválido');
 const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(6)).toLocaleString('pt-BR'):'—';
 return fromText('Análise da planilha',['Registros: '+s.rows,'Duplicatas: '+s.duplicates,'Erros de fórmula: '+s.errors.length,...s.columns.filter(c=>c.numeric).map(c=>String(c.name).replace(/\s+/g,' ').slice(0,55)+': total '+fmt(c.sum)+' | média '+fmt(c.mean)+' | n='+c.numeric)].join('\n'));
}
export function analyzeSlides(a){a=validateSlides(a);const seen=new Set(),duplicateTitles=[],emptySlides=[],denseSlides=[];let words=0;a.forEach((s,i)=>{const k=s.title.toLowerCase();if(seen.has(k))duplicateTitles.push(i+1);seen.add(k);if(!s.lines.length)emptySlides.push(i+1);if(s.lines.join(' ').length>550)denseSlides.push(i+1);words+=[s.title,...s.lines].join(' ').split(/\s+/).filter(Boolean).length;});return {slides:a.length,words,duplicateTitles,emptySlides,denseSlides};}
const xml=s=>{if(/<!DOCTYPE|<!ENTITY/i.test(s))throw Error('Entidades XML não permitidas');const d=new DOMParser().parseFromString(s,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('XML inválido');return d;};
const nodes=(d,n)=>Array.from(d.getElementsByTagNameNS('*',n));
export async function readPPTX(file,load=zipLoad){
 if(!file||file.size<1||file.size>32*1024*1024)throw Error('PPTX inválido ou acima de 32 MiB');
 const z=await load(),reader=new z.ZipReader(new z.BlobReader(file));try{const entries=await reader.getEntries();if(entries.length>2000)throw Error('Muitas entradas ZIP');let total=0;
 const read=async name=>{const found=entries.filter(e=>e.filename===name),e=found[0];if(found.length!==1||e.encrypted||!Number.isFinite(e.uncompressedSize)||e.uncompressedSize>2000000||(total+=e.uncompressedSize)>12000000)throw Error('Entrada PPTX inválida ou acima do limite');const s=await e.getData(new z.TextWriter());if(s.length>2000000)throw Error('XML excede limite');return s;};
 const pres=xml(await read('ppt/presentation.xml')),rels=xml(await read('ppt/_rels/presentation.xml.rels')),ids=nodes(pres,'sldId');if(!ids.length||ids.length>MAX)throw Error('Use até 40 slides');const slides=[];let truncated=0;
 for(const id of ids){const rid=id.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||id.getAttribute('r:id'),rel=nodes(rels,'Relationship').find(x=>x.getAttribute('Id')===rid);let path=rel?.getAttribute('Target')||'';if(rel?.getAttribute('TargetMode')==='External')throw Error('Slide externo recusado');path=path.startsWith('/')?path.slice(1):'ppt/'+path;if(!/^ppt\/slides\/[A-Za-z0-9_-]+\.xml$/.test(path))throw Error('Caminho de slide inválido');
 const p=nodes(xml(await read(path)),'p').map(e=>nodes(e,'t').map(t=>t.textContent).join('').replace(/\s+/g,' ').trim()).filter(Boolean).filter(t=>!/^JARVIS IA\s*\|\s*\d+\s*\/\s*\d+$/.test(t)),title=p.shift()||'Slide '+(slides.length+1),lines=p.flatMap(x=>wrap(x.replace(/^•\s+/,'')));if(title.length>TITLE||lines.length>LINES)truncated++;slides.push({title:title.slice(0,TITLE),lines:lines.slice(0,LINES)});}
 return {slides:validateSlides(slides),truncated};
 }finally{await reader.close();}
}
let pending;
export function loadPptx(){if(typeof globalThis.PptxGenJS==='function')return Promise.resolve(globalThis.PptxGenJS);if(pending)return pending;
 pending=new Promise((resolve,reject)=>{const s=document.createElement('script');let timer;const fail=()=>{clearTimeout(timer);s.remove();reject(Error('Biblioteca PPTX indisponível; verifique conexão'));};s.src='https://cdn.jsdelivr.net/gh/gitbrent/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';s.onload=()=>{clearTimeout(timer);if(typeof globalThis.PptxGenJS==='function')resolve(globalThis.PptxGenJS);else fail();};s.onerror=fail;timer=setTimeout(fail,12000);document.head.append(s);}).catch(e=>{pending=null;throw e;});return pending;}
export async function writePPTX(a,{theme='dark',images=new Map(),load=loadPptx}={}){
 a=validateSlides(a);if(!['dark','light'].includes(theme))throw Error('Tema inválido');const Pptx=await load(),p=new Pptx();p.layout='LAYOUT_WIDE';p.author='Jarvis IA';
 const dark=theme==='dark',bg=dark?'101B2C':'FFFFFF',fg=dark?'F4F7FA':'18263B',muted=dark?'A9C2D8':'48617A';
 for(let i=0;i<a.length;i++){const item=a[i],s=p.addSlide(),im=images.get(i);s.background={color:bg};
 s.addText(item.title,{x:.55,y:.38,w:12.2,h:1.05,fontFace:'Arial',fontSize:30,bold:true,color:fg,fit:'shrink',margin:0});
 s.addText('JARVIS IA  |  '+(i+1)+' / '+a.length,{x:.55,y:7.04,w:12.2,h:.25,fontSize:10,color:muted,margin:0});
 if(item.lines.length)s.addText(item.lines.map(t=>'• '+t).join('\n'),{x:.65,y:1.65,w:im?6:12,h:5.05,fontFace:'Arial',fontSize:20,color:fg,fit:'shrink',margin:.08,valign:'top',paraSpaceAfterPt:12});
 if(im){if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(im.data)||im.data.length>3000000||!Number.isFinite(im.width)||!Number.isFinite(im.height)||im.width<1||im.height<1)throw Error('Imagem inválida');const k=Math.min(5.8/im.width,4.8/im.height),w=im.width*k,h=im.height*k;s.addImage({data:im.data,x:7+(5.8-w)/2,y:1.65+(4.8-h)/2,w,h});}
 }
 const blob=await p.write({outputType:'blob'});if(!(blob instanceof Blob)||blob.size<4)throw Error('Falha ao gerar PPTX');const sig=new Uint8Array(await blob.slice(0,4).arrayBuffer());if(sig[0]!==80||sig[1]!==75||sig[2]!==3||sig[3]!==4)throw Error('Assinatura PPTX inválida');return blob;
}
