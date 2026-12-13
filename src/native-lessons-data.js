export const NATIVE_LESSONS=[
  {
    "id": "c",
    "title": "Linguagem C",
    "aliases": [
      "c",
      "programação em c"
    ],
    "level": "básico",
    "explanation": "C é uma linguagem compilada com tipos, funções, ponteiros e acesso explícito à memória. O padrão descreve comportamento e deixa detalhes de representação dependentes da implementação. É adequada a bibliotecas e sistemas quando se respeitam limites de arrays, vida útil e erros.",
    "practice": "Separe módulos em .c e .h, compile com avisos e teste funções pequenas. Use tipos de largura fixa quando o formato binário exigir.",
    "example": "int add(int a,int b){ return a+b; }",
    "pitfalls": "Overflow de inteiro com sinal e acesso fora de limites podem ter comportamento indefinido. C não possui gerenciamento automático de memória.",
    "exercise": "Calcule add(2,3).",
    "expected": "5; teste também os limites da faixa usada.",
    "related": [
      "pointers",
      "memory-c",
      "compiler"
    ],
    "reference": "https://en.cppreference.com/w/c/"
  },
  {
    "id": "cpp",
    "title": "Linguagem C++",
    "aliases": [
      "c++",
      "cpp",
      "programação em c++"
    ],
    "level": "básico",
    "explanation": "C++ combina programação procedural, orientação a objetos e programação genérica. Fontes são traduzidas para código de máquina e ligadas com bibliotecas conforme plataforma e ABI. A biblioteca padrão oferece containers e gerenciamento de recursos por RAII. Um EXE Windows não é binário universal.",
    "practice": "Comece com C++20, compilador e CMake. Separe simulação, renderização e entrada. Prefira valores, containers e smart pointers a gerenciamento manual.",
    "example": "#include <iostream>\nint main(){std::cout << 42 << '\\n';}",
    "pitfalls": "Código compilado não garante ausência de erros de memória ou bom desempenho. Não trate C++ como C com classes apenas.",
    "exercise": "Compile um programa que imprime 42.",
    "expected": "Saída 42 e código de saída zero.",
    "related": [
      "raii",
      "cmake",
      "compiler"
    ],
    "reference": "https://en.cppreference.com/w/cpp/"
  },
  {
    "id": "pointers",
    "title": "Ponteiros e referências C++",
    "aliases": [
      "ponteiros",
      "ponteiros c++",
      "referências c++"
    ],
    "level": "intermediário",
    "explanation": "Um ponteiro representa endereço ou valor nulo; referências são aliases ligados na inicialização. A validade de ambos depende da vida útil do objeto. Aritmética de ponteiros deve permanecer dentro do array pertinente ou uma posição após o fim, que não pode ser desreferenciada.",
    "practice": "Use referências para parâmetros obrigatórios, ponteiros para relações opcionais e smart pointers para propriedade explícita. Teste remoção de entidades.",
    "example": "int hp=100; int* p=&hp; *p=80; int& r=hp;",
    "pitfalls": "Ponteiro não implica propriedade. Referência pendente e desreferência nula são falhas graves.",
    "exercise": "Qual o valor de hp após *p=80?",
    "expected": "80; r também se refere a hp.",
    "related": [
      "memory-c",
      "raii",
      "ub"
    ],
    "reference": "https://en.cppreference.com/w/cpp/language/pointer"
  },
  {
    "id": "memory-c",
    "title": "Memória e alocação C/C++",
    "aliases": [
      "malloc",
      "free",
      "heap c++",
      "memória c++"
    ],
    "level": "avançado",
    "explanation": "Objetos têm duração de armazenamento e vida útil. malloc reserva armazenamento bruto; free libera alocação compatível. Em C++, new cria objeto e delete destrói objeto correspondente. Containers e RAII normalmente evitam a necessidade de parear operações manuais.",
    "practice": "Mapeie propriedade e limites. Use vector para arrays dinâmicos e teste com sanitizadores; mantenha memória temporária limitada.",
    "example": "std::vector<int> hp(10,100);",
    "pitfalls": "Não misture malloc/delete ou new/free. Use-after-free, double free e overflow são erros; memória residente inclui mais que heap.",
    "exercise": "Crie um vector de dez vidas com valor inicial 100.",
    "expected": "Tamanho dez; cada elemento vale 100.",
    "related": [
      "pointers",
      "raii",
      "sanitizers"
    ],
    "reference": "https://en.cppreference.com/w/cpp/memory"
  },
  {
    "id": "raii",
    "title": "RAII e smart pointers",
    "aliases": [
      "raii",
      "unique_ptr",
      "shared_ptr"
    ],
    "level": "intermediário",
    "explanation": "RAII vincula recursos à vida de objetos. Destrutores liberam recursos ao sair do escopo, inclusive em exceções. unique_ptr representa propriedade exclusiva; shared_ptr representa contagem de propriedade compartilhada, e weak_ptr pode quebrar ciclos.",
    "practice": "Use objetos automáticos para arquivos, locks e recursos gráficos com destrutores adequados. Prefira unique_ptr quando não houver compartilhamento real.",
    "example": "auto player=std::make_unique<Player>();",
    "pitfalls": "shared_ptr não torna o objeto thread-safe e ciclos podem reter memória. Não crie dois proprietários independentes do mesmo ponteiro bruto.",
    "exercise": "Mova um unique_ptr para outro proprietário.",
    "expected": "Origem fica vazia; destino assume propriedade.",
    "related": [
      "memory-c",
      "stl",
      "threads-cpp"
    ],
    "reference": "https://en.cppreference.com/w/cpp/memory/unique_ptr"
  },
  {
    "id": "stl",
    "title": "Containers da biblioteca padrão C++",
    "aliases": [
      "stl",
      "std vector",
      "std::vector",
      "std::unordered_map"
    ],
    "level": "intermediário",
    "explanation": "A biblioteca padrão oferece vector contíguo, array fixo, map ordenado e unordered_map baseado em hashing. Escolha depende de acesso, custo de inserção, memória e estabilidade de referências. Realocação de vector pode invalidar ponteiros e iteradores.",
    "practice": "Use vector para entidades atualizadas sequencialmente e IDs estáveis para referências. Reserve capacidade quando a quantidade for conhecida.",
    "example": "std::vector<int> items; items.reserve(64); items.push_back(7);",
    "pitfalls": "reserve não muda size. Não use iterador invalidado por inserção ou remoção.",
    "exercise": "Após reserve(64) e push_back(7), qual size?",
    "expected": "1.",
    "related": [
      "raii",
      "templates",
      "data-layout"
    ],
    "reference": "https://en.cppreference.com/w/cpp/container"
  },
  {
    "id": "templates",
    "title": "Templates C++",
    "aliases": [
      "templates c++",
      "template c++",
      "programação genérica c++"
    ],
    "level": "avançado",
    "explanation": "Templates parametrizam tipos ou valores em compilação. Instanciações produzem código conforme argumentos, e concepts podem expressar requisitos de tipos. Funções genéricas permitem reutilizar algoritmos sem despacho virtual obrigatório.",
    "practice": "Use templates em utilitários de matemática e containers com requisitos claros. Teste instâncias de tipos diferentes e mantenha mensagens de erro legíveis.",
    "example": "template<class T> T max2(T a,T b){return a<b?b:a;}",
    "pitfalls": "Templates excessivos aumentam tempo de compilação e tamanho binário. Não use para esconder contratos pouco claros.",
    "exercise": "Compare max2(3,7) e max2(1.0,2.0).",
    "expected": "7 e 2,0.",
    "related": [
      "cpp",
      "stl",
      "compiler"
    ],
    "reference": "https://en.cppreference.com/w/cpp/language/templates"
  },
  {
    "id": "ub",
    "title": "Comportamento indefinido C/C++",
    "aliases": [
      "undefined behavior",
      "ub c++",
      "comportamento indefinido"
    ],
    "level": "avançado",
    "explanation": "Comportamento indefinido significa que o padrão não impõe resultado para certas operações. Exemplos incluem acesso fora do array, uso de objeto após fim da vida e data race em memória comum. Compiladores podem otimizar supondo que essas operações não ocorram.",
    "practice": "Valide índices, valores, alinhamento e sincronização. Teste builds Debug e Release com avisos e sanitizadores.",
    "example": "std::array<int,3> a{1,2,3}; int x=a.at(2);",
    "pitfalls": "Um programa parecer funcionar não elimina UB. Sanitizadores detectam classes de falha, mas não provam ausência de todas.",
    "exercise": "Identifique o problema de acessar a[3] neste array.",
    "expected": "Índice fora dos limites; at(3) lança exceção.",
    "related": [
      "pointers",
      "sanitizers",
      "threads-cpp"
    ],
    "reference": "https://en.cppreference.com/w/cpp/language/ub"
  },
  {
    "id": "compiler",
    "title": "Compiladores GCC, Clang e MSVC",
    "aliases": [
      "gcc",
      "clang",
      "msvc",
      "compilador c++"
    ],
    "level": "intermediário",
    "explanation": "Compiladores traduzem unidades de código para objetos; o linker resolve símbolos e produz executável ou biblioteca. GCC, Clang e MSVC possuem opções e ecossistemas diferentes. A arquitetura e o formato de destino determinam o binário gerado.",
    "practice": "Fixe compilador, padrão de linguagem e arquitetura. Habilite avisos e trate erros de compilação e link separadamente.",
    "example": "g++ -std=c++20 -Wall -Wextra main.cpp -o game",
    "pitfalls": "Opções GCC não são necessariamente opções MSVC. Arquivo com extensão exe não comprova formato PE.",
    "exercise": "Diferencie erro de sintaxe e undefined reference.",
    "expected": "Um é diagnóstico do compilador; outro é falha de resolução no linker.",
    "related": [
      "cmake",
      "linker",
      "windows-pe"
    ],
    "reference": "https://gcc.gnu.org/onlinedocs/"
  },
  {
    "id": "cmake",
    "title": "CMake e builds C++",
    "aliases": [
      "cmake",
      "cmakelists.txt",
      "build c++"
    ],
    "level": "intermediário",
    "explanation": "CMake gera configuração de build para ferramentas como Ninja e Visual Studio. Targets declaram fontes, requisitos, includes e bibliotecas. Configuração, compilação e testes são etapas distintas. Builds multi-config selecionam Debug ou Release na etapa de build.",
    "practice": "Use diretório build separado e targets explícitos. Rode CTest e verifique código de saída antes de distribuir.",
    "example": "cmake -S . -B build\ncmake --build build --config Release\nctest --test-dir build -C Release --output-on-failure",
    "pitfalls": "CMake não é compilador. Scripts de build podem executar código; revise projetos externos.",
    "exercise": "Configure e compile um projeto simples.",
    "expected": "Build concluído e teste registrado com sucesso.",
    "related": [
      "compiler",
      "linker",
      "native-ci"
    ],
    "reference": "https://cmake.org/cmake/help/latest/guide/tutorial/"
  },
  {
    "id": "linker",
    "title": "Linkagem estática e dinâmica",
    "aliases": [
      "linker",
      "linkagem",
      "static linking",
      "dynamic linking"
    ],
    "level": "avançado",
    "explanation": "Linkagem reúne símbolos e dependências. Bibliotecas estáticas podem contribuir código ao binário; dinâmicas são carregadas pelo sistema ou em execução. ABI, arquitetura, opções e versões influenciam compatibilidade. Mesmo com runtime C++ estático, dependências do sistema operacional continuam necessárias.",
    "practice": "Inspecione dependências do executável e teste no destino. Use licenças compatíveis e evite DLLs de origem desconhecida.",
    "example": "dumpbin /DEPENDENTS game.exe",
    "pitfalls": "Linkagem estática não transforma binário em multiplataforma. DLL presente não garante ABI compatível.",
    "exercise": "Explique por que um EXE pode falhar por DLL ausente.",
    "expected": "O loader não encontra uma dependência necessária.",
    "related": [
      "windows-pe",
      "compiler",
      "native-ci"
    ],
    "reference": "https://learn.microsoft.com/en-us/cpp/build/reference/linker-options"
  },
  {
    "id": "windows-pe",
    "title": "EXE nativo e formato PE",
    "aliases": [
      "pe windows",
      "exe nativo",
      "executável nativo",
      "portable executable"
    ],
    "level": "avançado",
    "explanation": "Windows executa imagens PE compatíveis com arquitetura e subsistema. O formato inclui cabeçalhos, seções e tabelas de importação. Um EXE C++ pode conter código de máquina x64 e usar APIs do Windows sem JVM ou Chromium. Um launcher empacotado também é PE, portanto o formato sozinho não identifica o tipo de aplicativo.",
    "practice": "Compile para x64, examine dependências, execute smoke e teste interface no destino. Registre SHA-256 e assinatura se houver.",
    "example": "dumpbin /HEADERS game.exe",
    "pitfalls": "Cabeçalho MZ sozinho não prova validade total. Executável Windows x64 não roda nativamente em ARM Linux.",
    "exercise": "Distinga EXE nativo e launcher Java.",
    "expected": "Nativo contém lógica compilada para CPU; launcher Java inicia runtime e bytecode.",
    "related": [
      "linker",
      "native-ci",
      "win32"
    ],
    "reference": "https://learn.microsoft.com/en-us/windows/win32/debug/pe-format"
  },
  {
    "id": "win32",
    "title": "Win32 e GDI",
    "aliases": [
      "win32",
      "gdi",
      "winapi"
    ],
    "level": "intermediário",
    "explanation": "Win32 fornece janelas, mensagens, teclado e recursos do sistema. GDI desenha formas e texto em contextos de dispositivo. Uma janela recebe WM_PAINT e outras mensagens; desenhar em bitmap intermediário pode reduzir cintilação. GDI é uma base simples para protótipos 2D, não uma engine 3D.",
    "practice": "Separe estado de jogo da WindowProc. Use WM_TIMER ou loop com tempo medido, trate perda de foco e libere objetos GDI.",
    "example": "// Dentro de WM_PAINT\nPAINTSTRUCT ps; HDC dc=BeginPaint(hwnd,&ps); EndPaint(hwnd,&ps);",
    "pitfalls": "Não use GDI para prometer desempenho 3D. Recursos HDC/HBITMAP exigem liberação conforme origem.",
    "exercise": "Crie uma janela que responde e fecha.",
    "expected": "Loop de mensagens encerra sem travar.",
    "related": [
      "cpp",
      "loop-cpp",
      "windows-pe"
    ],
    "reference": "https://learn.microsoft.com/en-us/windows/win32/learnwin32/learn-to-program-for-windows"
  },
  {
    "id": "sdl",
    "title": "SDL para jogos nativos",
    "aliases": [
      "sdl",
      "sdl2",
      "sdl3"
    ],
    "level": "intermediário",
    "explanation": "SDL fornece uma camada portátil para janela, entrada, áudio e renderização. SDL2 e SDL3 possuem APIs distintas; código e dependências devem combinar com a versão escolhida. SDL não fornece automaticamente física, IA ou editor de níveis.",
    "practice": "Fixe versão, configure CMake e separe plataforma da lógica. Comece com janela e sprite; depois implemente entrada, áudio e testes.",
    "example": "// SDL3: SDL_Init(SDL_INIT_VIDEO);",
    "pitfalls": "Não misture tutoriais SDL2 e SDL3 sem adaptar. Bibliotecas nativas precisam corresponder ao alvo.",
    "exercise": "Liste etapas de um primeiro jogo SDL.",
    "expected": "Inicializar, criar janela/renderer, processar eventos, atualizar, desenhar, liberar.",
    "related": [
      "cmake",
      "loop-cpp",
      "opengl-cpp"
    ],
    "reference": "https://wiki.libsdl.org/SDL3/FrontPage"
  },
  {
    "id": "opengl-cpp",
    "title": "OpenGL nativo C++",
    "aliases": [
      "opengl c++",
      "opengl nativo"
    ],
    "level": "avançado",
    "explanation": "OpenGL expõe estados, buffers, texturas e programas para renderização. Contexto gráfico precisa existir na thread correta; loaders obtêm funções suportadas. Shaders transformam vértices e calculam fragmentos. Draw calls, estados, resolução e passes afetam desempenho.",
    "practice": "Use SDL ou GLFW para contexto, fixe perfil de API e teste shaders. Compartilhe buffers e materiais e meça frame time antes de otimizar.",
    "example": "// Com contexto válido: glClear(GL_COLOR_BUFFER_BIT);",
    "pitfalls": "Não chame funções antes do contexto. Suporte a versão e extensões varia conforme driver.",
    "exercise": "Renderize um triângulo e registre erros.",
    "expected": "Shader e buffers válidos, imagem correta, nenhum erro não tratado.",
    "related": [
      "sdl",
      "data-layout",
      "native-ci"
    ],
    "reference": "https://www.khronos.org/opengl/"
  },
  {
    "id": "loop-cpp",
    "title": "Game loop C++",
    "aliases": [
      "game loop c++",
      "loop nativo",
      "timestep c++"
    ],
    "level": "avançado",
    "explanation": "Um jogo nativo separa entrada, atualização e renderização. Um passo fixo com acumulador reduz dependência da taxa visual. Use relógio monotônico para intervalos; limite subpassos e trate pausa e foco. Renderização pode interpolar estados.",
    "practice": "Teste lógica sem janela; use a mesma sequência de entrada para comparar estados. Limite o custo por quadro.",
    "example": "while(acc>=dt && steps<5){tick(dt);acc-=dt;++steps;}",
    "pitfalls": "Não associe física diretamente ao FPS. Descartar tempo altera simulação quando o computador não acompanha.",
    "exercise": "Compare 60 atualizações de 1/60 s com 120 de 1/120 s em movimento constante.",
    "expected": "Deslocamentos aproximadamente iguais, dentro de tolerância.",
    "related": [
      "win32",
      "sdl",
      "data-layout"
    ],
    "reference": "https://gameprogrammingpatterns.com/game-loop.html"
  },
  {
    "id": "data-layout",
    "title": "Cache e layout de dados C++",
    "aliases": [
      "cache c++",
      "soa",
      "aos",
      "data oriented design"
    ],
    "level": "avançado",
    "explanation": "A CPU busca memória em blocos de cache. Estruturas contíguas e acesso previsível podem reduzir misses; Array of Structures agrupa atributos por entidade e Structure of Arrays separa atributos em arrays. A melhor escolha depende das operações.",
    "practice": "Meça atualização de muitos NPCs. Compare layout e alocações com a mesma lógica, entradas e hardware.",
    "example": "struct Positions {std::vector<float> x,y,z;};",
    "pitfalls": "SoA não é universalmente mais rápido. Não sacrifique corretude sem evidência; alinhamento e tamanho influenciam custo.",
    "exercise": "Compare dois layouts para atualizar apenas posições.",
    "expected": "Registre tempo e equivalência de saída em várias repetições.",
    "related": [
      "stl",
      "loop-cpp",
      "sanitizers"
    ],
    "reference": "https://gameprogrammingpatterns.com/data-locality.html"
  },
  {
    "id": "threads-cpp",
    "title": "Threads e atomics C++",
    "aliases": [
      "std thread",
      "std::thread",
      "mutex c++",
      "atomic c++"
    ],
    "level": "avançado",
    "explanation": "Threads executam tarefas concorrentes. Mutex protege seções críticas e atomics oferecem operações atômicas com regras de ordenação. Data race em objetos comuns pode produzir UB. jthread pode simplificar encerramento cooperativo.",
    "practice": "Prefira jobs com propriedade clara e filas limitadas. Evite bloquear renderização esperando operações lentas; sincronize publicação de recursos.",
    "example": "std::atomic<int> count{0}; ++count;",
    "pitfalls": "Atomicidade de contador não protege estruturas associadas. Deadlocks e contenção podem reduzir desempenho.",
    "exercise": "Compare incremento concorrente atômico com incremento sem sincronização.",
    "expected": "O primeiro preserva operações; o segundo pode ter data race.",
    "related": [
      "ub",
      "raii",
      "sanitizers"
    ],
    "reference": "https://en.cppreference.com/w/cpp/thread"
  },
  {
    "id": "sanitizers",
    "title": "Sanitizadores e depuração C++",
    "aliases": [
      "asan",
      "ubsan",
      "address sanitizer",
      "sanitizers"
    ],
    "level": "avançado",
    "explanation": "AddressSanitizer instrumenta acessos e detecta várias falhas de memória; UndefinedBehaviorSanitizer identifica certas operações indefinidas. Debugger e símbolos permitem localizar estados e stack traces. Resultados dependem da plataforma e cobertura.",
    "practice": "Execute testes instrumentados em ambiente controlado e reproduza falhas com entradas mínimas. Corrija a origem sem simplesmente suprimir mensagens.",
    "example": "clang++ -std=c++20 -g -fsanitize=address,undefined main.cpp -o game-test",
    "pitfalls": "Instrumentação altera desempenho e não substitui teste Release. Nenhum sanitizador prova ausência total de falhas.",
    "exercise": "Planeje teste para índice fora de array em ambiente isolado.",
    "expected": "A ferramenta deve sinalizar a operação quando aplicável; corrija o índice.",
    "related": [
      "ub",
      "compiler",
      "native-ci"
    ],
    "reference": "https://clang.llvm.org/docs/AddressSanitizer.html"
  },
  {
    "id": "native-ci",
    "title": "CI de executáveis nativos",
    "aliases": [
      "ci c++",
      "build nativo",
      "compilação windows c++"
    ],
    "level": "avançado",
    "explanation": "Um pipeline nativo seleciona compilador, arquitetura, build e testes. Em Windows, MSVC e CMake podem produzir PE x64; em Linux, GCC/Clang podem validar lógica portátil. Artefatos devem corresponder ao commit e incluir resultados e hashes.",
    "practice": "Use fontes próprias e parâmetros validados. Compile Release, execute testes headless e smoke de janela, registre dependências e publique artefato com prazo.",
    "example": "cmake --build build --config Release\nctest --test-dir build -C Release --output-on-failure",
    "pitfalls": "Não execute scripts arbitrários com credenciais. Smoke não valida campanha, FPS nem compatibilidade em todo hardware.",
    "exercise": "Defina critérios para aprovar um jogo nativo.",
    "expected": "Compilação, testes, abertura do executável e relatório; gameplay visual separado.",
    "related": [
      "cmake",
      "windows-pe",
      "linker"
    ],
    "reference": "https://docs.github.com/en/actions"
  },
  {
    "id": "arm-cpp",
    "title": "Cross-compilation C++ para ARM",
    "aliases": [
      "cross compilation",
      "cross-compilation",
      "compilar c++ para arm"
    ],
    "level": "avançado",
    "explanation": "Cross-compilation usa compilador de host para produzir código de outra arquitetura. Toolchain, sysroot, ABI, bibliotecas e sistema alvo devem combinar. ARM64 Linux e Windows ARM64 não são o mesmo destino. Drivers e suporte gráfico determinam compatibilidade do jogo.",
    "practice": "Identifique arquitetura e userspace do aparelho; teste lógica portátil e prepare camada SDL adequada. Compile com toolchain e teste no dispositivo real.",
    "example": "cmake -S . -B build-arm -DCMAKE_TOOLCHAIN_FILE=toolchain.cmake",
    "pitfalls": "Toolchain.cmake precisa existir e estar configurado. Não prometa 30 FPS sem medir no aparelho.",
    "exercise": "Liste informações necessárias para portar a um portátil ARM.",
    "expected": "ABI, sistema, bibliotecas, drivers, memória e testes no hardware.",
    "related": [
      "cmake",
      "sdl",
      "native-ci"
    ],
    "reference": "https://cmake.org/cmake/help/latest/manual/cmake-toolchains.7.html"
  },
  {
    "id": "csharp",
    "title": "C# e .NET",
    "aliases": [
      "c#",
      "csharp",
      "dotnet",
      ".net"
    ],
    "level": "básico",
    "explanation": "C# é linguagem tipada do ecossistema .NET. Projetos podem compilar para IL e executar em runtime, com JIT ou opções AOT conforme aplicação. Gerenciamento de memória usa GC, e recursos externos exigem descarte. Godot oferece suporte C# em versões apropriadas.",
    "practice": "Use SDK e versão compatíveis com a engine. Separe lógica de jogo de componentes visuais, escreva testes e publique para runtime de destino.",
    "example": "Console.WriteLine(\"Olá, jogo!\");",
    "pitfalls": "C# não é C++; publicação self-contained não é necessariamente AOT. APIs de engine e plataformas variam.",
    "exercise": "Identifique o papel do SDK e runtime.",
    "expected": "SDK compila e empacota; runtime executa código quando necessário.",
    "related": [
      "godot",
      "native-ci",
      "cpp"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/csharp/"
  },
  {
    "id": "godot",
    "title": "Godot com C#",
    "aliases": [
      "godot c#",
      "godot dotnet"
    ],
    "level": "intermediário",
    "explanation": "Godot usa cenas e nós para organizar jogos. Na edição .NET compatível, scripts C# interagem com o ciclo de vida da engine. Export templates, versões e plataformas determinam destinos possíveis. Lógica de física e atualização visual têm callbacks distintos.",
    "practice": "Crie cena pequena, configure input actions, separe recursos e teste exportação Windows com templates compatíveis.",
    "example": "// Em um Node C#:\npublic override void _Process(double delta) { }",
    "pitfalls": "Não presuma que todo destino de GDScript suporta C#. Exporte e execute no alvo.",
    "exercise": "Crie uma cena com personagem e movimento.",
    "expected": "Entrada move o personagem e exportação abre no alvo.",
    "related": [
      "csharp",
      "loop-cpp",
      "native-ci"
    ],
    "reference": "https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/"
  },
  {
    "id": "python",
    "title": "Python e Pygame",
    "aliases": [
      "python",
      "pygame",
      "python jogos"
    ],
    "level": "básico",
    "explanation": "Python tem tipagem dinâmica e execução normalmente via interpretador. Pygame usa bibliotecas de multimídia para janela, eventos, áudio e sprites. É útil para protótipos, mas desempenho e distribuição dependem da implementação e dependências.",
    "practice": "Crie ambiente isolado, fixe dependências e mantenha game loop separado. Empacotadores podem distribuir interpretador e bibliotecas.",
    "example": "import pygame\npygame.init()\npygame.quit()",
    "pitfalls": "PyInstaller não transforma automaticamente todo Python em código nativo. Não instale pacotes desconhecidos sem revisão.",
    "exercise": "Inicialize Pygame e finalize sem erro.",
    "expected": "Processo termina corretamente com dependência instalada.",
    "related": [
      "loop-cpp",
      "sdl",
      "native-ci"
    ],
    "reference": "https://www.pygame.org/docs/"
  },
  {
    "id": "rust",
    "title": "Rust e Cargo",
    "aliases": [
      "rust",
      "cargo rust",
      "linguagem rust"
    ],
    "level": "intermediário",
    "explanation": "Rust compila para código de máquina e verifica muitas regras de propriedade e empréstimo na compilação. Cargo gerencia dependências, builds e testes. Código unsafe exige contratos adicionais; segurança de memória não garante lógica correta.",
    "practice": "Use cargo test, tipos de erro e ownership claro. Escolha bibliotecas de janela e gráficos compatíveis com alvo; avalie compilação cruzada.",
    "example": "fn main(){println!(\"Olá, jogo!\");}",
    "pitfalls": "Unsafe pode introduzir falhas; dependências e build scripts precisam de revisão. Rust não garante melhor FPS que C++.",
    "exercise": "Crie função que retorna soma e teste com cargo test.",
    "expected": "Saída e teste corretos sem violação de propriedade.",
    "related": [
      "memory-c",
      "native-ci",
      "arm-cpp"
    ],
    "reference": "https://doc.rust-lang.org/book/"
  }
];
