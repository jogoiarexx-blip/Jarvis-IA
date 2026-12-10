// CP51 — explicit Portuguese paraphrases, never authorization.
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const trim=s=>s.trim().replace(/[.!?]+$/,'').trim();
const limited=s=>trim(s).slice(0,500);
const strip=s=>s.replace(/^(?:jarvis|j[aá]rvis|jarves)[, ]+/i,'').replace(/^(?:por favor|pfv)[, ]+/i,'').trim();
export function informalNegation(input){return typeof input!=='string'||/(?:^|[\s,;.!?])(?:n|nn|naum|nao|nunca|nem|sem|negativo)(?=$|[\s,;.!?])/.test(fold(input));}
export function unsafeAction(input){return informalNegation(input)||/\b(?:exceto|caso|se|mas|ou|antes|enquanto|automaticamente|apaga|apague|apagar|delete|deleta|deletar|exclui|exclua|excluir|remove|remova|remover|publica|publique|publicar|executa|execute|executar|envia|envie|enviar|instala|instale|instalar|corrige|corrija|corrigir|altera|altere|alterar|cria|crie|criar|desenvolve|desenvolva|desenvolver)\b/.test(fold(input));}
export function portugueseQuery(input,topic=null){
 if(typeof input!=='string'||!input.trim()||input.length>2000)return null;
 const raw=trim(strip(input));if(!raw||/[\r\n;]/.test(raw))return null;
 let m=raw.match(/^(?:o que|oq|o q|que)\s+(?:sabemos|temos|est[aá] registrado|voc[eê] sabe|vc sabe)\s+(?:no|do|sobre o)\s+(?:meu\s+|nosso\s+)?projeto(?:\s+ativo)?(?:\s+sobre\s+(.+))?$/i);
 if(m)return {kind:'project',query:limited(m[1]||'')};
 if(/^(?:o que|oq|o q|que)\s+(?:falta|est[aá] faltando|precisa melhorar)\s+(?:no|do)\s+(?:meu|nosso|o)?\s*(?:jogo|game|projeto)(?:\s+ativo)?$/i.test(raw))return {kind:'project',query:'pendência'};
 if(/^(?:me (?:mostre|mostra|diga|fala)|quero (?:ver|saber))\s+(?:os\s+)?(?:bugs|erros|problemas)\s+(?:do|no)\s+(?:meu\s+|nosso\s+)?(?:jogo|game|projeto)$/i.test(raw))return {kind:'project',query:'bug'};
 if(/^(?:como (?:t[aá]|est[aá])|qual (?:a|é a) situa[cç][aã]o d[oe])\s*(?:o |meu |nosso )?(?:jogo|game|projeto)(?: ativo)?$/i.test(raw))return {kind:'project',query:''};
 m=raw.match(/^(?:oq|o q|o que)\s+(?:vc|vcs|voc[eê])\s+(?:lembra|aprendeu)\s+(?:sobre|de)\s+(.+)$/i);if(m)return {kind:'recall',query:limited(m[1])};
 if(/^(?:fala mais|me fala mais|explica melhor|me explica melhor|pode explicar melhor|detalha mais|e isso|e sobre isso|pra que serve isso|como funciona isso)$/i.test(raw))return topic?{kind:'knowledge',query:limited(topic),contextual:true}:{kind:'clarify',answer:'Qual assunto você quer aprofundar?'};
 if(/^(?:oq|o q|o que)\s+(?:vc|voc[eê])\s+(?:faz|consegue fazer|pode fazer)$/i.test(raw))return {kind:'help'};
 if(/^(?:quem (?:[eé] )?(?:vc|voc[eê])|qual seu nome)$/i.test(raw))return {kind:'identity'};
 m=raw.match(/^(?:(?:oq|o q|o que)\s+(?:[eé]|significa)|(?:oq|o q|o que)\s+(?:vc|voc[eê])\s+sabe\s+(?:sobre|de)|me (?:explica|fala|conte|conta)(?:\s+sobre)?|qual (?:[eé] )?a fun[cç][aã]o d[eo]|qual (?:[eé] )?o significado de|pra que serve|para que serve|como funciona)\s+(.+)$/i);
 if(m){const query=limited(m[1]);if(query&&!/^(?:isso|aquilo|ele|ela)$/i.test(query))return {kind:'knowledge',query};}
 m=raw.match(/^como (?:fa[cç]o (?:para|pra) |posso |consigo |devo )?(.+)$/i);
 if(m&&/^(?:converter|transformar|exportar|extrair|analisar|auditar|otimizar|melhorar|corrigir|criar|publicar|instalar|usar|reduzir|aumentar|testar|verificar|encontrar)\b/i.test(m[1]))return {kind:'knowledge',query:limited(m[1])};
 return null;
}
export function portugueseDraft(input,parseWorkflow){
 if(typeof input!=='string'||input.length>1000||!input.trim())return null;
 let t=fold(trim(strip(input))).replace(/[ \t]+/g,' ');
 if(/[\r\n;]/.test(t)||unsafeAction(t)||/^(?:como|por que|porque|qual|quais|oq|o q|o que|quando|onde)\b/.test(t))return null;
 t=t.replace(/^(?:vc|voce)\s+(?:pode|consegue)\s+/,'').replace(/^(?:quero|preciso|gostaria de|pode|consegue)\s+/,'').replace(/^(?:pfv|por favor)[, ]+/,'').replace(/[, ]+(?:pfv|por favor)$/,'').trim();
 if(/^(?:(?:analisa|analiza|analize|analise|analisar|verifica|verifique|verificar|revisa|revise|revisar|audita|audite|auditar)\s+(?:(?:o|a|meu|minha|nosso|nossa)\s+)?(?:jogo|game|projeto)|(?:da|de)\s+uma\s+olhada\s+n[oa]\s+(?:(?:meu|nosso)\s+)?(?:jogo|game|projeto)|(?:faz|faca|fazer)\s+uma\s+auditoria\s+d[eo]\s+(?:(?:meu|nosso)\s+)?(?:jogo|game|projeto))$/.test(t))return {kind:'draft',module:'agent-mission',mission:'audit',command:'Auditoria do projeto'};
 if(/^(?:melhorar|melhore|melhora|otimizar|otimize|otimisa|investigar|investigue|investiga|aumentar|aumente|aumenta)\s+(?:o\s+)?(?:fps|desempenho|performance)(?:\s+d[eo]\s+(?:(?:meu|nosso)\s+)?(?:jogo|game|projeto))?$/.test(t))return {kind:'draft',module:'agent-mission',mission:'performance',command:'Investigar desempenho'};
 if(typeof parseWorkflow!=='function')return null;
 const aliases={converte:'converta',conveter:'converter',convereter:'converter',tranforma:'transforme',transforma:'transforme',analisa:'analise',analiza:'analise',analize:'analise',verifica:'verifique',audita:'audite',revisa:'revise',extrai:'extraia',le:'leia',lista:'liste',acha:'encontre',encontra:'encontre',procura:'procure'};
 t=t.replace(/^\S+/,word=>Object.hasOwn(aliases,word)?aliases[word]:word).replace(/\b(?:pra|pro)\b/g,'para');
 const p=parseWorkflow(t);return p.ok?{kind:'draft',module:'flow-command',command:p.steps.map(x=>x.command).join('; ')}:null;
}
