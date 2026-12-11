import {basicCalculation} from './basic-conversation.js';

const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function withoutGreeting(input){
 return input.trim().replace(/^(?:(?:jarvis|jarves|oi|ola|olá|opa|bom dia|boa tarde|boa noite)(?:[,!. ]+|$))+/i,'')
  .replace(/^(?:por favor|pfv)[, ]+/i,'').trim();
}
const conversationalText=input=>fold(withoutGreeting(input)).replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
const cards=[
 {key:'IA',terms:/^(?:ia|inteligencia artificial)$/,
  definition:'Inteligência artificial (IA) é a área da computação que cria sistemas capazes de realizar tarefas como reconhecer imagens, interpretar texto ou encontrar padrões em dados.',
  example:'Um exemplo de IA é reconhecer palavras faladas e transformá-las em texto. Uma rede neural pode aprender padrões a partir de exemplos.'},
 {key:'placa de vídeo',terms:/^(?:gpu|placas? de video|processador grafico)$/,
  definition:'A GPU é o processador gráfico. Ela faz muitos cálculos em paralelo para desenhar imagens. Uma placa de vídeo dedicada reúne a GPU e sua memória de vídeo.',
  example:'Nos jogos, a GPU desenha cenários, personagens, luzes e efeitos. Quando ela é o gargalo, reduzir resolução ou sombras pode melhorar os FPS.'},
 {key:'RAM',terms:/^(?:ram|memoria ram|memoria principal)$/,
  definition:'RAM é a memória temporária usada pelo sistema e pelos programas em funcionamento. Seu conteúdo se perde quando o computador é desligado.',
  example:'Ao abrir um jogo, parte de seus dados sai do SSD ou HD e vai para a RAM, onde o computador pode acessá-los mais rápido.'}
];
const lodExample='Perto da câmera, use o modelo detalhado de uma árvore. À distância, troque por uma versão mais simples para renderizar menos triângulos.';
function cardFor(topic){
 const term=fold(topic).replace(/^(?:o|a|um|uma) /,'').trim();
 return cards.find(card=>card.terms.test(term));
}

export function basicDialogue(input){
 if(typeof input!=='string'||input.length>2000||/[;\r\n]/.test(input))return null;
 const raw=withoutGreeting(input),text=conversationalText(input);
 const calculation=basicCalculation(raw);
 if(calculation!==null)return {text:calculation,kind:'calculation'};
 const isSimple=!/[?!]/.test(raw.replace(/[?!]+$/,''));
 if(!isSimple)return null;

 const definition=text.match(/^(?:oq e|o q e|o que e|o que significa|como funciona|pra que serve|para que serve|me explica(?: o que e)?) (.+)$/);
 const card=definition&&cardFor(definition[1]);
 if(card)return {text:card.definition,topic:card.key};
 if(/^(?:quem (?:e )?(?:vc|voce)|qual (?:e )?o seu nome|qual (?:e )?seu nome)$/.test(text))return {text:'Sou JARVIS, seu assistente digital. Posso conversar sobre assuntos que conheço, fazer cálculos, recuperar conversas salvas e ajudar com arquivos e projetos.'};
 if(/^(?:oq|o q|o que) (?:vc|voce) (?:faz|consegue fazer|pode fazer)$/.test(text))return {text:'Posso responder perguntas da base local, fazer cálculos, consultar suas memórias e preparar tarefas com arquivos e projetos. Você também pode conversar por voz quando o navegador oferecer reconhecimento de fala.'};
 if(/^(?:qual (?:e )?a capital (?:do|de) brasil|(?:me )?(?:diga|fala) a capital do brasil)$/.test(text))return {text:'A capital do Brasil é Brasília.',topic:'capital do Brasil'};
 if(/^(?:por que|porque) o ceu (?:e|fica) azul$|^o ceu (?:e|fica) azul (?:por que|porque)$/.test(text))return {text:'As moléculas do ar espalham mais a luz azul do Sol do que a vermelha. Parte dessa luz azul chega aos nossos olhos de várias direções, dando cor ao céu.',topic:'cor do céu'};
 if(/^(?:quem foi|quem foi o brasileiro) santos dumont$/.test(text))return {text:'Alberto Santos Dumont foi um pioneiro brasileiro da aviação. Em 1906, fez voos públicos em Paris com o 14-bis.',topic:'Santos Dumont'};
 if(/^(?:qual (?:e )?a |me explica a )dif(erenca)? entre (?:ram|memoria ram) e (?:hd|ssd|disco rigido)$/.test(text))return {text:'A RAM guarda temporariamente o que os programas estão usando. O HD ou SSD armazena arquivos e programas mesmo com o computador desligado.',topic:'RAM e armazenamento'};
 if(/^(?:(?:hj|hoje) )?(?:to|tou|t[oô]|estou|ando) cansad[oa](?: hoje)?$/.test(text))return {text:'Parece que o dia foi puxado. Quer conversar ou prefere ajuda para organizar o que ainda falta fazer?'};
 if(/^(?:me )?(?:conta|conte|manda) (?:uma )?piada$/.test(text))return {text:'O menu de pausa do meu jogo pediu férias. Disse que passava o expediente inteiro parado.'};
 if(/^(?:me ajuda|me ajude|pode me ajudar) a estudar$/.test(text))return {text:'Qual matéria você quer estudar? Posso explicar um tema da base local e praticar com exemplos.'};
 if(/^(?:procima|prox|seguinte)(?: etapa)?$/.test(text))return {text:'Qual sequência você quer continuar?'};
 return null;
}

