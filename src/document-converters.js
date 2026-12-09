import {identify} from './files.js';
import {asText,readPDF,readWord} from './office-readers.js';
export function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export async function generate(text,to,loads={}){
 if(typeof text!=='string'||!text.trim()||text.length>200000)throw Error('Texto vazio ou acima de 200 mil caracteres.');
 let blob;
 if(to==='txt')blob=new Blob([text],{type:'text/plain;charset=utf-8'});
 else if(to==='html')blob=new Blob(['<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Documento JARVIS</title><body><pre style="white-space:pre-wrap">'+escapeHTML(text)+'</pre></body></html>'],{type:'text/html;charset=utf-8'});
 else if(to==='docx'){const d=await (loads.docx||(()=>import('https://cdn.jsdelivr.net/npm/docx@9.5.1/+esm')))();const doc=new d.Document({sections:[{children:text.split(/\r?\n/).map(s=>new d.Paragraph({text:s}))}]});blob=await d.Packer.toBlob(doc);}
 else if(to==='pdf'){const {jsPDF}=await (loads.pdf||(()=>import('https://cdn.jsdelivr.net/npm/jspdf@3.0.3/+esm')))();if(/[^\x20-\x7e\u00a0-\u00ff\r\n\t]/u.test(text))throw Error('PDF inicial aceita caracteres latinos; use DOCX para outros caracteres.');const doc=new jsPDF();doc.setFontSize(11);let y=20;for(const line of doc.splitTextToSize(text.replace(/\t/g,'    '),170)){if(y>277){doc.addPage();y=20;}doc.text(line,20,y);y+=6;}blob=doc.output('blob');}
 else throw Error('Formato de saída indisponível.');
 await validateOutput(blob,to);return blob;
}
export async function validateOutput(blob,to){
 if(!blob||!blob.size||blob.size>32*1024*1024)throw Error('Saída inválida ou grande demais.');
 const expected={pdf:'pdf',docx:'zip',txt:'text',html:'text'}[to];
 if(!expected||identify('output.'+to,await blob.slice(0,4096).arrayBuffer()).format!==expected)throw Error('Assinatura de saída inválida.');
 if(to==='html'&&!(await blob.text()).startsWith('<!doctype html>'))throw Error('HTML inválido');
}
export function registerDocumentConverters(registry){
 for(const from of ['text','pdf','zip'])for(const to of ['txt','html','pdf','docx']){
 if(from==='text'&&to==='txt')continue;
 registry.registerConverter(from,to,async file=>{
 if(from==='zip'&&!/\.docx$/i.test(file.name))throw Error('Somente DOCX nesta família.');
 const d=await registry.read(from,file);
 if(typeof d!=='string'&&d.pages?.some(p=>!p.text))throw Error('PDF com páginas sem texto: OCR necessário antes de converter.');
 return generate(typeof d==='string'?d:asText(d),to);
 });
 }
}
