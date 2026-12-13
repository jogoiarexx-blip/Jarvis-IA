export const SERVICE_LESSONS=[
  {
    "id": "py-types",
    "title": "Python: tipos, funções e contratos",
    "aliases": [
      "python avançado",
      "tipagem python",
      "type hints python"
    ],
    "level": "intermediário",
    "explanation": "Python tem tipagem dinâmica; anotações de tipo permitem documentação e análise estática, mas não validam automaticamente os valores em execução. Funções recebem referências a objetos e a mutabilidade influencia efeitos observáveis. Separe validação de entradas do cálculo.",
    "practice": "Implemente regras de jogo e utilitários de IA como funções pequenas. Valide dados externos e use testes para fronteiras, em vez de confiar apenas em type hints.",
    "example": "def damage(hp: int, n: int) -> int:\n    if hp < 0 or n < 0: raise ValueError('negative')\n    return max(0, hp-n)\nassert damage(5,8)==0\ntry:\n    damage(5,-1)\nexcept ValueError: pass\nelse: raise AssertionError('invalid')",
    "pitfalls": "Anotação int não força tipo nem faixa. Argumentos padrão mutáveis podem compartilhar estado entre chamadas.",
    "exercise": "Teste vida zero e dano negativo.",
    "expected": "Zero permanece zero; dano negativo é rejeitado.",
    "related": [
      "py-data",
      "py-tests",
      "py-files"
    ],
    "reference": "https://docs.python.org/3/tutorial/controlflow.html",
    "testLanguage": "python"
  },
  {
    "id": "py-data",
    "title": "Coleções e generators Python",
    "aliases": [
      "generators python",
      "geradores python",
      "comprehensions python"
    ],
    "level": "intermediário",
    "explanation": "Listas armazenam sequência mutável, tuplas são sequências imutáveis e dict associa chaves a valores. Generators entregam valores sob demanda e normalmente são consumidos uma vez. Compreensões podem construir coleções inteiras; iteradores permitem processar grandes entradas incrementalmente.",
    "practice": "Use dict para inventário por ID e generator para examinar assets sem carregar lista gigantesca. Limite quantidade processada e preserve ordem quando ela importar.",
    "example": "xs=(n*n for n in range(5) if n%2==0)\nassert list(xs)==[0,4,16]\nassert list(xs)==[]",
    "pitfalls": "Generator consumido não reinicia automaticamente. Tupla pode conter objeto mutável; não confunda imutabilidade rasa e profunda.",
    "exercise": "Filtre números pares de zero a quatro e eleve ao quadrado.",
    "expected": "0,4,16; segunda iteração fica vazia.",
    "related": [
      "py-types",
      "py-files",
      "py-profile"
    ],
    "reference": "https://docs.python.org/3/tutorial/datastructures.html",
    "testLanguage": "python"
  },
  {
    "id": "py-files",
    "title": "Python pathlib, JSON e automação local",
    "aliases": [
      "pathlib",
      "json python",
      "automação python"
    ],
    "level": "intermediário",
    "explanation": "Path abstrai caminhos e permite operações de arquivo. JSON representa dados estruturados, não objetos executáveis. Leitura deve limitar tamanho e validar esquema; paths vindos de terceiros precisam respeitar diretório autorizado, incluindo resolução de links.",
    "practice": "Automatize inventários de assets e relatórios de build com diretórios explícitos. Use encoding UTF-8, escrita temporária e testes em pasta descartável.",
    "example": "from pathlib import Path\nfrom tempfile import TemporaryDirectory\nimport json\nwith TemporaryDirectory() as d:\n    p=Path(d)/'save.json'\n    p.write_text(json.dumps({'version':1,'hp':42}),encoding='utf-8')\n    data=json.loads(p.read_text(encoding='utf-8'))\n    assert data=={'version':1,'hp':42}",
    "pitfalls": "Não execute strings ou deserialize pickle de origem não confiável. A normalização textual não protege contra todos os symlinks.",
    "exercise": "Salve estado e recupere versão e vida.",
    "expected": "Versão 1 e vida 42.",
    "related": [
      "py-data",
      "py-tests",
      "py-env"
    ],
    "reference": "https://docs.python.org/3/library/pathlib.html",
    "testLanguage": "python"
  },
  {
    "id": "py-tests",
    "title": "Testes e validação Python",
    "aliases": [
      "unittest python",
      "pytest python",
      "testes python"
    ],
    "level": "intermediário",
    "explanation": "unittest integra testes à biblioteca padrão. pytest oferece uma alternativa externa. Testes de unidade exercitam funções isoladas; integração verifica componentes reais. Entradas de fronteira e regressões devem ser verificadas sem depender de interface gráfica.",
    "practice": "Teste colisão, dano e parsing com dados pequenos. Use fixtures isoladas, reproduza falha primeiro e não altere o resultado esperado apenas para aprovar código.",
    "example": "import unittest\nclass TestGame(unittest.TestCase):\n    def test_damage(self): self.assertEqual(max(0,3-7),0)\n    def test_invalid(self):\n        with self.assertRaises(ValueError): int('x')\nsuite=unittest.defaultTestLoader.loadTestsFromTestCase(TestGame)\nassert unittest.TextTestRunner().run(suite).wasSuccessful()",
    "pitfalls": "Teste unitário não comprova FPS ou desempenho de GPU. Evite testes que apenas reproduzem o código testado.",
    "exercise": "Inclua dano zero e entrada inválida.",
    "expected": "Casos normais e falhas são verificados.",
    "related": [
      "py-types",
      "py-files",
      "py-gradient"
    ],
    "reference": "https://docs.python.org/3/library/unittest.html",
    "testLanguage": "python"
  },
  {
    "id": "py-env",
    "title": "Ambientes e dependências Python",
    "aliases": [
      "venv",
      "pip python",
      "pyproject.toml",
      "ambiente virtual python"
    ],
    "level": "intermediário",
    "explanation": "venv cria ambiente isolado de pacotes, mas não uma sandbox de segurança. pip instala distribuições e pyproject.toml descreve metadados e configuração de build. Versões e hashes de dependências ajudam reprodutibilidade. Wheels podem depender de plataforma.",
    "practice": "Use ambiente por projeto e dependências revisadas; registre versão do Python e arquitetura. Para distribuir jogos, teste empacotamento com runtime e recursos reais.",
    "example": "python -m venv .venv\n# Ative conforme o sistema e instale somente dependências revisadas.",
    "pitfalls": "Não execute builds de terceiros sem isolamento. PyInstaller pode incluir interpretador e bibliotecas; não torna todo Python nativo.",
    "exercise": "Liste informações para reproduzir ambiente.",
    "expected": "Versão Python, dependências, plataforma e lock/configuração.",
    "related": [
      "py-files",
      "py-profile",
      "py-tests"
    ],
    "reference": "https://docs.python.org/3/library/venv.html",
    "testLanguage": "text"
  },
  {
    "id": "py-gradient",
    "title": "Redes neurais e gradiente em Python",
    "aliases": [
      "gradiente python",
      "rede neural python",
      "treinar rede neural python"
    ],
    "level": "avançado",
    "explanation": "Treinar um modelo significa ajustar parâmetros para reduzir uma função de perda. Para y=w*x, perda (w*x-y)^2 tem derivada 2*x*(w*x-y) em relação a w. Descenso de gradiente usa w menos taxa vezes derivada; taxa muito alta pode causar divergência. Redes multicamadas usam regra da cadeia.",
    "practice": "Comece por modelo escalar verificável, compare gradiente analítico e numérico e separe treino e avaliação. Depois introduza matrizes e bibliotecas de autodiferenciação.",
    "example": "w=0.0;x=2.0;y=6.0\nbefore=(w*x-y)**2\nfor _ in range(80): w-=0.05*2*x*(w*x-y)\nassert abs(w-3)<1e-6\nassert (w*x-y)**2<before",
    "pitfalls": "O exemplo é regressão de um parâmetro, não um LLM nem uma rede profunda. Não implica treinamento da rede do Jarvis.",
    "exercise": "Treine y=3*x com entrada 2 e alvo 6.",
    "expected": "Peso aproxima 3 e perda cai.",
    "related": [
      "py-eval",
      "py-profile",
      "py-tests"
    ],
    "reference": "https://docs.python.org/3/library/math.html",
    "testLanguage": "python"
  },
  {
    "id": "py-eval",
    "title": "Avaliação de modelos e divisão de dados Python",
    "aliases": [
      "dataset python",
      "validação de modelos python",
      "train test split python"
    ],
    "level": "avançado",
    "explanation": "Separe dados de treino, validação e teste para estimar generalização. Vazamento ocorre quando informação do teste influencia treino ou seleção. Métricas dependem da tarefa: acurácia pode ocultar classes raras; erro médio pode esconder extremos. Seeds ajudam repetir divisão, mas não garantem representatividade.",
    "practice": "Faça separação por grupo ou tempo quando exemplos correlacionados exigirem. Calcule métricas por classe e compare baseline, sem usar teste final para escolher hiperparâmetros.",
    "example": "import random\nids=list(range(20));random.Random(42).shuffle(ids)\ntrain=set(ids[:14]);test=set(ids[14:])\nassert not train.intersection(test) and len(train|test)==20\npred=[1,0,1,1];truth=[1,1,1,0]\nassert sum(p==t for p,t in zip(pred,truth))/len(truth)==0.5",
    "pitfalls": "Separação de IDs não evita duplicatas semânticas. Exemplo pequeno é didático e não mede inteligência do Jarvis.",
    "exercise": "Calcule acurácia das quatro previsões.",
    "expected": "0,5; duas corretas.",
    "related": [
      "py-gradient",
      "py-data",
      "r-metrics"
    ],
    "reference": "https://scikit-learn.org/stable/common_pitfalls.html",
    "testLanguage": "python"
  },
  {
    "id": "py-profile",
    "title": "Profiling e concorrência Python",
    "aliases": [
      "cprofile",
      "perfil python",
      "gil python"
    ],
    "level": "avançado",
    "explanation": "cProfile mede chamadas e tempos em execução Python; tracemalloc rastreia certas alocações Python. Em builds tradicionais de CPython, o GIL limita execução simultânea de bytecode em threads, mas I/O e extensões podem liberar o GIL; builds free-threaded têm comportamento diferente. Processos e async atendem problemas distintos.",
    "practice": "Meça o gargalo antes de paralelizar. Separe trabalho CPU de I/O, limite filas e teste versão e build do interpretador.",
    "example": "import cProfile,pstats,io\np=cProfile.Profile();p.enable();assert sum(range(100))==4950;p.disable()\ns=io.StringIO();pstats.Stats(p,stream=s).print_stats()\nassert 'function calls' in s.getvalue()",
    "pitfalls": "Profiler altera o tempo; não use o relatório como benchmark absoluto. Paralelismo tem custo de comunicação e memória.",
    "exercise": "Identifique funções de maior tempo acumulado.",
    "expected": "Use relatório cProfile e compare em cenário fixo.",
    "related": [
      "py-data",
      "py-gradient",
      "go-concurrency"
    ],
    "reference": "https://docs.python.org/3/library/profile.html",
    "testLanguage": "python"
  },
  {
    "id": "go-types",
    "title": "Go: tipos, structs e interfaces",
    "aliases": [
      "go",
      "golang",
      "interfaces go",
      "structs go"
    ],
    "level": "básico",
    "explanation": "Go é compilada, com tipos estáticos, structs, métodos e interfaces satisfeitas implicitamente. Valores e ponteiros têm method sets distintos. Interfaces pequenas facilitam substituição de implementações sem hierarquia de classes.",
    "practice": "Separe lógica de simulação de armazenamento e transporte. Use interfaces no consumidor, teste implementações pequenas e trate valores zero.",
    "example": "package main\nimport \"fmt\"\ntype Weapon interface{Damage() int}\ntype Sword struct{}\nfunc(Sword)Damage()int{return 5}\nfunc main(){var w Weapon=Sword{};if w.Damage()!=5{panic(\"damage\")};fmt.Println(\"ok\")}",
    "pitfalls": "Interface contendo ponteiro nil pode não ser nil. Não copie structs com mutex após uso.",
    "exercise": "Implemente outra arma com Damage.",
    "expected": "Pode ser usada pelo mesmo contrato.",
    "related": [
      "go-errors",
      "go-concurrency",
      "go-json"
    ],
    "reference": "https://go.dev/tour/methods/9",
    "testLanguage": "go"
  },
  {
    "id": "go-errors",
    "title": "Erros, defer e recursos Go",
    "aliases": [
      "errors go",
      "defer go",
      "tratamento de erros go"
    ],
    "level": "intermediário",
    "explanation": "Go usa valores error para falhas recuperáveis; funções podem retornar resultado e erro. errors.Is e errors.As permitem examinar erros encapsulados. defer agenda chamada para retorno da função, com argumentos avaliados no momento da declaração.",
    "practice": "Retorne erro com contexto e %w quando preservação da causa for necessária. Use defer para fechar recursos após confirmar abertura bem-sucedida.",
    "example": "package main\nimport(\"errors\";\"fmt\")\nvar missing=errors.New(\"missing\")\nfunc load()error{return fmt.Errorf(\"asset: %w\",missing)}\nfunc main(){if !errors.Is(load(),missing){panic(\"cause\")}}",
    "pitfalls": "Não ignore error. defer dentro de loop longo pode acumular recursos até retorno. Panic não é tratamento normal de entrada inválida.",
    "exercise": "Preserve causa ao adicionar contexto.",
    "expected": "errors.Is reconhece erro original.",
    "related": [
      "go-types",
      "go-json",
      "go-http"
    ],
    "reference": "https://go.dev/blog/go1.13-errors",
    "testLanguage": "go"
  },
  {
    "id": "go-concurrency",
    "title": "Goroutines, channels e cancelamento Go",
    "aliases": [
      "goroutines",
      "channels go",
      "context go"
    ],
    "level": "avançado",
    "explanation": "Goroutines são tarefas leves agendadas pelo runtime. Channels comunicam valores e podem sincronizar operações; fechamento sinaliza que não haverá mais envios. context propaga cancelamento e prazos, mas tarefas precisam cooperar. Concorrência não implica paralelismo ilimitado.",
    "practice": "Use fila limitada para processamento de assets ou serviços. Defina proprietário do fechamento, trate cancelamento e aguarde encerramento. Rode detector de races em testes quando suportado.",
    "example": "package main\nimport \"context\"\nfunc main(){ctx,cancel:=context.WithCancel(context.Background());done:=make(chan int,1);go func(){<-ctx.Done();done<-42}();cancel();if <-done!=42{panic(\"cancel\")}}",
    "pitfalls": "Não feche channel pelo receptor sem coordenação. Envio bloqueado pode vazar goroutine. Context não interrompe automaticamente toda operação.",
    "exercise": "Cancele tarefa e aguarde confirmação.",
    "expected": "Goroutine sinaliza término.",
    "related": [
      "go-types",
      "go-http",
      "go-build"
    ],
    "reference": "https://go.dev/blog/context",
    "testLanguage": "go"
  },
  {
    "id": "go-json",
    "title": "JSON, slices e validação Go",
    "aliases": [
      "json go",
      "slices go",
      "encoding json go"
    ],
    "level": "intermediário",
    "explanation": "Slice contém referência a array subjacente, comprimento e capacidade; append pode realocar. encoding/json converte campos exportados e tags definem nomes. Decoder pode rejeitar campos desconhecidos; validação de faixa continua responsabilidade do aplicativo.",
    "practice": "Modele mensagens e manifestos com structs. Limite leitura, verifique campos e trate versões de esquema.",
    "example": "package main\nimport \"encoding/json\"\ntype Save struct{HP int `json:\"hp\"`}\nfunc main(){var s Save;if json.Unmarshal([]byte(`{\"hp\":42}`),&s)!=nil||s.HP!=42{panic(\"json\")};v:=[]int{1,2};v=append(v,3);if len(v)!=3{panic(\"slice\")}}",
    "pitfalls": "Decodificação válida não garante dados válidos. Slices podem compartilhar array; não suponha que append preserva independência.",
    "exercise": "Decodifique HP e valide faixa permitida.",
    "expected": "HP 42; entradas inválidas devem ser rejeitadas pelo aplicativo.",
    "related": [
      "go-types",
      "go-errors",
      "go-http"
    ],
    "reference": "https://pkg.go.dev/encoding/json",
    "testLanguage": "go"
  },
  {
    "id": "go-http",
    "title": "Servidores HTTP e testes Go",
    "aliases": [
      "net http go",
      "servidor go",
      "httptest"
    ],
    "level": "avançado",
    "explanation": "net/http oferece servidor e cliente. Handler recebe Request e ResponseWriter; roteamento, limites de corpo, timeouts e autenticação devem ser definidos conforme serviço. httptest permite testar resposta sem abrir porta pública.",
    "practice": "Implemente API de status de build ou catálogo como handler isolado. Valide método e dados; teste códigos de resposta sem expor serviço à rede.",
    "example": "package main\nimport(\"net/http\";\"net/http/httptest\")\nfunc health(w http.ResponseWriter,r *http.Request){if r.Method!=\"GET\"{w.WriteHeader(405);return};w.Write([]byte(\"ok\"))}\nfunc main(){w:=httptest.NewRecorder();health(w,httptest.NewRequest(\"GET\",\"/health\",nil));if w.Code!=200||w.Body.String()!=\"ok\"{panic(\"http\")}}",
    "pitfalls": "Servidor funcional não implica segurança de produção. Não exponha credenciais nem endpoints de execução arbitrária.",
    "exercise": "Teste GET e POST.",
    "expected": "GET 200; POST 405.",
    "related": [
      "go-concurrency",
      "go-errors",
      "go-build"
    ],
    "reference": "https://pkg.go.dev/net/http/httptest",
    "testLanguage": "go"
  },
  {
    "id": "go-build",
    "title": "Go modules e builds multiplataforma",
    "aliases": [
      "go mod",
      "go build",
      "go exe",
      "go cross compile"
    ],
    "level": "avançado",
    "explanation": "go.mod descreve módulo e versões de dependências; go.sum registra checksums. GOOS e GOARCH selecionam destino, e CGO pode exigir compilador e bibliotecas nativas. Um programa Go puro pode produzir executável para outro sistema, mas deve ser testado no destino.",
    "practice": "Use go test, registre versão e revisão, fixe dependências e inspecione artefato. Compile Windows x64 com configuração apropriada; bibliotecas gráficas podem exigir CGO.",
    "example": "# Com projeto e dependências revisados:\ngo test ./...\n# Em shell POSIX, para projeto Go puro:\nGOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -o game.exe .",
    "pitfalls": "Comandos são ilustrativos; não há gerador Go nem EXE Go validado neste CP. Binário de Windows não roda diretamente no Linux ARM.",
    "exercise": "Liste fatores que impedem cross build simples.",
    "expected": "CGO, linker, bibliotecas e APIs específicas.",
    "related": [
      "go-types",
      "go-concurrency",
      "go-http"
    ],
    "reference": "https://go.dev/doc/modules/gomod-ref",
    "testLanguage": "text"
  },
  {
    "id": "ruby-types",
    "title": "Ruby: objetos, classes e módulos",
    "aliases": [
      "ruby",
      "classes ruby",
      "módulos ruby"
    ],
    "level": "básico",
    "explanation": "Ruby usa objetos e tipagem dinâmica. Classes definem métodos e estado; módulos organizam nomes e podem incluir comportamento. Duck typing depende de operações disponíveis, não apenas do nome da classe.",
    "practice": "Modele ferramentas de inventário e scripts de conteúdo com classes pequenas. Valide valores na fronteira e teste contratos de métodos.",
    "example": "module Combat\n  def damage(n); @hp=[0,@hp-n].max; end\nend\nclass Player\n  include Combat\n  attr_reader :hp\n  def initialize; @hp=5; end\nend\np=Player.new;p.damage(9);raise 'hp' unless p.hp==0",
    "pitfalls": "attr_accessor expõe alteração; não use para quebrar invariantes. Ruby não valida tipo de argumentos automaticamente.",
    "exercise": "Aplique dano maior que vida.",
    "expected": "Vida zero.",
    "related": [
      "ruby-blocks",
      "ruby-errors",
      "ruby-files"
    ],
    "reference": "https://www.ruby-lang.org/en/documentation/quickstart/",
    "testLanguage": "ruby"
  },
  {
    "id": "ruby-blocks",
    "title": "Blocks e Enumerable Ruby",
    "aliases": [
      "blocks ruby",
      "enumerable ruby",
      "map ruby"
    ],
    "level": "intermediário",
    "explanation": "Blocks representam código passado a métodos; yield chama o block recebido. Enumerable fornece map, select e reduce a partir de each. Operações comuns materializam arrays; enumeradores lazy adiam trabalho quando apropriado.",
    "practice": "Use filtros para relatórios e inventários de assets. Limite coleções grandes e mantenha blocos sem efeitos inesperados.",
    "example": "xs=[1,2,3,4];raise 'sum' unless xs.select{|x|x>2}.sum==7\nraise 'lazy' unless (1..100).lazy.map{|x|x*x}.take(3).force==[1,4,9]",
    "pitfalls": "Não confunda map e each. Lazy não garante menor custo em toda situação; operações finais podem materializar.",
    "exercise": "Some valores maiores que dois.",
    "expected": "Sete.",
    "related": [
      "ruby-types",
      "ruby-files",
      "ruby-errors"
    ],
    "reference": "https://docs.ruby-lang.org/en/master/Enumerable.html",
    "testLanguage": "ruby"
  },
  {
    "id": "ruby-errors",
    "title": "Exceções e recursos Ruby",
    "aliases": [
      "rescue ruby",
      "ensure ruby",
      "exceções ruby"
    ],
    "level": "intermediário",
    "explanation": "begin/rescue trata exceções e ensure executa limpeza ao sair do bloco, conforme semântica de execução. File.open com block fecha o arquivo ao terminar. Exceções podem carregar informação útil; resgatar tudo indiscriminadamente mascara falhas.",
    "practice": "Use exceções específicas para parsing e operações de arquivo. Preserve contexto e valide falhas em testes isolados.",
    "example": "begin\n  Integer('bad')\n  raise 'unexpected'\nrescue ArgumentError\n  ok=true\nensure\n  cleaned=true\nend\nraise 'failure' unless ok && cleaned",
    "pitfalls": "Não capture Exception genericamente para continuar em qualquer condição. Não use ensure para apagar dados sem contrato.",
    "exercise": "Converta string inválida.",
    "expected": "ArgumentError tratado e limpeza executada.",
    "related": [
      "ruby-types",
      "ruby-files",
      "ruby-blocks"
    ],
    "reference": "https://docs.ruby-lang.org/en/master/syntax/exceptions_rdoc.html",
    "testLanguage": "ruby"
  },
  {
    "id": "ruby-files",
    "title": "Ruby JSON, arquivos e ferramentas de build",
    "aliases": [
      "json ruby",
      "automação ruby",
      "bundler ruby"
    ],
    "level": "intermediário",
    "explanation": "JSON e File permitem processar manifestos e relatórios. Bundler resolve gems com Gemfile e lockfile; versões e plataforma afetam reprodutibilidade. Scripts devem operar somente em caminhos autorizados e preservar erros.",
    "practice": "Use diretório temporário para testes de ferramentas, valide esquema e revise gems antes de instalar. Não execute comandos derivados de texto externo.",
    "example": "require 'json'\nrequire 'tmpdir'\nDir.mktmpdir do |d|\n  p=File.join(d,'report.json');File.write(p,JSON.generate({'ok'=>true}))\n  raise 'json' unless JSON.parse(File.read(p))['ok']==true\nend",
    "pitfalls": "Não confie em dados somente porque são JSON. Não use interpolação de input em shell; este exemplo não executa comandos.",
    "exercise": "Grave relatório e leia novamente.",
    "expected": "Campo ok verdadeiro.",
    "related": [
      "ruby-types",
      "ruby-errors",
      "ruby-blocks"
    ],
    "reference": "https://bundler.io/guides/getting_started.html",
    "testLanguage": "ruby"
  },
  {
    "id": "php-types",
    "title": "PHP: tipos, funções e arrays",
    "aliases": [
      "php",
      "tipagem php",
      "arrays php"
    ],
    "level": "básico",
    "explanation": "PHP oferece tipos escalares e declarações de tipo em funções. strict_types influencia coerção em chamadas de funções tipadas feitas a partir do arquivo. Arrays PHP são mapas ordenados que podem representar listas e associações.",
    "practice": "Implemente regras de servidor com validação explícita. Use comparação estrita quando tipo e valor importam; teste entradas externas.",
    "example": "<?php declare(strict_types=1);\nfunction damage(int $hp,int $n):int {if($hp<0||$n<0)throw new InvalidArgumentException();return max(0,$hp-$n);}\nif(damage(5,8)!==0)throw new RuntimeException('hp');",
    "pitfalls": "strict_types não valida faixa ou conteúdo de requisições. Arrays podem ter chaves de tipos diferentes.",
    "exercise": "Teste dano excessivo.",
    "expected": "Vida zero.",
    "related": [
      "php-json",
      "php-errors",
      "php-db"
    ],
    "reference": "https://www.php.net/manual/en/language.types.declarations.php",
    "testLanguage": "php"
  },
  {
    "id": "php-json",
    "title": "PHP JSON e contratos de API",
    "aliases": [
      "json php",
      "api php",
      "servidor php"
    ],
    "level": "intermediário",
    "explanation": "json_decode pode retornar arrays ou objetos e falhar em texto inválido. JSON_THROW_ON_ERROR transforma falhas em JsonException. Um endpoint precisa validar método, tipo de conteúdo, tamanho e esquema; resposta deve usar status e Content-Type apropriados.",
    "practice": "Modele catálogo de jogos ou status de compilação sem permitir execução arbitrária. Valide valores após decodificar e teste entradas malformadas.",
    "example": "<?php declare(strict_types=1);\n$a=json_decode('{\"hp\":42}',true,512,JSON_THROW_ON_ERROR);\nif(!is_int($a['hp'])||$a['hp']!==42)throw new RuntimeException('json');\ntry{json_decode('{',true,512,JSON_THROW_ON_ERROR);throw new RuntimeException('unexpected');}catch(JsonException $e){}",
    "pitfalls": "JSON válido pode ter campos indevidos. Não devolva stack trace ou segredos ao cliente.",
    "exercise": "Decodifique documento truncado.",
    "expected": "JsonException tratada.",
    "related": [
      "php-types",
      "php-errors",
      "php-db"
    ],
    "reference": "https://www.php.net/manual/en/function.json-decode.php",
    "testLanguage": "php"
  },
  {
    "id": "php-errors",
    "title": "PHP exceções e organização de classes",
    "aliases": [
      "try catch php",
      "classes php",
      "exceções php"
    ],
    "level": "intermediário",
    "explanation": "PHP oferece classes, interfaces, namespaces e exceções. Throwable abrange Error e Exception. finally permite limpeza; erro recuperável deve ser tratado sem expor detalhes internos. Composer gerencia dependências e autoload conforme configuração.",
    "practice": "Separe domínio de transporte e persistência. Teste regra pura sem servidor e converta erros em respostas apropriadas na fronteira.",
    "example": "<?php declare(strict_types=1);\nfinal class Health {public function __construct(private int $hp){if($hp<0)throw new InvalidArgumentException();}public function value():int{return $this->hp;}}\nif((new Health(5))->value()!==5)throw new RuntimeException('value');\ntry{new Health(-1);throw new RuntimeException('unexpected');}catch(InvalidArgumentException $e){}",
    "pitfalls": "Não capture tudo para retornar sucesso. Dependências Composer exigem revisão; não execute código externo por requisição.",
    "exercise": "Crie Health com valor negativo.",
    "expected": "InvalidArgumentException.",
    "related": [
      "php-types",
      "php-json",
      "php-db"
    ],
    "reference": "https://www.php.net/manual/en/language.exceptions.php",
    "testLanguage": "php"
  },
  {
    "id": "php-db",
    "title": "PHP PDO e consultas parametrizadas",
    "aliases": [
      "pdo php",
      "prepared statements php",
      "sql php"
    ],
    "level": "avançado",
    "explanation": "PDO oferece interface para drivers de banco de dados. Prepared statements separam valores de texto SQL quando usados corretamente; nomes de tabelas e colunas não podem ser parametrizados como valores. Transações agrupam alterações conforme suporte do banco.",
    "practice": "Use consultas parametrizadas para perfis, inventários e placares. Valide campos, limite resultados e use privilégios mínimos. Para testes, use banco temporário apropriado.",
    "example": "<?php\n// Ilustrativo: $pdo conectado a banco de teste e tabela existente.\n$stmt=$pdo->prepare('SELECT score FROM players WHERE id = :id');\n$stmt->execute(['id'=>$playerId]);",
    "pitfalls": "Não concatene entradas em SQL. Prepared statement não substitui autorização e validação. O exemplo não conecta a banco nem foi executado.",
    "exercise": "Separe o ID recebido da sintaxe SQL.",
    "expected": "O ID é passado como parâmetro, não concatenado.",
    "related": [
      "php-json",
      "php-types",
      "php-errors"
    ],
    "reference": "https://www.php.net/manual/en/pdo.prepare.php",
    "testLanguage": "text"
  },
  {
    "id": "r-vectors",
    "title": "R: vetores e data frames",
    "aliases": [
      "linguagem r",
      "r programação",
      "data frame r"
    ],
    "level": "básico",
    "explanation": "R trabalha com vetores e operações vetorizadas; data.frame organiza colunas de mesmo número de linhas com tipos possivelmente distintos. Índices começam em 1. NA representa ausência, e muitas operações propagam valores ausentes por padrão.",
    "practice": "Use data frames para logs de FPS, memória e métricas de treino. Registre unidades e trate ausências explicitamente.",
    "example": "d <- data.frame(frame=c(1,2,3), ms=c(16,20,NA_real_))\nstopifnot(nrow(d)==3, mean(d$ms,na.rm=TRUE)==18, is.na(mean(d$ms)))",
    "pitfalls": "Reciclagem de vetores pode causar resultados inesperados. Remover NA sem justificar pode distorcer avaliação.",
    "exercise": "Calcule média dos dois tempos disponíveis.",
    "expected": "18 ms; uma observação ausente.",
    "related": [
      "r-metrics",
      "r-model",
      "r-repro"
    ],
    "reference": "https://cran.r-project.org/doc/manuals/r-release/R-intro.html",
    "testLanguage": "r"
  },
  {
    "id": "r-metrics",
    "title": "Estatística de desempenho em R",
    "aliases": [
      "estatística r",
      "percentil r",
      "benchmark r"
    ],
    "level": "intermediário",
    "explanation": "Média, mediana, quantis e dispersão descrevem distribuições. Frame time em milissegundos permite avaliar latência por quadro; P95 alto pode indicar travamentos. FPS instantâneo é 1000/ms, e a média dos FPS instantâneos não equivale necessariamente a 1000/média do tempo.",
    "practice": "Compare versões com mesma cena, duração e hardware; reporte mediana, P95 e amostras. Identifique método de quantil e não descarte outliers sem regra.",
    "example": "ms <- c(10,10,10,20,50)\nstopifnot(median(ms)==10, mean(ms)==20)\nstopifnot(isTRUE(all.equal(as.numeric(quantile(ms,0.95,type=7)),44)))",
    "pitfalls": "Cinco amostras não demonstram estabilidade. Quantis dependem do método; temperatura e carga influenciam medições.",
    "exercise": "Calcule mediana e média.",
    "expected": "10 ms e 20 ms; P95 tipo 7 = 44 ms.",
    "related": [
      "r-vectors",
      "r-model",
      "r-repro"
    ],
    "reference": "https://stat.ethz.ch/R-manual/R-devel/library/stats/html/quantile.html",
    "testLanguage": "r"
  },
  {
    "id": "r-model",
    "title": "Regressão linear e avaliação em R",
    "aliases": [
      "regressão r",
      "lm r",
      "modelos estatísticos r"
    ],
    "level": "avançado",
    "explanation": "lm ajusta modelos lineares por mínimos quadrados. Coeficientes descrevem relações condicionais ao modelo e dados, não provam causalidade. Resíduos ajudam diagnosticar inadequação; previsão fora da faixa observada pode ser frágil.",
    "practice": "Use regressão simples para estudar relações entre carga e tempo de quadro, com desenho experimental e validação separada. Compare com baseline.",
    "example": "d <- data.frame(x=1:5,y=2+3*(1:5))\nm <- lm(y~x,data=d)\nstopifnot(isTRUE(all.equal(unname(coef(m)),c(2,3))))\nstopifnot(abs(predict(m,newdata=data.frame(x=3))-11)<1e-8)",
    "pitfalls": "Dados sintéticos perfeitos não demonstram capacidade preditiva real. Correlação não implica causalidade.",
    "exercise": "Preveja y quando x=3.",
    "expected": "11 para este modelo sintético.",
    "related": [
      "r-metrics",
      "r-vectors",
      "py-eval"
    ],
    "reference": "https://stat.ethz.ch/R-manual/R-devel/library/stats/html/lm.html",
    "testLanguage": "r"
  },
  {
    "id": "r-repro",
    "title": "R: reprodutibilidade e amostragem",
    "aliases": [
      "set seed r",
      "amostragem r",
      "reprodutibilidade r"
    ],
    "level": "intermediário",
    "explanation": "set.seed define estado de gerador pseudoaleatório para reproduzir operações sob configuração compatível. Resultados também dependem de versão, RNGkind, pacotes e dados. Registre ambiente e critérios de amostragem; não confunda reprodutibilidade com validade estatística.",
    "practice": "Fixe seed para testes, guarde dados originais e registre sessionInfo. Use scripts versionados em vez de mudanças manuais sem registro.",
    "example": "set.seed(42);a <- sample(1:20,5)\nset.seed(42);b <- sample(1:20,5)\nstopifnot(identical(a,b),length(unique(a))==5)",
    "pitfalls": "Seed não garante igualdade entre todas as versões e plataformas. Não selecione seed só para obter resultado favorável.",
    "exercise": "Repita amostra sob mesma configuração.",
    "expected": "Vetores idênticos no mesmo ambiente.",
    "related": [
      "r-metrics",
      "r-model",
      "r-vectors"
    ],
    "reference": "https://stat.ethz.ch/R-manual/R-devel/library/base/html/Random.html",
    "testLanguage": "r"
  }
];
