import {connections} from './game-structure.js';
const join=a=>a.slice(0,25).join('\n')+(a.length>25?'\n… e mais '+(a.length-25):'');
export function mountStructure(openEditor){
 const $=id=>document.getElementById(id),panel=$('game-map'),filter=$('game-filter'),select=$('game-path');
 let graph=null,editable=new Set(),originals=new Map(),revision=0;
 $('game-read').ontoggle=async()=>{
  if(!$('game-read').open)return;
  const ticket=++revision,source=originals.get(select.value);
  if(!source)return;
  let text;
  try{
   text=await source.slice(0,32000).text();
   if(text.includes('\0'))text='Conteúdo binário.';
   else if(source.size>32000)text+='\n… prévia limitada aos primeiros 32.000 bytes.';
  }catch{text='Não foi possível ler o arquivo.';}
  if(ticket===revision)$('game-content').textContent=text;
 };
 function show(){
  const path=select.value;
  revision++;$('game-read').open=false;$('game-content').textContent='';
  $('game-read').hidden=!/\.(?:html?|css|js|ts|cjs|mjs|jsx|tsx|json|gd|lua|toml|py|txt|md|glsl|rs|java|cpp|c|cs)$/i.test(path);
  $('game-neighbors').replaceChildren();
  $('game-edit').disabled=!editable.has(path);
  if(!path){$('game-links').textContent='Nenhum arquivo encontrado.';return;}
  const r=connections(graph,path);
  const nearby=new Set([...r.outgoing.map(e=>e.to),...r.incoming.map(e=>e.from)]);
  for(const dest of [...nearby].slice(0,12)){
   const btn=document.createElement('button');btn.type='button';btn.textContent='Abrir '+dest;
   btn.onclick=()=>{filter.value='';fill();select.value=dest;show();select.focus();};
   $('game-neighbors').append(btn);
  }
  const blocks=[path,editable.has(path)?'Edição disponível em uma cópia.':'Somente inventário ou análise.'];
  for(const [heading,items] of [
   ['Usa',r.outgoing.map(x=>'Linha '+x.line+' → '+x.to)],
   ['Usado por',r.incoming.map(x=>x.from+' · linha '+x.line)],
   ['Pode afetar direta ou indiretamente',r.affected],
   ['Caminhos não encontrados',r.missing.map(x=>'Linha '+x.line+' · '+x.ref)]
  ])if(items.length)blocks.push(heading+' ('+items.length+')\n'+join(items));
  if(blocks.length===2)blocks.push('Sem relações identificadas na amostra.');
  $('game-links').textContent=blocks.join('\n\n');
 }
 function fill(){
  const q=filter.value.toLowerCase().trim(),frag=document.createDocumentFragment();
  for(const e of graph.entries){
   if(!e.path.toLowerCase().includes(q))continue;
   const op=document.createElement('option');op.value=e.path;op.textContent=e.path+' · '+e.size.toLocaleString('pt-BR')+' B';
   frag.append(op);
  }
  select.replaceChildren(frag);
  if(!q&&graph.starts.length)select.value=graph.starts.find(x=>/index\.html?$/i.test(x))||graph.starts[0];
  show();
 }
 filter.oninput=fill;select.onchange=show;
 $('game-edit').onclick=()=>openEditor(select.value);
 return (g,sources=[],files=[])=>{
  originals=new Map(files.map(f=>[f.webkitRelativePath,f]));
  revision++;$('game-content').textContent='';$('game-neighbors').replaceChildren();
  graph=g;editable=new Set(sources.map(f=>f.path));panel.hidden=!g;
  filter.value='';select.replaceChildren();$('game-links').textContent='';$('game-structure').textContent='';
  if(!graph)return;
  const notes=[g.entries.length+' arquivos · '+editable.size+' editáveis · '+g.links.length+' ligações · '+g.missing.length+' caminhos a conferir'];
  if(g.hints.length)notes.push('Indícios de tecnologia · '+g.hints.join(', '));
  for(const [label,items] of [
   ['Entradas e manifestos possíveis',g.starts],['Pacotes declarados',g.declared],
   ['Referências externas ou de pacote',g.external],['Caminhos a conferir',g.missing.map(m=>m.from+':'+m.line+' → '+m.ref)],
   ['Ciclos possíveis',g.cycles.map(c=>c.join(' → '))],['Páginas omitidas',g.skipped]
  ])if(items.length)notes.push(label+'\n'+join(items));
  if(g.cut)notes.push('Limite de 6.000 relações atingido.');
  $('game-structure').textContent=notes.join('\n\n');fill();
 };
}
