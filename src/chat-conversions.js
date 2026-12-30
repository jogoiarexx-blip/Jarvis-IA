import {escapeHTML} from './document-converters.js';
import {parseCSV,csvText,validateGrid} from './spreadsheets.js';
import {outputName} from './converters.js';
import {processImage,imageFormats} from './image-processing.js';

const aliases={foto:'imagem',figura:'imagem',anexo:'arquivo',word:'docx',excel:'xlsx',powerpoint:'pptx',jpg:'jpeg',texto:'txt'};
const format=name=>aliases[name]||name;
const types=new Set(['arquivo','imagem','documento','planilha','texto','pdf','docx','txt','jpeg','png','webp','csv','json','xlsx','pptx','audio','glb','gltf','modelo']);
const targets=new Set(['pdf','docx','txt','html','jpeg','png','webp','csv','json','xlsx','pptx','wav','glb','gltf']);
// Match the entire request. Never drop a condition or a second action.
export function conversionWords(q){
 if(q.length>240||/[\n\r;:]/.test(q))return null;
 const s=q.replace(/\s+/g,' ').replace(/,? (?:por favor|pfv|pra mim|para mim)$/,'')
  .replace(/^(?:(?:por favor|pfv)[, ]+)?(?:(?:voce |vc )?(?:pode|consegue|poderia|quero|preciso|gostaria de) )?/,'')
  .replace(/^(?:converter|converta|converte|transformar|transforme|transforma|passar|passe|passa|mudar|mude|salvar|salve|exportar|exporte) (?:pra mim )?/,'')
  .replace(/^(?:o|a|um|uma|este|esse|esta|essa|meu|minha) /,'');
 const m=s.match(/^(?:(?:([a-z0-9]+)(?: anexad[oa])? )?(?:para|pra|em|como|->|→) )?(?:o |a )?(?:formato )?([a-z0-9]+)$/);
 if(!m)return null;
 const from=m[1]?format(m[1]):'arquivo',to=format(m[2]);
 if(!types.has(from)||!targets.has(to))return null;
 return {from,to};
}
export function extraPlan(info,from,to){
 const image=imageFormats.includes(info.type);
 const json=info.type==='text'&&/\.json$/i.test(info.name);
 const source=json?'json':info.type;
 if(to==='pdf'&&image){
  if(!['arquivo','imagem',source].includes(from))throw Error('O formato pedido não corresponde à imagem anexada.');
  return {title:'Imagem para PDF',steps:['Ajustar a imagem em uma página A4 sem cortar','Gerar PDF local com fundo branco'],warning:'Imagem estática em JPEG de até 4096 px por lado. Sem animação, transparência ou texto pesquisável.'};
 }
 if(to==='html'&&(source==='csv'||json||from==='json')){
  if(!['csv','json'].includes(source)||!['arquivo',source,...(source==='csv'?['planilha']:[])].includes(from))throw Error('O formato solicitado não corresponde à tabela.');
  if(info.bytes>1000000)throw Error('Tabela acima de 1 MB.');
  return {title:source.toUpperCase()+' para HTML',steps:['Conferir a tabela','Criar uma página com cabeçalhos e rolagem lateral'],warning:'Somente valores, sem scripts ou fórmulas ativas. JSON deve conter uma lista de objetos planos.'};
 }
 if(to==='json'||from==='json'||json&&to==='csv'){
  if(!['arquivo',source,...(source==='csv'?['planilha']:[])].includes(from)||!(source==='csv'&&to==='json'||json&&to==='csv'))
   throw Error('Use uma tabela CSV com cabeçalhos ou um JSON com uma lista de objetos simples para converter entre CSV e JSON.');
  if(info.bytes>1000000)throw Error('Tabela acima de 1 MB.');
  return {title:source.toUpperCase()+' para '+to.toUpperCase(),steps:['Validar colunas e dados','Gerar cópia local em UTF-8'],warning:'Até 1.000 linhas contando o cabeçalho e 64 colunas. CSV vira texto no JSON. Na saída CSV, valores nulos ficam vazios e possíveis fórmulas recebem apóstrofo.'};
 }
 return null;
}
function tableRows(raw,from,sep){
 if(from==='csv'){
  const [head,...rows]=parseCSV(raw,sep);
  if(!head||!rows.length||head.some(k=>!k.trim()||k.length>120)||new Set(head.map(k=>k.trim())).size!==head.length)throw Error('Use cabeçalhos únicos de até 120 caracteres e pelo menos uma linha de dados.');
  if(head.length===1&&head[0].includes(sep===';'?',':';'))throw Error('Confira o separador CSV selecionado.');
  if(rows.some(r=>r.length!==head.length))throw Error('A quantidade de colunas varia entre linhas. Confira o separador.');
  return [head,...rows];
 }
 if(from!=='json')throw Error('Origem inválida');
 const list=JSON.parse(raw.replace(/^\uFEFF/,''));
 if(!Array.isArray(list)||!list.length||list.length>999)throw Error('Use uma lista JSON de 1 a 999 objetos.');
 const fields=new Set();
 for(const row of list){
  if(!row||typeof row!=='object'||Array.isArray(row))throw Error('Cada linha deve ser um objeto JSON.');
  for(const [key,v] of Object.entries(row)){
   if(!key.trim()||key.length>120||fields.add(key).size>64)throw Error('Confira os nomes e o limite de 64 colunas.');
   if(v!==null&&typeof v==='object'||typeof v==='number'&&(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v)))throw Error('Use valores simples. Escreva números inteiros muito grandes entre aspas.');
  }
 }
 if(!fields.size||fields.size*(list.length+1)>20000)throw Error('A tabela precisa de colunas e deve caber em 20.000 células.');
 const head=[...fields],rows=list.map(row=>head.map(k=>Object.hasOwn(row,k)?String(row[k]??''):''));
 return validateGrid([head,...rows]);
}
export function convertTable(raw,to,sep,from=to==='json'?'csv':'json'){
 const [head,...rows]=tableRows(raw,from,sep);
 if(to==='json')return JSON.stringify(rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]]))),null,2);
 if(to==='csv')return '\uFEFF'+csvText([head,...rows],sep,{safe:true});
 if(to!=='html')throw Error('Destino inválido');
 const cell=v=>'<td>'+escapeHTML(v)+'</td>';
 const labels=head.map(k=>'<th scope="col">'+escapeHTML(k)+'</th>').join('');
 return '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>Tabela</title><style>body{font:16px system-ui;color:#143045;margin:3vw}main{overflow:auto}table{border-collapse:collapse;width:100%}caption{font-weight:bold;padding:1em}th,td{text-align:left;padding:.65em;border:1px solid #a0bbcc;white-space:pre-wrap;overflow-wrap:anywhere;min-width:6em}th{background:#143045;color:white}tr:nth-child(even){background:#edf5fa}</style>'+
  '<main tabindex="0"><table><caption>'+rows.length+(rows.length===1?' registro':' registros')+'</caption><thead><tr>'+labels+'</tr></thead><tbody>'+
  rows.map(row=>'<tr>'+row.map(cell).join('')+'</tr>').join('')+'</tbody></table></main></html>';
}

