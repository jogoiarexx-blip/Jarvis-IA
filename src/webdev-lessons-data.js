export const WEBDEV_LESSONS=[
  {
    "id": "js-collections",
    "title": "JavaScript — Map, Set e identidade",
    "aliases": [
      "map set javascript",
      "coleções javascript"
    ],
    "level": "intermediário",
    "explanation": "Map mantém pares chave-valor; Set elimina duplicatas segundo igualdade SameValueZero. Objetos são comparados por identidade, não estrutura. Diferentemente de objeto comum, Map aceita chaves de vários tipos. Essas estruturas ajudam a indexar entidades e compartilhar recursos.",
    "practice": "Mantenha IDs estáveis para objetos de cena, use Set para células visitadas e remova entradas quando entidades forem destruídas. Teste tamanho e identidade.",
    "example": "const assets=new Map();assets.set('tree',{refs:1});assets.get('tree').refs++;if(assets.size!==1||assets.get('tree').refs!==2)throw Error('map');const ids=new Set([1,1,2]);if(ids.size!==2)throw Error('set');",
    "pitfalls": "Map retém referências fortes. Objetos de mesmo conteúdo podem ser chaves diferentes. Não suponha consumo de memória constante.",
    "exercise": "Conte IDs distintos em [1,1,2].",
    "expected": "Dois IDs.",
    "related": [
      "js-typed",
      "js-pool",
      "ts-types"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
    "testLanguage": "js"
  },
  {
    "id": "js-typed",
    "title": "Typed arrays e buffers JavaScript",
    "aliases": [
      "typed arrays",
      "arraybuffer javascript",
      "float32array"
    ],
    "level": "avançado",
    "explanation": "ArrayBuffer representa armazenamento binário; vistas tipadas interpretam bytes com formato e largura definidos. Float32Array é útil para atributos de vértices. DataView permite escolher endianness explicitamente. subarray compartilha buffer; slice copia elementos.",
    "practice": "Reutilize buffers de posições e instâncias. Valide tamanho, unidades e alinhamento. Evite alocação de arrays temporários no loop de renderização.",
    "example": "const data=new Float32Array([1,2,3,4]);const view=data.subarray(0,2);view[0]=5;if(data[0]!==5)throw Error('view');const b=new DataView(new ArrayBuffer(4));b.setUint32(0,42,true);if(b.getUint32(0,true)!==42)throw Error('endian');",
    "pitfalls": "Float32 perde precisão frente a Number. Transferir ArrayBuffer a worker pode destacar o buffer original; compartilhar memória exige outro contrato.",
    "exercise": "Altere primeiro valor pela vista.",
    "expected": "Buffer original observa valor 5.",
    "related": [
      "js-pool",
      "three-assets",
      "ts-types"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays",
    "testLanguage": "js"
  },
  {
    "id": "js-pool",
    "title": "Reutilização de objetos e memória JavaScript",
    "aliases": [
      "pool javascript",
      "alocações por frame",
      "pool de entidades js"
    ],
    "level": "avançado",
    "explanation": "Pools reutilizam objetos quando criação e descarte frequentes causam pressão de alocação. Um objeto retornado precisa ser reinicializado; referências antigas não podem continuar alterando objeto reciclado. Limites de capacidade evitam crescimento sem controle.",
    "practice": "Implemente pool pequeno para partículas e projéteis. Meça frame time e heap antes/depois. Garanta devolução única e limpeza de campos que retêm outros objetos.",
    "example": "const free=[{active:false,x:0}];const p=free.pop();p.active=true;p.x=7;p.active=false;p.x=0;free.push(p);const q=free.pop();if(q!==p||q.x!==0||q.active)throw Error('pool');",
    "pitfalls": "Exemplo não implementa proteção contra devolução dupla. Pool pode aumentar memória retida e não garante melhora de FPS.",
    "exercise": "Reutilize partícula após reset.",
    "expected": "Mesmo objeto, campos reinicializados.",
    "related": [
      "js-collections",
      "js-typed",
      "three-assets"
    ],
    "reference": "https://gameprogrammingpatterns.com/object-pool.html",
    "testLanguage": "js"
  },
  {
    "id": "js-async",
    "title": "JavaScript — cancelamento e filas limitadas",
    "aliases": [
      "abortcontroller javascript",
      "cancelamento javascript",
      "fila assíncrona js"
    ],
    "level": "avançado",
    "explanation": "AbortController produz um signal que APIs compatíveis podem observar. Cancelamento é cooperativo, não desfaz automaticamente efeitos concluídos. Filas limitadas controlam concorrência e consumo de memória em carregamento de setores e arquivos.",
    "practice": "Separe tarefas por cena, cancele operações obsoletas e verifique sinal antes de publicar resultado. Propague erros reais e mantenha quantidade de trabalhos limitada.",
    "example": "const c=new AbortController();let notified=false;c.signal.addEventListener('abort',()=>{notified=true},{once:true});c.abort();if(!notified||!c.signal.aborted)throw Error('abort');",
    "pitfalls": "A API chamada precisa aceitar e respeitar signal. Não trate cancelamento como sucesso de carregamento; evite filas ilimitadas.",
    "exercise": "Cancele o controlador e observe o sinal.",
    "expected": "aborted é true e listener executa.",
    "related": [
      "js-collections",
      "three-assets",
      "ts-errors"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/AbortController",
    "testLanguage": "js"
  },
  {
    "id": "three-assets",
    "title": "Three.js — ciclo de vida e compartilhamento de assets",
    "aliases": [
      "dispose three.js",
      "recursos three.js",
      "memória three.js"
    ],
    "level": "avançado",
    "explanation": "Retirar Mesh da cena não libera automaticamente geometria, material e textura da GPU. Recursos compartilhados precisam de propriedade explícita; liberar recurso ainda utilizado pode causar recriação ou falhas. dispose notifica o renderer sobre recursos descartáveis, e referências JavaScript também precisam ser removidas.",
    "practice": "Use cache por asset e contagem de referências ou proprietário por setor. Após descarregar setor, libere somente recursos sem usuários e inspecione renderer.info ao repetir carregamento.",
    "example": "// Ilustrativo com Three.js já importado:\n// scene.remove(mesh);\n// geometry.dispose(); material.dispose();\n// Apenas quando nenhum outro objeto usa esses recursos.",
    "pitfalls": "Texturas não são liberadas automaticamente ao descartar material. Exemplo não cria renderer nem mede VRAM. Não descarte recursos globais compartilhados.",
    "exercise": "Descarregue dois setores que compartilham textura.",
    "expected": "Recurso é descartado somente depois do último usuário.",
    "related": [
      "js-collections",
      "js-pool",
      "three-stream"
    ],
    "reference": "https://threejs.org/manual/en/how-to-dispose-of-objects.html",
    "testLanguage": "text"
  },
  {
    "id": "three-stream",
    "title": "Three.js — streaming, distância e histerese",
    "aliases": [
      "streaming three.js",
      "histerese lod",
      "setores three.js"
    ],
    "level": "avançado",
    "explanation": "Streaming carrega conteúdo próximo e descarrega regiões distantes. Histerese usa limiares diferentes para entrada e saída, reduzindo alternância quando câmera oscila na fronteira. O orçamento de trabalho por quadro limita picos de carregamento. Culling e LOD complementam, mas não substituem controle de memória.",
    "practice": "Divida mapas em setores, mantenha estados de carregamento e descarte. Use raio de entrada menor que raio de saída, filas limitadas e identifique prioridades por distância.",
    "example": "function active(was,d){return was?d<120:d<=100;}if(!active(false,100)||active(false,110)||!active(true,110)||active(true,120))throw Error('hysteresis');",
    "pitfalls": "Exemplo testa regra de distância, não renderização Three.js. Distância isolada pode ignorar visibilidade e custo de assets. Meça tempo de quadro e memória real.",
    "exercise": "Passe de 99 para 110 e depois 120.",
    "expected": "Setor permanece ativo em 110; desativa em 120.",
    "related": [
      "js-async",
      "three-assets",
      "js-typed"
    ],
    "reference": "https://threejs.org/docs/#api/en/objects/LOD",
    "testLanguage": "js"
  },
  {
    "id": "ts-types",
    "title": "TypeScript — tipos estruturais e narrowing",
    "aliases": [
      "typescript",
      "narrowing typescript",
      "tipos typescript"
    ],
    "level": "intermediário",
    "explanation": "TypeScript adiciona análise estática a JavaScript. A compatibilidade é predominantemente estrutural. Narrowing refina tipos com testes como typeof e discriminantes. Tipos são apagados na compilação e não validam automaticamente JSON de entrada.",
    "practice": "Ative strict e represente dados de jogo por interfaces pequenas. Valide entradas desconhecidas em runtime antes de tratá-las como tipo confiável.",
    "example": "function parseHp(x:unknown):number{if(typeof x!=='number'||!Number.isInteger(x)||x<0)throw Error('hp');return x;}if(parseHp(42)!==42)throw Error('value');",
    "pitfalls": "as não converte nem valida valores. any reduz garantias do compilador. Não confunda compilação TS com prova de segurança de dados.",
    "exercise": "Receba hp como unknown e valide.",
    "expected": "Somente inteiro não negativo é aceito.",
    "related": [
      "ts-unions",
      "ts-generic",
      "ts-errors"
    ],
    "reference": "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
    "testLanguage": "ts"
  },
  {
    "id": "ts-unions",
    "title": "Uniões discriminadas TypeScript",
    "aliases": [
      "discriminated union",
      "uniões typescript",
      "never typescript"
    ],
    "level": "avançado",
    "explanation": "Uniões discriminadas usam propriedade literal comum para distinguir variantes. Switch pode refinar o tipo, e never ajuda a detectar casos não tratados. Estados explícitos evitam combinações de flags incompatíveis.",
    "practice": "Modele eventos de combate e estados do carregador. Faça transições exaustivas e use validador de entrada antes de aplicar eventos externos.",
    "example": "type EventData={kind:'hit',n:number}|{kind:'heal',n:number};function delta(e:EventData):number{switch(e.kind){case 'hit':return -e.n;case 'heal':return e.n;default:{const impossible:never=e;return impossible;}}}if(delta({kind:'hit',n:3})!==-3)throw Error('delta');",
    "pitfalls": "Exaustividade estática não valida objetos vindos de rede. Não force cast para remover erro do compilador.",
    "exercise": "Acrescente evento de pausa.",
    "expected": "O ramo never indica caso ausente até tratá-lo.",
    "related": [
      "ts-types",
      "ts-generic",
      "ts-errors"
    ],
    "reference": "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions",
    "testLanguage": "ts"
  },
  {
    "id": "ts-generic",
    "title": "Generics e contratos TypeScript",
    "aliases": [
      "generics typescript",
      "generic typescript",
      "keyof typescript"
    ],
    "level": "intermediário",
    "explanation": "Parâmetros de tipo preservam relações entre entradas e saídas. Constraints limitam tipos aceitos; keyof representa chaves de um tipo. Um generic não cria automaticamente uma classe em runtime e não substitui verificação de dados externos.",
    "practice": "Use mapas tipados de componentes e funções que preservam tipo retornado. Evite generic complexo quando função concreta é suficiente.",
    "example": "function pick<T,K extends keyof T>(o:T,k:K):T[K]{return o[k];}const hp:number=pick({hp:42,name:'NPC'},'hp');if(hp!==42)throw Error('pick');",
    "pitfalls": "Não use assertions para forçar chave inexistente. Tipos estruturais não impedem campos adicionais em todos os contextos.",
    "exercise": "Busque propriedade hp.",
    "expected": "Retorno tem tipo number e valor 42.",
    "related": [
      "ts-types",
      "ts-unions",
      "ts-errors"
    ],
    "reference": "https://www.typescriptlang.org/docs/handbook/2/generics.html",
    "testLanguage": "ts"
  },
  {
    "id": "ts-errors",
    "title": "TypeScript — módulos, strict e testes negativos",
    "aliases": [
      "strict typescript",
      "tsconfig",
      "testes tipos typescript"
    ],
    "level": "avançado",
    "explanation": "tsconfig define opções, alvo e resolução de módulos. strict ativa várias checagens; noEmit pode separar verificação de emissão. @ts-expect-error exige erro na linha seguinte e permite testar contratos negativos. A saída depende do target e bundler.",
    "practice": "Fixe opções de compilação e execute tsc antes do build. Teste tipo inválido em exemplo controlado, sem suprimir erros de código de produção.",
    "example": "function hp(n:number){return Math.max(0,n);}if(hp(-1)!==0)throw Error('hp');if(false){// @ts-expect-error argumento inválido\nhp('x');}",
    "pitfalls": "@ts-ignore pode ocultar regressões; @ts-expect-error não verifica motivo exato. TypeScript não substitui testes de lógica e runtime.",
    "exercise": "Passe string onde number é obrigatório.",
    "expected": "Compilador rejeita chamada sem a diretiva de teste.",
    "related": [
      "ts-types",
      "ts-unions",
      "js-async"
    ],
    "reference": "https://www.typescriptlang.org/tsconfig/",
    "testLanguage": "ts"
  },
  {
    "id": "lua-tables",
    "title": "Lua — tabelas e funções",
    "aliases": [
      "lua",
      "tabelas lua",
      "funções lua"
    ],
    "level": "básico",
    "explanation": "Lua usa tabelas como estrutura flexível para sequências e mapas. Índices de sequências convencionais começam em 1; nil remove chave. Funções são valores e closures podem capturar locais. A linguagem é comum como script incorporado em jogos.",
    "practice": "Defina tabelas de configuração pequenas, use local para limitar escopo e valide parâmetros antes de alterar estado.",
    "example": "local player={hp=10,items={1,2}}\nlocal function damage(p,n) p.hp=math.max(0,p.hp-n) end\ndamage(player,12)\nassert(player.hp==0 and #player.items==2)",
    "pitfalls": "O operador # em tabelas com lacunas não representa contagem geral de chaves. Globais acidentais prejudicam isolamento.",
    "exercise": "Aplique dano 12 a vida 10.",
    "expected": "Vida zero.",
    "related": [
      "lua-meta",
      "lua-coroutine",
      "gd-state"
    ],
    "reference": "https://www.lua.org/manual/5.4/manual.html",
    "testLanguage": "lua"
  },
  {
    "id": "lua-meta",
    "title": "Metatables e composição Lua",
    "aliases": [
      "metatable lua",
      "metatables lua",
      "__index lua"
    ],
    "level": "intermediário",
    "explanation": "Metatables permitem alterar certas operações de tabelas por metamétodos. __index pode delegar consulta a outra tabela ou função. Isso permite padrões de protótipos e composição, mas não impõe classes ou encapsulamento.",
    "practice": "Compartilhe métodos entre entidades e mantenha estado individual em cada tabela. Teste acesso a campos e evite modificar protótipo sem intenção.",
    "example": "local Actor={}\nfunction Actor:damage(n) self.hp=math.max(0,self.hp-n) end\nlocal a=setmetatable({hp=5},{__index=Actor})\nlocal b=setmetatable({hp=8},{__index=Actor})\na:damage(7)\nassert(a.hp==0 and b.hp==8)",
    "pitfalls": "Campos mutáveis no protótipo podem ser compartilhados. Não confunda a:b() com chamada sem self. Metatables não são sandbox.",
    "exercise": "Crie dois atores e altere somente um.",
    "expected": "Estado do segundo permanece.",
    "related": [
      "lua-tables",
      "lua-coroutine",
      "gd-state"
    ],
    "reference": "https://www.lua.org/manual/5.4/manual.html#2.4",
    "testLanguage": "lua"
  },
  {
    "id": "lua-coroutine",
    "title": "Coroutines e scripts de gameplay Lua",
    "aliases": [
      "coroutine lua",
      "corrotinas lua",
      "yield lua"
    ],
    "level": "avançado",
    "explanation": "Coroutines Lua permitem suspender execução com yield e retomá-la com resume. São cooperativas; não representam threads paralelas. resume retorna status e resultados, incluindo falhas. Um scheduler de jogo pode retomar scripts por frame ou evento.",
    "practice": "Modele sequência de missão por coroutine e imponha orçamento de execução no host. Trate erros e encerramento; não execute scripts de origem desconhecida.",
    "example": "local c=coroutine.create(function() coroutine.yield('start'); return 'done' end)\nlocal ok,a=coroutine.resume(c);assert(ok and a=='start')\nlocal ok2,b=coroutine.resume(c);assert(ok2 and b=='done' and coroutine.status(c)=='dead')",
    "pitfalls": "Coroutine que não cede pode bloquear loop. Isolamento de scripts exige limites e APIs permitidas no host.",
    "exercise": "Retome uma coroutine duas vezes.",
    "expected": "Primeiro start; depois done e estado dead.",
    "related": [
      "lua-tables",
      "lua-meta",
      "gd-signals"
    ],
    "reference": "https://www.lua.org/manual/5.4/manual.html#2.6",
    "testLanguage": "lua"
  },
  {
    "id": "gd-state",
    "title": "GDScript — nós e estado de jogo",
    "aliases": [
      "gdscript",
      "godot gdscript",
      "nós gdscript"
    ],
    "level": "intermediário",
    "explanation": "GDScript é linguagem integrada a Godot, com tipagem opcional e acesso a SceneTree, nós e recursos. _ready é chamado quando nó fica pronto na árvore; _process e _physics_process atendem ciclos distintos. O core deve preservar regras mesmo se cena mudar.",
    "practice": "Use scripts tipados e cenas pequenas. Separe estado de interface, mantenha referências válidas e teste lógica sem depender de assets externos.",
    "example": "extends Node\nvar hp: int = 100\nfunc damage(n: int) -> void:\n    hp = maxi(0, hp - n)\nfunc _ready() -> void:\n    damage(120)\n    assert(hp == 0)",
    "pitfalls": "Exemplo destinado ao Godot 4, não executado neste CP. Não use API Godot 3 como se fosse 4. Nós removidos podem deixar referências inválidas.",
    "exercise": "Aplique dano maior que vida em cena de teste.",
    "expected": "Vida zero sem erro.",
    "related": [
      "gd-signals",
      "gd-physics",
      "lua-tables"
    ],
    "reference": "https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html",
    "testLanguage": "text"
  },
  {
    "id": "gd-signals",
    "title": "Signals e composição de cenas GDScript",
    "aliases": [
      "signals gdscript",
      "sinais godot",
      "sinais gdscript"
    ],
    "level": "intermediário",
    "explanation": "Signals permitem notificar observadores sem acoplar emissor a receptor concreto. Godot 4 permite declarar sinais tipados e conectá-los a callables. Cenas reutilizáveis podem comunicar mudanças de vida, objetivos e UI por sinais.",
    "practice": "Emita sinal quando estado efetivamente mudar. Conecte HUD a entidade e cuide de ciclo de vida; evite emitir a cada frame sem necessidade.",
    "example": "extends Node\nsignal health_changed(value: int)\nvar hp: int = 10\nfunc damage(n: int) -> void:\n    hp = maxi(0, hp - n)\n    health_changed.emit(hp)",
    "pitfalls": "Exemplo ilustrativo Godot 4, não executado. Sinais não validam ordem de eventos nem substituem ownership de nós.",
    "exercise": "Atualize HUD após dano.",
    "expected": "Receptor recebe nova vida via sinal.",
    "related": [
      "gd-state",
      "gd-physics",
      "lua-coroutine"
    ],
    "reference": "https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html",
    "testLanguage": "text"
  },
  {
    "id": "gd-physics",
    "title": "Movimentação e física GDScript",
    "aliases": [
      "characterbody2d gdscript",
      "física gdscript",
      "move_and_slide"
    ],
    "level": "avançado",
    "explanation": "CharacterBody2D em Godot 4 oferece velocity e move_and_slide para movimento controlado. _physics_process ocorre em passo de física; velocidade geralmente é em pixels por segundo. Configuração de colisores e layers determina interações. Input Map define ações independentes de tecla.",
    "practice": "Configure ações, CollisionShape2D e camadas. Atualize velocidade por entrada e execute move_and_slide em callback de física. Teste colisões, rampas e perda de foco.",
    "example": "extends CharacterBody2D\nfunc _physics_process(_delta: float) -> void:\n    var dir := Input.get_vector('left','right','up','down')\n    velocity = dir * 160.0\n    move_and_slide()",
    "pitfalls": "Exemplo exige Input Map e cena configurada. Não multiplicar velocity por delta antes de move_and_slide neste padrão. Não testado na engine.",
    "exercise": "Configure quatro ações e parede com colisor.",
    "expected": "Personagem move e não atravessa parede na cena de teste.",
    "related": [
      "gd-state",
      "gd-signals",
      "three-stream"
    ],
    "reference": "https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html",
    "testLanguage": "text"
  },
  {
    "id": "dart-types",
    "title": "Dart — null safety e classes",
    "aliases": [
      "dart",
      "null safety dart",
      "classes dart"
    ],
    "level": "intermediário",
    "explanation": "Dart usa tipos estáticos com inferência e null safety. T? permite null; ?? fornece fallback. final impede reatribuição e const representa constante em compilação quando requisitos são atendidos. Classes e interfaces permitem organizar contratos.",
    "practice": "Modele estado de app e configurações com tipos explícitos. Valide valores vindos de JSON e trate ausência sem forçar !.",
    "example": "int size(String? name)=>name?.length??0;\nvoid main(){if(size(null)!=0||size('NPC')!=3)throw StateError('null');}",
    "pitfalls": "O operador ! pode falhar em runtime; não equivale a validação. final não garante imutabilidade profunda.",
    "exercise": "Leia nome ausente.",
    "expected": "Zero com fallback.",
    "related": [
      "dart-async",
      "dart-data",
      "ts-types"
    ],
    "reference": "https://dart.dev/null-safety",
    "testLanguage": "dart"
  },
  {
    "id": "dart-async",
    "title": "Future, Stream e concorrência Dart",
    "aliases": [
      "future dart",
      "stream dart",
      "async dart"
    ],
    "level": "avançado",
    "explanation": "Future representa resultado assíncrono; Stream fornece sequência de eventos ao longo do tempo. async/await organiza continuação. Isolates possuem memória separada e comunicam mensagens; Future não cria automaticamente isolate nem paralelismo.",
    "practice": "Use Future para leitura de recursos e Stream para eventos de UI. Trate cancelamento de subscriptions e falhas. Mantenha trabalho pesado fora do isolate de interface quando necessário.",
    "example": "Future<int> load() async=>42;\nStream<int> values() async* {yield 1;yield 2;}\nFuture<void> main()async{if(await load()!=42)throw StateError('future');if((await values().toList()).join(',')!='1,2')throw StateError('stream');}",
    "pitfalls": "Não bloqueie UI com cálculo síncrono longo. Stream broadcast e single-subscription têm contratos diferentes.",
    "exercise": "Consuma dois eventos.",
    "expected": "Lista [1,2] na ordem.",
    "related": [
      "dart-types",
      "dart-data",
      "js-async"
    ],
    "reference": "https://dart.dev/libraries/async/async-await",
    "testLanguage": "dart"
  },
  {
    "id": "dart-data",
    "title": "Dart, JSON e separação de estado Flutter",
    "aliases": [
      "json dart",
      "flutter arquitetura",
      "estado flutter"
    ],
    "level": "intermediário",
    "explanation": "dart:convert decodifica JSON em estruturas dinâmicas. Validação deve confirmar tipo e faixa antes de criar modelo. Flutter constrói UI declarativa a partir de estado; mudança de estado e ciclo de vida de widgets precisam respeitar arquitetura adotada.",
    "practice": "Separe lógica Dart pura de widgets para testes rápidos. Valide manifesto e modele estados de carregamento/erro. Fixe SDK Flutter antes de usar APIs específicas.",
    "example": "import 'dart:convert';\nvoid main(){final data=jsonDecode('{\"hp\":42}');if(data is! Map<String,dynamic>||data['hp'] is! int||data['hp']!=42)throw StateError('json');}",
    "pitfalls": "Exemplo roda em Dart CLI, não Flutter. Não significa que APK ou interface foi gerada. Não confie em cast sem validar dados.",
    "exercise": "Decodifique hp e verifique tipo.",
    "expected": "Inteiro 42.",
    "related": [
      "dart-types",
      "dart-async",
      "ts-types"
    ],
    "reference": "https://dart.dev/libraries/dart-convert",
    "testLanguage": "dart"
  },
  {
    "id": "sql-schema",
    "title": "SQL — esquema, chaves e restrições",
    "aliases": [
      "sql",
      "chave primária sql",
      "constraints sql"
    ],
    "level": "intermediário",
    "explanation": "SQL define e consulta dados relacionais. Chave primária identifica linha; foreign key relaciona tabelas e CHECK restringe valores. NULL tem lógica própria. O banco aplica invariantes quando restrições estão habilitadas e transações são respeitadas.",
    "practice": "Modele jogadores, inventário e placares com IDs estáveis. Use constraints para vida e quantidades e teste entradas inválidas. Separe esquema de consultas.",
    "example": "CREATE TABLE players(id INTEGER PRIMARY KEY, hp INTEGER NOT NULL CHECK(hp >= 0));\nINSERT INTO players VALUES (1,42);\nSELECT hp FROM players WHERE id=1;",
    "pitfalls": "Dialetos diferem; SQLite exige atenção a foreign_keys e afinidade de tipos. Constraint não substitui autorização.",
    "exercise": "Consulte hp do jogador 1.",
    "expected": "Uma linha com valor 42.",
    "related": [
      "sql-query",
      "sql-tx",
      "dart-data"
    ],
    "reference": "https://www.sqlite.org/lang_createtable.html",
    "testLanguage": "sql"
  },
  {
    "id": "sql-query",
    "title": "SQL — JOIN, agregações e índices",
    "aliases": [
      "join sql",
      "group by sql",
      "índices sql"
    ],
    "level": "intermediário",
    "explanation": "JOIN combina linhas conforme condição; GROUP BY agrupa para agregação. Índices podem melhorar consultas seletivas e ordenação, mas custam armazenamento e manutenção. EXPLAIN ajuda a analisar plano; não presume ganho sem dados representativos.",
    "practice": "Use joins para inventário e placar, selecione somente colunas necessárias e parametriza valores externos. Compare planos em banco de teste.",
    "example": "CREATE TABLE items(player INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,2),(1,3),(2,4);\nCREATE INDEX idx_items_player ON items(player);\nSELECT player,SUM(qty) FROM items GROUP BY player ORDER BY player;",
    "pitfalls": "JOIN sem condição pode multiplicar linhas. Índice não garante uso pelo planner. Não concatene entradas externas em consultas.",
    "exercise": "Some itens por jogador.",
    "expected": "Jogador 1: 5; jogador 2: 4.",
    "related": [
      "sql-schema",
      "sql-tx",
      "js-collections"
    ],
    "reference": "https://www.sqlite.org/queryplanner.html",
    "testLanguage": "sql"
  },
  {
    "id": "sql-tx",
    "title": "SQL — transações e atomicidade",
    "aliases": [
      "transações sql",
      "rollback sql",
      "commit sql"
    ],
    "level": "avançado",
    "explanation": "Uma transação agrupa operações; COMMIT confirma e ROLLBACK desfaz alterações ainda não confirmadas conforme engine. Atomicidade protege contra atualização parcial. Isolamento determina interação concorrente e durabilidade depende de configuração e armazenamento.",
    "practice": "Use transação para compra de item e débito de moeda. Valide saldo e quantidade, verifique linhas afetadas e trate falha antes de confirmar.",
    "example": "CREATE TABLE wallet(id INTEGER PRIMARY KEY,coins INTEGER CHECK(coins>=0));\nINSERT INTO wallet VALUES(1,20);\nBEGIN;\nUPDATE wallet SET coins=coins-5 WHERE id=1;\nROLLBACK;\nSELECT coins FROM wallet WHERE id=1;",
    "pitfalls": "Rollback não desfaz efeitos externos como arquivo ou chamada de rede. Não suponha isolamento idêntico entre bancos.",
    "exercise": "Faça débito de cinco e desfaça.",
    "expected": "Saldo continua 20.",
    "related": [
      "sql-schema",
      "sql-query",
      "ts-errors"
    ],
    "reference": "https://www.sqlite.org/lang_transaction.html",
    "testLanguage": "sql"
  },
  {
    "id": "html-semantic",
    "title": "HTML semântico para menus de jogos",
    "aliases": [
      "html semântico",
      "semântica html",
      "acessibilidade html jogos"
    ],
    "level": "intermediário",
    "explanation": "HTML estrutura conteúdo e semântica. button possui comportamento de teclado nativo; nav, main e headings ajudam navegação. label associa descrição ao controle. Atributos ARIA complementam elementos quando necessário, não substituem controles nativos.",
    "practice": "Crie menu acessível por teclado e formulário de opções com rótulos. Use botão real e tipo explícito dentro de form; teste foco e estrutura.",
    "example": "<main><h1>Opções</h1><form><label for=\"volume\">Volume</label><input id=\"volume\" type=\"range\" min=\"0\" max=\"100\" value=\"50\"><button type=\"button\">Salvar</button></form></main>",
    "pitfalls": "HTML não implementa gameplay. Não use div clicável no lugar de button sem comportamento acessível. IDs devem ser únicos.",
    "exercise": "Associe rótulo ao controle volume.",
    "expected": "label.control aponta para input e botão tem type button.",
    "related": [
      "html-canvas",
      "css-grid",
      "css-responsive"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
    "testLanguage": "html"
  },
  {
    "id": "html-canvas",
    "title": "Canvas e resolução de renderização HTML",
    "aliases": [
      "canvas html",
      "canvas resolução",
      "canvas hud"
    ],
    "level": "intermediário",
    "explanation": "Canvas tem dimensões internas width/height e tamanho CSS independente. Escalar apenas CSS pode distorcer ou suavizar imagem. Device pixel ratio influencia resolução e custo de renderização; Three.js gerencia buffer pelo renderer. HUD DOM pode ficar separado do canvas.",
    "practice": "Defina resolução lógica, tamanho visual e limite de pixel ratio conforme orçamento. Preserve aspect ratio e atualize câmera/viewport ao redimensionar.",
    "example": "<canvas id=\"game-view\" width=\"640\" height=\"360\" style=\"width:320px;height:180px\" aria-label=\"Cena do jogo\"></canvas>",
    "pitfalls": "Canvas não garante WebGL nem acessibilidade do conteúdo desenhado. Alta resolução aumenta pixels processados; não prometa FPS sem medir.",
    "exercise": "Compare tamanho interno e CSS.",
    "expected": "640x360 interno; 320x180 visual.",
    "related": [
      "html-semantic",
      "css-responsive",
      "three-stream"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas",
    "testLanguage": "html"
  },
  {
    "id": "css-grid",
    "title": "CSS Grid e Flexbox para HUD",
    "aliases": [
      "css grid hud",
      "flexbox hud",
      "layout hud css"
    ],
    "level": "intermediário",
    "explanation": "Grid organiza linhas e colunas; Flexbox organiza itens em eixo principal. minmax(0,1fr) permite coluna flexível sem impor mínimo baseado em conteúdo. gap cria espaçamento sem margens artificiais. Componentes de HUD devem caber em resoluções pequenas.",
    "practice": "Use grid para minimapa e informações, flex para botões. Limite conteúdo longo e teste viewport estreita sem esconder controles essenciais.",
    "example": "<style>.hud{display:grid;grid-template-columns:minmax(0,1fr) 80px;gap:8px;width:300px}.hud>*{min-width:0}</style><div class=\"hud\"><span>Missão</span><span>GPS</span></div>",
    "pitfalls": "Não use largura fixa para HUD inteiro de jogo responsivo. Exemplo demonstra grade pequena, não HUD completo. Conteúdo longo ainda exige tratamento.",
    "exercise": "Verifique duas colunas e gap.",
    "expected": "Grid computado, duas colunas e 8px de gap.",
    "related": [
      "css-responsive",
      "html-semantic",
      "html-canvas"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout",
    "testLanguage": "html"
  },
  {
    "id": "css-responsive",
    "title": "CSS responsivo e redução de movimento",
    "aliases": [
      "css responsivo jogos",
      "media query hud",
      "prefers reduced motion css"
    ],
    "level": "intermediário",
    "explanation": "Media queries adaptam layout a viewport e preferências. prefers-reduced-motion indica solicitação de menor movimento, útil para reduzir animações não essenciais. Unidades relativas e limites evitam overflow. Transform e opacity frequentemente permitem composição, mas custo depende do conteúdo.",
    "practice": "Teste menu desktop e mobile, respeite preferência de movimento e mantenha foco visível. Reduza efeitos decorativos antes de reduzir informação de gameplay.",
    "example": "<style>.panel{width:200px;max-width:100%;box-sizing:border-box}.panel:focus-visible{outline:2px solid blue}@media(max-width:500px){.panel{width:100px}}@media(prefers-reduced-motion:reduce){.panel{animation:none;transition:none}}</style><button class=\"panel\">Menu</button>",
    "pitfalls": "Media query não detecta toda capacidade de hardware. Não remova animação necessária à compreensão sem alternativa. O teste verifica layout, não FPS.",
    "exercise": "Em viewport de 400px, verifique largura.",
    "expected": "100px.",
    "related": [
      "css-grid",
      "html-semantic",
      "html-canvas"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion",
    "testLanguage": "html"
  }
];
