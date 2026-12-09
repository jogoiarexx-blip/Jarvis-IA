// CP35: deterministic intent routing and approved, bounded tool execution.
import {verifyConversion} from './conversion-integrity.js';
import {identify} from './files.js';
import {ROUTES,sourceType,convertOne,validateConverted,outputName} from './converters.js';
import {recognizeImage} from './ocr.js';
import {decodeAudio,analyzePCM,audioFormats} from './audio-processing.js';
import {videoFormats,videoMetadata,analyzeVideo} from './video-processing.js';
import {parseCSV,readXLSX,analyzeGrid} from './spreadsheets.js';
import {readPPTX,analyzeSlides} from './presentations.js';
import {readModel} from './models-3d.js';
import {inventoryZIP,auditZIP,findDuplicates} from './archives.js';
import {language,auditProject} from './code-audit.js';
export const TOOL_HISTORY='jarvis-tool-history-v1';
const IMAGES=['png','jpeg','webp','gif','bmp'],MODELS=['glb','gltf','obj'],DOCS=['text','pdf','docx'];
const TARGETS=['txt','pdf','docx','html','png','jpeg','webp','wav','csv','xlsx','pptx','glb','gltf'];
const ANALYSES=['ocr','audio','video','scenes','sheet','slides','model','inventory','audit','duplicates'];
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function parseIntent(input){
 if(typeof input!=='string'||!input.trim()||input.length>500)throw Error('Informe um comando de até 500 caracteres');
 const s=norm(input).replace(/^tarefa:\s*/,'').replace(/[.!?]+$/,'').trim();
 // Avoid interpreting negations or compound requests as permission.
 if(/\b(?:nao|sem|nunca|exceto|depois|tambem|e depois)\b/.test(s))return {kind:'clarify',reason:'Use uma tarefa afirmativa por vez; condições e múltiplos objetivos não são interpretados.'};
 const target=s.match(/\b(?:para|em)\s+([a-z0-9]+)$/)?.[1];
 if(/^(?:converter?|converta|transformar?|transforme|exportar?|exporte)\b/.test(s)){
 const to=target==='jpg'?'jpeg':target;if(!TARGETS.includes(to))return {kind:'clarify',reason:'Informe um formato de destino suportado: ex. converter para WebP.'};
 return {kind:'convert',to};}
 if(/^(?:extrair|extraia|reconhecer|reconheca|ler|leia)\s+(?:o\s+)?texto\b|^ocr\b/.test(s))return {kind:'text'};
 if(/^(?:auditar?|audite|verificar?|verifique)\s+(?:o\s+)?(?:codigo|projeto|bugs)\b/.test(s))return {kind:'audit'};
 if(/^(?:identificar?|identifique|buscar?|busque|verificar?|verifique|encontrar?|encontre)\s+(?:arquivos\s+)?duplicat[ao]s\b/.test(s))return {kind:'duplicates'};
 if(/^(?:inventariar?|inventarie|listar?|liste)\b/.test(s))return {kind:'inventory'};
 if(/^(?:analisar?|analise|avaliar?|avalie|inspecionar?|inspecione)\b/.test(s))return {kind:/\bcenas\b/.test(s)?'scenes':/\bcodigo\b|\bprojeto\b/.test(s)?'audit':'analyze'};
 return {kind:'clarify',reason:'Comando não reconhecido. Exemplos: analisar modelo, auditar projeto, extrair texto, converter para WebP.'};
}
export async function inspectInput(file){
 if(!file||typeof file.name!=='string'||!Number.isSafeInteger(file.size)||file.size<1||file.size>128*1024*1024)throw Error('Arquivo vazio ou acima de 128 MiB');
 const info=identify(file.name,await file.slice(0,4096).arrayBuffer());let type=sourceType(info);
 if(info.format==='text'&&info.extension==='obj')type='obj';
 if(info.mismatch)throw Error('Extensão divergente da assinatura; corrija o arquivo antes de continuar');
 return {type,name:file.name,bytes:file.size};
}
const direct=(from,to)=>ROUTES.some(r=>r.from===from&&r.to===to);
const step=(id,from,to)=>({id,from,...(to?{to}:{})});
export function planTools(intent,info,history=[]){
 if(!info||typeof info.type!=='string'||!Number.isSafeInteger(info.bytes)||info.bytes<1)throw Error('Entrada inválida');
 const from=info.type;const reject=reason=>({ok:false,reason,alternatives:[]});
 if(intent.kind==='clarify')return reject(intent.reason);
 const choices=[];const add=(id,steps,note)=>choices.push({id,steps,note});
 const convert=(to)=>{if(info.bytes>32*1024*1024)return;const r=ROUTES.find(x=>x.from===from&&x.to===to);
 if(r)add('direct',[step('convert',from,to)],r.loss);
 if(DOCS.includes(from)&&from!=='text'&&to!=='txt'&&direct(from,'txt')&&direct('text',to))add('text-bridge',[step('convert',from,'txt'),step('convert','text',to)],'Extrai texto intermediário; layout e imagens não preservados.');
 };
 if(intent.kind==='convert')convert(intent.to);
 else if(intent.kind==='text'){if(IMAGES.includes(from))add('ocr',[step('ocr',from)],'OCR experimental de maiúsculas e números; revise caracteres incertos.');else convert('txt');}
 else{
 let id=intent.kind;
 if(id==='analyze'){id=MODELS.includes(from)?'model':audioFormats.includes(from)?'audio':videoFormats.includes(from)?'video':['csv','xlsx'].includes(from)?'sheet':from==='pptx'?'slides':from==='zip'?'inventory':from==='text'?'audit':IMAGES.includes(from)?'ocr':DOCS.includes(from)?'text':'unsupported';}
 if(id==='text')convert('txt');
 else if(id==='model'&&MODELS.includes(from)||id==='audio'&&audioFormats.includes(from)||['video','scenes'].includes(id)&&videoFormats.includes(from)||id==='sheet'&&['csv','xlsx'].includes(from)||id==='slides'&&from==='pptx'||['inventory','duplicates'].includes(id)&&from==='zip'||id==='audit'&&(from==='zip'||from==='text'&&language(info.name)!=='Desconhecida')||id==='ocr'&&IMAGES.includes(from)){
 if(info.bytes<=32*1024*1024||from==='zip'||from==='glb'&&id==='model')add(id,[step(id,from)],'Análise local; resultado limitado ao motor '+id+'.');
 }
 }
 if(!choices.length)return reject('Nenhuma ferramenta compatível com o formato e objetivo informados; confira limites e formato.');
 const goal=intent.kind+':'+from+':'+(intent.to||'');
 const clean=validateToolHistory(history);
 const ranked=choices.map(c=>{const h=clean.filter(x=>x.goal===goal&&x.strategy===c.id);return {...c,attempts:h.length,score:(1+h.filter(x=>x.ok).length)/(2+h.length)};}).sort((a,b)=>b.score-a.score||a.steps.length-b.steps.length);
 return {ok:true,goal,source:from,selected:ranked[0],alternatives:ranked.slice(1),reason:'Compatibilidade primeiro; preferência por taxa histórica suavizada e plano mais curto em empate. Pontuação não é probabilidade de qualidade.'};
}
export function validateToolHistory(a){
 if(!Array.isArray(a)||a.length>200)throw Error('Histórico de ferramentas inválido');
 return a.map(x=>{if(!x||typeof x.goal!=='string'||! /^(convert|text|audit|duplicates|inventory|analyze|scenes):[a-z]+:(?:[a-z]+)?$/.test(x.goal)||!['direct','text-bridge',...ANALYSES].includes(x.strategy)||typeof x.ok!=='boolean'||typeof x.at!=='string'||x.at.length>32||!Number.isFinite(Date.parse(x.at)))throw Error('Experiência inválida');return {goal:x.goal,strategy:x.strategy,ok:x.ok,at:x.at};});
}
export function recordTool(a,goal,strategy,ok,at=new Date().toISOString()){return validateToolHistory([...validateToolHistory(a),{goal,strategy,ok,at}].slice(-200));}
async function textFile(f,max){if(f.size>max)throw Error('Texto acima do limite');return new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());}
async function runAnalysis(id,file,from,options){
 if(id==='ocr')return recognizeImage(file);
 if(id==='model')return (await readModel(file)).report;
 if(id==='audio'){const {channels,rate}=await decodeAudio(file);return analyzePCM(channels,rate);}
 if(id==='video')return videoMetadata(file);
 if(id==='scenes'){const {thumbnail,...report}=await analyzeVideo(file,{count:8,signal:options.signal});return report;}
 if(id==='inventory')return (await inventoryZIP(file)).summary;
 if(id==='duplicates')return findDuplicates(file);
 if(id==='audit')return from==='zip'?auditZIP(file):auditProject([{path:file.name,text:await textFile(file,200000)}]);
 if(id==='sheet'){const rows=from==='csv'?parseCSV(await textFile(file,1000000),options.delimiter).map(r=>r.map(v=>v.startsWith('=')?"'"+v:v)):(await readXLSX(file)).sheets[0].rows;const {values,...report}=analyzeGrid(rows);return report;}
 if(id==='slides'){const a=await readPPTX(file);return {...analyzeSlides(a.slides),truncated:a.truncated};}
 throw Error('Ferramenta indisponível');
}
export async function executeTools(file,intent,{history=[],strategy,approved=false,allowFallback=false,signal,onProgress=()=>{},delimiter=';',services={}}={}){
 if(approved!==true)throw Error('Autorização explícita necessária');
 const info=await (services.inspect||inspectInput)(file),plan=planTools(intent,info,history);
 if(!plan.ok)throw Error(plan.reason);
 const options=[plan.selected,...plan.alternatives],chosen=options.find(x=>x.id===(strategy||plan.selected.id));if(!chosen)throw Error('Estratégia incompatível');
 const sequence=allowFallback?[chosen,...options.filter(x=>x.id!==chosen.id)]:[chosen];const log=[],attempts=[];
 for(const c of sequence){
 if(signal?.aborted)return {ok:false,cancelled:true,log,attempts};
 try{let current=file,result=null;
 for(const s of c.steps){if(signal?.aborted)return {ok:false,cancelled:true,log,attempts};onProgress(s.id,c.id);
 if(s.id==='convert'){const blob=await (services.convert||convertOne)(current,s.from,s.to,{delimiter});const validation=await (services.validate||validateConverted)(blob,s.to);const verifier=services.verify||(!services.convert&&!services.validate?verifyConversion:null);const integrity=verifier?await verifier(current,s.from,blob,s.to,{delimiter}):null;if(verifier&&integrity?.status!=='verified')throw Error('Resultado sem verificação de integridade');result={kind:'file',blob,name:outputName(file.name,s.to),validation,integrity};if(s!==c.steps[c.steps.length-1])current=new File([blob],result.name,{type:blob.type});}
 else{const report=await (services.analyze||runAnalysis)(s.id,current,s.from,{delimiter,signal});if(!report||typeof report!=='object'||Array.isArray(report))throw Error('Relatório inválido');const serialized=JSON.stringify(report);if(!serialized||serialized.length>2000000)throw Error('Relatório excede limite');result={kind:'report',report};}
 if(signal?.aborted)return {ok:false,cancelled:true,log,attempts};
 log.push({strategy:c.id,tool:s.id,status:'ok'});
 }
 if(c.steps.length>1&&result?.kind==='file'&&!services.convert&&!services.validate){result.integrity=await verifyConversion(file,info.type,result.blob,c.steps.at(-1).to,{delimiter,bridgeTitle:outputName(file.name,'txt')});}if(signal?.aborted)return {ok:false,cancelled:true,log,attempts};attempts.push({strategy:c.id,ok:true});return {ok:true,goal:plan.goal,attempts,log,result};
 }catch(e){if(signal?.aborted)return {ok:false,cancelled:true,log,attempts};attempts.push({strategy:c.id,ok:false});log.push({strategy:c.id,status:'erro',message:String(e?.message||e).slice(0,300)});}
 }
 return {ok:false,goal:plan.goal,attempts,log};
}