// A fixed PDF structure embeds only a browser-encoded JPEG. All offsets are bytes.
export function photoPdf({blob,width,height}){
 if(blob.type!=='image/jpeg'||!blob.size||![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=4096))throw Error('Imagem JPEG inválida.');
 const [w,h]=width>height?[842,595]:[595,842],scale=Math.min((w-36)/width,(h-36)/height);
 const iw=width*scale,ih=height*scale;
 const matrix=[iw,0,0,ih,(w-iw)/2,(h-ih)/2].map(x=>x.toFixed(3)).join(' ');
 const stream='q\n'+matrix+' cm\n/Photo Do\nQ\n';
 const chunks=[],offsets=[];
 let bytes=0;
 function add(x){chunks.push(x);bytes+=typeof x==='string'?x.length:x.size;}
 function object(body,data){
  offsets.push(bytes);add(offsets.length+' 0 obj\n<< '+body+' >>\n');
  if(data){add('stream\n');add(data);add('\nendstream\n');}
  add('endobj\n');
 }
 add('%PDF-1.4\n');
 object('/Type /Catalog /Pages 2 0 R');
 object('/Type /Pages /Kids [3 0 R] /Count 1');
 object('/Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R');
 object('/Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+blob.size,blob);
 object('/Length '+stream.length,stream);
 const xref=bytes;
 add('xref\n0 6\n0000000000 65535 f \n');
 for(const offset of offsets)add(String(offset).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
export async function convertExtra(file,{request,delimiter,plan}){
 const {to}=request;
 let blob;
 if(to==='pdf'){
  const image=await processImage(file,{to:'jpeg',quality:.92,max:4096});
  blob=photoPdf(image);
 }else{
  const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
  const converted=convertTable(raw,to,delimiter,file.name.split('.').pop().toLowerCase());
  blob=new Blob([converted],{type:to==='json'?'application/json':to==='html'?'text/html;charset=utf-8':'text/csv;charset=utf-8'});
 }
 if(!blob.size||blob.size>32*1024*1024)throw Error('Saída vazia ou acima de 32 MiB.');
 const name=outputName(file.name,to);
 return {ok:true,outputs:[{kind:'file',name,blob,integrity:{status:plan.title,warnings:[plan.warning]}}],summary:'Conversão concluída. Use “Baixar '+name+'” para salvar a cópia.'};
}
