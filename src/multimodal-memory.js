// CP36: reviewed, provenance-preserving multimodal observations; no pretrained model.
import {tokens,vector,cosine,associations} from './semantic.js';
export const MULTIMODAL_KEY='jarvis-multimodal-v1';
const MODALITIES=['texto','imagem','áudio','vídeo','planilha','apresentação','código','modelo 3D','arquivo ZIP'];
const TYPES=['manual','ocr','audio','video','scenes','sheet','slides','model','audit','inventory','duplicates','text'];
const MAP={ocr:'imagem',audio:'áudio',video:'vídeo',scenes:'vídeo',sheet:'planilha',slides:'apresentação',model:'modelo 3D',audit:'código',inventory:'arquivo ZIP',duplicates:'arquivo ZIP',text:'texto'};
const MAX=120,TOTAL=240000;
const clean=(s,n)=>{if(typeof s!=='string'||!s.trim()||s.length>n||s.includes('\0'))throw Error('Campo inválido ou acima do limite');return s.trim();};
const norm=s=>tokens(s).join(' ');
export function validateMultimodal(a){
 if(!Array.isArray(a)||a.length>MAX)throw Error('Limite de 120 observações');
 let total=0;const ids=new Set();
 return a.map(x=>{
 if(!x||typeof x!=='object'||!MODALITIES.includes(x.modality)||!TYPES.includes(x.extractor)||!Array.isArray(x.tags)||x.tags.length>12||typeof x.at!=='string'||x.at.length>32||!Number.isFinite(Date.parse(x.at)))throw Error('Observação inválida');
 const id=clean(x.id,80),source=clean(x.source,240),title=clean(x.title,120),text=clean(x.text,4000),tags=[...new Set(x.tags.map(t=>clean(t,60)))];
 if(ids.has(id))throw Error('Identificador duplicado');ids.add(id);
 if((total+=source.length+title.length+text.length+tags.join('').length)>TOTAL)throw Error('Memória multimodal acima de 240 mil caracteres');
 return {id,modality:x.modality,extractor:x.extractor,source,title,text,tags,at:x.at};
 });
}
export function makeObservation(d,id,at=new Date().toISOString()){
 return validateMultimodal([{...d,id,at}])[0];
}
export function learnObservation(a,d,approved){
 if(approved!==true)throw Error('Revisão e autorização necessárias');
 const list=validateMultimodal(a),x=validateMultimodal([d])[0];
 if(list.some(y=>y.modality===x.modality&&y.extractor===x.extractor&&y.source===x.source&&norm(y.text)===norm(x.text)&&norm(y.title)===norm(x.title)&&norm(y.tags.join(' '))===norm(x.tags.join(' '))))throw Error('Observação já registrada');
 return validateMultimodal([...list,x]);
}
export function removeObservation(a,id){return validateMultimodal(a).filter(x=>x.id!==id);}
export function reviseObservation(a,id,patch,approved){
 if(approved!==true)throw Error('Revisão necessária');
 const list=validateMultimodal(a);if(!list.some(x=>x.id===id))throw Error('Observação não encontrada');
 return validateMultimodal(list.map(x=>x.id===id?{...x,title:patch.title,text:patch.text,tags:patch.tags}:x));
}
const finite=(v,unit='')=>Number.isFinite(v)?String(Math.round(v*10000)/10000)+unit:'não informado';
const short=s=>String(s??'').replace(/\s+/g,' ').slice(0,180);
export function draftFromReport(source,extractor,r){
 if(!MAP[extractor]||!r||typeof r!=='object'||Array.isArray(r))throw Error('Relatório incompatível');
 source=clean(source,240);let lines=[];
 switch(extractor){
 case 'ocr': lines=['OCR experimental: '+String(r.text??'').slice(0,2600),'Caracteres: '+finite(r.characters)+'; incertos: '+finite(r.unknown),'Texto necessita revisão; não é transcrição comprovada.'];break;
 case 'audio': lines=['Duração: '+finite(r.duration,' s'),'Frequência dominante: '+finite(r.dominantHz,' Hz'),'Pico: '+finite(r.peakDb,' dBFS')+'; RMS: '+finite(r.rmsDb,' dBFS'),'Canais: '+finite(r.channels)+'; taxa: '+finite(r.sampleRate,' Hz'),'Análise acústica; não identifica palavras ou pessoas.'];break;
 case 'video':case 'scenes':{const m=r.metadata??r;lines=['Duração: '+finite(m.duration,' s'),'Resolução: '+finite(m.width)+' × '+finite(m.height),'Mudanças de cena amostradas: '+finite(r.scenes?.length),'Diferenças de movimento amostradas: '+finite(r.motion?.length),'Amostragem visual não identifica objetos nem acontecimentos.'];break;}
 case 'model': lines=['Formato: '+short(r.format),'Vértices: '+finite(r.vertices)+'; triângulos: '+finite(r.triangles),'Materiais: '+finite(r.materials)+'; texturas: '+finite(r.textures),'Animações: '+(Array.isArray(r.animations)?r.animations.length:'não informado'),'Memória geométrica estimada: '+finite(r.estimatedGeometryAttributeBytes??r.estimatedPositionBytes,' bytes'),...((Array.isArray(r.suggestions)?r.suggestions:[]).slice(0,5).map(x=>'Sugestão: '+short(x)))];break;
 case 'sheet': lines=['Registros: '+finite(r.rows)+'; duplicatas: '+finite(r.duplicates),...((Array.isArray(r.columns)?r.columns:[]).slice(0,12).map(c=>short(c.name)+': total '+finite(c.sum)+'; média '+finite(c.mean)+'; vazios '+finite(c.missing)))];break;
 case 'slides': lines=['Slides: '+finite(r.slides)+'; palavras: '+finite(r.words),'Títulos repetidos: '+finite(r.duplicateTitles?.length),'Slides truncados: '+finite(r.truncated)];break;
 case 'audit':{const a=r.audit??r;lines=['Arquivos analisados: '+finite(a.files)+'; linhas: '+finite(a.lines),'Dependências não resolvidas: '+finite(a.unresolved?.length)+'; ciclos: '+finite(a.cycles?.length),...Object.entries(a.findings??{}).slice(0,10).map(([k,v])=>short(k)+': '+finite(v)),'Alertas heurísticos; não comprovam bugs.'];break;}
 case 'inventory': lines=['Arquivos: '+finite(r.files)+'; bytes declarados: '+finite(r.totalBytes),...Object.entries(r.categories??{}).slice(0,10).map(([k,v])=>short(k)+': '+finite(v?.bytes,' bytes'))];break;
 case 'duplicates': lines=['Grupos de duplicatas: '+finite(r.groups?.length),'Bytes potencialmente redundantes: '+finite(r.redundantBytes),'Não remover automaticamente: referências podem depender dos caminhos.'];break;
 case 'text': lines=[String(r.text??'').slice(0,3500)];break;
 }
 return {modality:MAP[extractor],extractor,source,title:source.slice(0,120),text:lines.join('\n').slice(0,4000),tags:[]};
}
const STOP=new Set(['a','o','as','os','de','do','da','das','dos','e','em','um','uma','para','por','com','que','se','no','na','nos','nas','ao','ou','como','qual','quais','sobre']);
const terms=s=>tokens(s).filter(t=>t.length>1&&!STOP.has(t));
const weighted=(x,map)=>vector([...terms(x.title),...terms(x.tags.join(' ')),...terms(x.tags.join(' ')),...terms(x.text),...terms(x.source)].join(' '),map);
export function buildMultimodalIndex(a,pairs=[]){
 const map=associations(pairs),rows=validateMultimodal(a).map(x=>({observation:x,v:weighted(x,map)}));return {rows,map};
}
export function retrieveMultimodal(index,query,{modality='todas',limit=6}={}){
 if(typeof query!=='string'||query.length>500||!Number.isInteger(limit)||limit<1||limit>20||modality!=='todas'&&!MODALITIES.includes(modality))throw Error('Consulta inválida');
 const q=vector(terms(query).join(' '),index.map);if(!q.size)return [];
 return index.rows.filter(x=>modality==='todas'||x.observation.modality===modality).map(({observation,v})=>({observation,score:cosine(q,v),matched:[...q.keys()].filter(k=>v.has(k)).slice(0,12)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.observation.id.localeCompare(b.observation.id)).slice(0,limit);
}
export function relatedObservations(index,id,limit=6){
 if(!Number.isInteger(limit)||limit<1||limit>20)throw Error('Limite inválido');
 const origin=index.rows.find(r=>r.observation.id===id);if(!origin)return [];
 return index.rows.filter(x=>x.observation.id!==id&&x.observation.modality!==origin.observation.modality).map(x=>({observation:x.observation,score:cosine(origin.v,x.v),matched:[...origin.v.keys()].filter(k=>x.v.has(k)).slice(0,12)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
}
export function summarizeMatches(rows){
 return rows.map(({observation:o,matched})=>'['+o.modality+' | '+o.source+' | '+o.extractor+'] '+o.title+'\n'+o.text.slice(0,450)+'\nTermos relacionados: '+matched.join(', ')).join('\n\n');
}
