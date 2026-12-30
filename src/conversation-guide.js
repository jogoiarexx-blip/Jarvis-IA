import {lastMeaningfulTurn} from './social-dialogue.js';
import {unsafeAction} from './portuguese.js';

const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const withoutHello=s=>s.trim().replace(/^(?:(?:oi|olá|ola|opa|bom dia|boa tarde|boa noite|jarvis|jarves|por favor|pfv)[,!. ]+){1,4}/i,'').replace(/[.!?]+$/,'').trim();
const nameTopic='Apresentação';
function introduced(input){
 if(input.length>120||/[?;:\r\n]/.test(input)||unsafeAction(input))return null;
 const m=withoutHello(input).match(/^(?:meu nome [eé]|me chamo|pode me chamar de|me chama de|na verdade[,]? meu nome [eé]) +([\p{L}'’-]{1,22}(?: +[\p{L}'’-]{1,22}){0,4})$/iu);
 if(!m||m[1].length>60||/\b(?:e|mas|quero|preciso|ajuda|voce|vc|jarvis|como|qual|faca|agora)\b/.test(fold(m[1])))return null;
 return m[1];
}
export function personalChat(input,turns=[],profile={}){
 if(typeof input!=='string'||input.length>160||/[\r\n;:]/.test(input))return null;
 const name=introduced(input);
 if(name)return {topic:nameTopic,text:'Prazer, '+name+'! Vou usar esse nome nesta conversa. Como posso ajudar?'};
 const q=fold(withoutHello(input));
 if(/^(?:(?:vc|voce) (?:sabe|lembra) )?(?:qual (?:e )?(?:o )?meu nome|como (?:eu )?me chamo|quem sou eu|como (?:voce|vc) me chama)$/.test(q)){
  const given=turns.slice(-30).findLast(t=>t.topic===nameTopic&&introduced(t.input));
  const current=given&&introduced(given.input);
  return {text:current?'Você pediu para eu chamar você de '+current+'.':profile.name?'Seu perfil está como '+profile.name+'.':'Como você gostaria que eu te chamasse? Pode dizer “meu nome é…”'};
 }
 if(/^(?:tudo (?:bem|certo|bom|joia|blz)(?: (?:com (?:voce|vc)|por ai|contigo))?|como (?:vc|voce) (?:ta|esta|vai)(?: hoje)?|como vai (?:vc|voce)|beleza por ai|e ai[,]? (?:tudo bem|blz))$/.test(q))return {text:'Tudo certo por aqui! E com você? Em que posso ajudar hoje?'};
 if(/^(?:to|estou|tudo) (?:bem|otimo|otima|legal|bacana)(?:[,]? (?:tambem|tbm|obrigad[oa]))?$/.test(q))return {text:'Que bom! O que vamos fazer hoje?'};
 return null;
}

const capitals=new Map([
 ['Brasil','Brasília'],['Argentina','Buenos Aires'],['Chile','Santiago'],['Paraguai','Assunção'],['Uruguai','Montevidéu'],['Peru','Lima'],['Colômbia','Bogotá'],['Equador','Quito'],['Venezuela','Caracas'],['Guiana','Georgetown'],['Suriname','Paramaribo'],['México','Cidade do México'],['Estados Unidos','Washington, D.C.'],['Canadá','Ottawa'],['Portugal','Lisboa'],['Espanha','Madri'],['França','Paris'],['Alemanha','Berlim'],['Itália','Roma'],['Reino Unido','Londres'],['Japão','Tóquio'],['China','Pequim'],['Austrália','Camberra'],
 ['Acre','Rio Branco'],['Alagoas','Maceió'],['Amapá','Macapá'],['Amazonas','Manaus'],['Bahia','Salvador'],['Ceará','Fortaleza'],['Espírito Santo','Vitória'],['Goiás','Goiânia'],['Maranhão','São Luís'],['Mato Grosso','Cuiabá'],['Mato Grosso do Sul','Campo Grande'],['Minas Gerais','Belo Horizonte'],['Pará','Belém'],['Paraíba','João Pessoa'],['Paraná','Curitiba'],['Pernambuco','Recife'],['Piauí','Teresina'],['Rio de Janeiro','Rio de Janeiro'],['Rio Grande do Norte','Natal'],['Rio Grande do Sul','Porto Alegre'],['Rondônia','Porto Velho'],['Roraima','Boa Vista'],['Santa Catarina','Florianópolis'],['São Paulo','São Paulo'],['Sergipe','Aracaju'],['Tocantins','Palmas']
].map(([place,capital])=>[fold(place),{place,capital}]));

