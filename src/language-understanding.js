// 0.8.2 candidate: conservative compositional paraphrase layer, not a language model.
// Only complete matching frames are accepted; no token is silently discarded from task arguments.
import {unsafeAction} from './portuguese.js';
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const article='(?:(?:o|a|os|as|um|uma|meu|minha|nosso|nossa|esse|essa|este|esta|esses|essas|estes|estas) )?';
const lead=/^(?:(?:jarvis|jarves)[, ]+)?(?:(?:por favor|pfv|por gentileza)[, ]+)?(?:(?:vc|voce) )?(?:(?:poderia|conseguiria|pode|consegue|tem como|da pra|da para|seria possivel|eu gostaria de|eu preciso|eu quero|gostaria de|preciso|quero) )?/;
const rules=[
 [new RegExp('^(?:checar|cheque|examinar|examine|inspecionar|inspecione|dar uma olhada em) '+article+'(?:jogo|game|projeto)$'),'audit'],
 [new RegExp('^(?:investigar|investigue|diagnosticar|diagnostique|avaliar|avalie|medir|medir o|checar|cheque) '+article+'(?:fps|desempenho|performance)(?: d[eo] '+article+'(?:jogo|game|projeto))?$'),'performance']
];
const verbGroups=[
 [new RegExp('^(?:checar|cheque|inspecionar|inspecione|examinar|examine|revisar|revise) '+article+'(?:codigo(?: fonte)?|script)$'),'auditar código'],
 [new RegExp('^(?:catalogar|catalogue|mapear|mapeie|enumerar|enumere|listar|liste) '+article+'(?:assets|recursos|arquivos)(?: (?:do zip|do arquivo zip))?$'),'inventariar arquivos'],
 [new RegExp('^(?:achar|ache|localizar|localize|identificar|identifique|buscar|busque|procurar|procure) '+article+'(?:arquivos repetidos|arquivos identicos|copias identicas|duplicatas|duplicados)$'),'encontrar duplicatas'],
 [new RegExp('^(?:ler|leia|extrair|extraia|reconhecer|reconheca|obter|obtenha) '+article+'(?:texto|escrita|letras)(?: (?:da|de uma|dessa|desta) (?:imagem|foto)| (?:do|desse|deste) documento)?$'),'extrair texto'],
 [new RegExp('^(?:examinar|examine|inspecionar|inspecione|avaliar|avalie|analisar|analise) '+article+'(modelo 3d|modelo|malha|geometria|audio|video|imagem|documento|planilha|arquivo|apresentacao|tabela)$'),null],
 [new RegExp('^(?:achar|ache|identificar|identifique|detectar|detecte|localizar|localize) '+article+'(?:cortes|transicoes|mudancas de cena|cenas)(?: (?:desse|deste|do) video)?$'),'analisar cenas do vídeo']
];
const convert=new RegExp('^(?:converter|converta|transformar|transforme|passar|passe|exportar|exporte|salvar|salve) '+article+'(?:(arquivo|documento|imagem|foto|modelo|planilha|audio|video|pdf|docx|txt|png|jpg|jpeg|webp|csv|xlsx|glb|gltf|pptx) )?(?:para|pra|pro|em|no formato) ([a-z0-9]+)$');
const missing=new RegExp('^(?:converter|converta|transformar|transforme|passar|passe|exportar|exporte|salvar|salve) '+article+'(?:arquivo|documento|imagem|foto|modelo|planilha|audio|video)$');
export function languageFallback(input,{parseWorkflow}={}){
 if(typeof input!=='string'||!input.trim()||input.length>500||/[\r\n;:"'()<>]/.test(input)||unsafeAction(input))return null;
 const s=fold(input.trim()).replace(/[ \t]+/g,' ').replace(/[.!?]+$/,'').trim();
 const t=s.replace(lead,'').replace(/[, ]+(?:por favor|pfv|por gentileza)$/,'').trim();
 if(!t||/^(?:como|por que|porque|qual|quais|quando|onde|oq|o que)\b/.test(t))return null;
 for(const [re,mission] of rules)if(re.test(t))return {kind:'draft',module:'agent-mission',mission,command:mission==='audit'?'Auditoria do projeto':'Investigar desempenho'};
 if(missing.test(t)||/^(?:converter|converta|transformar|transforme)$/.test(t))return {kind:'clarify',answer:'Para qual formato você quer converter? Informe também o arquivo que deseja utilizar.'};
 if(/^(?:analisar|analise|examinar|examine|verificar|verifique|inspecionar|inspecione) (?:(?:isso|esse|este|o) )?(?:arquivo|anexo)?$/.test(t)||/^(?:analisar|analise|examinar|examine|verificar|verifique)$/.test(t))return {kind:'clarify',answer:'Qual arquivo ou projeto você quer analisar, e o que deseja descobrir?'};
 if(typeof parseWorkflow!=='function')return null;
 let cmd=null;const m=convert.exec(t);
 if(m){const subject=m[1]==='foto'?'imagem':m[1];cmd='converter '+(subject?subject+' ':'')+'para '+m[2];}
 else for(const [re,canonical] of verbGroups){const match=re.exec(t);if(match){cmd=canonical||'analisar '+match[1];break;}}
 if(!cmd)return null;const p=parseWorkflow(cmd);return p.ok?{kind:'draft',module:'flow-command',command:p.steps.map(x=>x.command).join('; ')}:null;
}