// These cues restrict neural predictions to read-only, self-contained follow-ups.
export async function dialogueFollowup(input,topic){
 if(!topic||topic.length>500||input.length>240||/[;:\r\n]/.test(input))return null;
 const raw=withoutGreeting(input),text=conversationalText(input);
 if(/[?!]/.test(raw.replace(/[?!]+$/,'')))return null;
 const expand=/^(?:explica de (?:um jeito (?:q|que) eu entenda|novo)|me explica melhor|me conta mais|detalha mais|pode simplificar|pode dar um exemplo|me da um exemplo)(?: por favor)?$/;
 const games=/^(?:e |mas )?(?:isso|ele|ela|esse recurso|essa tecnica) (?:ajuda|melhora|faz diferenca) (?:no fps|o fps|nos jogos|no game|no desempenho|o desempenho)$/;
 if(!expand.test(text)&&!games.test(text))return null;
 const {predictContext,trainContext}=await import('./context-neural.js');
 model??=trainContext();
 const prediction=predictContext(model,topic,text);
 if(prediction.label!=='continuação')return null;

 const card=cardFor(topic);
 if(card&&(!games.test(text)||card.key==='placa de vídeo'))return {text:card.example,topic};
 const {searchTechnical}=await import('./technical-library.js');
 const [match]=searchTechnical(topic,{limit:1});
 if(match?.score>=100&&!games.test(text))return {text:match.note.id==='lod'?lodExample:match.note.practice,topic};
 if(games.test(text)&&match?.note.id==='lod')return {text:'Sim. O LOD diminui o trabalho de renderizar objetos distantes. Isso pode melhorar os FPS se o custo de desenhar a cena for o gargalo.',topic};
 return null;
}
let model;

export async function dialogueCorrection(input){
 if(/[;:\r\n]/.test(input)||input.length>240)return null;
 const match=conversationalText(input).match(/^(?:nao,? (?:eu )?)?(?:quis dizer|estava falando de|era sobre) (.+)$/);
 if(!match)return null;
 const card=cardFor(match[1]);
 if(card)return {text:card.definition,topic:card.key};
 const {searchTechnical}=await import('./technical-library.js');
 const [matchNote]=searchTechnical(match[1],{limit:1});
 if(matchNote?.score>=100)return {text:matchNote.note.definition,topic:matchNote.note.title};
 return null;
}

export function voiceCommand(input){
 const text=conversationalText(input);
 if(/^(?:para|pare) de falar$|^(?:n|nao) (?:quero (?:q|que) fale|fale)(?: agora)?$|^(?:so texto|responda por texto|escreve em vez de falar)$/.test(text))return 'mute';
 if(/^(?:agora )?(?:(?:fala|fale|leia) isso|leia (?:a )?(?:ultima )?resposta|fala isso de novo)$/.test(text))return 'repeat';
 return null;
}

export function preferenceRequest(input){
 const text=conversationalText(input);
 const preference=text.match(/^(?:lembre(?:-se)? (?:de )?que|lembra que|guarde que) prefiro respostas (curtas|detalhadas)$/);
 if(preference&&!input.trim().endsWith('?'))return {kind:'save',value:preference[1]};
 if(/^(?:esqueca|esquece|remova) (?:a |essa |minha )?preferencia (?:de|das) respostas$/.test(text)&&!input.trim().endsWith('?'))return {kind:'remove'};
 if(/^(?:qual (?:e )?a minha preferencia de respostas|como (?:eu )?prefiro as respostas|vc lembra como eu prefiro as respostas)$/.test(text))return {kind:'recall'};
 return null;
}