const cards=[
 {topic:'Função em programação',aliases:['funcao','funcao em programacao','funcao em javascript'],
  intro:'Em programação, uma função reúne instruções em um bloco que você pode chamar várias vezes. Ela pode receber valores de entrada e devolver um resultado. Em matemática, uma função associa cada entrada do domínio a uma única saída.',
  simple:'Imagine uma máquina de dobrar números. Entra 4, sai 8. Você pode trocar o número sem montar a máquina novamente.',
  example:'Em JavaScript\nfunction dobro(numero) {\n  return numero * 2;\n}\n\ndobro(4) devolve 8. Na chamada dobro(10), a mesma função devolve 20.'},
 {topic:'WebSocket',aliases:['websocket','websockets','web socket'],
  intro:'WebSocket mantém uma conexão aberta entre o navegador e um servidor. Os dois podem enviar mensagens quando houver novidades. É útil em chats e jogos online.',
  simple:'Pense numa ligação. Depois que a outra pessoa atende, os dois podem falar sem discar de novo.',
  example:'Em um jogo de cartas, o navegador envia a jogada. O servidor valida a vez e as regras e avisa os outros jogadores. Se a conexão cair, o cliente precisa se reconectar e pedir o estado atual da partida.'},
 {topic:'HTML',aliases:['html','html5'],
  intro:'HTML é a linguagem que organiza o conteúdo de uma página. Ela identifica títulos, textos, links, imagens e botões. O CSS define a aparência e o JavaScript cuida das interações.',
  simple:'Pense em uma notícia. HTML diz qual trecho é o título, qual é o texto e onde entra a foto.',
  example:'<article>\n  <h1>Notícias</h1>\n  <p>Inscrições abertas.</p>\n</article>\n\nO título fica em h1 e a descrição em p.'},
 {topic:'CSS',aliases:['css','css3'],
  intro:'CSS define o visual e a disposição dos elementos de uma página. A mesma estrutura HTML pode ter duas colunas no computador e uma no celular.',
  simple:'No HTML você escreve o título. No CSS escolhe a cor, o tamanho e o espaço em volta dele.',
  example:'h1 { color: #165f78; font-size: clamp(1.5rem, 4vw, 3rem); }\n\nO título cresce com a tela dentro desses dois limites.'},
 {topic:'JavaScript',aliases:['javascript','js'],
  intro:'JavaScript é uma linguagem de programação. No navegador, ela permite reagir a cliques, calcular valores e mudar o conteúdo de uma página.',
  simple:'O HTML cria o botão. O JavaScript define o que acontece quando alguém toca nele.',
  example:'<button id="contador">0</button>\n\nNo seu arquivo JS, depois de carregar o HTML, use\n\nconst botao = document.querySelector("#contador");\nlet total = 0;\nbotao.onclick = () => { botao.textContent = ++total; };'},
 {topic:'Layout responsivo',aliases:['responsividade','design responsivo','layout responsivo','site responsivo','site adaptavel'],
  intro:'Comece pela tela pequena. Use a meta viewport com width=device-width, evite larguras fixas e limite as imagens a 100% da coluna. Adicione colunas quando houver espaço. Teste a 320 px e com zoom de 200% para localizar cortes e rolagem lateral.',
  simple:'No celular, coloque um bloco embaixo do outro. Quando a tela ficar larga o bastante, distribua os mesmos blocos lado a lado.',
  example:'<meta name="viewport" content="width=device-width, initial-scale=1">\n\nNo CSS\n\n.grade { display: grid; gap: 1rem; }\nimg { max-width: 100%; height: auto; }\n@media (min-width: 48rem) {\n  .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}'},
 {topic:'IA',aliases:['ia','inteligencia artificial'],
  intro:'Inteligência artificial é a área que estuda como fazer computadores reconhecerem padrões, tomarem decisões e resolverem problemas. Um sistema pode seguir regras ou aprender com exemplos.',
  simple:'Imagine separar fotos de gatos e cachorros. Mostrando vários exemplos identificados, você pode ensinar um programa a reconhecer padrões e tentar classificar uma foto nova.',
  example:'Um exemplo de IA é um filtro de spam. Ele aprende com mensagens já classificadas e estima se uma mensagem nova parece indesejada. Pode errar quando os exemplos são pouco variados.'},
 {topic:'Banco de dados',aliases:['banco de dados','base de dados','bancos de dados'],
  intro:'Um banco de dados organiza informações para que um programa possa consultar e atualizar registros. Em um banco relacional, as tabelas se conectam por identificadores.',
  simple:'Imagine uma lista de clientes e outra de pedidos. Um número liga cada pedido ao cliente certo.',
  example:'Em uma tabela de jogadores, você pode buscar os três maiores placares com SQL.\n\nSELECT nome, pontos FROM jogadores ORDER BY pontos DESC LIMIT 3;'},
 {topic:'Fotossíntese',aliases:['fotossintese'],
  intro:'Na fotossíntese, plantas e algas usam energia da luz para produzir açúcares a partir de água e gás carbônico. Nesse processo liberam oxigênio.',
  simple:'A folha capta luz, recebe água das raízes e gás carbônico do ar. Com isso, produz o açúcar que a planta usa para crescer.',
  example:'Uma muda de feijão usa reservas da semente no início. Depois de desenvolver folhas verdes, ela consegue aproveitar a luz para produzir açúcares.'},
 {topic:'Desempenho do jogo',aliases:['fps','desempenho do jogo','profiling de jogos','fps e tempo de quadro','travamentos no jogo'],
  intro:'Para descobrir por que o jogo trava, repita a mesma cena com um contador de FPS. Reduza só a resolução de renderização. Se melhorar, investigue sombras e efeitos. Se continuar igual, teste menos inimigos e colisões. A queda acontece o tempo todo ou só quando aparece algo novo?',
  simple:'O jogo precisa desenhar várias imagens por segundo. Se uma delas demora demais, você percebe uma travada. Primeiro teste a mesma fase com menos efeitos e veja se ficou mais suave.',
  example:'Teste a mesma fase por 30 segundos em duas resoluções. Por exemplo, se passar de 25 para 40 FPS ao reduzir a resolução, vale investigar o custo de desenhar a cena. Se ficar em 25, teste a lógica e as colisões.',
  mobile:'Meça o FPS na mesma cena. No celular, teste com o aparelho frio e repita depois de alguns minutos. Compare a resolução normal com 75% da largura e da altura internas, mantendo o tamanho visual. Se o FPS subir, experimente limitar a resolução e reduzir sombras. Se só piorar com o tempo, verifique aquecimento e memória.',
  persistent:'Se acontece o tempo todo, compare o tempo de atualização da lógica com o de desenho. Para 60 FPS o orçamento é de cerca de 16,7 ms por quadro. Desative um efeito por vez e repita a mesma cena.',
  burst:'Se trava quando algo aparece, verifique se o jogo está carregando imagens, compilando shaders ou criando muitos objetos naquele instante. Pré-carregue só os recursos da fase e compare a primeira aparição com a segunda.'}
];
const lookup=new Map(cards.flatMap(c=>c.aliases.map(a=>[a,c])));
const subject=s=>s.replace(/^(?:o|a|um|uma) /,'');
function section(card,mode,prior){
 const text=card[mode]||card.intro;
 return {topic:card.topic,text:text===prior?.answer?card.example===text?card.simple:card.example:text};
}
export function guideChat(input,prior){
 if(typeof input!=='string'||input.length>230||/[\r\n;:<>]/.test(input))return null;
 const q=fold(withoutHello(input)).replace(/,? (?:por favor|pfv)$/,'');
 const last=prior?.topic&&!prior.sequence?subject(fold(prior.topic)):'';
 const card=lookup.get(last);
 if(last==='html e css'&&followupMode(input)==='practice')
  return {topic:prior.topic,text:'Para montar um menu, crie os links em HTML e use CSS para controlar o espaçamento, as cores e a disposição dos links no celular.'};
 if(['rede neural','redes neurais'].includes(last)&&followupMode(input)==='simple')
  return {topic:prior.topic,text:'Pense em alguém aprendendo a reconhecer gatos em fotos. A cada erro, a rede ajusta pequenos números internos. Depois do treino, mostramos fotos diferentes para descobrir se ela aprendeu a reconhecer gatos ou só decorou os exemplos.'};
 if(last==='lod'&&followupMode(input)==='simple')
  return {topic:prior.topic,text:'Imagine uma árvore no jogo. De perto, você vê as folhas e os galhos. De longe, só precisa reconhecer o formato. O LOD troca o modelo detalhado pelo simples quando você se afasta.'};
 if(/^(?:meu site|minha pagina|o site|a pagina) (?:fica |esta |ta |abre )?(?:todo |toda )?(?:em branco|branc[oa]|com tela branca)(?: no github pages)?$/.test(q))
  return {topic:'GitHub Pages',text:'Abra o console do navegador e recarregue a página. Se aparecer 404, confira o caminho e as letras maiúsculas nos nomes dos arquivos. No GitHub Pages, verifique se index.html está na pasta publicada e se os caminhos respeitam a pasta do projeto. Qual foi a primeira mensagem de erro?'};
 if(['lod','desempenho do jogo','fps','profiling de jogos'].includes(last)&&/^e (?:as )?texturas$/.test(q))
  return {topic:'Atlas de texturas',text:'Para objetos distantes, teste mipmaps. Eles usam versões menores da textura e reduzem a cintilação. Se o problema for memória, comece reduzindo as imagens maiores e confira a nitidez de perto. Um atlas também pode reduzir trocas de textura entre objetos.'};
 if(['rede neural','redes neurais','ia','inteligencia artificial'].includes(last)&&/^(?:e )?como (?:isso |ela |ele |uma rede neural )?aprende$/.test(q))
  return {topic:'Redes neurais',text:'Durante o treino, a rede faz uma previsão e mede o erro em relação ao resultado esperado. Um algoritmo ajusta os pesos para reduzir esse erro. Depois, você testa com exemplos que ficaram fora do treino para ver se ela consegue generalizar.'};
 if(card){
  const mode=followupMode(input);
  if(mode)return section(card,mode==='practice'?'example':mode==='brief'?'simple':mode,prior);
  if(/^(?:n|nao) (?:entendi|entendo|ficou claro)(?: nada| direito)?$/.test(q))return section(card,'simple',prior);
  if(/^(?:e )?(?:(?:me )?(?:da|de|mostra|mostre|manda|pode dar) )?(?:um )?exemplo(?: disso| de codigo)?$|^(?:e )?na pratica$/.test(q))return section(card,'example',prior);
  if(card.mobile){
   if(/^(?:e )?como (?:eu )?(?:descubro|descobrir|identifico|identificar|isolar) (?:a causa|o problema|o motivo|o gargalo)$/.test(q))return section(card,'intro',prior);
   if(/^(?:e )?(?:no |em |para |pra )?(?:meu )?(?:celular|android|smartphone|mobile)(?: fraco)?$/.test(q))return section(card,'mobile',prior);
   if(/^(?:e )?como (?:eu |posso |faco pra )?(?:melhoro|melhorar|resolvo|resolver|otimizo|otimizar|aumento|aumentar|corrijo)(?: isso| o fps| o desempenho)?$/.test(q))return section(card,'intro',prior);
   if(/^(?:acontece |trava |e )?(?:o tempo todo|sempre|toda hora|direto)$/.test(q))return section(card,'persistent',prior);
   if(/^(?:trava )?(?:so )?(?:quando |ao )?(?:aparece|aparecem|carrega|surgem|carregar|surgir) (?:algo novo|inimigos?|um inimigo|uma fase|a fase|novos objetos)$/.test(q))return section(card,'burst',prior);
  }
 }
 if(unsafeAction(q)&&!/^como (?:faco (?:para|pra) |posso )?criar (?:um )?site responsivo$/.test(q))return null;
 const cap=q.match(/^(?:qual (?:e )?(?:a )?|me (?:diz|diga) a )?capital (?:de|do|da|dos) (.+)$/)||
  (last.startsWith('capital ' )&&q.match(/^e (?:(?:de|do|da|dos) )?(.+)$/));
 if(cap){
  const found=capitals.get(cap[1]);
  if(found){
   const place=found.place;
   const prep=/^(?:Argentina|Colômbia|Venezuela|Guiana|Espanha|França|Alemanha|Itália|China|Austrália|Bahia|Paraíba)$/.test(place)?'da':
    place==='Estados Unidos'?'dos':/^(?:Portugal|Cuba|Alagoas|Goiás|Mato Grosso|Mato Grosso do Sul|Minas Gerais|Pernambuco|Rondônia|Roraima|Santa Catarina|São Paulo|Sergipe)$/.test(place)?'de':'do';
   const topic='capital '+prep+' '+place;
   return {topic,text:'A '+topic+' é '+found.capital+(found.capital.endsWith('.')?'':'.')};
  }
 }
 if(/^(?:como (?:eu |posso |faco pra |faco para )?(?:criar|fazer|montar|desenvolver) (?:um )?site responsivo|como (?:eu )?(?:deixo|deixar|tornar) (?:o |meu |um )?site responsivo|meu site (?:fica cortado|quebra) no celular)$/.test(q))return section(lookup.get('site responsivo'),'intro');
 if(/^como (?:eu |posso |faco pra )?(?:melhorar|melhoro|otimizar|otimizo) (?:o |meu |o meu |um )?(?:jogo|game) que (?:trava|fica travando|esta travando|ta travando|fica lento)(?: no (?:meu )?(?:celular|pc|android|mobile)(?: fraco)?)?$/.test(q))
  return section(lookup.get('fps'),/celular|android|mobile/.test(q)?'mobile':'intro');
 if(/^(?:(?:o |meu )?(?:jogo|game) (?:ta |esta |fica |anda )?(?:lento|travando|travando muito|engasga|engasgando|trava|trava muito|com lag|com fps baixo)|como (?:eu |faco pra |posso )?(?:melhorar|melhoro|aumentar|aumento|otimizar) (?:o )?(?:fps|desempenho)(?: do (?:meu )?jogo)?)(?: no (?:meu )?(?:celular|pc|android|mobile)(?: fraco)?)?(?:[,]? (?:por onde comeco(?: a investigar)?|como resolvo|o que faco|oq faco))?$/.test(q)){
  const fps=lookup.get('fps');
  return section(fps,/celular|android|mobile/.test(q)?'mobile':'intro');
 }
 const definition=q.replace(/^e (?=(?:o que|oq|como|para que|pra que) )/,'').match(/^(?:(?:vc|voce) (?:pode |consegue )?)?(?:me (?:explica|explique|explicar|fala)(?: sobre| o que e)?|o que e|oq e|o q e|oque e|como funciona|(?:pra|para) que serve|o que significa|fale sobre|defina|quero entender|quis dizer) (.+)$/);
 const term=subject(definition?.[1]??(last?q.replace(/^e (?:sobre )?/,''):q));
 const chosen=lookup.get(term);
 if(chosen&&!chosen.mobile)return section(chosen,'intro',prior);
 const compare=q.match(/^(?:qual (?:e )?(?:a )?diferenca entre|compare) (.+?) (?:e|com|vs) (.+)$/);
 if(compare){
  const a=lookup.get(subject(compare[1])),b=lookup.get(subject(compare[2]));
  if(a&&b&&a!==b&&!a.mobile&&!b.mobile)return {topic:a.topic+' e '+b.topic,text:a.intro+'\n\n'+b.intro};
 }
 return null;
}
export const guideAliases=()=>[...lookup.keys()];
export function followupMode(input){
 if(typeof input!=='string'||input.length>140||/[\r\n;:]/.test(input))return null;
 const q=fold(withoutHello(input)).replace(/^(?:e |agora )/,'').replace(/,? por favor$/,'');
 if(/^(?:nao entendi|n entendi|explica mais facil|pode simplificar|sou iniciante|explica como se eu fosse iniciante|(?:me )?(?:explica|explique|explicar)(?: isso)?(?: de (?:um jeito|forma|maneira))?(?: mais)? (?:simples|facil))$/.test(q))return 'simple';
 if(/^(?:em poucas palavras|resuma isso|em uma frase|mais curto)$/.test(q))return 'brief';
 if(/^(?:(?:vc |voce )?(?:pode |consegue )?(?:me )?(?:dar|mostrar|mandar) (?:um )?exemplo(?: disso| pratico)?|exemplo pratico)$/.test(q))return 'example';
 if(/^(?:na pratica[,]? como (?:eu )?faco|como (?:eu )?(?:faco|uso|aplico) (?:isso )?na pratica|(?:para|pra) que serve isso)$/.test(q))return 'practice';
 return null;
}
export function studyChoice(input,prior){
 if(!prior||prior.topic||typeof input!=='string'||input.length>60)return null;
 const options=studyMenu(prior.input);
 if(!options||options.text!==prior.answer)return null;
 const q=fold(withoutHello(input));
 const m=q.match(/^(?:(?:quero|escolho) )?(?:o |a )?(1|2|3|primeir[ao]|segund[ao]|terceir[ao]|sou iniciante|vamos comecar|pode comecar|sim)$/);
 if(!m)return null;
 const i=/^(?:2|segund)/.test(m[1])?1:/^(?:3|terceir)/.test(m[1])?2:0;
 return options.options[i]||null;
}
export function studyMenu(input){
 if(typeof input!=='string'||input.length>130||/[\r\n;:]/.test(input))return null;
 const s=fold(withoutHello(input));
 const match=s.match(/^(?:(?:me ajuda|me ajude|quero comecar|gostaria de comecar) a estudar|quero (?:aprender|estudar)|me (?:ensine|ensina)) (matematica|programacao|portugues|inteligencia artificial)(?: do zero| basica| basico)?$/);
 if(!match)return null;
 const options={
  matematica:['Porcentagem e proporções','Medidas e conversão de unidades','Mediana e valores extremos'],
  programacao:['JavaScript','Funções puras','Estruturas de dados'],
  portugues:['Português e estrutura da frase','Leitura e interpretação de textos'],
  'inteligencia artificial':['Redes neurais','Funções de perda','Generalização e overfitting']
 }[match[1]];
 return {options,text:'Sugiro começar por “'+options[0]+'”. Escolha uma aula abaixo. Depois, pode pedir um exemplo, um exercício ou uma dica.'};
}
