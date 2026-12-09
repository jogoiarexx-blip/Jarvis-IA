import {generate,registerDocumentConverters} from './document-converters.js';
import {readPDF,readWord,asText} from './office-readers.js';
import {FileLibrary,createRegistry} from './files.js';
export function mountFiles(indexText){const $=id=>document.getElementById(id),lib=new FileLibrary(),registry=createRegistry(),out=$('files-result');let busy=false;
 registry.registerReader('pdf',readPDF);registry.registerReader('zip',async f=>{if(!/\.docx$/i.test(f.name))throw Error('Somente DOCX nesta etapa');return readWord(f);});
 registerDocumentConverters(registry);
 $('generate-document').onclick=async()=>{if(busy)return;busy=true;try{const to=$('generate-format').value;download(await generate($('generate-text').value,to),'jarvis-documento.'+to);out.textContent='Documento gerado; assinatura verificada.';}catch(e){out.textContent=e.message;}finally{busy=false;}};
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function render(){const root=$('files-list');root.replaceChildren();$('files-count').textContent=lib.items.size+' arquivos · '+lib.total+' bytes em sessão';
 for(const item of lib.items.values()){const row=document.createElement('div'),p=document.createElement('p'),cap=registry.capabilities(item.format);p.textContent=item.file.name+' | '+item.format+' ('+item.confidence+') | '+item.file.size+' bytes'+(item.mismatch?' | extensão divergente':'')+' | '+(cap.read?'leitura disponível':'leitor pendente');row.append(p);
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{if(busy)return;busy=true;try{await fn();}catch(e){out.textContent=e.message;}finally{busy=false;}};row.append(b);};
 if(cap.read)button('Ler texto',async()=>{const d=await registry.read(item.format,item.file);out.textContent=typeof d==='string'?d.slice(0,12000):JSON.stringify(d.metadata)+'\n'+(d.warning||'')+'\n'+asText(d).slice(0,12000);});
 if(cap.read)button('Indexar conhecimento',async()=>{const d=await registry.read(item.format,item.file),t=typeof d==='string'?d:asText(d);if(!confirm('Armazenar texto extraído na biblioteca?'))return;indexText(item.file.name,t);out.textContent='Texto indexado.';});
 for(const to of cap.convert)button('Converter para '+to,async()=>{if(!confirm('Converter conteúdo textual? Layout e imagens podem ser perdidos.'))return;download(await registry.convert(item.format,to,item.file),item.file.name.replace(/\.[^.]+$/,'')+'.'+to);out.textContent='Conversão preparada.';});
 button('Baixar original',()=>download(item.file,item.file.name));button('Remover',()=>{lib.remove(item.id);out.textContent='Arquivo removido da sessão.';render();});root.append(row);}}
 $('files-input').onchange=async e=>{if(busy){e.target.value='';return;}busy=true;const errors=[];try{for(const f of Array.from(e.target.files).slice(0,32)){try{await lib.add(f);}catch(err){errors.push(f.name+': '+err.message);}}out.textContent=errors.join('\n')||'Importação concluída.';render();}finally{busy=false;e.target.value='';}};
 $('files-clear').onclick=()=>{if(busy||!confirm('Remover todos os arquivos da sessão?'))return;lib.clear();out.textContent='Sessão limpa.';render();};render();}
