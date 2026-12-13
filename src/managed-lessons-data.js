export const MANAGED_LESSONS=[
  {
    "id": "java-patterns",
    "title": "Pattern matching Java 21",
    "aliases": [
      "pattern matching java",
      "switch patterns java"
    ],
    "level": "avançado",
    "explanation": "Java 21 permite padrões de tipo em switch e record patterns. Uma expressão switch pode produzir valor e precisa cobrir as possibilidades exigidas pelo compilador. Padrões ajudam a representar eventos e comandos tipados.",
    "practice": "Modele eventos de jogo com interface selada e records. Teste cada variante, sem recorrer a casts inseguros.",
    "example": "class Main { sealed interface E permits Hit,Heal {} record Hit(int n) implements E {} record Heal(int n) implements E {} static int delta(E e){return switch(e){case Hit(int n)->-n;case Heal(int n)->n;};} public static void main(String[] args){if(delta(new Hit(3))!=-3||delta(new Heal(4))!=4)throw new AssertionError();} }",
    "pitfalls": "Padrões não dispensam tratamento de null quando permitido. O exemplo exige JDK 21.",
    "exercise": "Acrescente evento de pausa sem mudança de vida.",
    "expected": "O switch deve cobrir a nova variante.",
    "related": [
      "java-virtual",
      "java-interop",
      "java-nio"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/language/pattern-matching-switch.html",
    "testLanguage": "java"
  },
  {
    "id": "java-virtual",
    "title": "Virtual threads Java",
    "aliases": [
      "virtual threads",
      "threads virtuais java",
      "project loom"
    ],
    "level": "avançado",
    "explanation": "Virtual threads permitem muitas tarefas concorrentes bloqueantes com menor custo de thread que threads de plataforma em cenários adequados. São agendadas pela JVM; não aumentam automaticamente capacidade de CPU. Recursos externos continuam limitados.",
    "practice": "Use para tarefas de I/O independentes, com limites de conexões. Mantenha simulação e renderização coordenadas em suas threads.",
    "example": "class Main { public static void main(String[] a)throws Exception{try(var e=java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()){if(e.submit(()->42).get()!=42)throw new AssertionError();}} }",
    "pitfalls": "Não crie trabalho CPU ilimitado. Thread virtual não torna coleções seguras nem elimina deadlocks.",
    "exercise": "Execute duas tarefas independentes.",
    "expected": "Ambas completam e executor encerra.",
    "related": [
      "java-patterns",
      "java-nio",
      "java-interop"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html",
    "testLanguage": "java"
  },
  {
    "id": "java-nio",
    "title": "ByteBuffer e buffers NIO Java",
    "aliases": [
      "bytebuffer",
      "nio buffers java",
      "bytebuffer java"
    ],
    "level": "avançado",
    "explanation": "ByteBuffer possui capacidade, posição, limite e ordem de bytes. put avança posição; flip prepara leitura do conteúdo escrito; get lê a partir da posição. Buffers diretos podem interagir com APIs nativas, mas sua alocação e memória exigem medição.",
    "practice": "Use buffers reutilizados para dados binários e comunicação com renderers. Defina ByteOrder explicitamente, valide limites e evite alocação por quadro.",
    "example": "class Main {public static void main(String[] a){var b=java.nio.ByteBuffer.allocate(4).order(java.nio.ByteOrder.LITTLE_ENDIAN);b.putInt(42);b.flip();if(b.remaining()!=4||b.getInt()!=42)throw new AssertionError();}}",
    "pitfalls": "flip não apaga conteúdo. Não leia além do limite. Buffer direto não equivale a VRAM.",
    "exercise": "Grave e leia inteiro 42.",
    "expected": "Posição avança; valor recuperado é 42.",
    "related": [
      "java-patterns",
      "java-virtual",
      "java-interop"
    ],
    "reference": "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html",
    "testLanguage": "java"
  },
  {
    "id": "java-interop",
    "title": "Interoperação Java e Kotlin JVM",
    "aliases": [
      "interop java kotlin",
      "java kotlin interoperabilidade"
    ],
    "level": "intermediário",
    "explanation": "Kotlin/JVM produz bytecode interoperável com Java. Tipos de plataforma vindos de Java podem não informar nulabilidade precisa; anotações, assinaturas e exceções influenciam contratos. Compatibilidade binária exige versão e dependências coerentes.",
    "practice": "Compartilhe lógica Java por API pequena e exponha dados claros ao Kotlin. Teste chamadas dos dois lados e documente nulabilidade.",
    "example": "class Main {static String nameOrDefault(String name){return name==null?\"Player\":name;}public static void main(String[] a){if(!nameOrDefault(null).equals(\"Player\"))throw new AssertionError();}}",
    "pitfalls": "O exemplo testa contrato Java, não chamada cruzada. Kotlin/Native não executa todo bytecode JVM. Não presuma equivalência de bibliotecas.",
    "exercise": "Defina contrato para nome opcional.",
    "expected": "API devolve nome padrão quando entrada é nula.",
    "related": [
      "kotlin-null",
      "java-nio",
      "kotlin-build"
    ],
    "reference": "https://kotlinlang.org/docs/java-interop.html",
    "testLanguage": "java"
  },
  {
    "id": "kotlin-null",
    "title": "Kotlin e segurança de nulabilidade",
    "aliases": [
      "kotlin",
      "null safety kotlin",
      "nulabilidade kotlin"
    ],
    "level": "básico",
    "explanation": "Kotlin distingue tipos não nulos de tipos anuláveis como String?. Safe call ?. e operador Elvis ?: tratam ausência explicitamente. O compilador impede muitos acessos inseguros, mas !! pode causar exceção e interoperabilidade Java pode introduzir tipos de plataforma.",
    "practice": "Modele campos opcionais de saves e missões com ?. e valide dados externos na fronteira.",
    "example": "fun main(){val name:String?=null;check((name?.length?:0)==0);check((\"NPC\".length)==3)}",
    "pitfalls": "Não use !! só para satisfazer compilador. Valor padrão pode ocultar falha quando ausência precisa ser informada.",
    "exercise": "Leia comprimento de nome ausente.",
    "expected": "Zero com fallback explícito.",
    "related": [
      "kotlin-data",
      "kotlin-sealed",
      "java-interop"
    ],
    "reference": "https://kotlinlang.org/docs/null-safety.html",
    "testLanguage": "kotlin"
  },
  {
    "id": "kotlin-data",
    "title": "Data classes Kotlin",
    "aliases": [
      "data class kotlin",
      "data classes kotlin"
    ],
    "level": "intermediário",
    "explanation": "Data classes geram equals, hashCode, toString, componentN e copy para propriedades do construtor primário. copy é cópia rasa; referências mutáveis podem continuar compartilhadas. val impede reatribuição, não garante imutabilidade profunda.",
    "practice": "Use valores pequenos para posição e configuração de jogo. Para inventários, cuide da propriedade de coleções e teste independência de cópia.",
    "example": "data class Position(val x:Int,val y:Int)\nfun main(){val a=Position(2,3);val b=a.copy(x=5);check(a.x==2&&b==Position(5,3))}",
    "pitfalls": "Não use data class como sinônimo de objeto imutável. Propriedades fora do construtor não participam dos métodos gerados.",
    "exercise": "Copie posição alterando somente x.",
    "expected": "Original permanece (2,3).",
    "related": [
      "kotlin-null",
      "kotlin-sealed",
      "kotlin-collections"
    ],
    "reference": "https://kotlinlang.org/docs/data-classes.html",
    "testLanguage": "kotlin"
  },
  {
    "id": "kotlin-sealed",
    "title": "Sealed classes e when Kotlin",
    "aliases": [
      "sealed class kotlin",
      "when kotlin",
      "sealed interface kotlin"
    ],
    "level": "intermediário",
    "explanation": "Tipos selados restringem conjunto de subtipos diretos conforme regras de módulo e pacote. when pode ser exaustivo para hierarquias conhecidas, evitando estados não tratados. Variantes podem carregar dados específicos.",
    "practice": "Modele estados menu, partida e fim; use when para decidir atualização. Teste cada estado.",
    "example": "sealed interface State {data object Menu:State;data class Playing(val hp:Int):State;data object Done:State}\nfun value(s:State)=when(s){State.Menu->0;is State.Playing->s.hp;State.Done->0}\nfun main(){check(value(State.Playing(7))==7)}",
    "pitfalls": "Não esconda novas variantes com else desnecessário. Hierarquia selada não valida transições por si só.",
    "exercise": "Adicione estado Paused.",
    "expected": "when deve ser revisado.",
    "related": [
      "kotlin-data",
      "kotlin-null",
      "kotlin-coroutines"
    ],
    "reference": "https://kotlinlang.org/docs/sealed-classes.html",
    "testLanguage": "kotlin"
  },
  {
    "id": "kotlin-collections",
    "title": "Coleções e sequences Kotlin",
    "aliases": [
      "collections kotlin",
      "sequence kotlin",
      "coleções kotlin"
    ],
    "level": "intermediário",
    "explanation": "List, Set e Map têm interfaces de leitura e variantes mutáveis. Sequences processam operações intermediárias de forma preguiçosa, podendo evitar listas temporárias. A escolha depende do tamanho e operações; leitura não implica imutabilidade de armazenamento compartilhado.",
    "practice": "Use listas para entidades, mapas para IDs e sequence em filtros quando medição indicar benefício. Teste resultados e alocações.",
    "example": "fun main(){val xs=listOf(1,2,3,4);check(xs.asSequence().filter{it>2}.sum()==7);check(xs.size==4)}",
    "pitfalls": "Sequences não são sempre mais rápidas. Não altere coleção durante iteração sem contrato adequado.",
    "exercise": "Filtre valores acima de dois.",
    "expected": "Soma sete.",
    "related": [
      "kotlin-data",
      "kotlin-null",
      "kotlin-extensions"
    ],
    "reference": "https://kotlinlang.org/docs/sequences.html",
    "testLanguage": "kotlin"
  },
  {
    "id": "kotlin-extensions",
    "title": "Extensões e funções de ordem superior Kotlin",
    "aliases": [
      "extension functions kotlin",
      "extensões kotlin",
      "lambda kotlin"
    ],
    "level": "intermediário",
    "explanation": "Funções de extensão acrescentam sintaxe de chamada sem modificar a classe original. Resolução é estática conforme tipo declarado. Lambdas podem ser passadas a funções para parametrizar comportamento. inline pode evitar certos custos, mas depende do contexto.",
    "practice": "Use extensão para operações matemáticas bem delimitadas e lambdas para regras de seleção. Não esconda efeitos colaterais em utilitários.",
    "example": "fun Int.clampHp()=coerceIn(0,100)\nfun main(){check((-3).clampHp()==0);check(listOf(1,2).map{it*2}==listOf(2,4))}",
    "pitfalls": "Extensão não substitui membro existente e não possui acesso privilegiado a campos privados.",
    "exercise": "Limite vida 130.",
    "expected": "Resultado 100.",
    "related": [
      "kotlin-collections",
      "kotlin-data",
      "kotlin-coroutines"
    ],
    "reference": "https://kotlinlang.org/docs/extensions.html",
    "testLanguage": "kotlin"
  },
  {
    "id": "kotlin-coroutines",
    "title": "Coroutines e concorrência Kotlin",
    "aliases": [
      "coroutines kotlin",
      "corrotinas kotlin",
      "suspend kotlin"
    ],
    "level": "avançado",
    "explanation": "suspend permite suspensão sem bloquear obrigatoriamente a thread. A biblioteca kotlinx.coroutines fornece escopos, dispatchers, cancelamento e concorrência estruturada. Uma função suspend não cria coroutine nem muda thread automaticamente.",
    "practice": "Use escopo ligado ao ciclo de vida de tela e faça cancelamento cooperativo. Não bloqueie dispatcher de interface. O exemplo usa apenas suporte básico da linguagem.",
    "example": "suspend fun loadScore():Int=42\nfun main(){val f:suspend ()->Int=::loadScore;check(f!=null)}",
    "pitfalls": "O exemplo declara função suspensa, mas não executa coroutine. runBlocking ou launch exigem biblioteca/runtime apropriado; não introduza dependência sem fixar versão.",
    "exercise": "Explique diferença entre suspend e execução paralela.",
    "expected": "Suspensão é mecanismo de continuidade; paralelismo depende de execução.",
    "related": [
      "kotlin-sealed",
      "kotlin-build",
      "kotlin-extensions"
    ],
    "reference": "https://kotlinlang.org/docs/coroutines-guide.html",
    "testLanguage": "kotlin"
  },
  {
    "id": "kotlin-build",
    "title": "Kotlin Multiplatform, Android e Gradle",
    "aliases": [
      "kotlin multiplatform",
      "kmp",
      "android kotlin",
      "kotlin native"
    ],
    "level": "avançado",
    "explanation": "Kotlin possui alvos JVM, Native, JS e outros. Multiplatform permite compartilhar lógica e separar implementações específicas. Android usa SDK, plugin Gradle e configuração de empacotamento; APK não é EXE. Um projeto desktop JVM não é automaticamente aplicativo Android.",
    "practice": "Separe core de plataforma e fixe versões de Kotlin, Gradle, SDK e plugins. Teste por alvo, assinatura e permissões. Use Android Studio ou CI configurado.",
    "example": "# Exemplo de tarefas em um projeto Android configurado:\n./gradlew test\n./gradlew assembleDebug",
    "pitfalls": "Comandos pressupõem projeto Android válido. Nenhum APK ou binário Kotlin/Native é gerado por este currículo.",
    "exercise": "Identifique o que precisa mudar ao portar desktop para Android.",
    "expected": "Entrada, interface, ciclo de vida, assets e empacotamento.",
    "related": [
      "kotlin-coroutines",
      "java-interop",
      "kotlin-null"
    ],
    "reference": "https://kotlinlang.org/docs/multiplatform.html",
    "testLanguage": "text"
  },
  {
    "id": "cs-null",
    "title": "C# e tipos anuláveis",
    "aliases": [
      "nullable c#",
      "null safety c#",
      "nullable reference types"
    ],
    "level": "intermediário",
    "explanation": "C# possui nullable value types como int? e análise de referências anuláveis quando habilitada. O compilador emite avisos em muitos caminhos potencialmente nulos; ?. e ?? permitem tratar ausência. Anotações não são validação completa em runtime.",
    "practice": "Ative nullable no projeto, valide entradas externas e modele ausência explícita em dados de jogo.",
    "example": "string? name=null; int size=name?.Length??0; if(size!=0)throw new Exception();",
    "pitfalls": "O operador ! suprime aviso, não torna o valor não nulo. Não esconda falhas com fallback inadequado.",
    "exercise": "Leia comprimento de nome ausente.",
    "expected": "Zero com fallback.",
    "related": [
      "cs-records",
      "cs-linq",
      "cs-errors"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/csharp/nullable-references",
    "testLanguage": "cs"
  },
  {
    "id": "cs-records",
    "title": "Records e semântica de valor C#",
    "aliases": [
      "record c#",
      "records c#",
      "struct c#"
    ],
    "level": "intermediário",
    "explanation": "struct é tipo de valor; class é tipo de referência. Records oferecem igualdade por valor conforme componentes e podem ser classes ou structs. Cópia de referências internas continua rasa. Semântica de valor não implica armazenamento sempre na stack.",
    "practice": "Use structs pequenos para coordenadas e records para dados de configuração. Evite cópias grandes e valide igualdade de componentes.",
    "example": "var a=(X:2,Y:3); var b=a; b.X=5; if(a.X!=2||b.X!=5)throw new Exception();",
    "pitfalls": "O exemplo usa value tuple, não declara record. Struct que contém referência pode compartilhar objeto mutável. Evite presumir layout binário.",
    "exercise": "Copie uma posição de valor e altere a cópia.",
    "expected": "Original não muda.",
    "related": [
      "cs-null",
      "cs-span",
      "cs-linq"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record",
    "testLanguage": "cs"
  },
  {
    "id": "cs-linq",
    "title": "LINQ e coleções C#",
    "aliases": [
      "linq",
      "linq c#",
      "coleções c#"
    ],
    "level": "intermediário",
    "explanation": "LINQ permite consultar sequências com Where, Select e agregações. Muitas operações IEnumerable têm execução adiada; enumerar novamente pode repetir trabalho e observar dados diferentes. ToList materializa resultados.",
    "practice": "Use LINQ para consultas legíveis e ferramentas de edição. Em loops críticos, meça alocações e compare laços simples.",
    "example": "int[] xs={1,2,3,4}; int total=xs.Where(x=>x>2).Sum(); if(total!=7)throw new Exception();",
    "pitfalls": "Não presuma custo constante ou ausência de alocação. IQueryable pode traduzir expressões para outro provedor.",
    "exercise": "Some valores maiores que dois.",
    "expected": "Sete.",
    "related": [
      "cs-records",
      "cs-span",
      "cs-async"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/csharp/linq/",
    "testLanguage": "cs"
  },
  {
    "id": "cs-async",
    "title": "Async, await e Task C#",
    "aliases": [
      "async c#",
      "await c#",
      "task c#"
    ],
    "level": "avançado",
    "explanation": "Métodos async retornam normalmente Task ou Task<T>. await suspende continuação quando tarefa não terminou, sem obrigar a bloquear a thread. Contexto de sincronização e scheduler podem influenciar continuação. Cancelamento é cooperativo via CancellationToken.",
    "practice": "Faça I/O fora do loop de renderização, propague cancelamento e exceções. Nunca bloqueie UI esperando tarefa que depende da própria UI.",
    "example": "async Task<int> Load(){await Task.Yield();return 42;} int n=Load().GetAwaiter().GetResult();if(n!=42)throw new Exception();",
    "pitfalls": "O bloqueio do exemplo é apenas harness de console. Não use async void exceto padrões de eventos apropriados; async não implica paralelismo.",
    "exercise": "Retorne 42 de tarefa e observe resultado.",
    "expected": "Task completa com 42.",
    "related": [
      "cs-errors",
      "cs-linq",
      "cs-runtime"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/",
    "testLanguage": "cs"
  },
  {
    "id": "cs-span",
    "title": "Span e buffers .NET",
    "aliases": [
      "span c#",
      "span .net",
      "memory c#"
    ],
    "level": "avançado",
    "explanation": "Span<T> é vista de memória contígua com comprimento, sem propriedade do armazenamento. É ref struct com restrições de uso para evitar referências inválidas. Memory<T> atende cenários que exigem armazenar a vista além de certos escopos.",
    "practice": "Use Span para parsing e buffers temporários, respeite vida útil e limites. Teste antes de otimizar alocações.",
    "example": "Span<int> values=stackalloc int[]{1,2,3}; values[1]=7;if(values[1]!=7||values.Length!=3)throw new Exception();",
    "pitfalls": "Não aloque buffers grandes ou repetidos na stack sem limite. Span não pode escapar livremente; não suponha ganho de desempenho.",
    "exercise": "Altere o segundo elemento.",
    "expected": "Valor sete, tamanho três.",
    "related": [
      "cs-records",
      "cs-runtime",
      "cs-errors"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/api/system.span-1",
    "testLanguage": "cs"
  },
  {
    "id": "cs-errors",
    "title": "Exceções e IDisposable C#",
    "aliases": [
      "idisposable",
      "using c#",
      "exceções c#"
    ],
    "level": "intermediário",
    "explanation": "using garante descarte de recurso IDisposable ao sair do escopo, inclusive por exceção. GC gerencia objetos alcançáveis, mas não substitui descarte determinístico de arquivos e recursos nativos. try/catch trata falhas adequadas ao contexto.",
    "practice": "Use using para streams e recursos nativos; preserve causa e não ignore falhas. Evite recriar objetos gráficos em cada frame.",
    "example": "using var stream=new System.IO.MemoryStream();stream.WriteByte(42);stream.Position=0;if(stream.ReadByte()!=42)throw new Exception();",
    "pitfalls": "Dispose não implica liberar todo heap imediatamente. Não acesse recurso descartado. Não use catch vazio.",
    "exercise": "Grave e recupere um byte.",
    "expected": "Valor 42 e recurso descartado ao fim.",
    "related": [
      "cs-null",
      "cs-async",
      "cs-runtime"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/using",
    "testLanguage": "cs"
  },
  {
    "id": "cs-runtime",
    "title": ".NET, JIT e Native AOT",
    "aliases": [
      "native aot",
      "dotnet publish",
      ".net aot",
      "runtime dotnet"
    ],
    "level": "avançado",
    "explanation": ".NET normalmente usa IL e JIT; publicação self-contained inclui runtime. Native AOT compila para código nativo antes da execução, com restrições de reflexão e carregamento dinâmico. Single-file e AOT são conceitos distintos; dependências nativas e plataforma ainda importam.",
    "practice": "Escolha modo por aplicação, teste tamanho, inicialização e recursos. Para Windows, fixe RID e SDK compatíveis; verifique limitações de bibliotecas.",
    "example": "dotnet publish -c Release -r win-x64 --self-contained true\n# Native AOT requer suporte e configuração própria.",
    "pitfalls": "Comando pressupõe projeto válido. Não significa que todo projeto Godot pode ser AOT. Não há EXE C# validado neste CP.",
    "exercise": "Diferencie self-contained e Native AOT.",
    "expected": "Runtime incluído não implica compilação nativa antecipada.",
    "related": [
      "cs-span",
      "cs-async",
      "cs-godot"
    ],
    "reference": "https://learn.microsoft.com/en-us/dotnet/core/deploying/native-aot/",
    "testLanguage": "text"
  },
  {
    "id": "cs-godot",
    "title": "Arquitetura C# em Godot",
    "aliases": [
      "godot c# avançado",
      "cenas godot c#",
      "godot signals c#"
    ],
    "level": "avançado",
    "explanation": "Godot organiza nós, cenas e recursos. Scripts C# na edição .NET usam callbacks de ciclo de vida, sinais e APIs específicas da versão. Física usa passo próprio; renderização e entrada têm responsabilidades distintas. Recursos devem respeitar propriedade e ciclo de vida.",
    "practice": "Crie cena mínima e ações de entrada, separe lógica pura em classe C#, teste com SDK e export templates compatíveis.",
    "example": "// Ilustrativo dentro de Node C#:\npublic override void _PhysicsProcess(double delta) { /* atualizar física */ }",
    "pitfalls": "O exemplo necessita engine e classe base. Não foi compilado contra Godot. Suporte de exportação depende da versão e destino.",
    "exercise": "Teste entrada, colisão e troca de cena.",
    "expected": "Comportamento reproduzível e recursos liberados.",
    "related": [
      "cs-runtime",
      "cs-records",
      "cs-errors"
    ],
    "reference": "https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/",
    "testLanguage": "text"
  },
  {
    "id": "swift-types",
    "title": "Swift e tipos de valor",
    "aliases": [
      "swift",
      "struct swift",
      "tipos swift"
    ],
    "level": "básico",
    "explanation": "Swift é linguagem compilada com inferência de tipos, structs, classes e enums. Structs têm semântica de valor; classes possuem identidade de referência. Coleções podem usar copy-on-write para reduzir cópias físicas até mutação. let impede reatribuição conforme tipo e contexto.",
    "practice": "Modele posições como structs e serviços compartilhados como classes quando identidade importar. Teste cópias e invariantes.",
    "example": "struct Position {var x:Int;var y:Int}\nlet a=Position(x:2,y:3)\nvar b=a;b.x=5\nprecondition(a.x==2 && b.x==5)",
    "pitfalls": "Semântica de valor não garante stack ou ausência de referências internas. Não presuma cópia física imediata.",
    "exercise": "Copie posição e altere x.",
    "expected": "Original permanece 2.",
    "related": [
      "swift-option",
      "swift-protocol",
      "swift-arc"
    ],
    "reference": "https://docs.swift.org/swift-book/LanguageGuide/ClassesAndStructures.html",
    "testLanguage": "swift"
  },
  {
    "id": "swift-option",
    "title": "Optionals e erros Swift",
    "aliases": [
      "optional swift",
      "optionals swift",
      "guard let swift"
    ],
    "level": "intermediário",
    "explanation": "Optional<T> expressa presença ou ausência. if let e guard let desembrulham com segurança; ?? fornece fallback. Funções throws propagam erros por try; do/catch permite tratar. Force unwrap pode causar trap quando nil.",
    "practice": "Valide entradas de save e recursos. Use guard para pré-condições recuperáveis e throws quando precisar preservar causa.",
    "example": "func size(_ name:String?)->Int {guard let n=name else{return 0};return n.count}\nprecondition(size(nil)==0 && size(\"NPC\")==3)",
    "pitfalls": "Não use ! para ignorar ausência. Não converta todos os erros em nil se causa importa.",
    "exercise": "Leia nome ausente.",
    "expected": "Zero com fallback explícito.",
    "related": [
      "swift-types",
      "swift-protocol",
      "swift-concurrency"
    ],
    "reference": "https://docs.swift.org/swift-book/LanguageGuide/TheBasics.html",
    "testLanguage": "swift"
  },
  {
    "id": "swift-protocol",
    "title": "Protocols e generics Swift",
    "aliases": [
      "protocol swift",
      "protocols swift",
      "generics swift"
    ],
    "level": "intermediário",
    "explanation": "Protocols especificam requisitos que tipos adotam. Extensões podem fornecer implementações e genéricos com constraints permitem reutilização. Existenciais any Protocol e tipos opacos some Protocol têm contratos diferentes.",
    "practice": "Modele interfaces de dano e renderização, mantenha dependências pequenas e use generics quando tipos conhecidos.",
    "example": "protocol Damage {func damage()->Int}\nstruct Sword:Damage {func damage()->Int{5}}\nfunc hit<T:Damage>(_ weapon:T)->Int{weapon.damage()}\nprecondition(hit(Sword())==5)",
    "pitfalls": "Não confunda extensão com requisito de despacho. Tipos existenciais e genéricos têm diferenças de representação e restrições.",
    "exercise": "Implemente outra arma.",
    "expected": "hit funciona com novo tipo.",
    "related": [
      "swift-types",
      "swift-option",
      "swift-arc"
    ],
    "reference": "https://docs.swift.org/swift-book/LanguageGuide/Protocols.html",
    "testLanguage": "swift"
  },
  {
    "id": "swift-arc",
    "title": "ARC e referências weak Swift",
    "aliases": [
      "arc swift",
      "weak swift",
      "memória swift"
    ],
    "level": "avançado",
    "explanation": "Automatic Reference Counting controla vida de instâncias de classes por referências fortes. Ciclos fortes podem manter instâncias vivas. weak não mantém objeto vivo e torna-se nil após destruição; unowned tem contrato de vida útil diferente e pode falhar se inválido.",
    "practice": "Use weak para relações de retorno quando proprietário pode desaparecer. Revise capturas de closures e teste liberação de cenas.",
    "example": "final class Actor {}\nvar owner:Actor?=Actor()\nweak var observer=owner\nprecondition(observer != nil)\nowner=nil\nprecondition(observer == nil)",
    "pitfalls": "ARC não coleta ciclos automaticamente. Não use unowned sem garantia de vida útil. Referências não tornam acesso concorrente seguro.",
    "exercise": "Libere último proprietário forte.",
    "expected": "Referência weak passa a nil.",
    "related": [
      "swift-types",
      "swift-concurrency",
      "swift-protocol"
    ],
    "reference": "https://docs.swift.org/swift-book/LanguageGuide/AutomaticReferenceCounting.html",
    "testLanguage": "swift"
  },
  {
    "id": "swift-concurrency",
    "title": "Async, actors e Sendable Swift",
    "aliases": [
      "actors swift",
      "async swift",
      "sendable swift",
      "concorrência swift"
    ],
    "level": "avançado",
    "explanation": "Swift usa async/await, tarefas e actors para estruturar concorrência. Actors isolam estado mutável; chamadas entre domínios podem suspender. Sendable expressa requisitos de transferência segura. Checagens de concorrência dependem do modo de linguagem e contexto.",
    "practice": "Isole cache de recursos em actor e evite bloquear thread de interface. Considere reentrância em pontos de suspensão e teste ordem de operações.",
    "example": "actor Counter {private var n=0;func inc(){n+=1};func value()->Int{n}}\n@main struct Demo {static func main() async {let c=Counter();await c.inc();let n=await c.value();precondition(n==1)}}",
    "pitfalls": "Actor não garante transação indivisível através de await. Não use unchecked Sendable sem contrato. Exemplo usa swiftc -parse-as-library.",
    "exercise": "Incremente contador por chamada ao actor.",
    "expected": "Valor 1 após aguardar chamada.",
    "related": [
      "swift-arc",
      "swift-option",
      "swift-build"
    ],
    "reference": "https://docs.swift.org/swift-book/LanguageGuide/Concurrency.html",
    "testLanguage": "swift-async"
  },
  {
    "id": "swift-build",
    "title": "Swift Package Manager e jogos Apple",
    "aliases": [
      "swift package manager",
      "spritekit",
      "metal swift",
      "swift jogos"
    ],
    "level": "avançado",
    "explanation": "Swift Package Manager organiza targets e dependências com Package.swift. Swift pode compilar lógica em Linux e plataformas Apple, mas frameworks como SpriteKit e Metal exigem SDK e plataforma compatíveis. Assinatura, distribuição e permissões são etapas distintas.",
    "practice": "Separe core portátil de backend Apple. Teste swift test, fixe dependências e valide no dispositivo. Escolha SpriteKit para 2D ou Metal quando controle de GPU for necessário.",
    "example": "swift build\nswift test\n# Comandos para pacote configurado; frameworks Apple exigem SDK próprio.",
    "pitfalls": "Não conclua suporte iOS ou macOS a partir de teste de console Linux. Nenhum app Apple foi exportado neste CP.",
    "exercise": "Liste requisitos de jogo iOS.",
    "expected": "SDK Apple, projeto, backend, assinatura e teste no dispositivo.",
    "related": [
      "swift-types",
      "swift-concurrency",
      "swift-protocol"
    ],
    "reference": "https://www.swift.org/documentation/package-manager/",
    "testLanguage": "text"
  }
];
