import {compareFrames} from './frame-review.js';
export function mountFrameReview(){
 const $=id=>document.getElementById(id);
 const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
 let base=null,current=null;
 function compare(){
  $('frame-reset').disabled=!base;
  if(!base){$('frame-delta').textContent='Guarde uma referência nesta aba e analise outra versão com os mesmos nomes de arquivo.';return;}
  if(current===base){$('frame-delta').textContent='Referência guardada nesta aba. Analise a segunda versão.';return;}
  try{
   const rows=compareFrames(base,current);
   $('frame-delta').textContent='Ocorrências por arquivo, função e regra · '+base.total+' → '+current.total+'\n'+
    (rows.map(r=>r.path+' · '+r.fn+' · '+r.title+' · '+r.before+' → '+r.after).join('\n')||'Contagens iguais.')+
    '\nRenomear uma função pode mudar a contagem. Confirme o efeito com as medições A/B.';
  }catch(e){$('frame-delta').textContent=e.message;}
 }
 $('frame-base').onclick=()=>{if(current){base=current;compare();}};
 $('frame-reset').onclick=()=>{base=null;compare();};
 $('frame-download').onclick=()=>{
  if(!current)return;
  const text=[$('frame-status').textContent,$('frame-delta').textContent,...Array.from($('frame-findings').children,el=>Array.from(el.children,x=>x.textContent).join('\n')||el.textContent)].join('\n\n');
  const a=make('a','');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='revisao-do-jogo.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 };
 return report=>{
  current=report;
  $('frame-panel').hidden=!report;
  const root=$('frame-findings');root.replaceChildren();
  if(!report)return;
  const {scanned,errors,skipped,total,findings}=report;
  $('frame-base').disabled=!scanned||!!errors.length||!!skipped.length||total!==findings.length;
  $('frame-status').textContent=scanned+' arquivo(s) JS analisado(s) · '+errors.length+' com erro de sintaxe · '+skipped.length+' omitido(s) · '+findings.length+' de '+total+' alertas. Análise local de JS, MJS e CJS. Prioridade 1 indica o que investigar primeiro. Os exemplos exigem adaptação. Nenhum código foi executado.';
  for(const e of errors)root.append(make('p',e.path+' · linha '+e.line+', coluna '+e.column+' · Sintaxe não reconhecida. Confira a instrução e os delimitadores anteriores. JSX e TypeScript exigem outro analisador.'));
  for(const e of skipped.slice(0,20))root.append(make('p',e.path+' · '+e.reason));
  if(report.imports.length){
   const group=make('details','');group.open=true;
   group.append(make('summary','Confira os caminhos de módulos · '+report.imports.length+' ocorrência(s)'));
   for(const x of report.imports.slice(0,30)){
    group.append(make('p',x.from+':'+x.line+' · '+x.ref+' · '+(x.match?'Confira maiúsculas e minúsculas. O caminho selecionado é '+x.match:'Ausente na seleção. Inclua a pasta completa e verifique o caminho relativo.')));
   }
   group.append(make('p','Até 30 ocorrências exibidas. Confirme a resolução no ambiente publicado. O empacotador pode alterar os caminhos.'));
   root.append(group);
  }
  for(const f of findings){
   const row=make('details','');
   row.open=root.childElementCount===0;
   row.append(make('summary','P'+f.priority+' · '+f.title+' · '+f.path+':'+f.line+':'+f.column),
    make('p',f.fn+' · '+(f.direct?'Callback de animação identificado':'Possível atualização pelo nome da função')+(f.loop?' · Dentro de uma repetição':'')),
    make('p',f.risk+' '+f.proposal),make('pre',f.example),make('p','Como verificar · '+f.check));
   root.append(row);
  }
  if(scanned&&!total)root.append(make('p','Nenhum padrão listado foi encontrado no código analisado. Ainda pode haver problemas em outras funções.'));
  compare();
 };
}
