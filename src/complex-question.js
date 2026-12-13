// CP53: bounded, read-only question decomposition and authored relationships.
import {searchTechnical} from './technical-library.js';
import {conversationalRoute} from './chat-conversation.js';
import {answerReasoningSchool} from './reasoning-school.js';
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const clean=s=>s.trim().replace(/[.!?]+$/,'').trim();
const normalize=s=>fold(s).replace(/[^a-z0-9]+/g,' ').trim();
const stripArticle=s=>clean(s).replace(/^(?:o|a|os|as|um|uma)\s+/i,'');
const relations=[
 ['cpu','gpu','CPU coordena a lógica e prepara trabalho gráfico; GPU processa a renderização.','Meça separadamente atualização lógica e renderização; reduzir resolução ajuda a investigar custo gráfico, mas não prova sozinho a origem do gargalo.'],
 ['lod','fps','LOD pode reduzir o trabalho gráfico de objetos distantes; FPS depende do custo total do quadro.','Compare a mesma câmera com LOD ligado e desligado, medindo tempo de quadro, triângulos e qualidade visual.'],
 ['instancing','draw-calls','Instancing pode reduzir comandos de desenho ao compartilhar geometria e material.','Compare a mesma população de objetos em lotes por setor; observe culling e tempo de quadro.'],
 ['atlas','draw-calls','Atlas pode facilitar compartilhamento de materiais, mas não combina automaticamente comandos de desenho.','Compare materiais, lotes e contagem de draw calls antes e depois.'],
 ['ktx2','vram','Texturas comprimidas em formato suportado pela GPU podem reduzir memória gráfica.','Confira formato transcodificado, níveis de mipmap, aparência e memória residente.'],
 ['ram','vram','RAM e VRAM armazenam recursos para CPU e GPU; arquiteturas podem compartilhar memória.','Meça memória do processo e recursos gráficos separadamente; tamanho em disco não representa residência.'],
 ['recomp','decomp','Recompilação traduz código para outro destino; decompilação tenta recuperar representação de alto nível.','Compare o objetivo do trabalho, cobertura de instruções e testes de comportamento.'],
 ['ppu','spu','No Cell do PS3, PPU coordena trabalho geral e SPUs processam tarefas especializadas com memória local.','Compare filas, DMA e sincronização com uma referência.'],
 ['emulation','port','Emulação reproduz interfaces de outro sistema; port adapta o software para o destino.','Compare compatibilidade e desempenho no mesmo dispositivo e cenário; nenhum método garante vantagem.'],
 ['mlp','attention','MLP aplica transformações feed-forward; atenção pondera informações do contexto.','Compare tarefa, arquitetura completa, custo e generalização; uma camada não é um modelo conversacional completo.'],
 ['backprop','loss','A perda define o objetivo; retropropagação calcula seus gradientes.','Acompanhe perda de treino e validação e verifique gradientes numericamente.'],
 ['mipmap','atlas','Mipmaps de um atlas podem misturar regiões vizinhas durante amostragem.','Reserve bordas adequadas e compare texturas a várias distâncias.']
];
export function technicalRelations(){return relations.map(r=>r.slice());}
const diagnostics=[
 {id:'fps',match:/\b(?:fps (?:baixo|caiu|instavel)|queda de fps|baixo fps|jogo (?:esta )?(?:lento|travando)|gargalo de desempenho|travamentos no jogo)\b/,hypotheses:['CPU: lógica, física, IA ou submissão gráfica','GPU: shaders, resolução, sombras ou passes','Carregamento: streaming, alocação ou coleta de lixo'],evidence:['Dispositivo, resolução e cena reproduzível','Tempo de quadro CPU/GPU, percentis e draw calls','Comparação com resolução menor e recursos gráficos controlados'],topics:['fps','cpu','gpu','profiling']},
 {id:'loading',match:/\b(?:carregamento (?:lento|demorado)|demora para carregar|jogo demora (?:a|para) carregar|tempo de carregamento alto)\b/,hypotheses:['Transferência de assets','Decodificação ou descompressão','Criação de recursos e compilação de shaders'],evidence:['Tamanho transferido e tempo de rede','Tempos de decodificação e criação de recursos','Pico de memória e comparação de carregamento frio/quente'],topics:['streaming','cache','profiling']},
 {id:'color',match:/\b(?:cores (?:erradas|incorretas)|tela (?:verde|amarela)|cor (?:errada|incorreta))\b/,hypotheses:['Formato ou mapeamento de canais de textura','Shader ou estado do passe de composição','Conversão de espaço de cores'],evidence:['Captura de referência na mesma cena','Render targets intermediários, formatos e remapeamento','Primeiro passe divergente na comparação'],topics:['shader','rsx','profiling']}
];
function exactConcept(term){
 const q=stripArticle(term),n=normalize(q);
 const found=searchTechnical(q,{limit:10}).filter(x=>[x.note.title,...x.note.aliases].some(a=>normalize(a)===n));
 return found.length===1?found[0].note:null;
}
function concepts(text){
 const list=text.split(/\s+(?:e|versus|vs\.?)\s+|\s*,\s*/i).map(stripArticle);
 if(list.length<2||list.length>4||list.some(x=>!x||x.length>100))return null;
 return list;
}
const ref=n=>n.reference?'Referência: '+n.reference:'Fonte: nota técnica autoral CP52.';
const topicOf=items=>items.map(x=>x.title||x.query).join(' e ').slice(0,500);
function conceptPart(query){const n=exactConcept(query);return n?{query,title:n.title,id:n.id,note:n}:{query,title:query,id:null,note:null};}
function relationFor(a,b){return relations.find(x=>(x[0]===a&&x[1]===b)||(x[0]===b&&x[1]===a));}
function build(kind,parts){return {kind,parts,topic:topicOf(parts)};}
export function parseComplexQuestion(input){
 if(typeof input!=='string'||!input.trim()||input.length>1000)return null;
 const raw=input.trim().replace(/^(?:jarvis|jarves)[, ]+/i,'').trim(),s=clean(raw),n=fold(s);
 // Do not intercept explicit commands, teaching, conditional rules, or symbolic verification.
 if(/^(?:plano|tarefa|projeto|raciocinio|agentes?|gameforge|fato|aprenda|registre|skill)\s*:/.test(n)||/^(?:aprenda|registre|lembre|guarde|se |e verdade que|voce sabe se|consulte|verifique se|como sabe que)\b/.test(n))return null;
 const clauses=raw.split(/\?\s*|\s*;\s*/).map(clean).filter(Boolean);
 if(clauses.length>1&&clauses.length<=4){
 const parsed=clauses.map(x=>conversationalRoute(x+'?'));
 if(parsed.every(x=>x.kind==='knowledge'&&x.query&&!x.contextual)){
 return build('compound',parsed.map(x=>({query:x.query,title:x.query})));
 }
 return null;
 }
 if(clauses.length>4||/[;\r\n?]/.test(s))return null;
 let m=s.match(/^(?:qual\s+(?:[eé]\s+)?a\s+diferen[cç]a\s+entre|compare|compara[cç][aã]o\s+entre|qual\s+[eé]\s+melhor[,:\s]+)\s*(.+)$/i);
 if(m){const terms=concepts(m[1].replace(/\s+ou\s+/gi,' e '));if(terms)return build('comparison',terms.map(conceptPart));return null;}
 m=s.match(/^(?:como|de que forma)\s+(.{1,100}?)\s+(?:afeta|influencia|impacta|ajuda(?: a melhorar)?|se relaciona com)\s+(.{1,100})$/i);
 if(m){const parts=[conceptPart(m[1]),conceptPart(m[2])];if(parts.every(x=>x.id))return build('relation',parts);}
 m=s.match(/^(?:por qu[eê]|porque|o que causa|quais as causas d[eo]|como investigar)\s+(.+)$/i);
 if(m){const d=diagnostics.find(x=>x.match.test(fold(m[1])));if(d)return {kind:'diagnostic',topic:clean(m[1]).slice(0,500),diagnostic:d.id};}
 m=s.match(/^(?:o que [eé]|oq [eé]|o q [eé]|o que s[aã]o|oq s[aã]o|explique|me explique|me explica)\s+(.+)$/i);
 if(m&&!exactConcept(m[1])){const terms=concepts(m[1]);if(terms){const parts=terms.map(conceptPart);if(parts.some(x=>x.id))return build('concepts',parts);}}
 return null;
}
function describe(n){return n.title+' — '+n.definition+'\nAplicação: '+n.practice+'\nLimite: '+n.limit+'\n'+ref(n);}
export function answerComplexQuestion(plan,{localLookup=()=>''}={}){
 if(!plan)return null;
 if(plan.kind==='diagnostic'){
 const d=diagnostics.find(x=>x.id===plan.diagnostic);if(!d)return null;
 return {text:'Investigação: '+plan.topic+'\n\nHipóteses, não diagnóstico confirmado:\n'+d.hypotheses.map(x=>'• '+x).join('\n')+'\n\nEvidências necessárias:\n'+d.evidence.map(x=>'• '+x).join('\n')+'\n\nConceitos relacionados: '+d.topics.map(x=>searchTechnical(x)[0]?.note.title||x).join(', ')+'.\nNão examinei seu jogo nem medi seu hardware. Informe essas evidências para reduzir a incerteza.',topic:plan.topic};
 }
 if(plan.kind==='relation'&&plan.parts.length===2&&plan.parts.every(p=>p.id)){
 const rel=relationFor(plan.parts[0].id,plan.parts[1].id),reasoned=answerReasoningSchool({ids:plan.parts.map(p=>p.id)});
 if(reasoned)return {topic:plan.topic,text:(rel?'Relação conhecida: '+rel[2]+'\n\n':'')+reasoned.text};
 }
 const sections=[];let known=0;const ids=[];
 for(const [i,p] of plan.parts.entries()){
 const n=p.note||exactConcept(p.query);
 if(n){known++;ids.push(n.id);sections.push((i+1)+'. '+describe(n));continue;}
 const local=String(localLookup(p.query)||'').slice(0,450);
 if(local){known++;sections.push((i+1)+'. '+p.query+'\nMaterial local relacionado (não confirmado): '+local);}
 else sections.push((i+1)+'. '+p.query+'\nNão encontrei conhecimento suficiente sobre esta parte.');
 }
 let text=(plan.kind==='comparison'?'Comparação técnica':plan.kind==='relation'?'Relação técnica':'Pergunta dividida em '+plan.parts.length+' partes')+'\n\n'+sections.join('\n\n');
 if(['comparison','relation'].includes(plan.kind)){
 const rel=ids.length===2&&plan.parts.length===2?relationFor(ids[0],ids[1]):null;
 text+='\n\n'+(rel?'Relação conhecida: '+rel[2]+'\nComo verificar: '+rel[3]:'Não tenho uma relação específica comprovada entre todos esses conceitos. As definições acima não são prova de causalidade.');
 if(plan.kind==='comparison')text+='\nNão escolho um vencedor sem objetivo, plataforma, requisitos e medições comparáveis.';
 }
 if(known<plan.parts.length)text+='\n\nPartes com material local: '+known+'/'+plan.parts.length+'. Informe as que faltam ou ensine uma referência.';
 return {text:text.slice(0,3900),topic:plan.topic};
}
