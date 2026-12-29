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
 const s=q.replace(/\s+/g,' ').replace(/,? (?:por favor|pfv)$/,'')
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
 if(to==='json'||from==='json'||json&&to==='csv'){
  if(!['arquivo',source,...(source==='csv'?['planilha']:[])].includes(from)||!(source==='csv'&&to==='json'||json&&to==='csv'))
   throw Error('Use uma tabela CSV com cabeçalhos ou um JSON com uma lista de objetos simples para converter entre CSV e JSON.');
  if(info.bytes>1000000)throw Error('Tabela acima de 1 MB.');
  return {title:source.toUpperCase()+' para '+to.toUpperCase(),steps:['Validar colunas e dados','Gerar cópia local em UTF-8'],warning:'Até 1.000 linhas contando o cabeçalho e 64 colunas. CSV vira texto no JSON. Na saída CSV, valores nulos ficam vazios e possíveis fórmulas recebem apóstrofo.'};
 }
 return null;
}
export function convertTable(raw,to,sep){
 if(to==='json'){
  const [head,...rows]=parseCSV(raw,sep);
  if(!head||!rows.length||head.some(k=>!k.trim()||k.length>120)||new Set(head.map(k=>k.trim())).size!==head.length)throw Error('Use cabeçalhos únicos de até 120 caracteres e pelo menos uma linha de dados.');
  if(head.length===1&&head[0].includes(sep===';'?',':';'))throw Error('Confira o separador CSV selecionado.');
  if(rows.some(r=>r.length!==head.length))throw Error('A quantidade de colunas varia entre linhas. Confira o separador.');
  return JSON.stringify(rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]]))),null,2);
 }
 if(to!=='csv')throw Error('Destino inválido');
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
 return '\uFEFF'+csvText(validateGrid([head,...rows]),sep,{safe:true});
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
  const converted=convertTable(raw,to,delimiter);
  blob=new Blob([converted],{type:to==='json'?'application/json':'text/csv;charset=utf-8'});
 }
 if(!blob.size||blob.size>32*1024*1024)throw Error('Saída vazia ou acima de 32 MiB.');
 const name=outputName(file.name,to);
 return {ok:true,outputs:[{kind:'file',name,blob,integrity:{status:plan.title,warnings:[plan.warning]}}],summary:'Conversão concluída. Use “Baixar '+name+'” para salvar a cópia.'};
}
