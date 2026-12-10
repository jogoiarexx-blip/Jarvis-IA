// CP52 — notas técnicas autorais; referências para aprofundamento.
export const TECHNICAL_VERSION=1;
export const TECHNICAL_NOTES=[
  {
    "id": "lod",
    "category": "Gráficos e otimização",
    "title": "LOD",
    "aliases": [
      "level of detail",
      "nível de detalhe",
      "níveis de detalhe"
    ],
    "definition": "Seleciona versões menos detalhadas de objetos quando sua contribuição visual é menor.",
    "practice": "Teste distâncias e histerese de transição.",
    "limit": "Trocas abruptas causam popping; meça o ganho.",
    "reference": "https://threejs.org/docs/"
  },
  {
    "id": "culling",
    "category": "Gráficos e otimização",
    "title": "Culling",
    "aliases": [
      "frustum culling",
      "occlusion culling"
    ],
    "definition": "Evita trabalho gráfico para objetos fora do volume visível ou ocluídos, conforme a técnica.",
    "practice": "Organize limites de malhas e setores.",
    "limit": "Testes de visibilidade têm custo.",
    "reference": "https://threejs.org/docs/"
  },
  {
    "id": "instancing",
    "category": "Gráficos e otimização",
    "title": "InstancedMesh",
    "aliases": [
      "instancing",
      "instanciação",
      "instanciamento"
    ],
    "definition": "Reutiliza geometria e material em instâncias com transformações próprias.",
    "practice": "Agrupe postes ou árvores similares por setor.",
    "limit": "Lotes enormes podem prejudicar culling.",
    "reference": "https://threejs.org/docs/"
  },
  {
    "id": "draw-calls",
    "category": "Gráficos e otimização",
    "title": "Draw calls",
    "aliases": [
      "draw call",
      "chamadas de desenho"
    ],
    "definition": "Comandos de desenho submetidos à API gráfica.",
    "practice": "Compare objetos repetidos e materiais compartilhados.",
    "limit": "Quantidade de comandos não determina sozinha o desempenho.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
  },
  {
    "id": "atlas",
    "category": "Gráficos e otimização",
    "title": "Atlas de texturas",
    "aliases": [
      "atlas de textura",
      "texture atlas"
    ],
    "definition": "Agrupa imagens em textura maior, com regiões selecionadas por UV.",
    "practice": "Reserve bordas entre regiões.",
    "limit": "Filtragem e mipmaps podem misturar regiões.",
    "reference": "https://threejs.org/docs/"
  },
  {
    "id": "ktx2",
    "category": "Gráficos e otimização",
    "title": "KTX2 / Basis Universal",
    "aliases": [
      "ktx",
      "ktx2",
      "basis universal",
      "basisu"
    ],
    "definition": "Contêiner e técnicas de distribuição de texturas que permitem uso de formatos comprimidos de GPU.",
    "practice": "Teste KHR_texture_basisu e loader compatível.",
    "limit": "Transcodificação depende do dispositivo; pode haver perdas.",
    "reference": "https://www.khronos.org/ktx/"
  },
  {
    "id": "mipmap",
    "category": "Gráficos e otimização",
    "title": "Mipmaps",
    "aliases": [
      "mipmap",
      "mipmapping"
    ],
    "definition": "Versões reduzidas de textura para amostragem em escalas menores.",
    "practice": "Compare cintilação e filtragem.",
    "limit": "Níveis adicionais consomem memória.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
  },
  {
    "id": "shader",
    "category": "Gráficos e otimização",
    "title": "Shader",
    "aliases": [
      "shaders",
      "vertex shader",
      "fragment shader"
    ],
    "definition": "Programa de GPU usado em etapas do pipeline gráfico.",
    "practice": "Profile passes caros e compare referências visuais.",
    "limit": "Mudanças podem alterar cores e profundidade.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
  },
  {
    "id": "fps",
    "category": "Gráficos e otimização",
    "title": "FPS e tempo de quadro",
    "aliases": [
      "fps",
      "frames por segundo",
      "frame time",
      "frametime",
      "tempo de quadro",
      "desempenho do jogo"
    ],
    "definition": "FPS mede quadros por segundo; tempo de quadro mede duração de cada quadro.",
    "practice": "Compare mediana e percentis; 60 FPS equivalem a cerca de 16,7 ms por quadro.",
    "limit": "Média alta não elimina travamentos.",
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript"
  },
  {
    "id": "pool",
    "category": "Gráficos e otimização",
    "title": "Object pooling",
    "aliases": [
      "pool de objetos",
      "object pool",
      "reuso de objetos"
    ],
    "definition": "Reutiliza objetos para reduzir criação e descarte repetidos.",
    "practice": "Teste em partículas e vetores de loops críticos.",
    "limit": "Pools podem aumentar memória ou preservar estado indevido.",
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript"
  },
  {
    "id": "gdd",
    "category": "Desenvolvimento de jogos",
    "title": "GDD",
    "aliases": [
      "game design document",
      "documento de design"
    ],
    "definition": "Documento de objetivos, regras, mecânicas e conteúdo do jogo.",
    "practice": "Transforme requisitos em critérios verificáveis.",
    "limit": "Documento não comprova implementação.",
    "reference": null
  },
  {
    "id": "game-loop",
    "category": "Desenvolvimento de jogos",
    "title": "Game loop",
    "aliases": [
      "loop de jogo",
      "loop principal",
      "ciclo de jogo"
    ],
    "definition": "Coordena entrada, simulação e renderização.",
    "practice": "Separe lógica e desenho usando requestAnimationFrame na web.",
    "limit": "A taxa da tela não é sempre 60 Hz.",
    "reference": "https://developer.mozilla.org/pt-BR/docs/Web"
  },
  {
    "id": "fixed-step",
    "category": "Desenvolvimento de jogos",
    "title": "Passo fixo",
    "aliases": [
      "fixed timestep",
      "passo de simulação",
      "delta time"
    ],
    "definition": "Atualiza simulação em intervalos definidos.",
    "practice": "Acumule tempo e limite passos de recuperação.",
    "limit": "Sob carga excessiva a simulação pode desacelerar.",
    "reference": null
  },
  {
    "id": "collision",
    "category": "Desenvolvimento de jogos",
    "title": "Colisão",
    "aliases": [
      "colisões",
      "collision detection",
      "hitbox",
      "aabb"
    ],
    "definition": "Detecta contato ou sobreposição de volumes.",
    "practice": "Use volumes simples na fase ampla e testes precisos quando necessário.",
    "limit": "Objetos rápidos podem atravessar obstáculos entre passos.",
    "reference": null
  },
  {
    "id": "fsm",
    "category": "Desenvolvimento de jogos",
    "title": "Máquina de estados",
    "aliases": [
      "fsm",
      "finite state machine",
      "máquina de estados finitos"
    ],
    "definition": "Representa estados e transições de comportamento.",
    "practice": "Modele patrulha, perseguição e ataque de bots.",
    "limit": "Teste transições conflitantes e estados sem saída.",
    "reference": null
  },
  {
    "id": "pathfinding",
    "category": "Desenvolvimento de jogos",
    "title": "Pathfinding",
    "aliases": [
      "a star",
      "astar",
      "busca de caminho",
      "navegação de bots"
    ],
    "definition": "Busca caminhos em grafos; A* combina custo acumulado e estimativa restante.",
    "practice": "Atualize rotas com orçamento por quadro.",
    "limit": "Heurística e frequência influenciam custo e qualidade.",
    "reference": null
  },
  {
    "id": "streaming",
    "category": "Desenvolvimento de jogos",
    "title": "Streaming de mundo",
    "aliases": [
      "chunk",
      "chunks",
      "carregamento por setores"
    ],
    "definition": "Carrega e descarrega regiões conforme relevância.",
    "practice": "Use setores e pré-carregamento limitado.",
    "limit": "Carregamento tardio pode causar stutter.",
    "reference": null
  },
  {
    "id": "glb",
    "category": "Desenvolvimento de jogos",
    "title": "glTF / GLB",
    "aliases": [
      "gltf",
      "glb",
      "modelo glb"
    ],
    "definition": "glTF descreve recursos 3D para runtime; GLB é sua forma de contêiner binário.",
    "practice": "Inventarie malhas, texturas e animações antes de otimizar.",
    "limit": "Converter extensão não garante redução.",
    "reference": "https://www.khronos.org/gltf/"
  },
  {
    "id": "javascript",
    "category": "Programação e web",
    "title": "JavaScript",
    "aliases": [
      "js",
      "ecmascript"
    ],
    "definition": "Linguagem usada em lógica e interação de aplicações web.",
    "practice": "Separe módulos e teste funções puras.",
    "limit": "Sintaxe válida não garante comportamento correto.",
    "reference": "https://developer.mozilla.org/pt-BR/docs/Web"
  },
  {
    "id": "ast",
    "category": "Programação e web",
    "title": "AST",
    "aliases": [
      "abstract syntax tree",
      "árvore sintática abstrata"
    ],
    "definition": "Árvore que representa elementos sintáticos de um programa.",
    "practice": "Use parser para localizar declarações e referências.",
    "limit": "Escopo e semântica exigem análise adicional.",
    "reference": null
  },
  {
    "id": "worker",
    "category": "Programação e web",
    "title": "Web Worker",
    "aliases": [
      "worker",
      "web workers",
      "thread web"
    ],
    "definition": "Executa JavaScript separado da página e troca mensagens.",
    "practice": "Limite entradas e tempo de tarefas pesadas.",
    "limit": "Worker não é sandbox suficiente para código arbitrário.",
    "reference": "https://developer.mozilla.org/pt-BR/docs/Web"
  },
  {
    "id": "garbage",
    "category": "Programação e web",
    "title": "Garbage collection",
    "aliases": [
      "gc",
      "coletor de lixo",
      "garbage collector"
    ],
    "definition": "Recupera memória de objetos não mais alcançáveis.",
    "practice": "Reduza alocações frequentes se profiling indicar pressão.",
    "limit": "Referências retidas impedem coleta.",
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript"
  },
  {
    "id": "wasm",
    "category": "Programação e web",
    "title": "WebAssembly",
    "aliases": [
      "wasm",
      "web assembly"
    ],
    "definition": "Formato portátil de instruções para runtimes compatíveis.",
    "practice": "Teste tarefas computacionais com interfaces pequenas.",
    "limit": "Não garante aceleração nem elimina comunicação.",
    "reference": "https://developer.mozilla.org/pt-BR/docs/Web"
  },
  {
    "id": "webgl",
    "category": "Programação e web",
    "title": "WebGL",
    "aliases": [
      "web gl",
      "webgl2"
    ],
    "definition": "API gráfica de navegador para renderização acelerada.",
    "practice": "Meça submissão e recursos em cenas controladas.",
    "limit": "Extensões variam por dispositivo.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
  },
  {
    "id": "pages",
    "category": "Programação e web",
    "title": "GitHub Pages",
    "aliases": [
      "github pages",
      "site estático"
    ],
    "definition": "Hospeda arquivos estáticos acessados pelo navegador.",
    "practice": "Publique HTML, CSS e JS prontos, com caminhos compatíveis.",
    "limit": "Não fornece servidor arbitrário nem protege segredos do cliente.",
    "reference": "https://docs.github.com/en/pages"
  },
  {
    "id": "json",
    "category": "Programação e web",
    "title": "JSON",
    "aliases": [
      "arquivo json",
      "javascript object notation"
    ],
    "definition": "Formato textual de dados com objetos, arrays e valores simples.",
    "practice": "Valide esquema e limites após parse.",
    "limit": "Comentários e vírgulas finais não são JSON padrão.",
    "reference": "https://developer.mozilla.org/pt-BR/docs/Web"
  },
  {
    "id": "git",
    "category": "Engenharia de software",
    "title": "Git",
    "aliases": [
      "controle de versão",
      "versionamento"
    ],
    "definition": "Sistema distribuído de controle de versões.",
    "practice": "Faça commits pequenos com base conhecida.",
    "limit": "Commit local não comprova deploy.",
    "reference": "https://git-scm.com/book/pt-br/v2"
  },
  {
    "id": "branch",
    "category": "Engenharia de software",
    "title": "Branch",
    "aliases": [
      "branches",
      "ramificação",
      "branch main"
    ],
    "definition": "Referência móvel que aponta para um commit.",
    "practice": "Revise diferenças antes de integrar.",
    "limit": "Preserve alterações concorrentes.",
    "reference": "https://git-scm.com/book/pt-br/v2"
  },
  {
    "id": "merge",
    "category": "Engenharia de software",
    "title": "Merge",
    "aliases": [
      "mesclar branch",
      "merge conflict",
      "conflito de merge"
    ],
    "definition": "Integra históricos de desenvolvimento.",
    "practice": "Revise diff e rode testes na versão integrada.",
    "limit": "Resolver conflito textual não garante lógica correta.",
    "reference": "https://git-scm.com/book/pt-br/v2"
  },
  {
    "id": "patch",
    "category": "Engenharia de software",
    "title": "Patch",
    "aliases": [
      "diff",
      "patch reversível",
      "alteração de código"
    ],
    "definition": "Representa mudanças relativas à versão de referência.",
    "practice": "Confira base e contexto antes de aplicar.",
    "limit": "Patch não prova correção ou segurança.",
    "reference": "https://git-scm.com/book/pt-br/v2"
  },
  {
    "id": "regression",
    "category": "Engenharia de software",
    "title": "Regressão",
    "aliases": [
      "teste de regressão",
      "regression test",
      "regressões"
    ],
    "definition": "Mudança prejudica comportamento que funcionava antes.",
    "practice": "Preserve testes antigos e adicione cenário do bug.",
    "limit": "Testes incompletos não provam ausência de regressões.",
    "reference": "https://nodejs.org/api/test.html"
  },
  {
    "id": "unit-test",
    "category": "Engenharia de software",
    "title": "Teste unitário",
    "aliases": [
      "testes unitários",
      "unit test"
    ],
    "definition": "Verifica unidade de comportamento de forma controlada.",
    "practice": "Teste entradas, limites e falhas.",
    "limit": "Não substitui integração ou gameplay real.",
    "reference": "https://nodejs.org/api/test.html"
  },
  {
    "id": "profiling",
    "category": "Engenharia de software",
    "title": "Profiling",
    "aliases": [
      "profiler",
      "perfil de desempenho",
      "gargalo de desempenho"
    ],
    "definition": "Mede onde tempo e recursos são gastos na execução.",
    "practice": "Defina cenário reproduzível e compare amostras.",
    "limit": "Instrumentação pode alterar medidas.",
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript"
  },
  {
    "id": "rollback",
    "category": "Engenharia de software",
    "title": "Rollback",
    "aliases": [
      "reversão",
      "restauração",
      "reverter alteração"
    ],
    "definition": "Retorna à versão conhecida após falha.",
    "practice": "Preserve a base e valide integridade.",
    "limit": "Dados e migrações podem exigir reversões próprias.",
    "reference": "https://git-scm.com/book/pt-br/v2"
  },
  {
    "id": "neuron",
    "category": "IA e redes neurais",
    "title": "Rede neural",
    "aliases": [
      "redes neurais",
      "neural network"
    ],
    "definition": "Modelo com transformações parametrizadas que aprendem padrões.",
    "practice": "Treine com objetivo claro e avalie dados separados.",
    "limit": "Classificador pequeno não é modelo de linguagem.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/introyt/autogradyt_tutorial.html"
  },
  {
    "id": "mlp",
    "category": "IA e redes neurais",
    "title": "MLP",
    "aliases": [
      "multilayer perceptron",
      "perceptron multicamadas"
    ],
    "definition": "Rede feed-forward de transformações e ativações.",
    "practice": "Compare perda e métricas em dados separados.",
    "limit": "Mais parâmetros podem aumentar custo e sobreajuste.",
    "reference": null
  },
  {
    "id": "backprop",
    "category": "IA e redes neurais",
    "title": "Backpropagation",
    "aliases": [
      "retropropagação",
      "backprop"
    ],
    "definition": "Calcula gradientes através das operações da rede.",
    "practice": "Compare com diferenças finitas em redes pequenas.",
    "limit": "Gradientes não garantem convergência.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/introyt/autogradyt_tutorial.html"
  },
  {
    "id": "loss",
    "category": "IA e redes neurais",
    "title": "Função de perda",
    "aliases": [
      "loss",
      "loss function",
      "função custo"
    ],
    "definition": "Quantifica erro segundo objetivo de treinamento.",
    "practice": "Escolha perda adequada e acompanhe validação.",
    "limit": "Perda baixa de treino não garante generalização.",
    "reference": null
  },
  {
    "id": "overfit",
    "category": "IA e redes neurais",
    "title": "Overfitting",
    "aliases": [
      "sobreajuste",
      "sobreajustamento"
    ],
    "definition": "Adaptação excessiva ao treino, prejudicando dados novos.",
    "practice": "Use avaliação independente e dados variados.",
    "limit": "Holdout reutilizado para ajuste deixa de ser independente.",
    "reference": null
  },
  {
    "id": "embedding",
    "category": "IA e redes neurais",
    "title": "Embedding",
    "aliases": [
      "embeddings",
      "vetor semântico",
      "representação vetorial"
    ],
    "definition": "Representa palavras ou entidades como vetores.",
    "practice": "Teste recuperação por similaridade.",
    "limit": "Proximidade não prova verdade ou equivalência.",
    "reference": null
  },
  {
    "id": "attention",
    "category": "IA e redes neurais",
    "title": "Atenção",
    "aliases": [
      "attention",
      "mecanismo de atenção",
      "self attention"
    ],
    "definition": "Pondera informações para produzir representação condicionada ao contexto.",
    "practice": "Teste máscaras e limites de sequência.",
    "limit": "Atenção isolada não produz um modelo conversacional completo.",
    "reference": null
  },
  {
    "id": "reinforcement",
    "category": "IA e redes neurais",
    "title": "Aprendizado por reforço",
    "aliases": [
      "reinforcement learning",
      "q learning",
      "q-learning"
    ],
    "definition": "Aprende decisões por interações e recompensas.",
    "practice": "Avalie políticas controladas com sementes distintas.",
    "limit": "Recompensas mal definidas podem incentivar comportamento indesejado.",
    "reference": null
  },
  {
    "id": "vector",
    "category": "Matemática e lógica",
    "title": "Vetor",
    "aliases": [
      "vetores",
      "vector"
    ],
    "definition": "Representa quantidade por componentes como posição e velocidade.",
    "practice": "Use operações vetoriais para movimento.",
    "limit": "Vetor zero requer tratamento ao normalizar.",
    "reference": "https://www.khanacademy.org/math"
  },
  {
    "id": "dot",
    "category": "Matemática e lógica",
    "title": "Produto escalar",
    "aliases": [
      "dot product",
      "produto interno"
    ],
    "definition": "Combina componentes de vetores em um escalar.",
    "practice": "Compare direções com vetores normalizados.",
    "limit": "Vetor zero não tem direção definida.",
    "reference": "https://www.khanacademy.org/math"
  },
  {
    "id": "matrix",
    "category": "Matemática e lógica",
    "title": "Matriz",
    "aliases": [
      "matrizes",
      "matrix"
    ],
    "definition": "Arranjo numérico que pode representar transformação linear.",
    "practice": "Respeite convenções de transformação do motor.",
    "limit": "Multiplicação de matrizes geralmente não é comutativa.",
    "reference": "https://www.khanacademy.org/math"
  },
  {
    "id": "interpolation",
    "category": "Matemática e lógica",
    "title": "Interpolação",
    "aliases": [
      "lerp",
      "linear interpolation"
    ],
    "definition": "Estima valores intermediários entre estados.",
    "practice": "Suavize desenho entre estados da simulação.",
    "limit": "Não corrige física incorreta.",
    "reference": "https://www.khanacademy.org/math"
  },
  {
    "id": "big-o",
    "category": "Matemática e lógica",
    "title": "Complexidade algorítmica",
    "aliases": [
      "big o",
      "big-o",
      "complexidade de algoritmo"
    ],
    "definition": "Descreve crescimento assintótico do custo.",
    "practice": "Compare entradas representativas.",
    "limit": "Constantes, cache e dados influenciam custo real.",
    "reference": null
  },
  {
    "id": "logic",
    "category": "Matemática e lógica",
    "title": "Inferência lógica",
    "aliases": [
      "inferência",
      "dedução",
      "raciocínio lógico"
    ],
    "definition": "Deriva conclusões segundo premissas e regras.",
    "practice": "Registre fontes e contradições.",
    "limit": "Conclusão válida não torna premissas verdadeiras.",
    "reference": null
  },
  {
    "id": "cosine",
    "category": "Matemática e lógica",
    "title": "Similaridade de cosseno",
    "aliases": [
      "cosine similarity",
      "similaridade cosseno"
    ],
    "definition": "Compara orientação por produto escalar dividido pelo produto das normas.",
    "practice": "Ordene candidatos em busca vetorial.",
    "limit": "Não é definida com vetores de norma zero.",
    "reference": "https://www.khanacademy.org/math"
  },
  {
    "id": "probability",
    "category": "Matemática e lógica",
    "title": "Probabilidade",
    "aliases": [
      "probabilidades",
      "chance estatística"
    ],
    "definition": "Quantifica incerteza dentro de modelo de eventos.",
    "practice": "Distingua condicionais e avalie calibração.",
    "limit": "Pontuação neural não é automaticamente probabilidade calibrada.",
    "reference": "https://www.khanacademy.org/math"
  },
  {
    "id": "cpu",
    "category": "Hardware e arquitetura",
    "title": "CPU",
    "aliases": [
      "processador",
      "central processing unit"
    ],
    "definition": "Executa instruções gerais e coordena lógica.",
    "practice": "Profile atualização, IA e física.",
    "limit": "Uso agregado pode esconder núcleo saturado.",
    "reference": null
  },
  {
    "id": "gpu",
    "category": "Hardware e arquitetura",
    "title": "GPU",
    "aliases": [
      "placa de vídeo",
      "processador gráfico"
    ],
    "definition": "Executa cargas gráficas e computacionais em paralelo.",
    "practice": "Compare resolução e passes na mesma cena.",
    "limit": "Uso alto não identifica sozinho o gargalo.",
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
  },
  {
    "id": "vram",
    "category": "Hardware e arquitetura",
    "title": "VRAM",
    "aliases": [
      "memória de vídeo",
      "memória gráfica"
    ],
    "definition": "Memória para recursos gráficos dedicada ou compartilhada.",
    "practice": "Inventarie texturas e buffers residentes.",
    "limit": "Tamanho comprimido em disco difere de memória GPU.",
    "reference": "https://www.khronos.org/ktx/"
  },
  {
    "id": "ram",
    "category": "Hardware e arquitetura",
    "title": "RAM",
    "aliases": [
      "memória ram",
      "memória principal"
    ],
    "definition": "Memória de trabalho dos processos e sistema.",
    "practice": "Meça picos de carregamento e descompressão.",
    "limit": "Heap JS não representa memória total do processo.",
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript"
  },
  {
    "id": "arm",
    "category": "Hardware e arquitetura",
    "title": "ARM",
    "aliases": [
      "aarch64",
      "arm64",
      "arquitetura arm"
    ],
    "definition": "Família de arquiteturas de instruções usada em vários processadores.",
    "practice": "Escolha binários e ABI compatíveis.",
    "limit": "ARM não é sinônimo de celular.",
    "reference": "https://www.arm.com/architecture"
  },
  {
    "id": "cache",
    "category": "Hardware e arquitetura",
    "title": "Cache",
    "aliases": [
      "cache de cpu",
      "cache de dados",
      "memória cache"
    ],
    "definition": "Guarda dados ou resultados para reduzir custo de acesso.",
    "practice": "Defina chave, invalidação e limite.",
    "limit": "Cache ilimitado ou desatualizado pode causar falhas.",
    "reference": null
  },
  {
    "id": "simd",
    "category": "Hardware e arquitetura",
    "title": "SIMD",
    "aliases": [
      "single instruction multiple data",
      "vetorização"
    ],
    "definition": "Processa múltiplos elementos por operação vetorial.",
    "practice": "Avalie transformações repetidas em arrays contíguos.",
    "limit": "Precisão e semântica precisam de testes.",
    "reference": "https://llvm.org/docs/LangRef.html"
  },
  {
    "id": "emulation",
    "category": "Emulação e recompilação",
    "title": "Emulação",
    "aliases": [
      "emulador",
      "emulação de console"
    ],
    "definition": "Reproduz comportamento necessário de outro sistema para executar software.",
    "practice": "Compare estados, imagens e áudio com referência.",
    "limit": "Compatibilidade não garante velocidade nativa.",
    "reference": "https://rpcs3.net/"
  },
  {
    "id": "recomp",
    "category": "Emulação e recompilação",
    "title": "Recompilação",
    "aliases": [
      "recomp",
      "recompilação estática",
      "static recompilation"
    ],
    "definition": "Traduz código de origem para outra arquitetura ou representação.",
    "practice": "Valide instruções, memória, serviços e sincronização.",
    "limit": "Traduzir instruções não recria sozinho todo o sistema.",
    "reference": null
  },
  {
    "id": "decomp",
    "category": "Emulação e recompilação",
    "title": "Decompilação",
    "aliases": [
      "decomp",
      "decompile",
      "decompilador"
    ],
    "definition": "Reconstrói representação aproximada de alto nível a partir de código compilado.",
    "practice": "Cruze fluxo de controle, tipos inferidos e testes.",
    "limit": "Nomes e estruturas originais podem ter sido perdidos.",
    "reference": null
  },
  {
    "id": "jit",
    "category": "Emulação e recompilação",
    "title": "JIT",
    "aliases": [
      "just in time",
      "recompilação dinâmica",
      "dynarec"
    ],
    "definition": "Compila ou traduz durante a execução, podendo reutilizar blocos.",
    "practice": "Meça compilação, cache e caminhos frequentes.",
    "limit": "Invalidação e código dinâmico precisam de tratamento.",
    "reference": null
  },
  {
    "id": "ppu",
    "category": "Emulação e recompilação",
    "title": "PPU do PlayStation 3",
    "aliases": [
      "ppu",
      "power processing unit",
      "cell ppu"
    ],
    "definition": "Unidade de propósito geral do processador Cell usado no PS3.",
    "practice": "Investigue instruções, chamadas e sincronização com SPUs.",
    "limit": "PPU tem outros significados em outras plataformas.",
    "reference": "https://rpcs3.net/"
  },
  {
    "id": "spu",
    "category": "Emulação e recompilação",
    "title": "SPU do PlayStation 3",
    "aliases": [
      "spu",
      "synergistic processing unit",
      "cell spu"
    ],
    "definition": "Unidade vetorial do Cell com armazenamento local e transferências explícitas.",
    "practice": "Compare DMA, filas, eventos e instruções com referência.",
    "limit": "Não presuma equivalência entre implementações.",
    "reference": "https://rpcs3.net/"
  },
  {
    "id": "rsx",
    "category": "Emulação e recompilação",
    "title": "RSX do PlayStation 3",
    "aliases": [
      "rsx",
      "gpu do ps3"
    ],
    "definition": "Processador gráfico do PS3.",
    "practice": "Compare alvos, formatos, estados e composição com referência.",
    "limit": "Diferença de cor pode surgir em diversos passes.",
    "reference": "https://rpcs3.net/"
  },
  {
    "id": "hle",
    "category": "Emulação e recompilação",
    "title": "HLE",
    "aliases": [
      "high level emulation",
      "emulação de alto nível"
    ],
    "definition": "Reimplementa interfaces ou serviços de alto nível esperados pelo software.",
    "practice": "Valide retornos, erros e sincronização.",
    "limit": "Substituições aproximadas podem quebrar outros casos.",
    "reference": "https://rpcs3.net/"
  },
  {
    "id": "port",
    "category": "Emulação e recompilação",
    "title": "Port nativo",
    "aliases": [
      "port",
      "porte de jogo",
      "portabilidade de jogo"
    ],
    "definition": "Adaptação de software para outra plataforma, APIs e arquitetura.",
    "practice": "Separe entrada, áudio, gráficos e arquivos e teste cada subsistema.",
    "limit": "Port nativo não garante maior velocidade que emulador.",
    "reference": null
  }
];
