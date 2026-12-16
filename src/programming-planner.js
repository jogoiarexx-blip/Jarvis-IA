import {splitInstructions,planScope} from './programming-scope.js';
// Read-only intent extraction. The input is data, not a command.
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const rules=[
 ['native-rust','Rust',/\b(?:rust|cargo)\b/g,'Confirmar target, toolchain, ownership e bibliotecas.','Compilar e executar cargo test no alvo.'],
 ['native-cpp','C/C++',/(?:\bc\+\+(?![\w+])|\b(?:cpp|cmake|msvc|gcc|clang)\b)/g,'Confirmar compilador, ABI, dependências e arquitetura.','Build Release e testes nativos; sanitizadores quando disponíveis.'],
 ['java','Java/JVM',/\b(?:java|jvm|jpackage|jdk)\b/g,'Confirmar JDK, versão, módulos e empacotamento.','Compilar e testar com JDK alvo; validar launcher se aplicável.'],
 ['web','Web/Three.js',/\b(?:three\.js|threejs|javascript|typescript|webgl|webgpu|html|navegador|web)\b/g,'Identificar bundle, assets, plataforma e versões.','Build, console sem falhas e smoke em navegador.'],
 ['godot','Godot',/\b(?:godot|gdscript)\b/g,'Confirmar versão da engine e cenas.','Importar projeto, testar cenas e exportar no alvo.'],
 ['python','Python',/\b(?:python|pygame|pytorch|numpy)\b/g,'Confirmar interpretador e dependências.','Executar testes em ambiente isolado e verificar distribuição.'],
 ['csharp','C#/.NET',/(?:\bc#(?!\w)|\b(?:csharp|dotnet)\b|\.net\b)/g,'Confirmar SDK, runtime e engine.','Compilar e executar testes com SDK correspondente.'],
 ['platform-win','Windows/EXE',/\b(?:windows|exe|win-x64)\b/g,'Confirmar arquitetura, formato e dependências.','Executar binário real no Windows; verificar inicialização.'],
 ['platform-arm','ARM/portátil',/\b(?:arm64|aarch64|arm|r36s)\b/g,'Confirmar ABI, SO, bibliotecas e dispositivo.','Build para target exato e teste no hardware.'],
 ['platform-mobile','Mobile',/\b(?:android|ios|mobile|apk|celular)\b/g,'Confirmar SDK, entrada e ciclo de vida.','Testar interface e exportação no dispositivo.'],
 ['performance','Desempenho',/\b(?:fps|quadros por segundo|frame time|desempenho|performance|otimiz(?:ar|acao|e)|gtx\s*1050|lod|draw calls?|memoria ram)\b/g,'Medir baseline antes de alterar; manter cenário e hardware constantes.','Comparar frame time, memória e regressões visuais; não presumir ganho.'],
 ['assets','Recursos gráficos',/\b(?:texturas?|materiais|geometrias?|glb|gltf|webp|ktx2|shaders?|iluminacao|sombras|modelos 3d)\b/g,'Inventariar recursos compartilhados e dependências.','Verificar carregamento, aparência, memória e recursos após descarte.'],
 ['world','Mapa e streaming',/\b(?:mapas?|mundo aberto|setores?|chunks?|streaming|interiores?)\b/g,'Mapear limites, rotas e carregamento atual.','Testar acesso a áreas, colisões e transições de setor.'],
 ['game','Jogo',/\b(?:jogos?|games?|corrida|plataforma 2d|aventura 3d)\b/g,'Definir a primeira sequência jogável e os controles.','Completar uma partida curta, reiniciar e verificar os controles.'],
 ['site','Site',/\b(?:site|website|pagina web|cardapio|portfolio|loja virtual)\b/g,'Listar páginas, conteúdo e ação principal.','Conferir a navegação, o teclado e o layout em telas estreitas.'],
 ['gameplay','Gameplay',/\b(?:bots?|npc[s]?|inimigos?|combate|colisoes?|missoes?|movimentacao|gameplay|controles?)\b/g,'Identificar estados, entradas e regras existentes.','Reproduzir casos de uso, transições e regressões.'],
 ['save','Persistência e economia',/\b(?:saves?|salvamentos?|inventario|economia|dinheiro|banco de dados)\b/g,'Identificar esquema, compatibilidade e migração.','Testar salvar/carregar, versões anteriores e entradas inválidas.'],
 ['ui','Interfaces',/\b(?:hud|menus?|interface|gps|velocimetro|layout)\b/g,'Identificar resolução, controles e navegação.','Testar desktop/mobile, foco e visibilidade de informações.'],
 ['bug','Correção de falhas',/\b(?:bug[s]?|erro[s]?|crash|trava(?:mento)?|corrig(?:ir|a|e)|falha[s]?)\b/g,'Reproduzir com logs e revisão identificada.','Teste de regressão reproduz a falha antes e passa depois.'],
 ['test','Testes',/\b(?:test(?:ar|e|es)|valid(?:ar|acao|e)|benchmark[s]?)\b/g,'Definir evidência, ambiente e resultado esperado.','Registrar saída real e código de retorno; não aprovar teste não executado.'],
 ['publish','Publicação',/\b(?:public(?:ar|a|acao)|publique|deploy|main|github pages|release)\b/g,'Somente planejar; publicação requer aprovação separada e verificação da revisão.','Confirmar testes, aprovação, commit e deploy; nenhuma ação externa neste painel.']
];
const restricted=/\b(?:nao|nunca|nem|sem|proibido|evitar|preservar|preserve|manter|mantenha)\b/;
const uncertain=/\b(?:talvez|opcional|se|caso|avaliar|a definir|futuramente|ou|exemplo)\b/;
const positive=/\b(?:reduzir|reduza|remover|remova|substituir|substitua|criar|crie|implementar|implemente|melhorar|melhore|otimizar|otimize|corrigir|corrija|adicionar|adicione|usar|use|publicar|publique|testar|teste|gerar|gere|expandir|expanda)\b/;
const metricRules=[['fps',/(\d{1,4}(?:[.,]\d+)?)\s*fps\b/g],['ram',/(\d{1,6}(?:[.,]\d+)?)\s*(?:mb|mib|gb|gib)\b/g],['frame-time',/(\d{1,6}(?:[.,]\d+)?)\s*ms\b/g]];
export function analyzeProgrammingRequest(input){
 if(typeof input!=='string'||!input.trim()||input.length>12000||input.includes('\0'))throw Error('Pedido vazio ou acima de 12 mil caracteres.');
 const lines=input.split(/\r?\n/);const clauses=[];let fenced=false;let excluded=0;
 for(let i=0;i<lines.length;i++){
  if(/^\s*(?:\x60{3,}|~{3,})/.test(lines[i])){fenced=!fenced;excluded++;continue;}
  if(fenced||/^\s*>/.test(lines[i])){excluded++;continue;}
  for(const [j,part] of splitInstructions(lines[i]).entries()){
   const text=part.trim().replace(/^(?:[-*+]\s+|\d+[.)]\s+)/,'');if(!text)continue;
   if(clauses.length>=120)throw Error('Pedido possui mais de 120 trechos; divida em partes.');
   const normalized=fold(text),tags=rules.filter(r=>{r[2].lastIndex=0;return r[2].test(normalized);}).map(r=>r[0]);
   const flags=[];if(restricted.test(normalized))flags.push('restrição a revisar');if(uncertain.test(normalized)||text.includes('?'))flags.push('condição ou alternativa a esclarecer');
   if(!tags.length)flags.push('não classificado');
   const status=flags.length?'revisar':positive.test(normalized)?'pedido candidato':'menção a confirmar';
   const metrics=metricRules.flatMap(([id,re])=>[...normalized.matchAll(re)].map(m=>({kind:id,mention:m[0],status:'valor mencionado, não medido nem confirmado como meta'})));
   clauses.push({id:'L'+(i+1)+'-'+(j+1),line:i+1,text,tags,flags,status,metrics});
  }
 }
 if(fenced)throw Error('Bloco de código não fechado; revise o texto.');
 if(!clauses.length)throw Error('Nenhum trecho de pedido analisável.');
 const selected=rules.filter(r=>clauses.some(c=>c.tags.includes(r[0])));
 const subjects=selected.map(([id,label,_re,prepare,acceptance])=>({id,label,refs:clauses.filter(c=>c.tags.includes(id)).map(c=>c.id),prepare,acceptance,status:'não iniciado'}));
 const scope=planScope(clauses,subjects);
 const disputed=new Set(scope.conflicts.flatMap(c=>c.refs));
 const phases=[{id:'review',dependsOn:[],action:'Confirmar escopo, restrições, alternativas e revisão do projeto.'},{id:'baseline',dependsOn:['review'],action:'Inspecionar código, dependências, assets e reproduzir situação inicial.'}];
 for(const s of subjects.filter(s=>s.id!=='publish'&&s.id!=='test'&&s.refs.some(ref=>!disputed.has(ref)&&!scope.limits.includes(ref)&&!scope.options.includes(ref))))phases.push({id:'plan-'+s.id,dependsOn:['baseline'],action:s.prepare,acceptance:s.acceptance,refs:s.refs});
 phases.push({id:'validate',dependsOn:phases.filter(p=>p.id.startsWith('plan-')).map(p=>p.id).concat('baseline'),action:'Propor testes de regressão e registrar evidência real em ambiente autorizado.'});
 if(subjects.some(s=>s.id==='publish'))phases.push({id:'publish-review',dependsOn:['validate'],action:scope.release==='excluída'?'Verificar que não houve publicação.':'Revisar o escopo de publicação. Nenhum deploy iniciado.'});
 return {version:1,policy:'REVIEW_ONLY',clauses,subjects,phases,excludedLines:excluded,unclassified:clauses.filter(c=>!c.tags.length).map(c=>c.id),
  conflicts:scope.conflicts,questions:scope.questions,targets:scope.targets,restrictions:scope.limits,alternatives:scope.options,steps:scope.steps,release:scope.release,
  limits:'Extração por vocabulário e trechos; não resolve semântica livre, negação complexa ou requisitos implícitos. Nenhum requisito aprovado, código gerado, teste executado ou publicação autorizada.'};
}
export function exportProgrammingDraft(input,review,approved){
 if(approved!==true)throw Error('Aprovação explícita do rascunho necessária.');
 const fresh=analyzeProgrammingRequest(input);
 if(JSON.stringify(fresh)!==JSON.stringify(review))throw Error('Pedido ou análise mudou; revise novamente.');
 return {format:'jarvis-programming-draft',version:1,analysis:fresh};
}
export function programmingRequest(input){
 if(typeof input!=='string'||input.length>12080)return null;
 const update=input.trim().match(/^(?:jarvis[, ]+)?(?:completar|complemente|complementar) (?:o )?plano de programa[cç][aã]o\s*:\s*([\s\S]+)$/i);
 if(update)return {text:update[1],append:true};
 const natural=input.trim().match(/^(?:jarvis[, ]+)?(?:planeje|organize|divida em etapas) (?:a |o )?(?:programa[cç][aã]o|desenvolvimento|implementa[cç][aã]o)\s+(?:do |da |de |para )?([\s\S]+)$/i);
 if(natural){
  const goal=natural[1].trim();
  return {text:/^(?:um |uma |o |a )?(?:jogo|game|site|website|hud|menu|interface|mapa)\b/i.test(goal)?'Implementar '+goal:goal};
 }
 const m=input.trim().match(/^(?:jarvis[, ]+)?(?:planejar programa[cç][aã]o|analisar pedido de programa[cç][aã]o)(?:\s*:\s*([\s\S]+))?[.!?]?$/i);
 return m?{text:m[1]||''}:null;
}
