import {FileLibrary,createRegistry} from './files.js';
export function mountFiles(){const $=id=>document.getElementById(id),lib=new FileLibrary(),registry=createRegistry(),out=$('files-result');let busy=false;
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function render(){const root=$('files-list');root.replaceChildren();$('files-count').textContent=lib.items.size+' arquivos · '+lib.total+' bytes em sessão';
 for(const item of lib.items.values()){const row=document.createElement('div'),p=document.createElement('p'),cap=registry.capabilities(item.format);p.textContent=item.file.name+' | '+item.format+' ('+item.confidence+') | '+item.file.size+' bytes'+(item.mismatch?' | extensão divergente':'')+' | '+(cap.read?'leitura disponível':'leitor pendente');row.append(p);
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{if(busy)return;busy=true;try{await fn();}catch(e){out.textContent=e.message;}finally{busy=false;}};row.append(b);};
 if(cap.read)button('Ler texto',async()=>{out.textContent=(await registry.read(item.format,item.file)).slice(0,12000);});
 for(const to of cap.convert)button('Converter para '+to,async()=>{download(await registry.convert(item.format,to,item.file),item.file.name.replace(/\.[^.]+$/,'')+'.'+to);out.textContent='Conversão preparada.';});
 button('Baixar original',()=>download(item.file,item.file.name));button('Remover',()=>{lib.remove(item.id);out.textContent='Arquivo removido da sessão.';render();});root.append(row);}}
 $('files-input').onchange=async e=>{if(busy){e.target.value='';return;}busy=true;const errors=[];try{for(const f of Array.from(e.target.files).slice(0,32)){try{await lib.add(f);}catch(err){errors.push(f.name+': '+err.message);}}out.textContent=errors.join('\n')||'Importação concluída.';render();}finally{busy=false;e.target.value='';}};
 $('files-clear').onclick=()=>{if(busy||!confirm('Remover todos os arquivos da sessão?'))return;lib.clear();out.textContent='Sessão limpa.';render();};render();}
