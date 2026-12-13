import {readVault,archiveSnapshots,deleteArchived,clearVault,searchVault,exportVault,importVault} from './conversation-vault.js';
export function mountVault({getActive,getSaved,restore,download,isBusy}){
 const parent=document.getElementById('chat-sessions'),el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const panel=el('details'),summary=el('summary','Arquivo de memória (IndexedDB)'),help=el('p','Guarde cópias de até 100 conversas neste navegador. As conversas ativas e o arquivo são separados. Excluir um não apaga o outro. Não há sincronização nem aprendizado automático.');
 const status=el('p'),list=el('div'),query=el('input');status.setAttribute('aria-live','polite');query.placeholder='Buscar no arquivo';query.maxLength=200;query.setAttribute('aria-label','Buscar no arquivo');
 const buttons=[],button=(label,action)=>{const b=el('button',label);b.type='button';buttons.push(b);b.onclick=()=>run(action);return b;};
 let busy=false,rows=[];
 async function run(action){if(busy||isBusy())return;busy=true;for(const b of buttons)b.disabled=true;
  try{await action();}catch(e){status.textContent='Arquivo: '+e.message;}finally{busy=false;for(const b of buttons)b.disabled=false;}}
 function render(){
  list.replaceChildren();const q=query.value.trim(),hits=q?searchVault(rows,q):null;
  const shown=hits?hits.map(h=>({chat:rows.find(c=>c.id===h.id),hit:h})):rows.map(chat=>({chat}));
  for(const {chat,hit} of shown){
   const item=el('div'),title=el('strong',chat.title),meta=el('p',chat.at.slice(0,10)+' • '+chat.turns.length+' mensagens do usuário');
   const open=el('button','Reabrir cópia'),del=el('button','Excluir do arquivo');open.type=del.type='button';
   open.onclick=()=>run(async()=>{if(await restore(chat,hit?.index))status.textContent='Cópia aberta na conversa atual.';});
   del.onclick=()=>run(async()=>{if(!confirm('Excluir esta cópia do arquivo IndexedDB?'))return;rows=await deleteArchived(indexedDB,chat.id,true);render();status.textContent='Cópia excluída.';});
   item.append(title,meta);if(hit)item.append(el('p',(hit.method==='alias'?'Termo equivalente: ':'Trecho histórico: ')+hit.input+' / '+hit.answer));
   item.append(open,del);list.append(item);
  }
  if(!shown.length)list.append(el('p',q?'Nenhum trecho encontrado.':'Nenhuma conversa arquivada.'));
 }
 async function refresh(){rows=await readVault(indexedDB);render();status.textContent=rows.length+'/100 conversas arquivadas.';}
 const save=button('Arquivar conversa atual',async()=>{const c=getActive();if(!c.turns.length)throw Error('Conversa vazia');if(!confirm('Guardar uma cópia desta conversa no arquivo local? Uma cópia anterior desta mesma conversa será atualizada.'))return;rows=await archiveSnapshots(indexedDB,[c],{approved:true,replace:true});render();status.textContent='Conversa arquivada.';});
 const migrate=button('Copiar histórico salvo',async()=>{const chats=getSaved();if(!chats.length)throw Error('Não há histórico salvo');if(!confirm('Copiar as conversas salvas para IndexedDB sem apagar os originais nem substituir cópias existentes?'))return;rows=await archiveSnapshots(indexedDB,chats,{approved:true});render();status.textContent='Histórico copiado; originais preservados.';});
 const reload=button('Atualizar arquivo',refresh);
 const exp=button('Exportar arquivo JSON',async()=>{rows=await readVault(indexedDB);download(exportVault(rows),'application/json','jarvis-arquivo-conversas.json');});
 const clear=button('Apagar todo o arquivo',async()=>{if(!confirm('Apagar todas as cópias em IndexedDB? O histórico ativo permanecerá separado.'))return;rows=await clearVault(indexedDB,true);render();status.textContent='Arquivo apagado.';});
 const importLabel=el('label','Importar arquivo JSON '),input=el('input');input.type='file';input.accept='.json,application/json';importLabel.append(input);
 input.onchange=()=>{const f=input.files[0];input.value='';if(!f)return;run(async()=>{if(f.size>12000000)throw Error('Arquivo acima do limite');const imported=importVault(await f.text());if(!confirm('Importar '+imported.length+' cópias, preservando as já existentes?'))return;rows=await archiveSnapshots(indexedDB,imported,{approved:true});render();status.textContent='Arquivo importado.';});};
 query.oninput=render;panel.ontoggle=()=>{if(panel.open)run(refresh);};
 panel.append(summary,help,save,migrate,reload,exp,importLabel,clear,query,status,list);parent.after(panel);
 return {panel,refresh};
}
