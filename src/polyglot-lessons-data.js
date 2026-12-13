export const POLYGLOT_LESSONS=[
  {
    "id": "hs-pure",
    "title": "Haskell e funções puras",
    "aliases": [
      "haskell",
      "funções puras haskell"
    ],
    "level": "intermediário",
    "explanation": "Haskell usa tipagem estática e avaliação não estrita. Funções puras produzem resultados a partir de argumentos sem efeitos observáveis externos. Isso facilita testar regras de jogo, mas a execução de efeitos como leitura de arquivos exige tipos e operações apropriados, como IO.",
    "practice": "Separe cálculo de dano, economia e simulação de entrada e saída. Use assinaturas explícitas e teste fronteiras.",
    "example": "damage :: Int -> Int -> Int\ndamage hp n = max 0 (hp - n)\nmain :: IO ()\nmain = if damage 5 9 == 0 then putStrLn \"ok\" else error \"hp\"",
    "pitfalls": "Pureza não significa ausência de custo ou falhas. O exemplo pressupõe dano não negativo e inteiros dentro da faixa.",
    "exercise": "Teste dano maior que vida.",
    "expected": "Vida zero.",
    "related": [
      "hs-types",
      "hs-fold",
      "hs-io"
    ],
    "reference": "https://www.haskell.org/tutorial/",
    "testLanguage": "haskell"
  },
  {
    "id": "hs-types",
    "title": "Tipos algébricos e pattern matching Haskell",
    "aliases": [
      "tipos algébricos haskell",
      "maybe haskell",
      "pattern matching haskell"
    ],
    "level": "avançado",
    "explanation": "Tipos algébricos representam alternativas com dados associados. Maybe modela ausência e Either pode transportar erro ou sucesso. Pattern matching decompõe variantes, ajudando a evitar estados inválidos e contratos implícitos.",
    "practice": "Modele eventos de jogo por construtores; use casamento exaustivo e teste todos os casos.",
    "example": "data Event = Hit Int | Heal Int\ndelta :: Event -> Int\ndelta (Hit n) = -n\ndelta (Heal n) = n\nmain :: IO ()\nmain = if delta (Hit 3) == -3 && delta (Heal 2) == 2 then putStrLn \"ok\" else error \"event\"",
    "pitfalls": "Padrões incompletos podem falhar em runtime; habilite avisos. Maybe não informa a causa da ausência.",
    "exercise": "Adicione Pause e revise delta.",
    "expected": "Pause devolve zero.",
    "related": [
      "hs-pure",
      "hs-fold",
      "hs-io"
    ],
    "reference": "https://www.haskell.org/tutorial/goodies.html",
    "testLanguage": "haskell"
  },
  {
    "id": "hs-fold",
    "title": "Folds e avaliação preguiçosa Haskell",
    "aliases": [
      "foldl haskell",
      "foldr haskell",
      "lazy evaluation haskell"
    ],
    "level": "avançado",
    "explanation": "map e filter transformam listas, folds acumulam resultados. A avaliação preguiçosa pode evitar trabalho não necessário, mas também reter expressões suspensas. foldl' força o acumulador até forma normal fraca, frequentemente útil para somas estritas.",
    "practice": "Use foldl' em agregações grandes e compare memória com alternativas. Evite listas intermediárias quando medição demonstrar custo.",
    "example": "import Data.List (foldl')\nmain :: IO ()\nmain = if foldl' (+) (0::Int) (filter (>2) [1,2,3,4]) == 7 then putStrLn \"ok\" else error \"sum\"",
    "pitfalls": "foldl' não força recursivamente toda estrutura. Lazy não garante menor memória ou maior desempenho.",
    "exercise": "Some valores acima de dois.",
    "expected": "Sete.",
    "related": [
      "hs-pure",
      "hs-types",
      "hs-io"
    ],
    "reference": "https://hackage.haskell.org/package/base/docs/Data-List.html",
    "testLanguage": "haskell"
  },
  {
    "id": "hs-io",
    "title": "IO e composição Haskell",
    "aliases": [
      "io haskell",
      "monads haskell",
      "monad haskell"
    ],
    "level": "avançado",
    "explanation": "IO descreve ações com efeitos e seu encadeamento. A notação do facilita sequenciar operações monádicas; não torna função pura arbitrariamente impura. Maybe e Either também possuem formas de composição com regras próprias.",
    "practice": "Mantenha regras de gameplay puras e conecte leitura, apresentação e persistência na fronteira. Teste o núcleo separadamente.",
    "example": "main :: IO ()\nmain = do\n  let result = fmap (+1) (Just (41::Int))\n  if result == Just 42 then putStrLn \"ok\" else error \"maybe\"",
    "pitfalls": "O exemplo usa composição de Maybe dentro de IO, não demonstra todas as leis de monads. Não esconda falhas em efeitos.",
    "exercise": "Transforme Just 41 e Nothing.",
    "expected": "Just 42 e Nothing.",
    "related": [
      "hs-types",
      "hs-pure",
      "hs-fold"
    ],
    "reference": "https://www.haskell.org/tutorial/io.html",
    "testLanguage": "haskell"
  },
  {
    "id": "ex-match",
    "title": "Elixir e pattern matching",
    "aliases": [
      "elixir",
      "pattern matching elixir",
      "elixir funcional"
    ],
    "level": "intermediário",
    "explanation": "Elixir roda na BEAM e usa dados imutáveis, funções e casamento de padrões. Mapas representam dados por chave; atualização cria novo valor com compartilhamento interno possível. Guardas restringem padrões com operações permitidas.",
    "practice": "Modele entidades como mapas e eventos como tuplas. Separe transições puras de processos e valide entradas.",
    "example": "defmodule Game do\n  def apply_event(%{hp: hp}=p, {:hit,n}) when n >= 0, do: %{p | hp: max(0,hp-n)}\nend\np=%{hp: 5}\nif Game.apply_event(p,{:hit,8}).hp != 0 or p.hp != 5, do: raise(\"hp\")",
    "pitfalls": "Dados imutáveis não garantem ausência de custo. Padrão sem cláusula compatível pode lançar erro.",
    "exercise": "Aplique dano sem alterar valor anterior.",
    "expected": "Novo mapa tem hp zero; antigo mantém 5.",
    "related": [
      "ex-process",
      "ex-otp",
      "hs-types"
    ],
    "reference": "https://hexdocs.pm/elixir/pattern-matching.html",
    "testLanguage": "elixir"
  },
  {
    "id": "ex-process",
    "title": "Processos e mensagens Elixir",
    "aliases": [
      "processos elixir",
      "send receive elixir",
      "beam"
    ],
    "level": "avançado",
    "explanation": "Processos BEAM têm estado isolado e comunicam mensagens assíncronas. receive seleciona mensagens por padrões e pode ter timeout. Processos não equivalem diretamente a threads do sistema; mailboxes sem limites podem acumular trabalho.",
    "practice": "Use mensagens com IDs de correlação e prazos. Mantenha protocolo explícito, monitore filas e trate falhas de processos.",
    "example": "parent=self()\nref=make_ref()\nspawn(fn -> send(parent,{ref,42}) end)\nreceive do\n  {^ref,42} -> :ok\nafter\n  1000 -> raise \"timeout\"\nend",
    "pitfalls": "Enviar mensagem não confirma processamento. Não crie processos ilimitados nem suponha ordenação global.",
    "exercise": "Envie resposta correlacionada ao chamador.",
    "expected": "Recebe 42 antes do timeout.",
    "related": [
      "ex-match",
      "ex-otp",
      "zig-errors"
    ],
    "reference": "https://hexdocs.pm/elixir/processes.html",
    "testLanguage": "elixir"
  },
  {
    "id": "ex-otp",
    "title": "GenServer e supervisão OTP",
    "aliases": [
      "genserver",
      "otp elixir",
      "supervisor elixir"
    ],
    "level": "avançado",
    "explanation": "GenServer encapsula estado de processo e callbacks para chamadas e mensagens. Supervisores aplicam estratégias de reinício a filhos conforme especificação. Reinício não garante recuperar estado perdido nem torna operações idempotentes.",
    "practice": "Use GenServer para um serviço pequeno e supervisor para ciclo de vida. Defina persistência, timeout, limites e política de reinício explicitamente.",
    "example": "defmodule Counter do\n  use GenServer\n  def init(n), do: {:ok,n}\n  def handle_call(:inc,_from,n), do: {:reply,n+1,n+1}\nend\n{:ok,p}=GenServer.start_link(Counter,0)\nif GenServer.call(p,:inc)!=1, do: raise(\"counter\")\nGenServer.stop(p)",
    "pitfalls": "Exemplo testa GenServer, não árvore supervisora distribuída. Não bloqueie callback com trabalho longo.",
    "exercise": "Incremente contador uma vez.",
    "expected": "Resposta 1; processo encerra corretamente.",
    "related": [
      "ex-process",
      "ex-match",
      "hs-io"
    ],
    "reference": "https://hexdocs.pm/elixir/GenServer.html",
    "testLanguage": "elixir"
  },
  {
    "id": "zig-types",
    "title": "Zig e tipos de largura explícita",
    "aliases": [
      "zig",
      "tipos zig",
      "comptime zig"
    ],
    "level": "intermediário",
    "explanation": "Zig oferece tipos de largura explícita, funções, structs e avaliação em tempo de compilação com comptime. Conversões e overflow possuem regras próprias; comportamento depende da operação e modo de build. A linguagem não exige coletor de lixo.",
    "practice": "Use tipos coerentes com formatos binários, teste conversões e fixe versão da toolchain antes de desenvolver código.",
    "example": "const std = @import(\"std\");\nfn damage(hp: u32, n: u32) u32 { return hp -| n; }\npub fn main() void { std.debug.assert(damage(5,9)==0); }",
    "pitfalls": "Sintaxe e APIs Zig podem mudar entre versões. Exemplo didático não validado com compilador neste CP.",
    "exercise": "Aplique subtração saturante.",
    "expected": "Resultado zero.",
    "related": [
      "zig-errors",
      "zig-alloc",
      "fo-arrays"
    ],
    "reference": "https://ziglang.org/documentation/",
    "testLanguage": "text"
  },
  {
    "id": "zig-errors",
    "title": "Erros e opcionais Zig",
    "aliases": [
      "error union zig",
      "try zig",
      "optional zig"
    ],
    "level": "avançado",
    "explanation": "Error unions representam erro ou valor. try propaga falha compatível e catch permite tratamento. Tipos opcionais expressam ausência independentemente de erro. defer e errdefer permitem definir limpeza em escopos e caminhos de falha.",
    "practice": "Separe parsing de execução e preserve erros. Teste limpeza quando uma operação posterior falha.",
    "example": "fn validate(n: i32) error{Negative}!u32 {\n    if (n < 0) return error.Negative;\n    return @intCast(n);\n}\n// Ilustrativo: const v = try validate(42);",
    "pitfalls": "Não use catch unreachable para dados externos. Exemplo fragmentário, não compilado.",
    "exercise": "Valide -1 e 42.",
    "expected": "Erro Negative ou valor 42.",
    "related": [
      "zig-types",
      "zig-alloc",
      "ex-process"
    ],
    "reference": "https://ziglang.org/documentation/",
    "testLanguage": "text"
  },
  {
    "id": "zig-alloc",
    "title": "Allocators e interoperabilidade Zig",
    "aliases": [
      "allocator zig",
      "ffi zig",
      "zig c interop"
    ],
    "level": "avançado",
    "explanation": "Zig expõe alocadores para tornar decisões de alocação explícitas. Bibliotecas podem receber allocator do chamador. Interoperabilidade C depende de layout, ABI e contratos de vida útil; cross build exige bibliotecas compatíveis.",
    "practice": "Passe allocator a subsistemas de assets, limite memória e libere com o alocador correto. Revise headers C e contratos de ownership.",
    "example": "// Roteiro: allocator.alloc -> validar retorno -> defer allocator.free.\n// Escolha alocador e API conforme versão fixada.",
    "pitfalls": "Pseudocódigo não foi compilado. Não misture desalocadores ou declare port ARM validado sem hardware.",
    "exercise": "Defina proprietário de buffer compartilhado com C.",
    "expected": "Contrato informa quem aloca, quem libera e por quanto tempo.",
    "related": [
      "zig-types",
      "zig-errors",
      "interop-plan"
    ],
    "reference": "https://ziglang.org/documentation/",
    "testLanguage": "text"
  },
  {
    "id": "fo-arrays",
    "title": "Fortran e arrays numéricos",
    "aliases": [
      "fortran",
      "arrays fortran",
      "fortran numérico"
    ],
    "level": "intermediário",
    "explanation": "Fortran é usado em computação numérica, com arrays multidimensionais e operações sobre arrays. A ordem de armazenamento é column-major: o primeiro índice varia mais rapidamente em arrays contíguos. Tipos kind distinguem representações numéricas.",
    "practice": "Modele cálculos de terreno, física ou análise offline em rotinas pequenas. Defina precisão explicitamente e compare resultado com referência.",
    "example": "program demo\nuse iso_fortran_env, only: real64\nimplicit none\nreal(real64) :: a(3)=[1.0_real64,2.0_real64,3.0_real64]\nif (abs(sum(a)-6.0_real64)>1e-12_real64) stop 1\nend program demo",
    "pitfalls": "Não suponha layout row-major de C. Índices e precisão dependem do contrato. Exemplo não é benchmark.",
    "exercise": "Some três valores.",
    "expected": "Seis.",
    "related": [
      "fo-proc",
      "fo-interop",
      "zig-types"
    ],
    "reference": "https://fortran-lang.org/learn/quickstart/",
    "testLanguage": "fortran"
  },
  {
    "id": "fo-proc",
    "title": "Procedures e módulos Fortran",
    "aliases": [
      "módulos fortran",
      "subroutine fortran",
      "funções fortran"
    ],
    "level": "intermediário",
    "explanation": "Modules agrupam procedures e dados. implicit none evita declaração implícita de tipos. intent(in), intent(out) e intent(inout) documentam acesso a argumentos e permitem checagens. Funções puras possuem restrições de efeitos.",
    "practice": "Separe cálculo numérico em módulo, teste entradas de fronteira e explicite precisão e dimensões dos arrays.",
    "example": "module mathgame\nimplicit none\ncontains\npure integer function damage(hp,n)\ninteger,intent(in)::hp,n\ndamage=max(0,hp-n)\nend function\nend module\nprogram demo\nuse mathgame\nimplicit none\nif(damage(5,8)/=0) stop 1\nend program",
    "pitfalls": "intent não substitui validação de índices. Não exponha estado global mutável sem necessidade.",
    "exercise": "Teste dano acima de vida.",
    "expected": "Zero.",
    "related": [
      "fo-arrays",
      "fo-interop",
      "hs-pure"
    ],
    "reference": "https://fortran-lang.org/learn/quickstart/organising_code/",
    "testLanguage": "fortran"
  },
  {
    "id": "fo-interop",
    "title": "Fortran ISO C Binding",
    "aliases": [
      "iso c binding",
      "ffi fortran",
      "bind c fortran"
    ],
    "level": "avançado",
    "explanation": "ISO_C_BINDING fornece kinds interoperáveis com tipos C e bind(C) define interoperabilidade conforme regras do padrão. O atributo value altera passagem do argumento. Arrays, strings e estruturas possuem restrições; layout deve ser acordado explicitamente.",
    "practice": "Exponha função numérica pequena com tipos c_int e c_double, use header correspondente e teste chamada pelo consumidor.",
    "example": "program demo\nuse iso_c_binding, only:c_int\nimplicit none\nif(add(2_c_int,3_c_int)/=5_c_int) stop 1\ncontains\ninteger(c_int) function add(a,b) bind(C)\ninteger(c_int),value::a,b\nadd=a+b\nend function\nend program",
    "pitfalls": "Exemplo verifica função no Fortran, não link externo C. Não suponha que todo tipo Fortran é interoperável.",
    "exercise": "Defina assinatura C equivalente.",
    "expected": "int add(int a,int b), respeitando ABI.",
    "related": [
      "fo-proc",
      "fo-arrays",
      "interop-plan"
    ],
    "reference": "https://gcc.gnu.org/onlinedocs/gfortran/Interoperability-with-C.html",
    "testLanguage": "fortran"
  },
  {
    "id": "co-data",
    "title": "COBOL e dados de precisão decimal",
    "aliases": [
      "cobol",
      "picture cobol",
      "decimal cobol"
    ],
    "level": "intermediário",
    "explanation": "COBOL organiza programas em divisões e descreve dados por níveis e cláusulas PICTURE. Representações decimais são úteis em sistemas administrativos; precisão, sinal e escala dependem da declaração. Operações aritméticas precisam tratar tamanho e arredondamento.",
    "practice": "Modele registros simples e totais em ferramenta de conversão de dados legados. Valide campos e capacidade antes de atualizar valores.",
    "example": "identification division.\nprogram-id. demo.\ndata division.\nworking-storage section.\n01 coins pic 9(4) value 20.\nprocedure division.\n    subtract 5 from coins\n    if coins not = 15 move 1 to return-code end-if\n    goback.",
    "pitfalls": "Exemplo de GnuCOBOL em formato livre; não cobre todos os dialetos. Não use precisão fixa sem prever overflow.",
    "exercise": "Subtraia cinco de vinte.",
    "expected": "Saldo 15.",
    "related": [
      "co-flow",
      "co-files",
      "interop-plan"
    ],
    "reference": "https://gnucobol.sourceforge.io/",
    "testLanguage": "cobol"
  },
  {
    "id": "co-flow",
    "title": "Controle de fluxo e registros COBOL",
    "aliases": [
      "perform cobol",
      "evaluate cobol",
      "registros cobol"
    ],
    "level": "intermediário",
    "explanation": "PERFORM executa parágrafos ou repetições; EVALUATE seleciona caminhos conforme condições. Registros agrupam campos relacionados. Layout de arquivo deve respeitar encoding e formato declarados, especialmente em migrações.",
    "practice": "Use processamento explícito de registros e totais. Teste contagens e erros com fixtures pequenas, sem acessar bases reais.",
    "example": "identification division.\nprogram-id. demo.\ndata division.\nworking-storage section.\n01 total-value pic 9(4) value 0.\nprocedure division.\n    perform 3 times\n        add 2 to total-value\n    end-perform\n    if total-value not = 6 move 1 to return-code end-if\n    goback.",
    "pitfalls": "Evite assumir representação binária idêntica entre dialetos. Exemplo não lê arquivos externos.",
    "exercise": "Some dois três vezes.",
    "expected": "Total 6.",
    "related": [
      "co-data",
      "co-files",
      "pas-types"
    ],
    "reference": "https://gnucobol.sourceforge.io/",
    "testLanguage": "cobol"
  },
  {
    "id": "co-files",
    "title": "COBOL e migração de arquivos legados",
    "aliases": [
      "arquivos cobol",
      "copybook cobol",
      "migração cobol"
    ],
    "level": "avançado",
    "explanation": "Arquivos legados podem usar registros de tamanho fixo, campos decimais compactados e encodings diferentes. Copybooks descrevem estruturas reutilizáveis, mas o formato físico depende de compilador e ambiente. Migração exige amostras e reconciliação.",
    "practice": "Documente layout, preserve original somente leitura, valide contagem e totais antes de importar para SQL ou JSON.",
    "example": "# Roteiro: identificar encoding, layout e escala; converter amostra; validar totais.",
    "pitfalls": "Pseudocódigo, não executado. Não presuma ASCII, little endian ou tipo numérico a partir do tamanho apenas.",
    "exercise": "Planeje comparação origem e destino.",
    "expected": "Contagem, chaves, valores e erros reconciliados.",
    "related": [
      "co-data",
      "co-flow",
      "interop-plan"
    ],
    "reference": "https://gnucobol.sourceforge.io/",
    "testLanguage": "text"
  },
  {
    "id": "pas-types",
    "title": "Pascal e Object Pascal",
    "aliases": [
      "pascal",
      "object pascal",
      "free pascal"
    ],
    "level": "intermediário",
    "explanation": "Pascal possui tipos estáticos, records, procedures e funções. Object Pascal acrescenta classes e outros recursos conforme dialeto. Free Pascal suporta modos distintos; declarações e bibliotecas precisam combinar com o modo de compilação.",
    "practice": "Use records para posições e funções para regras de jogo. Ative checagem de faixa durante testes e fixe modo do compilador.",
    "example": "program Demo;\n{$mode objfpc}\nfunction Damage(hp,n:integer):integer;\nbegin\n  if n>hp then Damage:=0 else Damage:=hp-n;\nend;\nbegin\n  if Damage(5,8)<>0 then Halt(1);\nend.",
    "pitfalls": "Exemplo pressupõe valores não negativos. Não confunda Pascal clássico, Delphi e Free Pascal.",
    "exercise": "Teste dano 8 sobre vida 5.",
    "expected": "Zero.",
    "related": [
      "pas-classes",
      "pas-arrays",
      "co-flow"
    ],
    "reference": "https://www.freepascal.org/docs.html",
    "testLanguage": "pascal"
  },
  {
    "id": "pas-classes",
    "title": "Classes e recursos Object Pascal",
    "aliases": [
      "classes pascal",
      "destructor pascal",
      "delphi classes"
    ],
    "level": "avançado",
    "explanation": "Classes Object Pascal possuem identidade de referência e podem ter construtores, destrutores e métodos virtuais. Instâncias criadas manualmente precisam ser liberadas conforme contrato. try/finally protege limpeza em exceções.",
    "practice": "Modele entidades com campos privados e métodos que preservem invariantes. Garanta Free em finally quando possuir objeto.",
    "example": "program Demo;\n{$mode objfpc}\ntype TPlayer=class\n  public hp:integer;\nend;\nvar p:TPlayer;\nbegin\n p:=TPlayer.Create;\n try p.hp:=42; if p.hp<>42 then Halt(1); finally p.Free; end;\nend.",
    "pitfalls": "Não libere objeto que não possui. Halt pode encerrar sem limpeza normal em caminhos de erro; use exceções na aplicação.",
    "exercise": "Crie e libere entidade.",
    "expected": "Recurso liberado ao fim do bloco normal.",
    "related": [
      "pas-types",
      "pas-arrays",
      "interop-plan"
    ],
    "reference": "https://www.freepascal.org/docs.html",
    "testLanguage": "pascal"
  },
  {
    "id": "pas-arrays",
    "title": "Arrays dinâmicos e verificações Pascal",
    "aliases": [
      "arrays pascal",
      "range checking pascal",
      "setlength pascal"
    ],
    "level": "intermediário",
    "explanation": "Arrays dinâmicos podem mudar de comprimento por SetLength. Low e High informam limites; arrays dinâmicos comuns começam em zero. A checagem de faixa pode detectar acesso inválido quando habilitada. Atribuições de arrays dinâmicos podem compartilhar armazenamento.",
    "practice": "Use índices derivados de limites, teste arrays vazios e não presuma cópia profunda. Ative checagem em builds de teste.",
    "example": "program Demo;\n{$mode objfpc}{$R+}\nvar a:array of integer; i,s:integer;\nbegin\n SetLength(a,3);s:=0;\n for i:=Low(a) to High(a) do begin a[i]:=i+1;s:=s+a[i];end;\n if s<>6 then Halt(1);\nend.",
    "pitfalls": "Checagem de faixa depende de modo e configuração. Não leia elemento quando comprimento for zero.",
    "exercise": "Some valores 1,2,3.",
    "expected": "Seis.",
    "related": [
      "pas-types",
      "pas-classes",
      "fo-arrays"
    ],
    "reference": "https://www.freepascal.org/docs.html",
    "testLanguage": "pascal"
  },
  {
    "id": "glsl-stage",
    "title": "GLSL e estágios de shader",
    "aliases": [
      "glsl",
      "vertex shader glsl",
      "fragment shader glsl"
    ],
    "level": "avançado",
    "explanation": "GLSL expressa programas gráficos por estágios. Vertex shader produz posição em clip space; fragment shader calcula saídas de fragmentos. Interfaces, bindings e versão dependem de OpenGL ou Vulkan e do perfil escolhido. Compilar sintaxe não demonstra resultado visual.",
    "practice": "Teste primeiro shader mínimo, valide interfaces e só então adicione iluminação. Fixe alvo; o exemplo é GLSL 450 para Vulkan/SPIR-V.",
    "example": "#version 450\nlayout(location=0) out vec4 color;\nvoid main(){color=vec4(0.2,0.5,0.8,1.0);}",
    "pitfalls": "Não use GLSL 450 Vulkan diretamente em WebGL. Shader compilado não comprova pipeline, cores, desempenho ou compatibilidade com GPU.",
    "exercise": "Compile fragment shader para SPIR-V.",
    "expected": "Compilador produz módulo válido para o alvo.",
    "related": [
      "hlsl-stage",
      "wgsl-stage",
      "shader-perf"
    ],
    "reference": "https://www.khronos.org/opengl/wiki/OpenGL_Shading_Language",
    "testLanguage": "glsl"
  },
  {
    "id": "hlsl-stage",
    "title": "HLSL e semânticas de shaders",
    "aliases": [
      "hlsl",
      "pixel shader hlsl",
      "sv_target"
    ],
    "level": "avançado",
    "explanation": "HLSL descreve shaders com tipos vetoriais, funções e semânticas como SV_Position e SV_Target. Shader model, API e compilador determinam recursos e formato de saída. Compilar HLSL para SPIR-V não equivale a produzir DXIL para Direct3D.",
    "practice": "Defina entradas e saídas explícitas. Teste shader mínimo antes de introduzir texturas e iluminação; valide com toolchain do destino.",
    "example": "float4 main() : SV_Target0 { return float4(0.2,0.5,0.8,1.0); }",
    "pitfalls": "O teste previsto usa glslang para SPIR-V, não DXC nem GPU Direct3D. Semânticas e recursos variam por alvo.",
    "exercise": "Compile fragment shader HLSL.",
    "expected": "Módulo SPIR-V gerado para teste de sintaxe.",
    "related": [
      "glsl-stage",
      "wgsl-stage",
      "shader-perf"
    ],
    "reference": "https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl",
    "testLanguage": "hlsl"
  },
  {
    "id": "wgsl-stage",
    "title": "WGSL e WebGPU",
    "aliases": [
      "wgsl",
      "shader webgpu",
      "compute shader wgsl"
    ],
    "level": "avançado",
    "explanation": "WGSL é linguagem de shaders do WebGPU, com tipos explícitos e atributos que identificam estágios e bindings. Layout de buffers exige atenção a alinhamento e tamanhos; validação de pipeline e limites do dispositivo ocorre separadamente. Compute shaders permitem trabalho paralelo sem renderização direta.",
    "practice": "Comece com shader pequeno, combine layout de buffer com CPU e verifique erros de validação. Teste em dispositivo com WebGPU e registre adapter.",
    "example": "@fragment fn main() -> @location(0) vec4<f32> {\n    return vec4<f32>(0.2,0.5,0.8,1.0);\n}",
    "pitfalls": "Exemplo didático não compilado ou executado em WebGPU neste CP. Não confunda WGSL com GLSL e não presuma suporte no hardware.",
    "exercise": "Crie pipeline com fragment shader e saída compatível.",
    "expected": "Compilação e quadro correto em dispositivo real, ainda pendentes.",
    "related": [
      "glsl-stage",
      "hlsl-stage",
      "shader-perf"
    ],
    "reference": "https://www.w3.org/TR/WGSL/",
    "testLanguage": "text"
  },
  {
    "id": "shader-perf",
    "title": "Otimização e validação de shaders",
    "aliases": [
      "otimização shaders",
      "shader performance",
      "divergência gpu"
    ],
    "level": "avançado",
    "explanation": "O custo de shader depende de estágios, invocações, acessos de memória, operações, divergência e hardware. Reduzir resolução ou overdraw pode diminuir fragmentos processados. Branches e loops não possuem custo universal. Shader simples pode ainda ser limitado por largura de banda ou pipeline.",
    "practice": "Compare variantes com imagem equivalente, mesmas condições e medição GPU. Registre frame time, resolução, draw calls e erros de compilação. Use LOD e materiais compartilhados quando adequado.",
    "example": "// Roteiro: baseline visual -> variante -> GPU timing -> comparação de qualidade.",
    "pitfalls": "Pseudocódigo não é benchmark. Não prometa ganho de FPS em GTX 1050 ou ARM sem medição.",
    "exercise": "Planeje teste A/B de shader.",
    "expected": "Mesma cena e resolução; métricas repetidas e comparação visual.",
    "related": [
      "glsl-stage",
      "hlsl-stage",
      "wgsl-stage"
    ],
    "reference": "https://www.khronos.org/opengl/wiki/Performance",
    "testLanguage": "text"
  },
  {
    "id": "interop-plan",
    "title": "Integração multilinguagem e contratos de build",
    "aliases": [
      "integração multilinguagem",
      "contratos ffi",
      "arquitetura poliglota"
    ],
    "level": "avançado",
    "explanation": "Integração entre linguagens exige escolher fronteira: arquivo, protocolo, biblioteca ABI ou processo. Cada uma tem custos, contratos de erros, representação de dados e segurança distintos. Compilar módulo não comprova interoperabilidade completa; versão, arquitetura, encoding e dependências devem ser registrados.",
    "practice": "Defina formato versionado e testes de contrato; mantenha lógica isolada, valide entradas e execute builds em CI sem segredos desnecessários. Compare saída entre implementações.",
    "example": "// Roteiro: esquema versionado -> fixtures -> implementação A/B -> comparar resultados -> registrar revisão.",
    "pitfalls": "Não execute texto externo como comando; não converta ponteiros entre runtimes sem ABI definido. Nenhuma integração automática universal implementada.",
    "exercise": "Planeje intercâmbio entre motor C++ e ferramenta Python.",
    "expected": "Schema, validação, testes e relatório de versão compartilhados.",
    "related": [
      "zig-alloc",
      "fo-interop",
      "shader-perf"
    ],
    "reference": "https://docs.github.com/en/actions",
    "testLanguage": "text"
  }
];
