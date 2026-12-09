// CP41: compositional commands with strict grammar, preflight and approved local execution.
import {inspectInput,planTools,executeTools,validateToolHistory} from './tool-router.js';
import {outputName} from './converters.js';
export const MAX_STEPS=4;
const MAX_BYTES=64*1024*1024;
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const targets=new Set(['txt','pdf','docx','html','png','jpeg','webp','wav','csv','xlsx','pptx','glb','gltf']);
const patterns=[
 ['text',/^(?:extrair|extraia|ler|leia|reconhecer|reconheca|obter|obtenha|recuperar|recupere)\s+(?:o\s+)?(?:texto|as letras|os caracteres)(?:\s+(?:da imagem|da foto|do documento|do arquivo))?$|^ocr$/],
 ['audit',/^(?:auditar|audite|revisar|revise|analisar|analise|verificar|verifique|examinar|examine)\s+(?:o\s+)?(?:codigo(?: fonte)?|projeto|repositorio)$|^(?:procurar|procure|buscar|busque|encontrar|encontre|detectar|detecte)\s+(?:bugs|falhas|erros)(?:\s+no codigo)?$/],
 ['duplicates',/^(?:encontrar|encontre|procurar|procure|buscar|busque|identificar|identifique|detectar|detecte|verificar|verifique|localizar|localize)\s+(?:arquivos\s+)?(?:duplicatas|duplicados|repetidos|copias identicas)$/],
 ['inventory',/^(?:inventariar|inventarie|listar|liste|catalogar|catalogue)\s+(?:os\s+)?(?:assets|arquivos|recursos|conteudo(?: do zip)?|arquivos do zip)$/],
 ['scenes',/^(?:analisar|analise|detectar|detecte|identificar|identifique|localizar|localize)\s+(?:as\s+)?(?:cenas|cortes|mudancas de cena|transicoes)(?:\s+do video)?$/],
 ['analyze',/^(?:analisar|analise|avaliar|avalie|inspecionar|inspecione|examinar|examine)\s+(?:o\s+|a\s+|os\s+|as\s+)?(?:arquivo|modelo(?: 3d)?|geometria|malha|audio|video|planilha|apresentacao|tabela|imagem|documento)$/]
];
const reject=reason=>({ok:false,reason,steps:[]});
export function parseWorkflow(text){
 if(typeof text!=='string'||!text.trim()||text.length>1000)return reject('Informe um comando de até 1000 caracteres.');
 const s=normalize(text).replace(/^(?:plano|tarefa):\s*/,'');
 if(/\b(?:nao|nunca|sem|exceto|nem|se|caso|mas|ou|antes|enquanto|ate|automaticamente)\b/.test(s))return reject('Negação, condições, alternativas ou ordem inversa exigem esclarecimento.');
 if(/\b(?:apagar|apague|excluir|exclua|deletar|remover|remova|publicar|publique|enviar|envie|executar|execute|instalar|instale|corrigir|corrija|alterar|altere)\b/.test(s))return reject('Ação externa, alteração ou execução de código fora do catálogo.');
 // Ordered separators only; do not silently discard clauses or infer their order.
 const clauses=s.split(/\s*(?:;|\r?\n|,\s*(?:e\s+)?depois\b|\be\s+depois\b|\be\s+entao\b|\bdepois\b|\bem seguida\b|\bentao\b)\s*/);
 if(clauses.length>MAX_STEPS||clauses.some(x=>!x.trim()))return reject('Use de 1 a 4 etapas completas, separadas por ponto e vírgula ou depois.');
 const steps=[];
 for(const original of clauses){
 const t=original.trim().replace(/^[,\s]+/,'').replace(/[.!?]+$/,'').replace(/^(?:por favor[, ]+|quero\s+|preciso\s+|gostaria de\s+|pode\s+)/,'').trim();
 let intent=null,subject=null;
 const m=/^(?:converter|converta|transformar|transforme|exportar|exporte|passar|passe|mudar|mude|trocar|troque)\s+(?:(?:o|a|este|esta)\s+)?(?:(arquivo|documento|imagem|modelo|planilha|audio|video|pdf|docx|txt|png|jpg|jpeg|webp|csv|xlsx|glb|gltf|pptx)\s+)?(?:para|em)\s+([a-z0-9]+)$/.exec(t);
 if(m){const to=m[2]==='jpg'?'jpeg':m[2];if(!targets.has(to))return reject('Destino não suportado: '+to);intent={kind:'convert',to};subject=m[1]||null;}
 else{for(const [kind,re] of patterns)if(re.test(t)){intent={kind};break;}}
 if(!intent)return reject('Etapa não reconhecida integralmente: '+original.slice(0,180)+'. Use uma ação explícita por etapa.');
 if(intent.kind==='analyze'){const m=t.match(/\b(modelo(?: 3d)?|geometria|malha|audio|video|planilha|apresentacao|tabela|imagem|documento)$/);subject=m?.[1]||null;}
 steps.push({command:original,intent,subject});
 }
 return {ok:true,steps,reason:'Conversões alimentam a próxima etapa; relatórios mantêm o arquivo atual. Nenhuma ação é autorizada pelo texto.'};
}
const types={arquivo:null,documento:['text','pdf','docx'],imagem:['png','jpeg','webp','gif','bmp'],modelo:['glb','gltf','obj'],'modelo 3d':['glb','gltf','obj'],geometria:['glb','gltf','obj'],malha:['glb','gltf','obj'],planilha:['csv','xlsx'],tabela:['csv','xlsx'],apresentacao:['pptx'],audio:['wav','mp3','ogg','flac','aac'],video:['mp4','ebml','avi'],pdf:['pdf'],docx:['docx'],txt:['text'],png:['png'],jpg:['jpeg'],jpeg:['jpeg'],webp:['webp'],csv:['csv'],xlsx:['xlsx'],glb:['glb'],gltf:['gltf'],pptx:['pptx']};
const typeAfter=to=>['txt','html'].includes(to)?'text':to;
export function compileWorkflow(parsed,info,history=[]){
 if(!parsed?.ok)return reject(parsed?.reason||'Comando inválido');
 if(!info||typeof info.type!=='string'||typeof info.name!=='string'||!Number.isSafeInteger(info.bytes)||info.bytes<1)return reject('Arquivo inválido');
 if(!Array.isArray(parsed.steps)||!parsed.steps.length||parsed.steps.length>MAX_STEPS)return reject('Limite de etapas');
 history=validateToolHistory(history);let current={...info},estimated=false;const steps=[];
 for(const [i,s] of parsed.steps.entries()){
 const allowed=types[s.subject];if(allowed&&!allowed.includes(current.type))return reject('Etapa '+(i+1)+': objeto solicitado não corresponde ao arquivo '+current.type+'.');
 const p=planTools(s.intent,current,history);if(!p.ok)return reject('Etapa '+(i+1)+': '+p.reason);
 const last=p.selected.steps.at(-1),to=last.id==='convert'?last.to:null;
 // HTML is a text container, not a reader that extracts rendered prose.
 if(to==='html'&&i<parsed.steps.length-1)return reject('HTML deve ser a última conversão; não há leitor de conteúdo renderizado.');
 const output=to?{type:typeAfter(to),name:outputName(current.name,to),bytes:null}:null;
 steps.push({number:i+1,command:s.command,intent:s.intent,inputType:current.type,inputName:current.name,estimatedInput:estimated,strategy:p.selected.id,tools:p.selected.steps,note:p.selected.note,output});
 if(output){current={...output,bytes:1};estimated=true;}
 }
 return {ok:true,steps,source:{...info},reason:'Todas as etapas compatíveis por tipo. Tamanho e integridade intermediários serão verificados na execução; sem fallback implícito.'};
}
export async function runWorkflow(file,command,{approved=false,expected,history=[],signal,delimiter=';',onProgress=()=>{},services={}}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 const inspect=services.inspect||inspectInput,execute=services.execute||executeTools;
 const info=await inspect(file),plan=compileWorkflow(parseWorkflow(command),info,history);
 if(!plan.ok)throw Error(plan.reason);
 if(!expected||JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano mudou; gere e revise novamente.');
 const rows=[];let current=file,retained=0;
 const stop=(reason,cancelled=false)=>({ok:false,cancelled,reason,rows,retained});
 for(const step of plan.steps){
 if(signal?.aborted)return stop('Cancelado',true);
 try{
 const actual=await inspect(current);if(actual.type!==step.inputType||actual.name!==step.inputName)throw Error('Entrada intermediária incompatível');
 const actualPlan=planTools(step.intent,actual,history);if(!actualPlan.ok||![actualPlan.selected,...actualPlan.alternatives].some(x=>x.id===step.strategy&&JSON.stringify(x.steps)===JSON.stringify(step.tools)))throw Error('Estratégia revisada não é mais compatível');
 onProgress(step.number,plan.steps.length);
 const r=await execute(current,step.intent,{approved:true,history,strategy:step.strategy,allowFallback:false,signal,delimiter});
 if(signal?.aborted||r.cancelled)return stop('Cancelado',true);
 if(!r.ok||!r.result)throw Error(r.log?.at(-1)?.message||'Ferramenta não concluiu');
 const result=r.result;
 if(step.output){if(result.kind!=='file'||result.integrity?.status!=='verified'||result.name!==step.output.name)throw Error('Saída de conversão não verificada ou inesperada');
 if(retained+result.blob.size>MAX_BYTES)throw Error('Limite de 64 MiB de resultados');const next=new File([result.blob],result.name,{type:result.blob.type});const nextInfo=await inspect(next);if(nextInfo.type!==step.output.type)throw Error('Tipo real da saída divergente');current=next;retained+=result.blob.size;
 }else{if(result.kind!=='report')throw Error('Relatório esperado');const size=new TextEncoder().encode(JSON.stringify(result.report)).length;if(size>2000000||retained+size>MAX_BYTES)throw Error('Relatório excede limite');retained+=size;}
 if(signal?.aborted)return stop('Cancelado',true);
 rows.push({number:step.number,status:'ok',result,attempts:r.attempts,goal:r.goal});
 }catch(e){if(signal?.aborted)return stop('Cancelado',true);rows.push({number:step.number,status:'erro',error:String(e.message||e).slice(0,300)});return stop('Plano interrompido na etapa '+step.number);}
 }
 return {ok:true,cancelled:false,rows,retained};
}
