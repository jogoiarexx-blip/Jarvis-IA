export const MULTILANG_LESSONS=[
  {
    "id": "hs-pure",
    "title": "Haskell — funções puras e tipos",
    "aliases": [
      "haskell",
      "funções puras haskell"
    ],
    "level": "intermediário",
    "explanation": "Haskell é funcional, com tipagem estática, inferência e avaliação não estrita. Funções puras produzem resultados determinados pelos argumentos, sem efeitos observáveis externos. IO representa computações com efeitos; a separação facilita testar regras de jogo sem interface.",
    "practice": "Modele dano, inventário e transições como funções puras. Use tipos explícitos nas fronteiras e mantenha entrada e saída em IO.",
    "example": "damage :: Int -> Int -> Int\ndamage hp n = max 0 (hp - n)\nmain :: IO ()\nmain = if damage 5 8 == 0 then pure () else fail \"damage\"",
    "pitfalls": "Pureza não garante desempenho ou ausência de exceções. O exemplo pressupõe dano não negativo.",
    "exercise": "Teste vida 5 com dano 8.",
    "expected": "Retorna zero.",
    "related": [
      "hs-data",
      "hs-fold",
      "interop-contract"
    ],
    "reference": "https://www.haskell.org/tutorial/",
    "testLanguage": "haskell"
  },
  {
    "id": "hs-data",
    "title": "Tipos algébricos e pattern matching Haskell",
    "aliases": [
      "maybe haskell",
      "either haskell",
      "tipos algébricos haskell"
    ],
    "level": "intermediário",
    "explanation": "Tipos algébricos representam produtos e alternativas. Maybe expressa ausência; Either pode representar erro ou sucesso. Pattern matching decompõe construtores; cobertura incompleta pode causar falha em runtime. O compilador pode avisar sobre padrões ausentes.",
    "practice": "Modele eventos com construtores distintos, retorne Maybe para consulta ausente e trate todas as variantes. Ative avisos do compilador.",
    "example": "data Event = Hit Int | Heal Int\ndelta :: Event -> Int\ndelta (Hit n) = negate n\ndelta (Heal n) = n\nmain :: IO ()\nmain = if delta (Hit 3) == -3 && delta (Heal 2) == 2 then pure () else fail \"event\"",
    "pitfalls": "Não use head ou fromJust indiscriminadamente. Tipos não validam magnitude dos dados.",
    "exercise": "Crie variante Pause e trate no pattern matching.",
    "expected": "Delta zero para pausa.",
    "related": [
      "hs-pure",
      "hs-fold",
      "ex-pattern"
    ],
    "reference": "https://www.haskell.org/tutorial/goodies.html",
    "testLanguage": "haskell"
  },
  {
    "id": "hs-fold",
    "title": "Map, filter e folds Haskell",
    "aliases": [
      "foldl haskell",
      "foldr haskell",
      "lazy evaluation haskell"
    ],
    "level": "avançado",
    "explanation": "map transforma elementos, filter seleciona e folds reduzem estruturas. Avaliação preguiçosa permite produzir sequências sob demanda, mas acumular expressões não avaliadas pode aumentar memória. foldl' força acumulador até forma normal fraca e costuma ajudar em reduções estritas.",
    "practice": "Use listas para protótipos e meça alocações antes de otimizar. Prefira redução estrita quando apropriada e separe cálculo de efeitos.",
    "example": "import qualified Data.List as List\nmain :: IO ()\nmain = if List.foldl' (+) 0 (filter (>2) [1,2,3,4 :: Int]) == 7 then pure () else fail \"fold\"",
    "pitfalls": "foldl' não força profundamente toda estrutura. Lazy não significa custo zero.",
    "exercise": "Some valores maiores que dois.",
    "expected": "Sete.",
    "related": [
      "hs-data",
      "hs-pure",
      "for-array"
    ],
    "reference": "https://hackage.haskell.org/package/base/docs/Data-List.html",
    "testLanguage": "haskell"
  },
  {
    "id": "ex-pattern",
    "title": "Elixir — pattern matching e imutabilidade",
    "aliases": [
      "elixir",
      "pattern matching elixir",
      "imutabilidade elixir"
    ],
    "level": "intermediário",
    "explanation": "Elixir executa na BEAM e trabalha com estruturas imutáveis, pattern matching e funções. Atualizar mapa produz novo valor, sem modificar mapa anterior. Estruturas de dados e passagem de mensagens favorecem separação de responsabilidades.",
    "practice": "Modele sessões e regras de servidor como transformações de estado. Teste entradas inválidas e preserve dados anteriores.",
    "example": "old = %{hp: 10}\nnew = %{old | hp: max(0, old.hp - 12)}\n%{hp: 0} = new\n10 = old.hp",
    "pitfalls": "Imutabilidade não impede todo custo de memória. Pattern match incompatível gera falha; valide dados externos.",
    "exercise": "Aplique dano e compare estado anterior.",
    "expected": "Novo hp zero; anterior dez.",
    "related": [
      "ex-process",
      "ex-otp",
      "hs-data"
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
      "beam processos"
    ],
    "level": "avançado",
    "explanation": "Processos BEAM são unidades de execução isoladas que comunicam mensagens. send é assíncrono; receive seleciona mensagem correspondente. Timeouts ajudam a evitar espera infinita. Mailboxes podem crescer e exigir controle de carga.",
    "practice": "Use processo para coordenar sessão ou fila, limite trabalho recebido e monitore falhas. Não confunda processo BEAM com processo do sistema operacional.",
    "example": "parent = self()\npid = spawn(fn -> receive do {:ping, from} -> send(from, :pong) end end)\nsend(pid, {:ping, parent})\nreceive do :pong -> :ok after 1000 -> raise \"timeout\" end",
    "pitfalls": "Não presuma ordem global entre remetentes distintos. Timeout não cancela trabalho automaticamente.",
    "exercise": "Envie ping e aguarde resposta.",
    "expected": "Recebe pong antes do limite.",
    "related": [
      "ex-pattern",
      "ex-otp",
      "interop-contract"
    ],
    "reference": "https://hexdocs.pm/elixir/processes.html",
    "testLanguage": "elixir"
  },
  {
    "id": "ex-otp",
    "title": "OTP, GenServer e supervisão Elixir",
    "aliases": [
      "otp elixir",
      "genserver",
      "supervisor elixir"
    ],
    "level": "avançado",
    "explanation": "OTP oferece comportamentos e supervisão. GenServer encapsula estado e callbacks de chamadas ou mensagens. Supervisor reinicia filhos segundo estratégia configurada; reinício não recupera automaticamente estado perdido. Serviços precisam de limites e persistência quando necessária.",
    "practice": "Use GenServer para estado pequeno de sessão, supervisão para ciclo de vida e testes de falha. Evite fazer trabalho bloqueante longo em callback.",
    "example": "defmodule Counter do\n  use GenServer\n  def init(n), do: {:ok, n}\n  def handle_call(:inc, _from, n), do: {:reply, n+1, n+1}\nend\n{:ok,pid}=GenServer.start_link(Counter,0)\n1=GenServer.call(pid,:inc)\n2=GenServer.call(pid,:inc)\n:ok=GenServer.stop(pid)",
    "pitfalls": "Exemplo testa GenServer local, não árvore de supervisão nem rede. Não reinicie indefinidamente falhas persistentes.",
    "exercise": "Incremente duas vezes.",
    "expected": "Respostas 1 e 2.",
    "related": [
      "ex-process",
      "ex-pattern",
      "interop-contract"
    ],
    "reference": "https://hexdocs.pm/elixir/GenServer.html",
    "testLanguage": "elixir"
  },
  {
    "id": "zig-types",
    "title": "Zig — tipos, optionals e erros",
    "aliases": [
      "zig",
      "error union zig",
      "optional zig"
    ],
    "level": "intermediário",
    "explanation": "Zig oferece tipos estáticos, optionals com ?, error unions e tratamento explícito com try ou catch. A linguagem permite controle de baixo nível e não exige coletor de lixo. Versões podem alterar APIs da biblioteca padrão.",
    "practice": "Modele operações falíveis e valide índices. Use testes integrados e fixe versão do compilador antes de integrar código com C.",
    "example": "const std = @import(\"std\");\nfn hp(n: i32) error{Invalid}!u32 { if (n < 0) return error.Invalid; return @intCast(n); }\ntest \"hp\" { try std.testing.expectEqual(@as(u32,42), try hp(42)); try std.testing.expectError(error.Invalid,hp(-1)); }",
    "pitfalls": "try propaga erro; não é exceção tradicional. Não use conversão sem verificar faixa.",
    "exercise": "Valide hp negativo.",
    "expected": "Retorna error.Invalid.",
    "related": [
      "zig-alloc",
      "zig-comptime",
      "interop-contract"
    ],
    "reference": "https://ziglang.org/documentation/0.14.1/",
    "testLanguage": "zig"
  },
  {
    "id": "zig-alloc",
    "title": "Allocators e defer Zig",
    "aliases": [
      "allocator zig",
      "defer zig",
      "memória zig"
    ],
    "level": "avançado",
    "explanation": "Alocadores são passados explicitamente para APIs que precisam reservar memória. defer executa limpeza ao sair do escopo e errdefer em retorno por erro. O contrato de propriedade define quem libera. std.testing.allocator pode detectar vazamentos em testes.",
    "practice": "Use alocador apropriado ao ciclo de vida de assets, verifique erros e associe defer à alocação bem-sucedida. Teste caminhos de falha.",
    "example": "const std=@import(\"std\");\ntest \"buffer\" { const a=std.testing.allocator; const b=try a.alloc(u8,4); defer a.free(b); @memset(b,7); try std.testing.expectEqual(@as(u8,7),b[3]); }",
    "pitfalls": "Não use slice após free. Arena não libera objetos individualmente conforme toda API; cuide do tempo de vida.",
    "exercise": "Aloque quatro bytes e libere ao sair.",
    "expected": "Teste passa sem vazamento detectado.",
    "related": [
      "zig-types",
      "zig-comptime",
      "interop-contract"
    ],
    "reference": "https://ziglang.org/documentation/0.14.1/",
    "testLanguage": "zig"
  },
  {
    "id": "zig-comptime",
    "title": "Comptime e integração C em Zig",
    "aliases": [
      "comptime zig",
      "zig c interop",
      "cross compile zig"
    ],
    "level": "avançado",
    "explanation": "comptime permite cálculo e especialização durante compilação. Tipos podem ser parâmetros conhecidos em compilação. Zig também oferece integração C e ferramentas de compilação cruzada, sujeitas a ABI, bibliotecas e alvo. Fixar toolchain é importante.",
    "practice": "Use especialização para utilitários matemáticos e contratos pequenos. Separe lógica de plataforma; teste no destino antes de distribuir um executável.",
    "example": "const std=@import(\"std\");\nfn twice(comptime T:type,x:T) T { return x+x; }\ntest \"twice\" { try std.testing.expectEqual(@as(u32,8),twice(u32,4)); }",
    "pitfalls": "Exemplo testa comptime, não FFI nem binário ARM. Não suponha ABI compatível sem verificar.",
    "exercise": "Especialize twice para u32.",
    "expected": "twice(u32,4) retorna 8.",
    "related": [
      "zig-types",
      "zig-alloc",
      "interop-contract"
    ],
    "reference": "https://ziglang.org/documentation/0.14.1/",
    "testLanguage": "zig"
  },
  {
    "id": "for-array",
    "title": "Fortran — arrays e cálculo numérico",
    "aliases": [
      "fortran",
      "arrays fortran",
      "fortran moderno"
    ],
    "level": "intermediário",
    "explanation": "Fortran é usado em cálculo científico e possui operações sobre arrays. Arrays multidimensionais têm ordem column-major; o primeiro índice varia mais rapidamente na memória de arrays contíguos. Tipos e kinds devem corresponder à precisão necessária.",
    "practice": "Use arrays para cálculo numérico e teste resultados com tolerância. Em kernels, percorra memória conforme layout e meça antes de otimizar.",
    "example": "program demo\n  implicit none\n  real :: a(3)=[1.0,2.0,3.0]\n  a=a*2.0\n  if (abs(sum(a)-12.0)>1.e-5) stop 1\nend program demo",
    "pitfalls": "Não suponha que real tem sempre precisão dupla. Layout difere de arrays multidimensionais comuns em C.",
    "exercise": "Multiplique vetor por dois e some.",
    "expected": "Resultado 12.",
    "related": [
      "for-mod",
      "for-ffi",
      "hs-fold"
    ],
    "reference": "https://fortran-lang.org/learn/quickstart/arrays_strings/",
    "testLanguage": "fortran"
  },
  {
    "id": "for-mod",
    "title": "Módulos e procedimentos Fortran",
    "aliases": [
      "module fortran",
      "subroutine fortran",
      "pure function fortran"
    ],
    "level": "intermediário",
    "explanation": "Módulos organizam procedimentos, tipos e visibilidade. intent(in), intent(out) e intent(inout) expressam contratos de argumentos. Procedimentos pure restringem efeitos e ajudam a separar cálculo de I/O. Interfaces explícitas tornam checagem de argumentos mais confiável.",
    "practice": "Organize física ou simulação numérica em módulo, declare implicit none e teste funções isoladas.",
    "example": "module physics\n  implicit none\ncontains\n  pure real function advance(x,v,dt)\n    real,intent(in)::x,v,dt\n    advance=x+v*dt\n  end function\nend module\nprogram demo\n  use physics\n  implicit none\n  if(abs(advance(2.,4.,0.5)-4.)>1.e-5) stop 1\nend program",
    "pitfalls": "pure não implica determinismo entre todos os compiladores ou configurações de ponto flutuante. Não omita contratos de argumento.",
    "exercise": "Avance posição 2 com velocidade 4 por 0,5.",
    "expected": "Posição 4.",
    "related": [
      "for-array",
      "for-ffi",
      "interop-contract"
    ],
    "reference": "https://fortran-lang.org/learn/quickstart/organising_code/",
    "testLanguage": "fortran"
  },
  {
    "id": "for-ffi",
    "title": "Fortran e interoperabilidade ISO C binding",
    "aliases": [
      "iso c binding",
      "fortran c ffi",
      "bind c fortran"
    ],
    "level": "avançado",
    "explanation": "iso_c_binding oferece tipos interoperáveis com C. bind(C) permite interface conforme regras de interoperabilidade; value é necessário para certos argumentos passados por valor. Arrays, strings e estruturas exigem contratos adicionais de representação.",
    "practice": "Exporte função pequena, declare protótipo C correspondente e teste link real. Evite atravessar fronteira com objetos de layout indefinido.",
    "example": "function add(a,b) result(s) bind(C,name='jarvis_add_f')\n  use iso_c_binding\n  implicit none\n  integer(c_int),value::a,b\n  integer(c_int)::s\n  s=a+b\nend function",
    "pitfalls": "O teste liga um harness C; não demonstra integração de toda engine. Overflow de inteiros precisa de contrato.",
    "exercise": "Chame função com 7 e 5 por C.",
    "expected": "Retorna 12.",
    "related": [
      "for-array",
      "for-mod",
      "interop-contract"
    ],
    "reference": "https://gcc.gnu.org/onlinedocs/gfortran/Interoperability-with-C.html",
    "testLanguage": "fortran-ffi"
  },
  {
    "id": "cobol-data",
    "title": "COBOL — registros e representação decimal",
    "aliases": [
      "cobol",
      "picture cobol",
      "pic cobol"
    ],
    "level": "intermediário",
    "explanation": "COBOL organiza programas em divisões e descreve dados com PIC. Campos numéricos decimais são úteis para registros comerciais. Formatos e tamanho precisam combinar com regras de domínio. GnuCOBOL compila programas e pode usar ferramentas C no backend.",
    "practice": "Modele saldo de exemplo com campos decimais fixos, valide limites e separe lógica de entrada e saída. Teste com dados fictícios.",
    "example": "identification division.\nprogram-id. demo.\ndata division.\nworking-storage section.\n01 balance pic 9(4)v99 value 20.00.\nprocedure division.\n    subtract 5.25 from balance\n    if balance not = 14.75 move 1 to return-code end-if\n    goback.",
    "pitfalls": "Campo sem sinal e largura fixa não atendem toda operação financeira. Não use exemplo como sistema contábil real.",
    "exercise": "Subtraia 5,25 de 20.",
    "expected": "14,75.",
    "related": [
      "cobol-flow",
      "pascal-record",
      "interop-contract"
    ],
    "reference": "https://gnucobol.sourceforge.io/",
    "testLanguage": "cobol"
  },
  {
    "id": "cobol-flow",
    "title": "COBOL — PERFORM e regras de negócio",
    "aliases": [
      "perform cobol",
      "controle de fluxo cobol"
    ],
    "level": "intermediário",
    "explanation": "PERFORM executa bloco ou parágrafo repetidamente ou sob condição. IF e EVALUATE expressam decisões. Separar cálculo, validação e persistência facilita manutenção de sistemas de registros. O compilador e dialeto determinam detalhes.",
    "practice": "Implemente soma de registros pequenos e teste limites. Para integração com jogos, use contratos de dados claros em vez de acesso direto a memória interna.",
    "example": "identification division.\nprogram-id. demo.\ndata division.\nworking-storage section.\n01 n pic 9(2) value 0.\n01 total-n pic 9(3) value 0.\nprocedure division.\n    perform varying n from 1 by 1 until n > 3\n        add n to total-n\n    end-perform\n    if total-n not = 6 move 1 to return-code end-if\n    goback.",
    "pitfalls": "Cuide de tamanho de campos e tratamento de erro. Não confunda execução de programa de teste com serviço de produção.",
    "exercise": "Some 1, 2 e 3.",
    "expected": "Resultado seis.",
    "related": [
      "cobol-data",
      "pascal-record",
      "interop-contract"
    ],
    "reference": "https://gnucobol.sourceforge.io/guides.html",
    "testLanguage": "cobol"
  },
  {
    "id": "pascal-record",
    "title": "Pascal — records e tipos estruturados",
    "aliases": [
      "pascal",
      "free pascal",
      "record pascal"
    ],
    "level": "intermediário",
    "explanation": "Pascal possui tipos estáticos, records, arrays e procedimentos. Records agrupam campos; representação e alinhamento dependem de compilador e diretivas. Free Pascal suporta vários modos de linguagem e plataformas.",
    "practice": "Modele posição de jogo com record e função de atualização. Habilite checagem de faixa durante testes quando disponível.",
    "example": "program demo;\ntype TPosition = record x,y: integer; end;\nvar p:TPosition;\nbegin\n p.x:=2; p.y:=3; p.x:=p.x+4;\n if (p.x<>6) or (p.y<>3) then halt(1);\nend.",
    "pitfalls": "Não presuma layout compatível com C ou arquivos gravados em outro compilador. Índices de arrays têm limites declarados.",
    "exercise": "Mova posição 2,3 quatro unidades em x.",
    "expected": "6,3.",
    "related": [
      "pascal-flow",
      "cobol-data",
      "interop-contract"
    ],
    "reference": "https://www.freepascal.org/docs.html",
    "testLanguage": "pascal"
  },
  {
    "id": "pascal-flow",
    "title": "Pascal — funções e parâmetros var",
    "aliases": [
      "funções pascal",
      "parâmetro var pascal",
      "procedures pascal"
    ],
    "level": "intermediário",
    "explanation": "Funções retornam valores e procedures executam operações. Parâmetro var permite alterar variável do chamador; passagem por valor não possui esse mesmo contrato. Escopo e tipos explícitos ajudam organizar lógica.",
    "practice": "Separe funções de cálculo de procedimentos que modificam estado. Teste efeitos esperados e preserve limites de arrays.",
    "example": "program demo;\nprocedure Damage(var hp:integer; n:integer);\nbegin hp:=hp-n; if hp<0 then hp:=0 end;\nvar hp:integer;\nbegin hp:=5; Damage(hp,8); if hp<>0 then halt(1) end.",
    "pitfalls": "O exemplo usa inteiros pequenos e dano não negativo. var exige variável compatível; cuidado com aliasing.",
    "exercise": "Aplique dano 8 à vida 5.",
    "expected": "Vida zero.",
    "related": [
      "pascal-record",
      "hs-pure",
      "interop-contract"
    ],
    "reference": "https://www.freepascal.org/docs-html/ref/ref.html",
    "testLanguage": "pascal"
  },
  {
    "id": "glsl-vertex",
    "title": "GLSL — vertex shader e coordenadas",
    "aliases": [
      "glsl",
      "vertex shader glsl",
      "shader vértice"
    ],
    "level": "avançado",
    "explanation": "Vertex shader transforma atributos de vértices em posição de clip e saídas interpoláveis. gl_Position recebe posição homogênea; divisão por w ocorre posteriormente no pipeline. GLSL possui versões e perfis diferentes para OpenGL, Vulkan e WebGL.",
    "practice": "Comece com shader mínimo, confirme versão e bindings. Em jogo 3D, use matriz de transformação consistente com API. Valide shader antes de integrar.",
    "example": "#version 450\nlayout(location=0) in vec3 position;\nvoid main(){gl_Position=vec4(position,1.0);}",
    "pitfalls": "Exemplo assume entrada já em clip space e perfil Vulkan GLSL. Não é shader Three.js pronto; compilação SPIR-V não demonstra renderização.",
    "exercise": "Compile vertex shader e valide módulo.",
    "expected": "SPIR-V válido com entrada location 0.",
    "related": [
      "glsl-fragment",
      "hlsl-stage",
      "wgsl-stage"
    ],
    "reference": "https://www.khronos.org/opengl/wiki/Core_Language_(GLSL)",
    "testLanguage": "glsl-vert"
  },
  {
    "id": "glsl-fragment",
    "title": "GLSL — fragment shader e materiais",
    "aliases": [
      "fragment shader glsl",
      "material glsl",
      "shader fragmento"
    ],
    "level": "avançado",
    "explanation": "Fragment shader calcula saídas por fragmento; texturas, iluminação e parâmetros de material podem participar. Interpolação, profundidade, blending e espaço de cor influenciam resultado final. Custo depende de resolução, overdraw e operações.",
    "practice": "Comece com cor constante, depois acrescente textura e iluminação. Meça GPU e compare aparência com referência. Use variantes simples em hardware fraco.",
    "example": "#version 450\nlayout(location=0) out vec4 color;\nvoid main(){color=vec4(0.2,0.6,0.9,1.0);}",
    "pitfalls": "Exemplo não amostra textura nem valida cor apresentada. SPIR-V Vulkan não é fonte WebGL direta. Não confunda alfa com transparência efetiva.",
    "exercise": "Valide shader de cor constante.",
    "expected": "Compilação e validação passam; teste visual separado.",
    "related": [
      "glsl-vertex",
      "shader-budget",
      "hlsl-stage"
    ],
    "reference": "https://www.khronos.org/opengl/wiki/Fragment_Shader",
    "testLanguage": "glsl-frag"
  },
  {
    "id": "hlsl-stage",
    "title": "HLSL — estágios e semânticas",
    "aliases": [
      "hlsl",
      "sv_position",
      "sv_target"
    ],
    "level": "avançado",
    "explanation": "HLSL descreve shaders usados no ecossistema Direct3D e por outras toolchains. Semânticas identificam entradas e saídas, como SV_Position e SV_Target. Perfil de shader, compilador e API determinam recursos disponíveis.",
    "practice": "Separe vertex e pixel shaders, defina contrato de dados e compile no backend alvo. Este teste usa glslang para SPIR-V, não DXC/DXIL.",
    "example": "float4 main() : SV_Target0 { return float4(0.2,0.6,0.9,1.0); }",
    "pitfalls": "Não trate compilação HLSL para SPIR-V como validação Direct3D. Layout, bindings e convenções podem variar.",
    "exercise": "Compile pixel shader para SPIR-V e valide.",
    "expected": "Módulo válido; execução Direct3D não testada.",
    "related": [
      "glsl-fragment",
      "wgsl-stage",
      "shader-budget"
    ],
    "reference": "https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-semantics",
    "testLanguage": "hlsl"
  },
  {
    "id": "wgsl-stage",
    "title": "WGSL — estágios e bindings WebGPU",
    "aliases": [
      "wgsl",
      "shader webgpu",
      "bindings wgsl"
    ],
    "level": "avançado",
    "explanation": "WGSL é linguagem de shaders WebGPU. Funções de entrada usam atributos @vertex, @fragment ou @compute. Recursos são associados por group e binding conforme layout do pipeline. Tipagem e validação de recursos seguem regras WebGPU.",
    "practice": "Crie shader mínimo, valide módulo e pipeline com dispositivo compatível. Depois conecte buffers e texturas com layout correto. Registre erros de compilação.",
    "example": "@fragment fn main() -> @location(0) vec4<f32> {\n  return vec4<f32>(0.2,0.6,0.9,1.0);\n}",
    "pitfalls": "Exemplo WGSL ilustrativo neste CP, sem compilador ou GPU obrigatórios. Não confunda WGSL com GLSL nem suporte de navegador com suporte de hardware.",
    "exercise": "Descreva saída do fragment shader.",
    "expected": "Vetor RGBA constante; execução visual pendente.",
    "related": [
      "glsl-vertex",
      "hlsl-stage",
      "shader-budget"
    ],
    "reference": "https://www.w3.org/TR/WGSL/",
    "testLanguage": "text"
  },
  {
    "id": "shader-budget",
    "title": "Otimização de shaders e orçamento gráfico",
    "aliases": [
      "otimização shaders",
      "custo shader",
      "overdraw shader"
    ],
    "level": "avançado",
    "explanation": "Custo gráfico depende de quantidade de invocações, resolução, overdraw, acesso a texturas, divergência e largura de banda. Reduzir instruções pode não melhorar gargalo de memória. Qualidade visual, iluminação e GPU alvo determinam escolhas.",
    "practice": "Compare variantes com mesma cena e câmera, registre frame time GPU quando disponível e use LOD, materiais compartilhados e resolução adaptativa conforme evidência.",
    "example": "const pixels=(w,h,scale)=>Math.round(w*scale)*Math.round(h*scale);if(pixels(1920,1080,0.5)!==518400)throw Error('pixels');",
    "pitfalls": "Reduzir resolução pela metade em cada eixo reduz pixels a um quarto, não garante quatro vezes mais FPS. Exemplo não mede GPU.",
    "exercise": "Calcule pixels a 50% de 1920x1080.",
    "expected": "518400 pixels.",
    "related": [
      "glsl-fragment",
      "hlsl-stage",
      "wgsl-stage"
    ],
    "reference": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices",
    "testLanguage": "js"
  },
  {
    "id": "interop-contract",
    "title": "Integração multilinguagem — ABI e contratos",
    "aliases": [
      "integração entre linguagens",
      "ffi multiplataforma",
      "contratos de interoperabilidade"
    ],
    "level": "avançado",
    "explanation": "Integração pode usar FFI, processos com protocolo de mensagens ou formatos de dados versionados. ABI exige tipos, convenção de chamada, alinhamento e propriedade compatíveis. Protocolos de processo reduzem acoplamento de memória, mas exigem limites, validação e tratamento de falhas.",
    "practice": "Escolha fronteira pequena: lógica nativa por ABI C ou comunicação por JSON validado. Teste os dois lados e recuse formatos desconhecidos. Registre versão e arquitetura.",
    "example": "const raw='{\"version\":1,\"hp\":42}';const x=JSON.parse(raw);if(x.version!==1||!Number.isSafeInteger(x.hp)||x.hp<0)throw Error('contract');if(x.hp!==42)throw Error('hp');",
    "pitfalls": "JSON não é autenticação nem sandbox. Não aceite comandos executáveis em mensagens. Exemplo testa validação local, não FFI.",
    "exercise": "Rejeite versão desconhecida e hp negativo.",
    "expected": "Contrato rejeita dados antes de alterar estado.",
    "related": [
      "zig-comptime",
      "for-ffi",
      "ex-process"
    ],
    "reference": "https://www.rfc-editor.org/rfc/rfc8259",
    "testLanguage": "js"
  }
];
