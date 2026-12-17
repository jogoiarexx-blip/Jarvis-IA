import {csvText} from './spreadsheets.js';
const months='janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const pad=n=>String(n).padStart(2,'0');
export const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
export function shift(row){
 if(row.every(x=>!x))return null;
 if(!row[0]||!row[3]||!!row[1]!==!!row[2])throw Error('Complete o turno e o intervalo.');
 const times=row.filter(Boolean);
 if(times.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))throw Error('Horário inválido.');
 const start=minutes(row[0]),offset=times.map(t=>(minutes(t)-start+1440)%1440);
 if(offset.some((x,i)=>i&&x<=offset[i-1]))throw Error('Confira a ordem dos horários. Cada turno deve durar menos de 24 h.');
 return offset.at(-1)-(times.length===4?offset[2]-offset[1]:0);
}
export function cardRequest(q,turns,now=new Date()){
 const explicit=/\b(cartao (?:de )?ponto|folha (?:de )?ponto|espelho de ponto|controle de horas|planilha de (?:horas|ponto)|registro de ponto)\b/.test(q);
 const prev=turns.at(-1);
 const saved=prev?.topic==='cartão de ponto'&&prev.answer.match(/^Cartão de ponto · (\d\d)\/(\d{4}) · (úteis|todos|sábado) · ([\d:,]*)\n/);
 const words=new Set(q.split(/[^a-z]+/));
 const mo=months.findIndex(m=>words.has(m))+1;
 const date=q.match(/\b(0?[1-9]|1[012])[/-](20\d\d)\b/);
 const times=[...q.matchAll(/\b(\d{1,2})(?::(\d\d)|h(\d\d)?)\b/g)].map(m=>pad(m[1])+':'+(m[2]||m[3]||'00'));
 if(!explicit&&/\b(jogo|game|trilha|sobrevivencia|site|abrigo|emergencia)\b/.test(q))return null;
 if(!explicit&&!(saved&&(mo||date||times.length||/^(?:e |agora )?(?:todos os dias|inclua sabado|em branco|mes seguinte|proximo mes|mude o horario|de segunda|sem intervalo|abrir cartao)/.test(q))))return null;
 if(/\b(nao|nunca|nem|n)\b/.test(q))return null;
 const reuse=saved&&!/\b(novo|outra)\b/.test(q);
 let month=Number(date?.[1]||mo||(reuse&&saved[1])||now.getMonth()+1);
 let year=Number(q.match(/\b20\d\d\b/)?.[0]||(reuse&&saved[2])||now.getFullYear());
 if(/mes seguinte|proximo mes/.test(q)&&++month===13){month=1;year++;}
 const days=/todos os dias|a domingo/.test(q)?'todos':/a sexta|dias uteis|sem sabado/.test(q)?'úteis':/sabado/.test(q)?'sábado':reuse?saved[3]:'úteis';
 let row=reuse&&saved[4]?saved[4].split(','):['','','',''];
 if(row.length===2)row=[row[0],'','',row[1]];
 if(times.length===2&&/\b(intervalo|almoco|pausa)\b/.test(q)&&!/sem (?:intervalo|pausa|almoco)/.test(q))
  return {text:'Para descontar o intervalo, informe os quatro horários. Exemplo 08:00, 12:00, 13:00 e 17:00.'};
 if(times.length===2)row=[times[0],'','',times[1]];
 else if(times.length===4)row=times;
 else if(times.length||/\b\d{1,2}:|\b\d+h\d/.test(q))return {text:'Informe entrada e saída, por exemplo 08:00 e 17:00. Para descontar a pausa, passe quatro horários em ordem, incluindo a saída e a volta do intervalo.'};
 if(/em branco/.test(q))row=['','','',''];
 if(/sem intervalo/.test(q))row=[row[0],'','',row[3]];
 try{if(row.length!==4)throw Error('Revise os horários.');shift(row);}catch(e){return {text:e.message};}
 const rows=[];
 for(let d=1;d<=new Date(year,month,0).getDate();d++){
  const weekday=new Date(year,month-1,d).getDay();
  const use=days==='todos'||weekday>0&&(weekday<6||days==='sábado');
  rows.push([pad(d)+'/'+pad(month)+'/'+year+' '+['dom','seg','ter','qua','qui','sex','sáb'][weekday],...use?row:['','','','']]);
 }
 const total=rows.reduce((sum,r)=>sum+shift(r.slice(1)),0);
 return {topic:'cartão de ponto',card:{rows,month,year},text:'Cartão de ponto · '+pad(month)+'/'+year+' · '+days+' · '+(total?row.filter(Boolean).join(','):'')+'\n'+rows.length+' dias. '+(total?'Modelo previsto de '+clock(total)+' h. Confira pausas, viradas de dia, feriados e faltas.':'Preencha os horários no editor.')+' O modelo não comprova presença. Edite, imprima ou baixe o CSV antes de fechar. No chat, peça outro mês ou passe quatro horários em ordem.'};
}

