export const JAVA_LESSONS=[
  {
    "id": "java",
    "title": "Java",
    "aliases": [
      "linguagem java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Java é uma linguagem de tipagem estática, normalmente compilada em bytecode executado pela JVM. Classes organizam código e tipos; o compilador verifica muitas incompatibilidades antes da execução. Java e JavaScript são linguagens diferentes, com runtimes, bibliotecas e ferramentas distintos. Java pode criar jogos desktop, mas o navegador do Jarvis não executa javac.",
    "practice": "Comece com um programa pequeno e depois separe regras do jogo, interface e entrada. Escolha a versão do JDK antes de configurar bibliotecas.",
    "example": "class Main { public static void main(String[] args) { System.out.println(\"Olá, jogo!\"); } }",
    "pitfalls": "Não renomeie arquivos JS para Java. Compilar sem erro não demonstra que o jogo funciona.",
    "exercise": "Identifique o ponto de entrada do exemplo.",
    "expected": "main recebe argumentos e imprime a mensagem.",
    "related": [
      "jdk",
      "javac",
      "classes"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "types",
    "title": "Tipos e variáveis Java",
    "aliases": [
      "tipos java",
      "variáveis java",
      "primitivos java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Java possui oito tipos primitivos, incluindo int, long, double e boolean. Tipos de referência representam objetos; uma referência pode ser null. Conversões estreitas podem perder informação e operações inteiras podem transbordar.",
    "practice": "Use int para contagem limitada, long para valores maiores e double ou float para posições conforme a precisão necessária.",
    "example": "int hp=100; double x=2.5; boolean alive=hp>0;",
    "pitfalls": "Divisão de dois inteiros descarta a parte fracionária. Referência final não torna o objeto imutável.",
    "exercise": "Compare 5/2 e 5.0/2.",
    "expected": "2 e 2,5, respectivamente.",
    "related": [
      "operators",
      "classes",
      "arrays"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "operators",
    "title": "Operadores Java",
    "aliases": [
      "operadores em java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Operadores aritméticos, relacionais e lógicos combinam valores. && e || avaliam com curto-circuito. == compara valores primitivos ou identidade de referências; equals pode comparar conteúdo conforme o contrato do tipo.",
    "practice": "Valide condições de dano e movimento com testes de fronteira. Use parênteses quando a precedência não estiver evidente.",
    "example": "boolean hit = hp > 0 && damage >= 0;",
    "pitfalls": "Não compare conteúdo de String usando ==. Overflow de int não lança exceção automaticamente.",
    "exercise": "Avalie 8%3 e true && false.",
    "expected": "2 e false.",
    "related": [
      "types",
      "strings",
      "control"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "control",
    "title": "Controle de fluxo Java",
    "aliases": [
      "if java",
      "loops java",
      "switch java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "if seleciona caminhos, switch seleciona alternativas e laços repetem instruções. break termina o laço ou switch aplicável; continue inicia a próxima iteração. Um laço deve ter condição de progresso.",
    "practice": "Separe regras de vitória, derrota e pausa em métodos testáveis; limite repetições em operações por quadro.",
    "example": "for(int i=0;i<3;i++){ System.out.println(i); }",
    "pitfalls": "Não bloqueie a thread gráfica com laço infinito. Evite condições que nunca mudam.",
    "exercise": "Quais valores o laço imprime?",
    "expected": "0, 1, 2.",
    "related": [
      "methods",
      "enums",
      "game-loop"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "methods",
    "title": "Métodos Java",
    "aliases": [
      "métodos em java",
      "funções java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Métodos têm parâmetros, retorno e corpo. Sobrecarga usa assinaturas distintas; tipo de retorno sozinho não distingue sobrecargas. Java passa argumentos por valor, inclusive o valor de uma referência.",
    "practice": "Implemente regras de dano em métodos pequenos e teste sem abrir janela.",
    "example": "static int damage(int hp,int n){ return Math.max(0,hp-Math.max(0,n)); }",
    "pitfalls": "Alterar campos de um objeto recebido pode afetar o chamador, mas reatribuir o parâmetro não muda sua variável.",
    "exercise": "Calcule damage(20,30).",
    "expected": "0.",
    "related": [
      "classes",
      "types",
      "junit"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "arrays",
    "title": "Arrays Java",
    "aliases": [
      "array java",
      "vetores java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Arrays têm tamanho fixado na criação, índice inicial zero e verificação de limites em acesso. Arrays de primitivos armazenam valores; arrays de objetos armazenam referências. Uma matriz pode ser um array de arrays de tamanhos diferentes.",
    "practice": "Use arrays para mapas retangulares e buffers estáveis. Verifique índices antes de acessar vizinhos.",
    "example": "int[][] map={{0,1},{0,0}}; int tile=map[0][1];",
    "pitfalls": "Índice igual ao comprimento está fora do array. Copiar referência não copia conteúdo.",
    "exercise": "Qual é tile no exemplo?",
    "expected": "1.",
    "related": [
      "collections",
      "types",
      "collision"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "strings",
    "title": "Strings Java",
    "aliases": [
      "string java",
      "texto java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "String é imutável e representa texto. equals compara conteúdo; StringBuilder permite construir texto por mutações em um buffer. Índices de String referem-se a unidades UTF-16, não necessariamente caracteres visuais completos.",
    "practice": "Use Strings para nomes e mensagens e StringBuilder quando montar texto repetidamente. Defina UTF-8 ao salvar arquivos textuais.",
    "example": "boolean same=\"HUD\".equals(new String(\"HUD\"));",
    "pitfalls": "Não use == para conteúdo. Não presuma que length conta todos os símbolos visuais.",
    "exercise": "Qual é o valor de same?",
    "expected": "true.",
    "related": [
      "operators",
      "files",
      "types"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "classes",
    "title": "Classes e objetos Java",
    "aliases": [
      "classes java",
      "objetos java",
      "orientação a objetos java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Uma classe define campos, métodos e construtores; objetos são instâncias com estado próprio. Membros static pertencem à classe. Encapsulamento protege invariantes por uma interface controlada.",
    "practice": "Modele jogador, inventário e mundo como componentes com responsabilidades claras. Não concentre todos os dados em variáveis globais.",
    "example": "class Player { private int hp=100; int hp(){return hp;} }",
    "pitfalls": "Classes não substituem arquitetura. Campos static mutáveis compartilhados dificultam testes e isolamento.",
    "exercise": "Crie dois jogadores independentes.",
    "expected": "O estado de um não deve alterar o outro.",
    "related": [
      "encapsulation",
      "constructors",
      "interfaces"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "constructors",
    "title": "Construtores Java",
    "aliases": [
      "construtor java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Construtores inicializam objetos e não têm tipo de retorno. this permite referir a instância atual ou delegar a outro construtor; super inicializa a classe base. O construtor padrão sem argumentos só é fornecido se nenhum construtor for declarado.",
    "practice": "Valide parâmetros na criação e mantenha objetos em estado válido. Use fábricas quando criação envolver escolhas ou recursos.",
    "example": "class Enemy { final int hp; Enemy(int hp){ if(hp<=0)throw new IllegalArgumentException(); this.hp=hp; } }",
    "pitfalls": "Evite chamar métodos sobrescrevíveis durante construção. Não confunda construtor com método comum.",
    "exercise": "Tente criar Enemy(0).",
    "expected": "A construção deve falhar com IllegalArgumentException.",
    "related": [
      "classes",
      "encapsulation",
      "exceptions"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "encapsulation",
    "title": "Encapsulamento Java",
    "aliases": [
      "encapsulamento em java",
      "private java"
    ],
    "level": "básico",
    "category": "Fundamentos",
    "explanation": "Modificadores de acesso controlam visibilidade. private limita acesso direto ao membro; public expõe uma interface. Encapsular significa preservar invariantes, não apenas gerar getters e setters indiscriminadamente.",
    "practice": "Mantenha vida dentro de limites por métodos de dano e cura. Exponha cópias defensivas quando necessário.",
    "example": "class Health { private int hp=100; void damage(int n){ if(n>=0)hp=Math.max(0,hp-n); } }",
    "pitfalls": "Um getter de coleção mutável pode permitir alterações externas. private não é uma fronteira contra código hostil no processo.",
    "exercise": "Teste dano negativo e dano superior à vida.",
    "expected": "Dano negativo não muda hp; dano excessivo resulta em zero.",
    "related": [
      "classes",
      "methods",
      "records"
    ],
    "reference": "https://dev.java/learn/language/"
  },
  {
    "id": "inheritance",
    "title": "Herança Java",
    "aliases": [
      "herança em java",
      "extends java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Herança permite que uma classe estenda outra e reutilize ou especialize comportamento. Java permite uma classe base direta e múltiplas interfaces. Sobrescrita respeita o contrato do método; composição pode ser mais flexível.",
    "practice": "Prefira compor movimento, vida e inventário em entidades quando as capacidades variam. Use herança para relações estáveis de substituição.",
    "example": "class Actor { void update(){} } class Bot extends Actor { @Override void update(){} }",
    "pitfalls": "Não use herança apenas para copiar código. Construtores não são herdados.",
    "exercise": "Identifique o método sobrescrito.",
    "expected": "Bot.update sobrescreve Actor.update.",
    "related": [
      "interfaces",
      "polymorphism",
      "classes"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "interfaces",
    "title": "Interfaces Java",
    "aliases": [
      "interface java",
      "implements java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Interfaces definem contratos que classes podem implementar. Métodos abstratos especificam operações e métodos default fornecem comportamento quando permitido. A interface não determina a representação interna do objeto.",
    "practice": "Defina contratos de entrada e áudio para substituir implementações durante testes.",
    "example": "interface Input { boolean pressed(int key); }",
    "pitfalls": "Campos de interface são constantes estáticas finais. Uma interface não torna toda implementação automaticamente correta.",
    "exercise": "Crie uma implementação de Input que sempre retorna false.",
    "expected": "Ela deve implementar pressed com assinatura compatível.",
    "related": [
      "polymorphism",
      "inheritance",
      "lambdas"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "polymorphism",
    "title": "Polimorfismo Java",
    "aliases": [
      "polimorfismo em java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Polimorfismo permite tratar implementações diferentes por um tipo comum. Chamadas virtuais selecionam a implementação aplicável ao objeto em execução. Sobrecarga é resolvida principalmente pelo tipo conhecido na compilação.",
    "practice": "Use uma interface de entidade atualizável e mantenha lista de implementações diferentes. Teste contratos comuns.",
    "example": "interface Update { void tick(); } class NPC implements Update { public void tick(){} }",
    "pitfalls": "Casting sem verificação pode lançar ClassCastException. Métodos static não têm despacho virtual de instância.",
    "exercise": "Explique por que NPC pode ser usado como Update.",
    "expected": "NPC implementa o contrato Update.",
    "related": [
      "interfaces",
      "inheritance",
      "collections"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "enums",
    "title": "Enums Java",
    "aliases": [
      "enum java",
      "enumeração java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Enum define um conjunto finito de constantes nomeadas. Cada constante é uma instância do tipo enum, que pode ter métodos e campos. É útil para estados discretos e decisões exaustivas.",
    "practice": "Modele MENU, PLAYING, PAUSED e GAME_OVER, com transições explícitas.",
    "example": "enum State { MENU, PLAYING, PAUSED, GAME_OVER }",
    "pitfalls": "Não persista ordinal como identificador estável, pois reordenar constantes altera valores. Enum não valida transições por si só.",
    "exercise": "Represente o estado de pausa.",
    "expected": "State.PAUSED.",
    "related": [
      "control",
      "game-loop",
      "records"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "records",
    "title": "Records Java",
    "aliases": [
      "record java",
      "records java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Records são classes voltadas a agregados de dados com componentes declarados e métodos gerados, como acessores e equals. Seus componentes são finais, mas objetos referenciados podem continuar mutáveis.",
    "practice": "Use records para coordenadas, eventos e resultados de testes; valide no construtor compacto quando necessário.",
    "example": "record Point(int x,int y) {}",
    "pitfalls": "Imutabilidade é rasa se um componente referencia coleção ou array mutável. Records não são adequados para todo objeto de jogo.",
    "exercise": "Compare new Point(2,3).equals(new Point(2,3)).",
    "expected": "true.",
    "related": [
      "encapsulation",
      "types",
      "collections"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "exceptions",
    "title": "Exceções Java",
    "aliases": [
      "exception java",
      "try catch java",
      "tratamento de erros java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Exceções sinalizam falhas. Checked exceptions exigem tratamento ou declaração conforme o caso; subclasses de RuntimeException são unchecked. finally é usado para limpeza e try-with-resources fecha recursos AutoCloseable.",
    "practice": "Separe erro de entrada, falha de arquivo e erro de programação. Preserve causa e contexto nos logs; mostre mensagem compreensível ao jogador.",
    "example": "try { Integer.parseInt(\"x\"); } catch(NumberFormatException e){ System.out.println(\"Inválido\"); }",
    "pitfalls": "Não esconda todo erro com catch vazio. Não capture indiscriminadamente Error para tentar continuar.",
    "exercise": "Qual exceção o exemplo trata?",
    "expected": "NumberFormatException.",
    "related": [
      "files",
      "diagnostics",
      "constructors"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "generics",
    "title": "Generics Java",
    "aliases": [
      "generics",
      "genéricos java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Generics parametrizam tipos para garantir relações entre valores na compilação. List<String> restringe elementos a strings; curingas representam limites de tipos. A implementação normalmente usa apagamento de tipos.",
    "practice": "Use coleções tipadas para itens e eventos; evite tipos raw e conversões não verificadas.",
    "example": "java.util.List<String> names=new java.util.ArrayList<>(); names.add(\"Mapa\");",
    "pitfalls": "List<Integer> não é subtipo de List<Number>. Não instancie diretamente um parâmetro T com new T().",
    "exercise": "Tente inserir um int em names.",
    "expected": "O compilador deve rejeitar a inserção de Integer.",
    "related": [
      "collections",
      "interfaces",
      "lambdas"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "collections",
    "title": "Collections Java",
    "aliases": [
      "collections",
      "coleções java",
      "arraylist java",
      "hashmap java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "List mantém sequência, Set representa elementos únicos e Map associa chaves a valores. ArrayList oferece acesso indexado eficiente; HashMap usa hashing e depende de equals e hashCode coerentes. Escolha estruturas conforme padrão de acesso.",
    "practice": "Use Map para entidades por ID e List para ordem de atualização. Remova entidades em fase segura, fora da iteração quando necessário.",
    "example": "var items=new java.util.HashMap<String,Integer>(); items.merge(\"gold\",5,Integer::sum);",
    "pitfalls": "Não presuma ordem de HashMap. Alterar chave mutável pode impedir recuperação. Coleções comuns não são thread-safe.",
    "exercise": "Qual o valor de gold após merge adicional de 2?",
    "expected": "7.",
    "related": [
      "generics",
      "equality",
      "concurrency"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "equality",
    "title": "Equals e hashCode Java",
    "aliases": [
      "equals java",
      "hashcode java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "equals define igualdade lógica conforme contrato do tipo. Objetos iguais devem ter o mesmo hashCode, embora hashes iguais possam pertencer a objetos diferentes. A identidade de referência é independente da igualdade lógica.",
    "practice": "Use IDs estáveis ou records para chaves de mapas. Teste reflexividade, simetria, transitividade e consistência do contrato.",
    "example": "record ItemId(int value) {}",
    "pitfalls": "Não mude campos usados em hashCode enquanto o objeto estiver em HashMap. Sobrescrever equals sem hashCode compatível quebra buscas.",
    "exercise": "Compare dois ItemId(7) usados como chaves.",
    "expected": "São iguais e devem ter o mesmo hashCode.",
    "related": [
      "collections",
      "records",
      "operators"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "lambdas",
    "title": "Lambdas Java",
    "aliases": [
      "lambda java",
      "expressões lambda java"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Expressões lambda implementam uma interface funcional, com um método abstrato relevante. Podem capturar variáveis locais final ou efetivamente final. Referências de método são uma forma compacta de descrever certas chamadas.",
    "practice": "Use callbacks para comandos e filtros; mantenha efeitos e responsabilidades claros. Teste o comportamento da função isoladamente.",
    "example": "java.util.function.IntUnaryOperator doubleIt=n->n*2;",
    "pitfalls": "Capturar objetos mantém referências vivas. Lambda não transforma execução síncrona em paralela.",
    "exercise": "Calcule doubleIt.applyAsInt(4).",
    "expected": "8.",
    "related": [
      "interfaces",
      "streams",
      "methods"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "streams",
    "title": "Streams Java",
    "aliases": [
      "stream java",
      "stream api"
    ],
    "level": "intermediário",
    "category": "Orientação a objetos e dados",
    "explanation": "Stream representa processamento de elementos com operações intermediárias e terminais. map transforma, filter seleciona e reduce agrega. Operações intermediárias são geralmente preguiçosas; um stream não pode ser reutilizado após consumo.",
    "practice": "Use streams para relatórios e filtros claros. Em loops críticos de renderização, compare alocações e custo com laços simples.",
    "example": "long n=java.util.List.of(1,2,3).stream().filter(x->x>1).count();",
    "pitfalls": "parallelStream não garante velocidade e pode causar problemas com estado compartilhado. Evite efeitos colaterais em operações intermediárias.",
    "exercise": "Qual o valor de n?",
    "expected": "2.",
    "related": [
      "lambdas",
      "collections",
      "profiling-java"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "jdk",
    "title": "JDK e JRE",
    "aliases": [
      "jdk",
      "jre",
      "java development kit"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "JDK reúne ferramentas de desenvolvimento, compilação e execução; a JVM executa bytecode e o runtime fornece bibliotecas. Distribuições modernas podem fornecer imagens de runtime específicas em vez de um JRE separado. A versão de compilação precisa ser compatível com o destino.",
    "practice": "Fixe uma versão de JDK suportada pelas dependências, como 21 para este currículo. Registre java -version e javac -version no build.",
    "example": "java -version\njavac -version",
    "pitfalls": "Ter java disponível não garante javac disponível. Não confunda arquitetura do JDK com arquitetura do sistema.",
    "exercise": "Verifique quais ferramentas são necessárias para compilar.",
    "expected": "JDK e suas ferramentas, não apenas runtime.",
    "related": [
      "jvm",
      "javac",
      "jlink"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/"
  },
  {
    "id": "jvm",
    "title": "JVM",
    "aliases": [
      "jvm",
      "java virtual machine"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "A JVM define execução de classes e bytecode, gerenciamento de memória, carregamento e verificação de classes. Implementações como HotSpot podem interpretar e compilar código quente durante execução. O mesmo bytecode pode rodar em runtimes compatíveis, mas dependências nativas continuam específicas da plataforma.",
    "practice": "Separe tempo de aquecimento de desempenho estável. Confira versão de classe, arquitetura, bibliotecas e opções de memória.",
    "example": "java -Xmx512m -jar game.jar",
    "pitfalls": "Xmx limita o heap Java, não o consumo total do processo ou VRAM. Não garanta desempenho só pela versão da JVM.",
    "exercise": "Explique por que um jogo com DLL depende do sistema.",
    "expected": "Bibliotecas nativas precisam corresponder à plataforma e arquitetura.",
    "related": [
      "bytecode",
      "gc-java",
      "native-java"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/"
  },
  {
    "id": "bytecode",
    "title": "Bytecode Java",
    "aliases": [
      "bytecode java",
      "arquivos class"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "Bytecode é um formato de instruções e metadados de classes utilizado pela JVM. O compilador javac traduz fontes para arquivos .class; o verificador verifica propriedades estruturais. javap permite inspecionar instruções, assinaturas e atributos.",
    "practice": "Compile um método pequeno e compare a saída de javap com o fonte. Preserve a versão de destino e não trate bytecode como assembly x64.",
    "example": "javac Main.java\njavap -c Main",
    "pitfalls": "O bytecode não é código de máquina nativo nem garante correção funcional. Uma versão de classe nova pode não rodar em runtime antigo.",
    "exercise": "Inspecione um método que soma dois ints.",
    "expected": "Identifique operações de carregamento, soma e retorno.",
    "related": [
      "javac",
      "jvm",
      "jar"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/"
  },
  {
    "id": "javac",
    "title": "Compilador javac",
    "aliases": [
      "javac",
      "compilar java",
      "compilação java"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "javac analisa tipos, sintaxe e dependências e produz classes. --release seleciona linguagem e APIs públicas da versão de destino suportada. Classpath e module path localizam dependências de formas distintas.",
    "practice": "Compile fontes em pasta separada e registre código de saída e diagnósticos. Não execute automaticamente um projeto desconhecido. No site estático, um runner externo é necessário.",
    "example": "javac --release 21 -d out src/Main.java\njava -cp out Main",
    "pitfalls": "Compilação bem-sucedida não garante execução. A classe pública deve corresponder ao arquivo e pacotes devem ter layout coerente.",
    "exercise": "Introduza um erro de tipo e compile novamente.",
    "expected": "O compilador deve falhar e identificar a localização.",
    "related": [
      "jdk",
      "classpath",
      "diagnostics"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html"
  },
  {
    "id": "classpath",
    "title": "Classpath e módulos Java",
    "aliases": [
      "classpath",
      "module path",
      "jpms",
      "module-info.java"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "Classpath localiza classes e recursos em diretórios e JARs. JPMS organiza módulos nomeados e dependências declaradas, com exports e requires. Configuração modular pode permitir imagens de runtime menores, mas bibliotecas legadas podem exigir adaptação.",
    "practice": "Escolha uma estratégia coerente para projeto e dependências. Inspecione erros de ClassNotFoundException e NoClassDefFoundError considerando o runtime efetivo.",
    "example": "java -cp out Main\n// Em módulo: module game { requires java.desktop; }",
    "pitfalls": "Separador de classpath varia entre Windows e Unix. Não misture caminhos sem verificar conflitos de módulos.",
    "exercise": "Identifique qual módulo contém AWT e Swing.",
    "expected": "java.desktop.",
    "related": [
      "jar",
      "javac",
      "jlink"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/"
  },
  {
    "id": "jar",
    "title": "Empacotamento JAR",
    "aliases": [
      "jar",
      "arquivo jar",
      "jar executável"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "JAR reúne classes e recursos em arquivo ZIP estruturado. Um manifesto com Main-Class permite iniciar com java -jar. Dependências podem precisar ser empacotadas ou distribuídas junto ao aplicativo. JAR não é EXE Windows.",
    "practice": "Organize assets como recursos e inclua a classe principal correta. Teste o JAR fora da IDE e em pasta diferente.",
    "example": "jar --create --file game.jar --main-class Main -C out .\njava -jar game.jar",
    "pitfalls": "java -jar usa o manifesto e não resolve automaticamente dependências ausentes. Um fat JAR pode ter conflitos de recursos.",
    "exercise": "Abra o JAR em ambiente com runtime compatível.",
    "expected": "O ponto de entrada deve funcionar sem depender do diretório da IDE.",
    "related": [
      "javac",
      "classpath",
      "jpackage"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/"
  },
  {
    "id": "maven",
    "title": "Maven",
    "aliases": [
      "maven",
      "pom.xml"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "Maven descreve projeto, dependências, plugins e ciclo de build em pom.xml. Fases como test e package executam etapas associadas. Repositórios resolvem dependências transitivas; versões e plugins influenciam reprodutibilidade.",
    "practice": "Use layout src/main/java e src/test/java. Fixe versões e examine dependências antes de rodar builds externos.",
    "example": "mvn test\nmvn package",
    "pitfalls": "Plugins e scripts podem executar código. Não rode projetos não confiáveis com segredos ou acesso irrestrito ao computador.",
    "exercise": "Identifique diferença entre test e package.",
    "expected": "test executa testes; package também produz o artefato conforme configuração.",
    "related": [
      "junit",
      "jar",
      "build-ci"
    ],
    "reference": "https://maven.apache.org/guides/getting-started/"
  },
  {
    "id": "gradle",
    "title": "Gradle Java",
    "aliases": [
      "gradle",
      "gradle wrapper",
      "build.gradle"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "Gradle organiza tarefas e dependências em um grafo de build. O Wrapper fixa a distribuição Gradle usada pelo projeto. Toolchains selecionam versões de Java; plugins configuram compilação e testes. Builds libGDX podem ter subprojetos de plataforma.",
    "practice": "Fixe versão compatível do Wrapper e dependências, registre logs e use configuração controlada. No Windows, use gradlew.bat.",
    "example": "gradlew.bat test\n gradlew.bat build",
    "pitfalls": "Build scripts são código executável. Wrapper não torna projeto confiável. Não aceite sucesso apenas por existir uma pasta build.",
    "exercise": "Verifique a tarefa de teste e o artefato gerado.",
    "expected": "Código de saída zero e relatório de testes; artefato deve corresponder à revisão.",
    "related": [
      "libgdx",
      "junit",
      "build-ci"
    ],
    "reference": "https://docs.gradle.org/current/userguide/userguide.html"
  },
  {
    "id": "junit",
    "title": "JUnit",
    "aliases": [
      "junit",
      "teste java",
      "testes java"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "JUnit permite declarar testes e verificar resultados, exceções e invariantes. Testes de unidade exercitam lógica sem interface; integração verifica componentes reais. Uma suíte deve conter casos normais, limites e regressões.",
    "practice": "Separe simulação do desenho e teste dano, inventário e colisão em headless. Inclua testes de falha de recursos.",
    "example": "@org.junit.jupiter.api.Test void damageTest(){ org.junit.jupiter.api.Assertions.assertEquals(0,Math.max(0,5-10)); }",
    "pitfalls": "Testes simulados não validam drivers nem janela gráfica. Testes que repetem implementação podem mascarar erros.",
    "exercise": "Crie um teste de dano maior que a vida.",
    "expected": "A vida deve chegar a zero, não ficar negativa.",
    "related": [
      "methods",
      "build-ci",
      "diagnostics"
    ],
    "reference": "https://junit.org/junit5/docs/current/user-guide/"
  },
  {
    "id": "jlink",
    "title": "jlink e runtime personalizado",
    "aliases": [
      "jlink",
      "runtime java",
      "imagem de runtime java"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "jlink monta uma imagem de runtime com módulos selecionados e dependências necessárias. Pode reduzir distribuição em relação ao JDK completo. O conjunto de módulos precisa atender ao aplicativo; carregamento dinâmico e dependências externas exigem verificação.",
    "practice": "Comece com módulos necessários e use ferramentas de análise de dependências. Execute o jogo usando a imagem gerada antes de empacotar.",
    "example": "jlink --add-modules java.base,java.desktop --output runtime",
    "pitfalls": "Imagem criada para uma plataforma não é universal. Análise estática pode não descobrir todos os módulos carregados dinamicamente.",
    "exercise": "Verifique se um programa Swing inicia no runtime.",
    "expected": "java.desktop deve estar presente e a janela deve abrir.",
    "related": [
      "jdk",
      "classpath",
      "jpackage"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/specs/man/jlink.html"
  },
  {
    "id": "jpackage",
    "title": "jpackage e executável Windows",
    "aliases": [
      "jpackage",
      "exe",
      "msi",
      "jogo em exe",
      "executável windows",
      "gerar exe",
      "java exe",
      "converter jar em exe",
      "compilar exe"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "jpackage cria distribuições de aplicativos Java com runtime incluído. No Windows, app-image gera diretório com launcher executável; exe e msi geram instaladores, não um único jogo nativo autônomo. O processo deve rodar na plataforma de destino, com JDK e pré-requisitos de empacotamento compatíveis.",
    "practice": "Compile e teste o JAR primeiro. Coloque apenas artefatos de distribuição em input. Gere app-image, teste abertura em Windows sem Java instalado e depois gere instalador. Publique hashes e relatório.",
    "example": "jpackage --type app-image --name Game --input dist --main-jar game.jar\njpackage --type exe --name Game --input dist --main-jar game.jar",
    "pitfalls": "EXE não significa conversão do bytecode em código nativo. Instalador pode precisar de WiX compatível; assinar e testar são etapas separadas. O Jarvis ainda não executa estes comandos.",
    "exercise": "Diferencie app-image e exe do jpackage.",
    "expected": "App-image é diretório portátil com runtime; exe é instalador Windows.",
    "related": [
      "jar",
      "jlink",
      "build-ci"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/jpackage/packaging-overview.html"
  },
  {
    "id": "build-ci",
    "title": "Build Java no GitHub Actions",
    "aliases": [
      "github actions java",
      "ci java",
      "build windows",
      "pipeline java"
    ],
    "level": "avançado",
    "category": "JVM, ferramentas e distribuição",
    "explanation": "Um workflow CI pode instalar JDK, compilar, testar e armazenar artefatos. Para jpackage Windows, escolha runner Windows e arquitetura compatível. Permissões, dependências, versão e revisão devem ser controladas; logs e código de saída são evidências distintas de um build aprovado.",
    "practice": "Use workflow manual com inputs validados, permissões mínimas e artefatos temporários. Separe build de publicação e nunca coloque tokens de escrita no navegador.",
    "example": "# Etapas: checkout -> setup JDK -> testes -> JAR -> app-image -> smoke -> upload",
    "pitfalls": "Builds podem executar código não confiável. Um artefato disponível não prova que instala ou roda. Limites e custos de runner dependem da conta.",
    "exercise": "Defina critérios para liberar um EXE.",
    "expected": "Compilação, testes, smoke Windows, hash e revisão do artefato.",
    "related": [
      "jpackage",
      "gradle",
      "junit"
    ],
    "reference": "https://docs.github.com/en/actions"
  },
  {
    "id": "java2d",
    "title": "Java2D",
    "aliases": [
      "java2d",
      "java 2d",
      "awt gráficos"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Java2D oferece desenho de formas, imagens, fontes e transformações por Graphics2D. É parte do módulo java.desktop e pode servir a jogos 2D simples. A qualidade de aceleração depende do ambiente; não equivale a engine 3D.",
    "practice": "Separe atualização e desenho, reutilize imagens e descarte contextos gráficos próprios. Use BufferStrategy para renderização ativa quando adequado.",
    "example": "// Dentro de paintComponent(Graphics g)\n g.setColor(java.awt.Color.GREEN); g.fillRect(10,10,32,32);",
    "pitfalls": "Não carregue imagens a cada quadro. Não retenha Graphics recebido após o desenho.",
    "exercise": "Desenhe um quadrado e mova sua posição com o estado do jogador.",
    "expected": "O desenho deve refletir a posição sem alterar a simulação.",
    "related": [
      "swing",
      "game-loop",
      "assets"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/java/awt/Graphics2D.html"
  },
  {
    "id": "swing",
    "title": "Swing e thread de eventos",
    "aliases": [
      "swing",
      "jframe",
      "edt java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Swing cria interfaces desktop e processa eventos na Event Dispatch Thread. Componentes devem ser manipulados nessa thread conforme seu contrato. Trabalho demorado bloqueia eventos e pintura; tarefas de fundo precisam publicar resultados de forma segura.",
    "practice": "Crie a janela na EDT, separe lógica de jogo e coordene acesso a estado compartilhado. Use um Timer para protótipo leve, sem tarefas longas no callback.",
    "example": "javax.swing.SwingUtilities.invokeLater(()->{ var f=new javax.swing.JFrame(\"Game\"); f.setDefaultCloseOperation(3); f.setSize(640,360); f.setVisible(true); });",
    "pitfalls": "sleep ou loops longos na EDT congelam a interface. Janelas exigem ambiente gráfico; headless não valida visual.",
    "exercise": "Abra e feche a janela de exemplo.",
    "expected": "A janela deve responder e o processo terminar ao fechar.",
    "related": [
      "java2d",
      "threads",
      "game-loop"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/package-summary.html"
  },
  {
    "id": "game-loop",
    "title": "Game loop Java",
    "aliases": [
      "game loop java",
      "loop de jogo java",
      "timestep java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Um game loop coordena entrada, atualização e renderização. Passo fixo facilita simulação repetível; acumular tempo e interpolar desenho permite separar taxa visual da física. Limite subpassos após pausas e escolha política de excesso de tempo.",
    "practice": "Use System.nanoTime para medir intervalos e limite trabalho por quadro. Teste simulação determinística sem janela.",
    "example": "double dt=1.0/60; while(acc>=dt && steps<5){ update(dt); acc-=dt; steps++; }",
    "pitfalls": "O trecho exige acumulador e steps inicializados por quadro. Não associe velocidade do jogador diretamente ao FPS.",
    "exercise": "Compare deslocamento por dez segundos em duas taxas de render.",
    "expected": "A simulação deve avançar aproximadamente igual se não descartar tempo.",
    "related": [
      "java2d",
      "collision",
      "profiling-java"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "input",
    "title": "Entrada de jogos Java",
    "aliases": [
      "input java",
      "teclado java",
      "controle java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Entrada pode ser representada por estado de teclas e eventos de pressão e soltura. Movimento contínuo usa estado; ações únicas usam transições. Em libGDX, polling e InputProcessor atendem padrões diferentes.",
    "practice": "Mapeie ações para teclas, limpe estado ao perder foco e evite repetição automática para ações únicas. Teste teclado e controle separadamente.",
    "example": "// libGDX\nboolean moving=Gdx.input.isKeyPressed(Input.Keys.W);",
    "pitfalls": "APIs de entrada dependem da janela e da thread. Controles podem exigir extensão ou backend adicional.",
    "exercise": "Pressione, solte e perca o foco durante movimento.",
    "expected": "O jogador não deve continuar andando com tecla presa.",
    "related": [
      "game-loop",
      "libgdx",
      "scenes"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "collision",
    "title": "Colisões em Java",
    "aliases": [
      "colisão java",
      "aabb java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "AABB testa sobreposição de caixas alinhadas aos eixos. Broad phase limita pares candidatos; narrow phase usa testes de contato adequados. Passos discretos podem perder objetos rápidos; testes varridos ou CCD podem ser necessários.",
    "practice": "Use colisores simples separados do visual e teste bordas, cantos e velocidades. Indexe obstáculos estáticos em grade quando volume justificar.",
    "example": "boolean hit = ax < bx+bw && ax+aw > bx && ay < by+bh && ay+ah > by;",
    "pitfalls": "O teste usa desigualdade estrita, então caixas apenas encostadas não contam como sobrepostas. Não resolve a penetração sozinho.",
    "exercise": "Teste duas caixas que se tocam na borda.",
    "expected": "Com desigualdade estrita, hit é false.",
    "related": [
      "game-loop",
      "arrays",
      "physics-java"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "libgdx",
    "title": "libGDX",
    "aliases": [
      "libgdx",
      "lib gdx"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "libGDX é um framework de jogos Java que abstrai gráficos, entrada, áudio e arquivos em diferentes backends. ApplicationListener define ciclo de vida; Game e Screen organizam telas. Projetos desktop costumam usar backend LWJGL3 e Gradle.",
    "practice": "Comece por um projeto desktop gerado com versões fixadas. Separe core da plataforma e mantenha assets em localização configurada. Teste tarefas de build e distribuição.",
    "example": "// Em ApplicationListener\npublic void render(){ /* atualizar e desenhar */ }\n// Desktop: gradlew.bat lwjgl3:dist",
    "pitfalls": "Framework não cria jogo automaticamente. Dependências nativas, driver e assets precisam ser testados no alvo. A tarefa depende da estrutura do projeto.",
    "exercise": "Identifique as responsabilidades do core e do launcher desktop.",
    "expected": "Core contém lógica compartilhada; launcher configura o backend.",
    "related": [
      "lwjgl",
      "scenes",
      "gradle"
    ],
    "reference": "https://libgdx.com/wiki/deployment/deploying-your-application"
  },
  {
    "id": "lwjgl",
    "title": "LWJGL e OpenGL Java",
    "aliases": [
      "lwjgl",
      "lwjgl3",
      "opengl java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "LWJGL oferece bindings Java para APIs nativas de baixo nível, incluindo OpenGL e GLFW. Aplicações precisam criar contexto gráfico, carregar funções, manter thread correta e liberar recursos. libGDX pode usar LWJGL como backend sem exigir que todo jogo manipule OpenGL diretamente.",
    "practice": "Para começar, prefira libGDX; use LWJGL direto se precisar controlar renderer. Fixe dependências nativas por plataforma e teste contexto.",
    "example": "// Após criar contexto OpenGL válido\norg.lwjgl.opengl.GL11.glClear(org.lwjgl.opengl.GL11.GL_COLOR_BUFFER_BIT);",
    "pitfalls": "Bindings não são uma engine completa. Chamar OpenGL sem contexto ou na thread errada pode falhar.",
    "exercise": "Liste etapas mínimas para primeiro quadro.",
    "expected": "Criar janela/contexto, carregar funções, limpar, apresentar e processar eventos.",
    "related": [
      "libgdx",
      "native-java",
      "render3d"
    ],
    "reference": "https://www.lwjgl.org/"
  },
  {
    "id": "scenes",
    "title": "Cenas e telas Java",
    "aliases": [
      "screens libgdx",
      "cenas java",
      "screen libgdx"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Game e Screen em libGDX permitem separar menu, gameplay e resultados. Ciclo de vida inclui show, render, resize, hide e dispose. Transição deve definir propriedade dos recursos e preservar estado quando apropriado.",
    "practice": "Centralize navegação e carregamento; não recrie texturas compartilhadas a cada troca. Teste redimensionamento e retorno ao menu.",
    "example": "// Em uma classe Game\nsetScreen(new MenuScreen(this));",
    "pitfalls": "Trocar Screen não implica descarte automático de todos os recursos anteriores. Defina explicitamente quando chamar dispose.",
    "exercise": "Passe menu -> jogo -> menu três vezes.",
    "expected": "Sem crescimento contínuo de recursos ou controles duplicados.",
    "related": [
      "libgdx",
      "assets",
      "input"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "sprites",
    "title": "SpriteBatch e renderização 2D",
    "aliases": [
      "spritebatch",
      "sprites java",
      "spritebatch libgdx"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "SpriteBatch agrupa desenho de sprites com estados compatíveis. Trocas de textura, shader ou estado podem provocar flush. Câmera e viewport relacionam coordenadas de mundo e tela.",
    "practice": "Use atlas para sprites compatíveis e agrupe desenho por textura quando ordem permitir. Faça begin/end uma vez por conjunto de desenho coerente.",
    "example": "batch.begin(); batch.draw(texture,x,y); batch.end();",
    "pitfalls": "Não descarte textura enquanto batch depende dela. Não reorganize transparências sem preservar ordem visual.",
    "exercise": "Compare sprites de uma textura e de muitas texturas.",
    "expected": "Meça flushes e tempo de quadro na mesma cena.",
    "related": [
      "assets",
      "libgdx",
      "profiling-java"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "assets",
    "title": "Assets e recursos Java",
    "aliases": [
      "assets libgdx",
      "assetmanager",
      "recursos java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "AssetManager carrega e gerencia dependências de recursos em libGDX. Texturas, sons, mapas e modelos podem compartilhar recursos e exigir descarte. Recursos em JAR não são necessariamente arquivos comuns acessíveis por caminho do sistema.",
    "practice": "Carregue por fases, mantenha caminhos relativos ao projeto e descarte apenas recursos sem usuários. Use classe de recursos ou API Files da engine conforme backend.",
    "example": "// libGDX: manager.load(\"player.png\",Texture.class);\n// manager.update() durante tela de carregamento",
    "pitfalls": "Não presuma caminho absoluto da IDE no pacote. Compressão de disco não garante economia de VRAM.",
    "exercise": "Empacote um sprite e abra o jogo fora do diretório fonte.",
    "expected": "O asset deve ser carregado pelo caminho distribuído.",
    "related": [
      "sprites",
      "files",
      "jar"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "audio",
    "title": "Áudio de jogos Java",
    "aliases": [
      "áudio java",
      "audio libgdx",
      "sound music libgdx"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Áudio de jogos separa efeitos curtos e música longa. libGDX oferece Sound e Music, com propriedades e custos diferentes. Recursos podem consumir memória e exigir descarte; dispositivos e formatos variam entre backends.",
    "practice": "Carregue efeitos reutilizados uma vez, controle volume e pausa, limite vozes simultâneas. Teste falha de dispositivo sem impedir gameplay.",
    "example": "// libGDX, após carregar Sound:\n sound.play(0.5f);",
    "pitfalls": "Não crie um novo Sound por disparo. Nem toda plataforma suporta os mesmos formatos ou número de vozes.",
    "exercise": "Teste efeitos repetidos e pausa do jogo.",
    "expected": "Sem acúmulo indevido de recursos; volume e pausa respeitados.",
    "related": [
      "assets",
      "scenes",
      "libgdx"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "render3d",
    "title": "Renderização 3D Java",
    "aliases": [
      "3d java",
      "modelbatch",
      "libgdx 3d"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Renderização 3D usa câmera, transformações, materiais, profundidade e iluminação. libGDX oferece Model, ModelInstance e ModelBatch. LOD, culling e compartilhamento de recursos ajudam a limitar custo, mas exigem medição.",
    "practice": "Comece com uma cena simples e reutilize geometria e materiais. Limite sombras e pós-processamento em perfil fraco. Meça chamadas e tempos no hardware.",
    "example": "modelBatch.begin(camera); modelBatch.render(instance,environment); modelBatch.end();",
    "pitfalls": "ModelInstance não implica instancing GPU automático. ModelBatch exige recursos e câmera válidos; não descarte Model enquanto há instâncias em uso.",
    "exercise": "Renderize várias instâncias de um modelo e compare custos.",
    "expected": "Reporte desempenho e qualidade sem presumir ganho automático.",
    "related": [
      "lwjgl",
      "assets",
      "profiling-java"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "physics-java",
    "title": "Física Java e Box2D",
    "aliases": [
      "box2d java",
      "box2d libgdx",
      "física java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Box2D é um motor de física 2D disponível em integração libGDX. Corpos, fixtures e contatos descrevem simulação; passo fixo e unidades coerentes importam. Física 2D não resolve automaticamente movimento 3D.",
    "practice": "Defina escala mundo/pixels, atualize em passo fixo e separe representação visual de corpo. Processe criação e remoção de corpos em momentos permitidos.",
    "example": "// Exemplo de passo do Box2D\nworld.step(1f/60f,6,2);",
    "pitfalls": "O número de iterações é uma escolha que exige testes. Alterar mundo durante callbacks bloqueados pode falhar. Box2D usa recursos nativos.",
    "exercise": "Teste queda e contato de corpo em plataforma.",
    "expected": "O corpo deve permanecer dentro de tolerância física definida.",
    "related": [
      "collision",
      "game-loop",
      "native-java"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "save",
    "title": "Salvamentos Java",
    "aliases": [
      "save java",
      "salvamento java",
      "save game java"
    ],
    "level": "avançado",
    "category": "Desenvolvimento de jogos Java",
    "explanation": "Salvamento transforma estado em formato persistente versionado. Campos devem ser validados e migrações preservar dados antigos. Escrita em temporário seguida de substituição pode reduzir risco de arquivo incompleto; atomicidade depende do sistema.",
    "practice": "Armazene dados em pasta de usuário apropriada, não junto ao executável instalado. Limite tamanho, valide versão e mantenha backup ao migrar.",
    "example": "// Escrever representação já validada\njava.nio.file.Files.writeString(temp,json,java.nio.charset.StandardCharsets.UTF_8);",
    "pitfalls": "Não use desserialização de objetos não confiáveis como formato de save. Não suponha que mover arquivo sempre é atômico.",
    "exercise": "Simule save truncado e versão antiga.",
    "expected": "Recuse estado inválido sem sobrescrever backup válido.",
    "related": [
      "files",
      "exceptions",
      "scenes"
    ],
    "reference": "https://libgdx.com/wiki/"
  },
  {
    "id": "files",
    "title": "Arquivos e recursos Java",
    "aliases": [
      "nio java",
      "files java",
      "arquivos java",
      "path java"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "java.nio.file oferece Path e Files para operações de arquivo. Recursos do classpath podem estar dentro de JAR e requerer stream. Caminhos externos precisam ser validados e confinados ao escopo permitido.",
    "practice": "Use UTF-8 explícito, try-with-resources para streams e limites de leitura. Valide caminhos após normalização e considere links simbólicos.",
    "example": "String text=java.nio.file.Files.readString(path,java.nio.charset.StandardCharsets.UTF_8);",
    "pitfalls": "Não aceite caminho arbitrário de ZIP ou usuário para escrita. Normalização textual sozinha não impede fuga por symlink.",
    "exercise": "Explique por que assets no JAR não são necessariamente arquivos locais.",
    "expected": "Podem ser entradas de arquivo compactado acessíveis por stream.",
    "related": [
      "exceptions",
      "save",
      "assets"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "threads",
    "title": "Threads Java",
    "aliases": [
      "thread java",
      "threads java",
      "executorservice"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "Thread representa fluxo de execução. ExecutorService gerencia submissão de tarefas; resultados podem ser obtidos por Future. Compartilhamento de estado requer sincronização adequada e ciclo de vida do executor.",
    "practice": "Carregue dados não gráficos em tarefas de fundo e transfira resultados para thread de renderização conforme contrato da engine. Cancele tarefas obsoletas.",
    "example": "var pool=java.util.concurrent.Executors.newSingleThreadExecutor(); var f=pool.submit(()->42); pool.shutdown();",
    "pitfalls": "Não bloqueie thread gráfica esperando trabalho longo. Interrupção é cooperativa. Feche executores para permitir término.",
    "exercise": "Qual resultado f.get pode produzir?",
    "expected": "42 após conclusão, sujeito a tratamento de exceções.",
    "related": [
      "concurrency",
      "swing",
      "assets"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "concurrency",
    "title": "Concorrência e memória Java",
    "aliases": [
      "concorrência java",
      "synchronized java",
      "volatile java"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "O modelo de memória Java define visibilidade e ordenação entre threads. synchronized oferece exclusão mútua e relações de happens-before; volatile oferece visibilidade para acessos ao campo, não atomicidade de operações compostas. Estruturas concorrentes têm contratos específicos.",
    "practice": "Prefira passagem de mensagens e estado imutável. Use AtomicInteger para contadores concorrentes quando apropriado e teste encerramento.",
    "example": "var count=new java.util.concurrent.atomic.AtomicInteger(); count.incrementAndGet();",
    "pitfalls": "volatile int não torna count++ atômico. Deadlocks podem resultar de ordens de aquisição incompatíveis.",
    "exercise": "Compare incremento comum e AtomicInteger em múltiplas threads.",
    "expected": "O contador atômico preserva incrementos; o comum pode perder atualizações.",
    "related": [
      "threads",
      "collections",
      "diagnostics"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "gc-java",
    "title": "Heap e garbage collector Java",
    "aliases": [
      "gc java",
      "garbage collector java",
      "heap java",
      "memória java"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "A JVM gerencia objetos no heap e coleta os que se tornam inalcançáveis conforme seu coletor. Memória nativa, pilhas, buffers e VRAM ficam fora de parte dessas métricas. Alocações frequentes podem aumentar pressão e pausas, mas devem ser medidas.",
    "practice": "Evite alocações desnecessárias em loops quentes; reutilize buffers quando justificável. Descarte recursos gráficos nativos conforme contrato. Use perfil de alocação.",
    "example": "java -Xlog:gc -jar game.jar",
    "pitfalls": "System.gc não garante coleta imediata. Pool sem limite pode reter memória. Heap baixo não significa uso total baixo.",
    "exercise": "Repita entrada e saída de uma cena e observe memória.",
    "expected": "Após estabilização, investigue crescimento contínuo e recursos não liberados.",
    "related": [
      "jvm",
      "profiling-java",
      "assets"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "profiling-java",
    "title": "Profiling e JFR Java",
    "aliases": [
      "jfr",
      "java flight recorder",
      "profiling java",
      "desempenho java"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "Java Flight Recorder registra eventos como CPU, alocações, GC e threads. Profiler identifica áreas de custo; benchmark compara resultados sob condições controladas. Aquecimento JIT e coleta podem afetar medidas.",
    "practice": "Fixe hardware, resolução, cena e duração; compare frame time mediano e P95 com memória e métricas do profiler. Investigue CPU e GPU separadamente.",
    "example": "java -XX:StartFlightRecording=filename=game.jfr,duration=30s -jar game.jar",
    "pitfalls": "JFR não mede sozinho todo trabalho GPU. Instrumentação pode alterar resultados. Não declare 30 FPS estáveis sem teste real.",
    "exercise": "Compare duas versões na mesma rota.",
    "expected": "Registre mediana, P95, memória, revisão e qualidade visual.",
    "related": [
      "gc-java",
      "game-loop",
      "build-ci"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html"
  },
  {
    "id": "native-java",
    "title": "JNI e bibliotecas nativas Java",
    "aliases": [
      "jni",
      "dll java",
      "biblioteca nativa java",
      "java native"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "JNI permite interação entre Java e código nativo. Bibliotecas .dll, .so e .dylib dependem de plataforma, arquitetura e dependências do sistema. Fronteiras nativas exigem cuidado com memória e erros; bindings podem simplificar parte da integração.",
    "practice": "Use bibliotecas confiáveis e empacote variantes adequadas. Verifique arquitetura e origem antes de carregar. Teste em ambiente separado.",
    "example": "// Somente biblioteca conhecida e autorizada:\nSystem.loadLibrary(\"game_native\");",
    "pitfalls": "JNI pode causar crash fora da proteção de exceções Java. Não carregue DLL arbitrária nem suponha compatibilidade x86/x64/ARM.",
    "exercise": "Diagnostique UnsatisfiedLinkError em build x64.",
    "expected": "Confira nome, arquitetura, caminho e dependências nativas.",
    "related": [
      "lwjgl",
      "jvm",
      "diagnostics"
    ],
    "reference": "https://dev.java/learn/"
  },
  {
    "id": "diagnostics",
    "title": "Diagnóstico de compilação Java",
    "aliases": [
      "erro java",
      "erros de compilação java",
      "diagnóstico java",
      "javac erro"
    ],
    "level": "avançado",
    "category": "Desempenho, diagnóstico e integração",
    "explanation": "Erros de compilação são distintos de falhas de carregamento, exceções e crashes nativos. O primeiro diagnóstico relevante pode causar erros em cascata. Logs precisam de versão, comando, arquivo, linha, código de saída e contexto.",
    "practice": "Reproduza a falha com comando mínimo e aplique correção pequena. Rode testes anteriores e registre resultados. Não execute sugestões textuais automaticamente.",
    "example": "// Exemplo de erro: int n = \"texto\";\n// Correção depende do objetivo: converter valor ou mudar tipo.",
    "pitfalls": "Não corrija removendo validação ou capturando toda exceção. Não invente resultado de build sem logs reais.",
    "exercise": "Classifique cannot find symbol e ClassNotFoundException.",
    "expected": "O primeiro é diagnóstico de compilação; o segundo ocorre em carregamento durante execução.",
    "related": [
      "javac",
      "exceptions",
      "build-ci"
    ],
    "reference": "https://dev.java/learn/"
  }
];
