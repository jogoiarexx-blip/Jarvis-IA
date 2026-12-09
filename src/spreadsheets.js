// CP29: bounded tabular processing and safe formula subset.
export const MAX_ROWS=1000,MAX_COLS=64,MAX_CELLS=20000;
export function validateGrid(rows){
 if(!Array.isArray(rows)||rows.length>MAX_ROWS)throw Error('Limite de 1000 linhas');
 let count=0;return rows.map(r=>{if(!Array.isArray(r)||r.length>MAX_COLS||(count+=r.length)>MAX_CELLS)throw Error('Limite de células ou colunas');return r.map(v=>{if(typeof v!=='string'||v.length>4000)throw Error('Célula inválida ou acima de 4000 caracteres');return v;});});
}
export function parseCSV(text,delimiter=';'){
 if(typeof text!=='string'||text.length>1000000||![';',',','\t'].includes(delimiter))throw Error('CSV inválido ou acima de 1 milhão de caracteres');
 text=text.replace(/^\uFEFF/,'');if(!text)return [];
 let rows=[],row=[],field='',quoted=false,closed=false;
 const push=()=>{if(row.length>=MAX_COLS||field.length>4000)throw Error('Limite de célula');row.push(field);field='';closed=false;};
 const line=()=>{push();rows.push(row);if(rows.length>MAX_ROWS)throw Error('Limite de linhas');row=[];};
 for(let i=0;i<text.length;i++){const c=text[i];
 if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;}
 else if(c===delimiter)push();
 else if(c==='\n'||c==='\r'){line();if(c==='\r'&&text[i+1]==='\n')i++;}
 else if(c==='"'&&!field&&!closed)quoted=true;
 else{if(closed||c==='"')throw Error('Aspas CSV inválidas');field+=c;}
 if(field.length>4000)throw Error('Célula muito longa');
 }
 if(quoted)throw Error('Aspas CSV não fechadas');if(row.length||field||closed||text.endsWith(delimiter))line();
 return validateGrid(rows);
}
export function csvText(rows,delimiter=';',{safe=false}={}){
 if(![';',',','\t'].includes(delimiter))throw Error('Separador inválido');
 return validateGrid(rows).map(row=>row.map(value=>{let s=value;if(safe&&/^[\s\u0000-\u001f]*[=+\-@]/.test(s)&&numeric(s)===null)s="'"+s;return s===''||s.includes(delimiter)||/["\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;}).join(delimiter)).join('\r\n');
}
export function numeric(v){
 if(typeof v!=='string')return null;const s=v.trim();if(!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(s))return null;
 const n=Number(s.replace(',','.'));return Number.isFinite(n)?n:null;
}
export function colName(i){let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;}
export function address(s){const m=/^([A-Z]{1,2})([1-9]\d{0,3})$/i.exec(s);if(!m)throw Error('Referência inválida');let c=0;for(const ch of m[1].toUpperCase())c=c*26+ch.charCodeAt(0)-64;const r=Number(m[2]);if(c>MAX_COLS||r>MAX_ROWS)throw Error('Referência fora dos limites');return [r-1,c-1];}
export function calculate(rows){
 rows=validateGrid(rows);const cache=new Map(),active=new Set();let budget=150000;
 const spend=()=>{if(--budget<0)throw Error('Limite de cálculo');};
 function cell(r,c,depth=0){spend();if(depth>64)throw Error('Dependência muito profunda');
 const k=r+':'+c;if(active.has(k))throw Error('Referência circular');if(cache.has(k))return cache.get(k);
 const raw=rows[r]?.[c]??'',n=numeric(raw);if(!raw.startsWith('='))return n;
 active.add(k);try{const v=formula(raw.slice(1),depth+1);if(!Number.isFinite(v))throw Error('Resultado não finito');cache.set(k,v);return v;}finally{active.delete(k);}
 }
 function formula(s,depth){
 if(s.length>256)throw Error('Fórmula longa');const ts=s.toUpperCase().match(/\s+|[A-Z]+[0-9]*|\d+(?:\.\d+)?|[()+\-*/,:]|./g)?.filter(t=>!/^\s+$/.test(t))||[];
 if(ts.length>128)throw Error('Fórmula complexa');let i=0;
 const take=t=>{if(ts[i]===t){i++;return true;}return false;},need=t=>{if(!take(t))throw Error('Esperado '+t);};
 const ref=t=>{const [r,c]=address(t);return cell(r,c,depth);};
 function atom(){spend();if(take('+'))return atom();if(take('-'))return -atom();if(take('(')){const v=expr();need(')');return v;}
 const t=ts[i++];if(!t)throw Error('Fórmula incompleta');if(/^\d+(?:\.\d+)?$/.test(t))return Number(t);
 if(/^[A-Z]{1,2}\d+$/.test(t)){const v=ref(t);if(v===null)throw Error('Referência não numérica');return v;}
 if(!['SUM','AVERAGE','MIN','MAX','COUNT','SOMA','MEDIA','MÉDIA','CONT'].includes(t))throw Error('Função não suportada');
 need('(');let vals=[];do{if(/^[A-Z]{1,2}\d+$/.test(ts[i]||'')&&ts[i+1]===':'){const [r1,c1]=address(ts[i]);i+=2;const [r2,c2]=address(ts[i++]||'');if(r2<r1||c2<c1)throw Error('Intervalo invertido');for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++){const v=cell(r,c,depth);if(v!==null)vals.push(v);}}
 else vals.push(expr());}while(take(','));need(')');
 if(t==='COUNT'||t==='CONT')return vals.length;if(!vals.length){if(t==='SUM'||t==='SOMA')return 0;throw Error('Intervalo sem números');}
 if(t==='MIN')return Math.min(...vals);if(t==='MAX')return Math.max(...vals);const total=vals.reduce((a,b)=>a+b,0);return ['AVERAGE','MEDIA','MÉDIA'].includes(t)?total/vals.length:total;
 }
 function term(){let v=atom();while(ts[i]==='*'||ts[i]==='/'){const op=ts[i++],b=atom();if(op==='/'&&b===0)throw Error('Divisão por zero');v=op==='*'?v*b:v/b;}return v;}
 function expr(){let v=term();while(ts[i]==='+'||ts[i]==='-'){const op=ts[i++],b=term();v=op==='+'?v+b:v-b;}return v;}
 const v=expr();if(i!==ts.length)throw Error('Sintaxe não suportada');return v;
 }
 const errors=[],values=rows.map((row,r)=>row.map((v,c)=>{if(!v.startsWith('='))return v;try{return String(cell(r,c));}catch(e){errors.push({cell:colName(c)+(r+1),message:e.message});return '#ERRO';}}));return {values,errors};
}
export function analyzeGrid(rows,{header=true}={}){
 const {values,errors}=calculate(rows),width=Math.max(0,...values.map(r=>r.length)),data=header?values.slice(1):values;
 const seen=new Set();let duplicates=0;for(const row of data){const k=JSON.stringify(row);if(seen.has(k))duplicates++;seen.add(k);}
 const columns=Array.from({length:width},(_,i)=>{let missing=0,text=0,n=0,mean=0,m2=0,sum=0,min=Infinity,max=-Infinity;for(const row of data){const s=row[i]??'';if(!s.trim()){missing++;continue;}const x=numeric(s);if(x===null){text++;continue;}n++;sum+=x;const delta=x-mean;mean+=delta/n;m2+=delta*(x-mean);min=Math.min(min,x);max=Math.max(max,x);}
 const finite=v=>Number.isFinite(v)?v:null;return {column:colName(i),name:header?(values[0]?.[i]||colName(i)):colName(i),numeric:n,text,missing,sum:n?finite(sum):null,mean:n?finite(mean):null,min:n?min:null,max:n?max:null,stddev:n?finite(Math.sqrt(Math.max(0,m2/n))):null,mixed:n>0&&text>0};});
 return {rows:data.length,columns,duplicates,errors,values};
}
const zipLoad=()=>import('https://cdn.jsdelivr.net/npm/@zip.js/zip.js@2.7.57/+esm');
const xml=s=>{if(/<!DOCTYPE|<!ENTITY/i.test(s))throw Error('XML com entidades não permitido');const d=new DOMParser().parseFromString(s,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('XML inválido');return d;};
const nodes=(d,n)=>Array.from(d.getElementsByTagNameNS('*',n));
export async function readXLSX(file,load=zipLoad){
 if(!file||file.size>32*1024*1024)throw Error('Arquivo XLSX excede limite');
 const z=await load(),reader=new z.ZipReader(new z.BlobReader(file));try{
 const entries=await reader.getEntries();if(entries.length>2000)throw Error('Muitas entradas ZIP');let total=0;
 const read=async(name,required=true)=>{const matches=entries.filter(e=>e.filename===name);if(!matches.length){if(required)throw Error('XLSX incompleto: '+name);return '';}const e=matches[0];if(matches.length!==1||e.encrypted||!Number.isFinite(e.uncompressedSize)||e.uncompressedSize>4000000||(total+=e.uncompressedSize)>12000000)throw Error('Entrada ZIP inválida ou acima do limite');const s=await e.getData(new z.TextWriter());if(s.length>4000000)throw Error('XML excede limite');return s;};
 const wb=xml(await read('xl/workbook.xml')),rels=xml(await read('xl/_rels/workbook.xml.rels')),sharedText=await read('xl/sharedStrings.xml',false),shared=sharedText?nodes(xml(sharedText),'si').map(s=>nodes(s,'t').map(t=>t.textContent).join('')):[];
 const descriptors=nodes(wb,'sheet');if(!descriptors.length||descriptors.length>10)throw Error('Use até dez abas');let cells=0,formulaCells=0;
 const sheets=[];for(const sh of descriptors){const id=sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sh.getAttribute('r:id');const rel=nodes(rels,'Relationship').find(e=>e.getAttribute('Id')===id);
 let path=rel?.getAttribute('Target')||'';if(rel?.getAttribute('TargetMode')==='External')throw Error('Aba externa não permitida');path=path.startsWith('/')?path.slice(1):'xl/'+path;if(!/^xl\/worksheets\/[A-Za-z0-9_-]+\.xml$/.test(path))throw Error('Caminho de aba não suportado');
 const doc=xml(await read(path)),grid=[];for(const c of nodes(doc,'c')){if(++cells>MAX_CELLS)throw Error('Limite de células do arquivo');const [ri,ci]=address(c.getAttribute('r')||'');const t=c.getAttribute('t'),v=nodes(c,'v')[0]?.textContent??'';let value=v;
 if(t==='s'){const idx=Number(v);if(!/^\d+$/.test(v)||!Number.isInteger(idx)||idx>=shared.length)throw Error('Índice de texto inválido');value=shared[idx];}
 else if(t==='inlineStr')value=nodes(c,'t').map(x=>x.textContent).join('');
 else if(t==='b')value=v==='1'?'TRUE':'FALSE';
 if(nodes(c,'f').length){formulaCells++;if(!v)value='#SEM_CACHE';} // Never activate imported formulas.
 if(value.startsWith('='))value="'"+value;
 while(grid.length<=ri)grid.push([]);while(grid[ri].length<=ci)grid[ri].push('');grid[ri][ci]=value;
 }sheets.push({name:sh.getAttribute('name')||'Planilha',rows:validateGrid(grid)});}
 return {sheets,formulaCells};
 }finally{await reader.close();}
}
const esc=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
export function xlsxParts(rows,{literal=false}={}){
 const values=literal?validateGrid(rows):calculate(rows).values,ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const data=values.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{const a=colName(j)+(i+1),n=literal?null:numeric(v);return n!==null?'<c r="'+a+'"><v>'+n+'</v></c>':'<c r="'+a+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';}).join('')+'</row>').join('');
 return {'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Jarvis" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ns+'"><sheetData>'+data+'</sheetData></worksheet>'};
}
export async function writeXLSX(rows,load=zipLoad,options={}){const z=await load(),w=new z.ZipWriter(new z.BlobWriter('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'));try{for(const [path,content] of Object.entries(xlsxParts(rows,options)))await w.add(path,new z.TextReader(content));}catch(e){await w.close().catch(()=>{});throw e;}return w.close();}