export function showCard({rows,month,year}){
 const modal=document.createElement('dialog');
 modal.className='time-card';
 modal.innerHTML='<form method="dialog"><button>Fechar</button></form><h2></h2><label>Nome <input maxlength="80"></label> <label>Empresa <input maxlength="80"></label><p>Entrada · pausa · retorno · saída. Saída anterior à entrada conta no dia seguinte. Deixe a pausa e o retorno vazios se não houve intervalo.</p><div><table><thead><tr><th>Data</th><th>Entrada</th><th>Pausa</th><th>Retorno</th><th>Saída</th><th>Horas</th></tr></thead><tbody></tbody></table></div><footer><strong aria-live="polite"></strong> <button>CSV</button> <button>Imprimir</button></footer>';
 modal.querySelector('h2').textContent='Cartão de ponto · '+pad(month)+'/'+year;
 const [name,company]=modal.querySelectorAll('input'),[save,print]=modal.querySelectorAll('footer button');
 const body=modal.querySelector('tbody');
 for(const [date,...times] of rows){
  const tr=body.insertRow();tr.insertCell().textContent=date;
  times.forEach((t,i)=>{
   const field=document.createElement('input');field.type='time';field.value=t;
   field.setAttribute('aria-label',date+' '+modal.querySelectorAll('th')[i+1].textContent);
   tr.insertCell().append(field);
  });
  tr.insertCell();
 }
 let grid;
 function recalc(){
  let total=0,errors=0;
  grid=[['Nome',name.value],['Empresa',company.value],Array.from(modal.querySelectorAll('th'),el=>el.textContent)];
  for(const tr of body.rows){
   const fields=Array.from(tr.querySelectorAll('input')),values=fields.map(f=>f.value),last=tr.cells[5];
   try{
    if(fields.some(f=>!f.validity.valid))throw Error();
    const n=shift(values);total+=n;last.textContent=n===null?'':clock(n);
   }catch{errors++;last.textContent='Revisar';}
   grid.push([tr.cells[0].textContent,...values,last.textContent]);
  }
  grid.push(['Total','','','','',clock(total)]);
  modal.querySelector('strong').textContent=errors?'Revise '+errors+' linha(s)':'Total '+clock(total);
  print.disabled=save.disabled=!!errors;
 }
 modal.oninput=recalc;recalc();
 save.onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',csvText(grid,';',{safe:true})],{type:'text/csv;charset=utf-8'}));
  a.download='ponto-'+year+'-'+pad(month)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 print.onclick=()=>{
  const page=window.open('about:blank','_blank');
  if(!page){window.print();return;}
  page.opener=null;
  const doc=page.document;
  doc.title=modal.querySelector('h2').textContent;
  const style=doc.createElement('style');
  style.textContent='body{font:10pt system-ui;color:#112535}table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #bbb;padding:3px}tr:nth-child(1),tr:last-child{font-weight:bold;background:#e5f3f4}p{overflow-wrap:anywhere}@media print{button{display:none}}';
  doc.head.append(style);
  const h=doc.createElement('h2'),info=doc.createElement('p'),table=doc.createElement('table'),retry=doc.createElement('button');
  h.textContent=doc.title;
  info.textContent='Nome '+name.value+' · Empresa '+company.value;
  for(const row of grid.slice(2)){
   const line=table.insertRow();
   for(const cell of row)line.insertCell().textContent=cell;
  }
  retry.textContent='Imprimir';retry.onclick=()=>page.print();
  doc.body.append(h,info,table,retry);
  page.print();
 };
 modal.onclose=()=>{modal.remove();document.getElementById('message')?.focus({preventScroll:true});};
 document.body.append(modal);modal.showModal();
}
