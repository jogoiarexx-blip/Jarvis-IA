 // CP1 knowledge: authored programming lessons; references for further study, not scraped content.
export const PROGRAMMING_LESSONS=[
  {
    "id": "javascript",
    "title": "JavaScript",
    "aliases": [
      "js"
    ],
    "level": "básico",
    "explanation": "JavaScript executa instruções segundo regras da linguagem ECMAScript. No navegador, APIs como DOM, fetch e timers são fornecidas pelo ambiente, não pela linguagem. Variáveis let e const têm escopo de bloco; const impede reatribuição, mas não torna objetos imutáveis. Objetos são compartilhados por referência, enquanto valores primitivos são copiados como valores.",
    "practice": "Separe estado, atualização e apresentação. Prefira funções pequenas com entradas e saídas explícitas; valide dados externos antes de usá-los. Módulos ES permitem dependências declaradas e evitam variáveis globais acidentais.",
    "example": "const player = { hp: 100 };\nconst next = { ...player, hp: player.hp - 20 };\nconsole.log(player.hp, next.hp); // 100 80",
    "pitfalls": "Espalhamento de objeto é cópia rasa: objetos internos continuam compartilhados. Não confunda ausência de erro sintático com correção do comportamento.",
    "exercise": "Implemente uma função que diminui a vida sem modificar a entrada.",
    "expected": "Verifique que a entrada continua com 100, a saída tem 80 e a função trata dano inválido.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    "related": [
      "funcoes",
      "modulos",
      "closures"
    ]
  },
  {
    "id": "funcoes",
    "title": "Funções puras",
    "aliases": [
      "função pura",
      "pure function"
    ],
    "level": "básico",
    "explanation": "Uma função pura não produz efeitos observáveis fora de seu retorno e devolve o mesmo resultado para as mesmas entradas. Ela não altera argumentos, não depende de relógio, sorteio ou estado global mutável. Isso torna comportamentos isoláveis e previsíveis. Nem toda função deve ser pura: leitura de arquivos e desenho da tela são efeitos necessários.",
    "practice": "Mantenha cálculos de dano, pontuação e inventário separados da entrada do usuário, áudio e renderização. Passe valores aleatórios ou tempo como parâmetros se quiser repetir simulações em testes.",
    "example": "function damage(hp, hit) {\n  return Math.max(0, hp - Math.max(0, hit));\n}\nconsole.log(damage(30, 50)); // 0",
    "pitfalls": "Não esconda efeitos dentro de callbacks; também valide NaN e tipos antes de usar dados externos. A função de exemplo supõe números finitos.",
    "exercise": "Teste dano zero, dano superior à vida e dano negativo.",
    "expected": "Resultados esperados para vida 30: 30, 0 e 30.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions",
    "related": [
      "javascript",
      "testes",
      "closures"
    ]
  },
  {
    "id": "closures",
    "title": "Closures",
    "aliases": [
      "closure",
      "fechamento léxico"
    ],
    "level": "intermediário",
    "explanation": "Uma closure combina uma função com acesso ao ambiente léxico onde foi criada. Mesmo depois de a função externa retornar, variáveis capturadas podem permanecer acessíveis. Cada chamada da fábrica pode criar um ambiente independente. É útil para encapsular estado sem expor todos os detalhes por variáveis globais.",
    "practice": "Use fábricas para contadores, cooldowns ou configuração de callbacks. Quando um objeto deixa de ser usado, remova listeners que conservam referências a ele para permitir coleta de memória.",
    "example": "function counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = counter(), b = counter();\nconsole.log(a(), a(), b()); // 1 2 1",
    "pitfalls": "Capturar uma estrutura grande em callback de vida longa pode mantê-la em memória. Uma closure não é um mecanismo de segurança contra código com acesso ao mesmo ambiente.",
    "exercise": "Crie dois contadores independentes e incremente cada um em ordens diferentes.",
    "expected": "O estado de um contador não deve mudar quando o outro é chamado.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures",
    "related": [
      "funcoes",
      "garbage"
    ]
  },
  {
    "id": "modulos",
    "title": "Módulos ES",
    "aliases": [
      "esm",
      "es modules",
      "módulo javascript"
    ],
    "level": "intermediário",
    "explanation": "Módulos JavaScript oferecem importação e exportação explícitas, escopo próprio e bindings vivos. O navegador resolve caminhos relativos a partir do módulo importador. import() retorna uma Promise e permite carregar funcionalidades apenas quando necessárias. Dependências circulares podem funcionar, mas o acesso a bindings antes da inicialização causa erros.",
    "practice": "Separe dados, lógica e interface. Use importação dinâmica para bibliotecas grandes e recursos opcionais. No GitHub Pages, sirva JavaScript com caminho correto e MIME apropriado; TypeScript precisa ser compilado ou transformado antes da execução pelo navegador.",
    "example": "// math.js: export const double = n => n * 2;\n// app.js: import { double } from \"./math.js\";\n// console.log(double(4)); // 8",
    "pitfalls": "Não use caminhos absolutos que ignoram a subpasta do repositório. Falha de importação dinâmica deve ter tratamento; módulos podem manter estado mesmo após abandonar uma tela.",
    "exercise": "Separe a função de dano da interface e carregue um painel secundário por import().",
    "expected": "Verifique a URL final e o console, inclusive quando o painel não é aberto.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules",
    "related": [
      "javascript",
      "promises",
      "github-pages"
    ]
  },
  {
    "id": "promises",
    "title": "Promises e async/await",
    "aliases": [
      "promise",
      "promises",
      "async await",
      "async/await",
      "programação assíncrona"
    ],
    "level": "intermediário",
    "explanation": "Uma Promise representa o resultado futuro de uma operação: pendente, cumprida ou rejeitada. await suspende a continuação de uma função async sem bloquear a thread enquanto espera uma Promise. A função async retorna uma Promise. Promise.all permite aguardar operações independentes, mas rejeita quando uma falha; não cancela automaticamente as demais.",
    "practice": "Use try/catch para falhas de rede, parsing e carregamento. Controle concorrência ao carregar muitos assets, e impeça que respostas antigas substituam estado novo após trocar uma tela. Use AbortController quando a API suportar cancelamento.",
    "example": "async function total() {\n  const [a, b] = await Promise.all([Promise.resolve(2), Promise.resolve(3)]);\n  return a + b;\n}\nconsole.log(await total()); // 5",
    "pitfalls": "async não transforma cálculo pesado em trabalho paralelo. Um loop síncrono continua bloqueando a interface. Evite await em série quando operações independentes podem ocorrer com concorrência limitada.",
    "exercise": "Simule uma Promise rejeitada e trate o erro sem perder o estado anterior.",
    "expected": "O erro deve ser capturado e nenhum resultado de sucesso deve ser registrado.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises",
    "related": [
      "event-loop",
      "worker",
      "javascript"
    ]
  },
  {
    "id": "event-loop",
    "title": "Event loop",
    "aliases": [
      "loop de eventos",
      "fila de microtarefas"
    ],
    "level": "avançado",
    "explanation": "No ambiente web, uma tarefa executa código JavaScript até devolver o controle. Reações de Promise são microtarefas, processadas em checkpoints antes de novas tarefas; timers agendam tarefas futuras, sem garantir horário exato. Renderização depende do navegador ter oportunidade de atualizar a tela. Trabalho síncrono longo impede entrada responsiva e pintura.",
    "practice": "Divida processamento volumoso em unidades limitadas ou transfira cálculo a um Web Worker. Use requestAnimationFrame para atualizar o desenho; nunca presuma frequência fixa da tela. Meça duração das tarefas no perfilador.",
    "example": "console.log('A');\nsetTimeout(() => console.log('C'), 0);\nPromise.resolve().then(() => console.log('B'));\n// Ordem: A, B, C",
    "pitfalls": "Encadear microtarefas indefinidamente também pode atrasar a renderização. Timer com zero milissegundos não executa imediatamente. O modelo de Node.js tem detalhes adicionais.",
    "exercise": "Preveja a ordem do exemplo antes de executar e explique por que B vem antes de C.",
    "expected": "A execução síncrona termina primeiro; a reação da Promise ocorre antes da tarefa do timer.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop",
    "related": [
      "promises",
      "worker",
      "profiling"
    ]
  },
  {
    "id": "worker",
    "title": "Web Worker",
    "aliases": [
      "web workers",
      "worker javascript"
    ],
    "level": "intermediário",
    "explanation": "Um Worker executa JavaScript em outro contexto, sem acesso direto ao DOM. A comunicação normalmente utiliza postMessage e clonagem estruturada. Alguns objetos como ArrayBuffer podem ser transferidos, evitando uma cópia de dados; a origem perde acesso ao buffer transferido. Workers ajudam quando cálculo e transferência compensam o custo de coordenação.",
    "practice": "Transfira inventário de modelos, hashes e treinamento neural para Worker. Envie identificadores de tarefa, limite dados, trate erros e descarte resultados obsoletos. Termine o Worker ao cancelar uma tarefa que não pode ser interrompida cooperativamente.",
    "example": "// worker.js: self.onmessage = e => self.postMessage(e.data * 2);\n// app.js: const w = new Worker('./worker.js');\n// w.onmessage = e => console.log(e.data);\n// w.postMessage(21); // 42",
    "pitfalls": "Não envie objetos DOM nem funções. Clonagem de grandes estruturas pode consumir tempo e memória; transferir um buffer invalida a referência de origem. Worker não é isolamento de segurança para executar código desconhecido.",
    "exercise": "Implemente um Worker de soma com ID da tarefa e botão de cancelamento.",
    "expected": "A interface continua responsiva e um resultado antigo não sobrescreve a tarefa atual.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers",
    "related": [
      "event-loop",
      "promises",
      "garbage"
    ]
  },
  {
    "id": "garbage",
    "title": "Garbage collection",
    "aliases": [
      "gc",
      "coleta de lixo"
    ],
    "level": "avançado",
    "explanation": "O coletor gerencia memória de objetos que se tornam inalcançáveis a partir de raízes como variáveis vivas e referências do ambiente. O momento da coleta não é determinado pelo programa. Objetos ainda referenciados não são liberados só porque deixaram de aparecer na tela. Recursos externos, como texturas WebGL, também podem exigir descarte explícito.",
    "practice": "Evite alocar milhares de objetos temporários por quadro. Remova listeners, limpe mapas e filas, libere recursos gráficos quando não compartilhados e compare snapshots de heap após repetir a mesma ação.",
    "example": "const cache = new Map();\ncache.set('level', { objects: [] });\ncache.delete('level'); // remove esta referência, não força GC",
    "pitfalls": "Pooling sem limite pode aumentar memória retida. Não confunda heap JavaScript com VRAM ou memória total do processo. A coleta pode causar pausas, mas deve ser medida.",
    "exercise": "Abra e feche um cenário repetidamente e registre heap e recursos gráficos.",
    "expected": "Após estabilização, não deve haver crescimento contínuo de objetos retidos sem justificativa.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management",
    "related": [
      "worker",
      "profiling",
      "javascript"
    ]
  },
  {
    "id": "ast",
    "title": "AST",
    "aliases": [
      "árvore sintática abstrata",
      "abstract syntax tree"
    ],
    "level": "avançado",
    "explanation": "A AST representa a estrutura sintática de um programa como nós: declarações, expressões, chamadas e outros elementos. Um parser interpreta a gramática, enquanto um analisador de escopo identifica ligações de nomes. Uma árvore sintaticamente válida não prova que o programa termina, é seguro ou produz o resultado desejado.",
    "practice": "Para refatorar código, identifique nós pela estrutura e preserve escopos, comentários e precedência. Gere uma alteração pequena, analise novamente a sintaxe e execute testes de comportamento em ambiente controlado.",
    "example": "// AST simplificada para: 1 + 2\nconst ast = { type: 'BinaryExpression', operator: '+', left: { value: 1 }, right: { value: 2 } };\nconsole.log(ast.operator); // +",
    "pitfalls": "Regex isolada não substitui parser de uma linguagem completa. Não execute código arbitrário para descobrir sua AST. Chamadas dinâmicas e alias dificultam análise semântica.",
    "exercise": "Identifique o operador e os operandos de uma expressão e explique por que renomear uma variável exige análise de escopo.",
    "expected": "O operador é + e os operandos são 1 e 2; nomes iguais podem pertencer a escopos diferentes.",
    "reference": "https://tc39.es/ecma262/",
    "related": [
      "javascript",
      "testes",
      "modulos"
    ]
  },
  {
    "id": "wasm",
    "title": "WebAssembly",
    "aliases": [
      "wasm"
    ],
    "level": "avançado",
    "explanation": "WebAssembly é um formato de instruções portável e validável, executado por um runtime. Pode ser alvo de compiladores de C, C++ e Rust. Módulos recebem capacidades por importações e podem expor funções e memória linear. A comunicação com JavaScript tem custo; WebAssembly não acessa o DOM diretamente sem integração fornecida pelo ambiente.",
    "practice": "Use WASM para rotinas computacionais isoladas após profiling, como decodificação ou cálculos numéricos. Compare algoritmo equivalente em JS e WASM, incluindo cópias, inicialização e chamadas entre ambientes.",
    "example": "// Um módulo compilado pode exportar add:\n// const { instance } = await WebAssembly.instantiate(bytes);\n// console.log(instance.exports.add(2, 3));",
    "pitfalls": "WASM não é automaticamente mais rápido. SIMD, threads, permissões e suporte do navegador variam. Validação do módulo não garante ausência de bugs lógicos.",
    "exercise": "Defina uma operação numérica e compare tempos JS/WASM após aquecimento.",
    "expected": "Use entradas iguais, valide saídas e inclua custo de transferência de dados.",
    "reference": "https://developer.mozilla.org/en-US/docs/WebAssembly",
    "related": [
      "profiling",
      "worker",
      "javascript"
    ]
  },
  {
    "id": "webgl",
    "title": "WebGL",
    "aliases": [
      "web gl"
    ],
    "level": "avançado",
    "explanation": "WebGL oferece uma API gráfica para desenhar através da GPU a partir do navegador. A aplicação configura buffers, texturas, programas de shader e estados antes de emitir comandos de desenho. O pipeline transforma vértices, rasteriza primitivas e calcula fragmentos. Bibliotecas como Three.js organizam esses recursos, mas não eliminam seu custo.",
    "practice": "Reduza mudanças de estado desnecessárias, compartilhe materiais quando compatível e inspecione passes e resolução. Controle o ciclo de vida de buffers e texturas. Em caso de perda de contexto, recrie recursos conforme a estratégia da aplicação.",
    "example": "// Exemplo de limpeza após obter um contexto:\n// const gl = canvas.getContext('webgl2');\n// gl.clearColor(0.1, 0.2, 0.3, 1);\n// gl.clear(gl.COLOR_BUFFER_BIT);",
    "pitfalls": "Não conte apenas draw calls: overdraw, shaders, largura de banda e resolução também importam. Ler pixels frequentemente pode sincronizar CPU e GPU.",
    "exercise": "Compare a mesma cena em duas resoluções com métricas de CPU/GPU.",
    "expected": "Controle a câmera e os recursos. A melhora ao reduzir resolução sugere custo gráfico, mas não prova sozinha o gargalo.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API",
    "related": [
      "profiling",
      "wasm",
      "garbage"
    ]
  },
  {
    "id": "json",
    "title": "JSON",
    "aliases": [
      "javascript object notation"
    ],
    "level": "básico",
    "explanation": "JSON representa dados por objetos, arrays, strings, números, booleanos e null. Não representa funções, undefined ou referências circulares. Chaves e strings usam aspas duplas. JSON.parse interpreta texto válido, mas não valida o significado dos campos; JSON.stringify serializa valores suportados.",
    "practice": "Use um esquema de validação antes de restaurar saves, importar projetos ou aceitar mensagens. Controle tamanho, versão, tipos, limites e identificadores duplicados. Mantenha o arquivo anterior se a migração falhar.",
    "example": "const save = JSON.parse('{\"hp\":80}');\nif (!Number.isFinite(save.hp)) throw Error('Vida inválida');\nconsole.log(save.hp); // 80",
    "pitfalls": "JSON válido não significa dados confiáveis. Não use eval para interpretar JSON. Números muito grandes podem perder precisão e objetos circulares não podem ser serializados diretamente.",
    "exercise": "Valide um save que exige vida inteira entre 0 e 100.",
    "expected": "Aceite 80; rejeite null, strings, números fora do intervalo e campos ausentes.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON",
    "related": [
      "testes",
      "javascript",
      "modulos"
    ]
  },
  {
    "id": "testes",
    "title": "Testes unitários",
    "aliases": [
      "teste unitário",
      "unit test",
      "unit tests"
    ],
    "level": "intermediário",
    "explanation": "Um teste unitário verifica comportamento observável de uma unidade pequena, normalmente com entradas controladas e uma saída esperada. Testes de integração verificam a interação entre componentes, e testes de interface exercitam fluxos no ambiente real. Cobertura ajuda a localizar partes não exercitadas, mas não demonstra ausência de defeitos.",
    "practice": "Use casos normais, limites, falhas e regressões. Evite depender da hora ou rede sem controle. Reproduza o bug antes da correção e inclua um teste que falharia na versão antiga.",
    "example": "// Node.js (arquivo .test.js)\nimport assert from 'node:assert/strict';\nassert.equal(Math.max(0, 10 - 20), 0);",
    "pitfalls": "Testes escritos apenas para confirmar a implementação atual podem repetir o mesmo erro. Teste verde não comprova desempenho, segurança ou publicação.",
    "exercise": "Escreva casos de vida zero, dano negativo e dano excessivo.",
    "expected": "Cada caso deve declarar o comportamento esperado antes de executar a função.",
    "reference": "https://nodejs.org/api/test.html",
    "related": [
      "funcoes",
      "ast",
      "json"
    ]
  },
  {
    "id": "profiling",
    "title": "Profiling",
    "aliases": [
      "perfilamento",
      "perfil de desempenho"
    ],
    "level": "avançado",
    "explanation": "Profiling mede onde o programa consome tempo e recursos. Para jogos, o tempo de quadro em milissegundos é mais informativo do que apenas FPS médio: 60 FPS corresponde a cerca de 16,7 ms por quadro e 30 FPS a 33,3 ms. Picos e percentis ajudam a identificar travamentos que médias escondem. CPU, GPU, alocação e carregamento são custos diferentes.",
    "practice": "Capture uma cena reproduzível, fixe resolução e hardware, faça aquecimento e compare uma alteração de cada vez. Registre mediana e P95 do tempo de quadro, memória e qualidade visual. Use o profiler para localizar rotinas e o teste A/B para medir efeito.",
    "example": "const times = [12, 13, 16, 20, 32];\nconst sorted = [...times].sort((a,b)=>a-b);\nconsole.log(sorted[Math.ceil(.95*sorted.length)-1]); // 32 ms",
    "pitfalls": "A instrumentação também custa recursos; amostra curta pode enganar. FPS pode estar limitado por sincronização. Não atribua causalidade a uma correlação isolada.",
    "exercise": "Compare dois cenários com mesma média, mas picos diferentes.",
    "expected": "O cenário com menor P95 tende a ter menos picos perceptíveis; confirme com amostra maior.",
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript",
    "related": [
      "event-loop",
      "garbage",
      "webgl"
    ]
  },
  {
    "id": "github-pages",
    "title": "GitHub Pages",
    "aliases": [
      "pages",
      "github pages"
    ],
    "level": "intermediário",
    "explanation": "GitHub Pages hospeda conteúdo estático. A publicação pode vir de uma branch ou de um workflow de Actions que produz um artefato. Um commit na main não garante implantação bem-sucedida. Sites de projeto normalmente usam uma subpasta com o nome do repositório, o que afeta caminhos de módulos e assets.",
    "practice": "Configure caminhos relativos, gere o build se necessário, valide o artefato e confira logs de implantação. Teste a URL publicada e requisições de módulos no navegador. Para atualizar versões, confirme SHA, status do workflow e comportamento do site.",
    "example": "// Em HTML: <script type=\"module\" src=\"./src/app.js\"></script>\n// Evite /src/app.js em sites de projeto com subpasta.",
    "pitfalls": "Pages não executa servidor Node ou TypeScript bruto. Não inclua segredos em JavaScript estático. Cache do navegador pode manter uma versão anterior.",
    "exercise": "Diagnostique um módulo retornando 404 ou MIME inesperado.",
    "expected": "Confira URL real, resposta HTTP e arquivo presente no artefato publicado.",
    "reference": "https://docs.github.com/en/pages",
    "related": [
      "modulos",
      "javascript",
      "testes"
    ]
  },
  {
    "id": "estruturas",
    "title": "Estruturas de dados",
    "aliases": [
      "estrutura de dados",
      "data structures",
      "map e set"
    ],
    "level": "intermediário",
    "explanation": "Estruturas de dados organizam valores conforme operações necessárias. Arrays mantêm sequência indexada; Map associa chaves a valores; Set representa valores únicos. Uma pilha usa ordem LIFO e uma fila usa FIFO. A escolha deve considerar custo de busca, inserção, remoção, memória e padrão de acesso.",
    "practice": "Use Map para entidades por identificador, Set para objetos visitados, arrays para coleções ordenadas e uma fila com índice de leitura para exploração em largura. Evite deslocar repetidamente um array grande no início.",
    "example": "const visited = new Set();\nvisited.add('sector-a'); visited.add('sector-a');\nconsole.log(visited.size); // 1",
    "pitfalls": "Não suponha que toda operação de Map tem custo constante garantido; a especificação exige desempenho médio sublinear. Referências de objetos são distintas mesmo com conteúdo igual.",
    "exercise": "Organize uma coleção de inimigos com busca por ID e eliminação de duplicatas.",
    "expected": "Use Map para os IDs e Set quando só precisar saber se o ID já foi visitado.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections",
    "related": [
      "javascript",
      "complexidade",
      "funcoes"
    ]
  },
  {
    "id": "complexidade",
    "title": "Complexidade algorítmica",
    "aliases": [
      "big o",
      "complexidade de algoritmos"
    ],
    "level": "intermediário",
    "explanation": "Notação Big O descreve um limite assintótico do crescimento de custo em função da entrada, não o tempo exato. Percorrer n elementos uma vez tende a custo O(n); comparar todos os pares tende a O(n²); busca binária em dados ordenados usa O(log n) comparações. Memória adicional também pode ser analisada.",
    "practice": "Identifique loops aninhados, buscas repetidas e operações que crescem com população de entidades. Use índices espaciais ou mapas quando o padrão de acesso justificar; compare com medições para tamanhos reais.",
    "example": "function contains(a, value) {\n  for (const x of a) if (x === value) return true;\n  return false;\n}\nconsole.log(contains([1,2,3], 3)); // true",
    "pitfalls": "Big O não captura constantes, cache, distribuição de dados ou custo da GPU. Busca binária exige ordem compatível. Uma estrutura mais complexa pode perder em entradas pequenas.",
    "exercise": "Estime o número de pares distintos para 100 entidades.",
    "expected": "São 100 × 99 / 2 = 4.950 pares; o crescimento é quadrático.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array",
    "related": [
      "estruturas",
      "profiling",
      "funcoes"
    ]
  }
];
