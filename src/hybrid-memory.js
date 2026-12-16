// E04: uma consulta, três camadas. Não funde notas num número e não grava nada.
import {readLongMemory} from './long-memory.js';
import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
import {semanticLong,semanticWorking,semanticProject} from './semantic-memory.js';

export function hybridRequest(input){
 if(typeof input!=='string'||input.length>600||/[\r\n;]/.test(input))return null;
 const m=input.trim().match(/^(?:jarvis[, ]+)?mem[oó]ria h[ií]brida\s*:\s*(.{1,500})$/i);
 if(!m||!m[1].trim())return null;
 return {query:m[1].trim()};
}
const clip=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,280);
function hits(result,render){
 const rows=result.rows.slice(0,2);
 if(!rows.length)return 'Nada relacionado nesta camada.';
 const body=rows.map(row=>(row.method==='lexical'?'Palavras iguais':'Parecido, não é a mesma frase')+'\n'+render(row)).join('\n\n');
 return body+(result.rows.length>2?'\n\nHá mais nesta camada. A Central de memória mostra o resto.':'');
}
export function recallHybrid(input,{storage,turns}={}){
 const req=hybridRequest(input);
 if(!req)return null;
 const query=req.query;
 let notes;
 try{notes=readLongMemory(storage);}catch(error){notes=error;}
 let projects;
 try{const raw=storage.getItem(PROJECT_KEY);projects=validateProjects(raw===null?emptyProjects():JSON.parse(raw));}catch(error){projects=error;}
 let talk;
 try{talk=semanticWorking(Array.isArray(turns)?turns:[],query,{limit:4});}catch(error){talk=error;}
 const conversa='Conversa atual\n'+(talk instanceof Error?talk.message:hits(talk,row=>'Mensagem anterior '+row.index+': '+clip(row.input)));
 const anotacoes='Anotações revisadas\n'+(notes instanceof Error?notes.message:hits(semanticLong(notes,query,{limit:5}),row=>row.note.topic+' — '+clip(row.note.text)+'\nFonte declarada: '+clip(row.note.source)+' | '+row.note.at.slice(0,10)));
 let projeto;
 if(projects instanceof Error)projeto='Projeto ativo\n'+projects.message;
 else if(!projects.projects.some(item=>item.id===projects.active))projeto='Projeto ativo\nNenhum projeto ativo selecionado.';
 else{
  const found=semanticProject(projects,query,{limit:5});
  projeto='Projeto ativo: '+found.project+'\n'+hits(found,row=>row.record.topic+' — '+clip(row.record.claim)+(row.conflict?'\nDivergência a revisar.':'')+'\nFonte: '+clip(row.record.source)+' | '+row.record.at.slice(0,10));
 }
 return ['Memória híbrida. Três camadas deste navegador, cada uma separada. Palavras iguais vêm antes do parecido. Parecido não é prova. Nada foi gravado e nada foi executado.',conversa,anotacoes,projeto].join('\n\n').slice(0,3700);
}
