export const LOWLEVEL_LESSONS=[
  {
    "id": "c-array",
    "title": "Arrays e limites em C",
    "aliases": [
      "arrays c",
      "limites de arrays c"
    ],
    "level": "intermediário",
    "explanation": "Arrays armazenam elementos contíguos. Em parâmetros de função, uma declaração de array é ajustada para ponteiro; seu comprimento não acompanha o endereço. Acesso fora dos limites tem comportamento indefinido.",
    "practice": "Passe ponteiro e comprimento juntos; valide índices de mapas e buffers. Use size_t para tamanhos.",
    "example": "#include <assert.h>\n#include <stddef.h>\nint sum(const int *a,size_t n){int s=0;for(size_t i=0;i<n;i++)s+=a[i];return s;}\nint main(void){int a[]={1,2,3};assert(sum(a,3)==6);return 0;}",
    "pitfalls": "sizeof do parâmetro ponteiro não fornece o comprimento original. A soma presume valores pequenos.",
    "exercise": "Some um array vazio.",
    "expected": "Zero, sem acessar elementos.",
    "related": [
      "c-alloc",
      "c-binary",
      "c-layout"
    ],
    "reference": "https://en.cppreference.com/w/c/language/array",
    "testLanguage": "c"
  },
  {
    "id": "c-alloc",
    "title": "Alocação segura em C",
    "aliases": [
      "realloc c",
      "calloc c",
      "alocação segura c"
    ],
    "level": "avançado",
    "explanation": "malloc e calloc reservam armazenamento e podem falhar. realloc pode mover o bloco; se falhar com tamanho não zero, o bloco original continua válido. Calcular tamanho exige evitar overflow. Libere o bloco uma única vez.",
    "practice": "Verifique quantidade, multiplicação e retorno; conserve o ponteiro original até realloc ter sucesso.",
    "example": "#include <stdlib.h>\n#include <stdint.h>\n#include <assert.h>\nint main(void){size_t n=4;assert(n<=SIZE_MAX/sizeof(int));int*p=calloc(n,sizeof *p);if(!p)return 1;int*q=realloc(p,8*sizeof *p);if(!q){free(p);return 1;}p=q;p[7]=42;assert(p[7]==42);free(p);return 0;}",
    "pitfalls": "Não atribua realloc diretamente ao único ponteiro proprietário. Evite tamanho zero e inicialize a parte expandida antes de ler.",
    "exercise": "Descreva o tratamento de falha de realloc.",
    "expected": "Preservar e liberar o bloco original.",
    "related": [
      "c-array",
      "c-layout",
      "sanitizer-lab"
    ],
    "reference": "https://en.cppreference.com/w/c/memory/realloc",
    "testLanguage": "c"
  },
  {
    "id": "c-layout",
    "title": "Struct e alinhamento em C",
    "aliases": [
      "struct c",
      "padding c",
      "alinhamento de structs"
    ],
    "level": "intermediário",
    "explanation": "Struct agrupa membros em ordem declarada; o compilador pode inserir padding para alinhamento. sizeof inclui padding e offsetof indica deslocamento. O layout depende da ABI e dos tipos.",
    "practice": "Inspecione sizeof e offsetof. Serialize campos explicitamente em saves e arquivos de mapas.",
    "example": "#include <stddef.h>\n#include <assert.h>\nstruct Tile{char kind;int height;};\nint main(void){assert(offsetof(struct Tile,height)>=sizeof(char));assert(sizeof(struct Tile)>=offsetof(struct Tile,height)+sizeof(int));return 0;}",
    "pitfalls": "Não presuma tamanho fixo de struct ou que packing seja sempre vantajoso.",
    "exercise": "Verifique a posição de height.",
    "expected": "Use offsetof; o resultado depende do alvo.",
    "related": [
      "c-binary",
      "abi-native",
      "cache-layout"
    ],
    "reference": "https://en.cppreference.com/w/c/language/struct",
    "testLanguage": "c"
  },
  {
    "id": "c-binary",
    "title": "Leitura binária em C",
    "aliases": [
      "serialização binária c",
      "endianness c",
      "leitura binária c"
    ],
    "level": "avançado",
    "explanation": "Formatos binários definem larguras, ordem de bytes e limites. Montar inteiros a partir de bytes evita dependência de alinhamento e endianness do host. Converta para unsigned de largura adequada antes de deslocar.",
    "practice": "Valide quantidade de bytes, versão e limites antes de cada leitura; rejeite arquivo truncado.",
    "example": "#include <stdint.h>\n#include <stddef.h>\n#include <assert.h>\nint read32(const uint8_t*p,size_t n,uint32_t*out){if(n<4)return 0;*out=(uint32_t)p[0]|((uint32_t)p[1]<<8)|((uint32_t)p[2]<<16)|((uint32_t)p[3]<<24);return 1;}\nint main(void){uint8_t b[]={0x78,0x56,0x34,0x12};uint32_t x=0;assert(read32(b,4,&x)&&x==0x12345678u);assert(!read32(b,3,&x));return 0;}",
    "pitfalls": "Não faça cast de bytes para uint32_t sem respeitar alinhamento, aliasing e tamanho. O exemplo exige ponteiros válidos.",
    "exercise": "Leia 01 00 00 00 em little endian.",
    "expected": "Valor 1; entrada com três bytes é rejeitada.",
    "related": [
      "c-array",
      "c-layout",
      "arm-isa"
    ],
    "reference": "https://en.cppreference.com/w/c/types/integer",
    "testLanguage": "c"
  },
  {
    "id": "c-bits",
    "title": "Máscaras e operações de bits em C",
    "aliases": [
      "bitmask c",
      "operadores bitwise c"
    ],
    "level": "intermediário",
    "explanation": "Operadores &, |, ^ e ~ manipulam bits. Deslocamentos em inteiros sem sinal constroem máscaras de largura conhecida. Flags podem compactar estados discretos de controles e colisões.",
    "practice": "Defina bits distintos; teste combinação, remoção e consulta. Valide a largura antes de deslocar.",
    "example": "#include <stdint.h>\n#include <assert.h>\nint main(void){uint32_t moving=UINT32_C(1)<<0,jump=UINT32_C(1)<<1,flags=moving|jump;assert(flags&jump);flags&=~jump;assert(flags==moving);return 0;}",
    "pitfalls": "Deslocamento por quantidade igual ou superior à largura é inválido; & não equivale a &&.",
    "exercise": "Remova jump preservando moving.",
    "expected": "flags &= ~jump.",
    "related": [
      "c-binary",
      "x86-isa",
      "arm-isa"
    ],
    "reference": "https://en.cppreference.com/w/c/language/operator_arithmetic",
    "testLanguage": "c"
  },
  {
    "id": "cpp-move",
    "title": "Semântica de movimento C++",
    "aliases": [
      "move semantics",
      "std move"
    ],
    "level": "avançado",
    "explanation": "C++ diferencia cópia, movimento e referências. std::move converte a expressão para permitir selecionar sobrecarga de movimento; não transfere recurso sozinho. O estado do objeto movido depende do contrato do tipo.",
    "practice": "Prefira valores e retorno por valor. Use movimento para transferir propriedade de recursos e teste invariantes.",
    "example": "#include <memory>\n#include <utility>\n#include <cassert>\nint main(){auto a=std::make_unique<int>(7);auto b=std::move(a);assert(!a&&*b==7);}",
    "pitfalls": "Não suponha que todo objeto movido fica vazio. Não mova desnecessariamente variáveis locais no retorno.",
    "exercise": "Mova um unique_ptr.",
    "expected": "Destino possui recurso; origem nula.",
    "related": [
      "cpp-zero",
      "cpp-span",
      "cpp-errors"
    ],
    "reference": "https://en.cppreference.com/w/cpp/utility/move",
    "testLanguage": "cpp"
  },
  {
    "id": "cpp-zero",
    "title": "Rule of Zero e Rule of Five C++",
    "aliases": [
      "rule of zero",
      "rule of five",
      "regra dos cinco"
    ],
    "level": "avançado",
    "explanation": "Tipos com membros que gerenciam recursos podem delegar destruição, cópia e movimento aos membros. Rule of Zero evita funções especiais manuais. Ao gerenciar recurso bruto, revise todas as operações especiais e seus contratos.",
    "practice": "Use vector, string e smart pointers. Teste independência de cópias e proíba cópia quando propriedade for exclusiva.",
    "example": "#include <vector>\n#include <cassert>\nstruct Inventory{std::vector<int> items;};\nint main(){Inventory a{{1,2}};auto b=a;b.items[0]=9;assert(a.items[0]==1&&b.items[0]==9);}",
    "pitfalls": "Cópia superficial de ponteiro proprietário pode provocar double free. Não escreva cinco funções sem necessidade.",
    "exercise": "Altere somente a cópia do inventário.",
    "expected": "Original preservado.",
    "related": [
      "cpp-move",
      "cpp-span",
      "sanitizer-lab"
    ],
    "reference": "https://en.cppreference.com/w/cpp/language/rule_of_three",
    "testLanguage": "cpp"
  },
  {
    "id": "cpp-span",
    "title": "Vistas e std span C++",
    "aliases": [
      "std span",
      "span c++",
      "string view c++"
    ],
    "level": "intermediário",
    "explanation": "span é visão não proprietária de sequência contígua com tamanho; string_view também não possui caracteres. Vistas simplificam passagem de buffers, mas não prolongam sua vida útil nem validam automaticamente todos os índices.",
    "practice": "Use span<const T> para leitura de vértices. Mantenha armazenamento vivo e evite realocação durante uso.",
    "example": "#include <span>\n#include <array>\n#include <cassert>\nint sum(std::span<const int>s){int n=0;for(int v:s)n+=v;return n;}\nint main(){std::array<int,3>a{1,2,3};assert(sum(a)==6);}",
    "pitfalls": "Não retorne span de array local. Realocação de vector pode invalidar vistas.",
    "exercise": "Passe somente dois elementos.",
    "expected": "Uma subspan válida limita a sequência.",
    "related": [
      "cpp-move",
      "c-array",
      "cache-layout"
    ],
    "reference": "https://en.cppreference.com/w/cpp/container/span",
    "testLanguage": "cpp"
  },
  {
    "id": "cpp-errors",
    "title": "Erros e invariantes C++",
    "aliases": [
      "exception safety c++",
      "std optional",
      "tratamento de erros c++"
    ],
    "level": "avançado",
    "explanation": "Exceções propagam falhas e destroem objetos automáticos no unwinding. A garantia básica preserva invariantes, a forte preserva estado anterior, no-throw não lança. optional representa ausência, não necessariamente sua causa.",
    "practice": "Valide entrada antes de modificar estado; construa temporários e efetive mudança depois de sucesso. Use RAII.",
    "example": "#include <optional>\n#include <cassert>\nstd::optional<int> hp(int n){if(n<0||n>100)return {};return n;}\nint main(){assert(!hp(-1));assert(hp(42).value()==42);}",
    "pitfalls": "Não capture tudo e ignore. optional não informa motivo da falha. noexcept exige contrato real.",
    "exercise": "Rejeite vida acima de 100.",
    "expected": "Retorno sem valor e estado anterior preservado pelo chamador.",
    "related": [
      "cpp-zero",
      "cpp-move",
      "sanitizer-lab"
    ],
    "reference": "https://en.cppreference.com/w/cpp/language/exceptions",
    "testLanguage": "cpp"
  },
  {
    "id": "cpp-poly",
    "title": "Polimorfismo e composição C++",
    "aliases": [
      "virtual c++",
      "polimorfismo c++",
      "composição c++"
    ],
    "level": "intermediário",
    "explanation": "Funções virtuais permitem despacho pela classe dinâmica via referência ou ponteiro. Uma base destruída polimorficamente precisa de destrutor virtual adequado. Composição reúne componentes sem hierarquia profunda.",
    "practice": "Use interfaces pequenas para backends e entidades. Meça o custo de despacho antes de substituir arquitetura.",
    "example": "#include <memory>\n#include <cassert>\nstruct Actor{virtual int hp()const=0;virtual ~Actor()=default;};\nstruct Enemy:Actor{int hp()const override{return 30;}};\nint main(){std::unique_ptr<Actor>a=std::make_unique<Enemy>();assert(a->hp()==30);}",
    "pitfalls": "Passar derivado por valor como base pode causar slicing. Cuidado com chamadas virtuais em construtores.",
    "exercise": "Crie outra implementação de Actor.",
    "expected": "A interface hp permanece.",
    "related": [
      "cpp-zero",
      "cache-layout",
      "engine-core"
    ],
    "reference": "https://en.cppreference.com/w/cpp/language/virtual",
    "testLanguage": "cpp"
  },
  {
    "id": "cpp-atomic",
    "title": "Atomics e publicação de dados C++",
    "aliases": [
      "memory order c++",
      "acquire release",
      "atomics avançados c++"
    ],
    "level": "avançado",
    "explanation": "Uma store release e load acquire que observa seu valor podem sincronizar publicação de outros dados. relaxed garante atomicidade da operação, mas não estabelece essa sincronização. A segurança depende do protocolo completo.",
    "practice": "Prefira mutex ou fila testada. Defina quem escreve, quando se lê e como reiniciar o protocolo.",
    "example": "#include <atomic>\n#include <thread>\n#include <cassert>\nint main(){int data=0;std::atomic<bool>ready{false};std::thread t([&]{data=42;ready.store(true,std::memory_order_release);});while(!ready.load(std::memory_order_acquire))std::this_thread::yield();assert(data==42);t.join();}",
    "pitfalls": "Não reutilize esse protocolo para múltiplos produtores sem novo desenho. Busy wait consome CPU.",
    "exercise": "Por que não ler data antes de ready?",
    "expected": "Não há sincronização estabelecida.",
    "related": [
      "abi-native",
      "cache-layout",
      "engine-core"
    ],
    "reference": "https://en.cppreference.com/w/cpp/atomic/memory_order",
    "testLanguage": "cpp"
  },
  {
    "id": "cache-layout",
    "title": "Localidade de dados em engines",
    "aliases": [
      "cache em engines",
      "false sharing",
      "localidade de dados"
    ],
    "level": "avançado",
    "explanation": "Caches trabalham com blocos de memória. Percorrer dados contíguos pode aproveitar localidade espacial. False sharing ocorre quando threads escrevem objetos distintos na mesma linha de cache, gerando tráfego de coerência. Layout afeta vetorização e largura de banda.",
    "practice": "Separe atributos frequentes de dados frios. Compare AoS e SoA com mesma lógica e hardware.",
    "example": "#include <array>\n#include <cassert>\nint main(){std::array<float,4>x{0,1,2,3},v{2,2,2,2};for(unsigned i=0;i<x.size();++i)x[i]+=v[i]*0.5f;assert(x[0]==1&&x[3]==4);}",
    "pitfalls": "Largura de linha varia; alinhar tudo aumenta memória. O exemplo testa cálculo, não desempenho.",
    "exercise": "Compare layouts com milhares de entidades.",
    "expected": "Saídas equivalentes e medições repetidas.",
    "related": [
      "simd-x86",
      "cpp-span",
      "engine-core"
    ],
    "reference": "https://gameprogrammingpatterns.com/data-locality.html",
    "testLanguage": "cpp"
  },
  {
    "id": "x86-isa",
    "title": "Assembly x86-64 e registradores",
    "aliases": [
      "assembly",
      "assembly x86",
      "assembly x64"
    ],
    "level": "avançado",
    "explanation": "x86-64 possui registradores gerais, flags e instruções de tamanho variável. Instruções podem usar registradores e memória; saltos condicionais dependem de flags. Sintaxe AT&T difere da Intel. A ISA não define sozinha a convenção de chamadas.",
    "practice": "Leia disassembly de função pequena; identifique argumentos conforme ABI e retorno. Compare Debug e Release.",
    "example": ".text\n.globl jarvis_add\n.type jarvis_add,@function\njarvis_add:\n leal (%rdi,%rsi),%eax\n ret\n.section .note.GNU-stack,\"\",@progbits",
    "pitfalls": "Exemplo GNU assembler System V Linux, não MSVC Windows. Registradores não equivalem diretamente a variáveis.",
    "exercise": "Chame jarvis_add(7,5).",
    "expected": "Retorna 12 no ambiente System V x86-64.",
    "related": [
      "abi-native",
      "asm-branch",
      "simd-x86"
    ],
    "reference": "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html",
    "testLanguage": "asm-add"
  },
  {
    "id": "asm-branch",
    "title": "Comparações e saltos Assembly x86",
    "aliases": [
      "saltos assembly",
      "flags x86",
      "cmp assembly"
    ],
    "level": "avançado",
    "explanation": "CMP atualiza flags por subtração conceitual sem guardar o resultado. Saltos interpretam flags conforme comparação com ou sem sinal. No ABI System V x86-64 os argumentos inteiros iniciais usam registradores correspondentes e int retorna em EAX.",
    "practice": "Teste negativos, iguais e positivos, acompanhe flags no debugger.",
    "example": ".text\n.globl jarvis_max\n.type jarvis_max,@function\njarvis_max:\n movl %edi,%eax\n cmpl %esi,%edi\n jge 1f\n movl %esi,%eax\n1:\n ret\n.section .note.GNU-stack,\"\",@progbits",
    "pitfalls": "jge compara com sinal; unsigned exige outra condição. AT&T usa fonte,destino.",
    "exercise": "Calcule max(-4,-2) e max(5,5).",
    "expected": "-2 e 5.",
    "related": [
      "x86-isa",
      "abi-native",
      "c-bits"
    ],
    "reference": "https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html",
    "testLanguage": "asm-max"
  },
  {
    "id": "abi-native",
    "title": "ABI x64 e convenções de chamada",
    "aliases": [
      "abi x64",
      "system v abi",
      "windows x64 abi"
    ],
    "level": "avançado",
    "explanation": "ABI define chamadas, layout, alinhamento e preservação de registradores. System V AMD64 usa RDI, RSI, RDX, RCX, R8 e R9 para primeiros argumentos inteiros; Windows x64 usa RCX, RDX, R8 e R9 e requer espaço de sombra. Retornos e agregados têm regras próprias.",
    "practice": "Use compilador e headers compatíveis em FFI. Inspecione símbolos e teste funções antes de integrar bibliotecas.",
    "example": "#include <stdint.h>\n#include <assert.h>\nuint64_t combine(uint32_t a,uint32_t b){return ((uint64_t)a<<32)|b;}\nint main(void){assert(combine(1,2)==UINT64_C(0x100000002));return 0;}",
    "pitfalls": "Não misture convenções diretamente. Não presuma layout de structs ou alinhamento da pilha.",
    "exercise": "Compare primeiro argumento inteiro.",
    "expected": "RDI no System V, RCX no Windows x64.",
    "related": [
      "x86-isa",
      "arm-isa",
      "c-layout"
    ],
    "reference": "https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention",
    "testLanguage": "c"
  },
  {
    "id": "arm-isa",
    "title": "Arquitetura AArch64 e Assembly ARM",
    "aliases": [
      "assembly arm",
      "arm64 assembly"
    ],
    "level": "avançado",
    "explanation": "AArch64 possui registradores X0 a X30 de 64 bits e visões W de 32 bits. É ISA distinta de ARM32 e x86. AAPCS64 define passagem de argumentos e preservação, usando X0 a X7 conforme tipo. SO e ABI influenciam binário.",
    "practice": "Identifique CPU, sistema e userspace antes de portar; escolha toolchain e teste no aparelho.",
    "example": "// GNU assembler AArch64, ilustrativo:\n// add w0, w0, w1\n// ret",
    "pitfalls": "Não foi montado nem executado em ARM neste CP. R36S exige confirmação real de sistema e ABI.",
    "exercise": "Por que EXE x86-64 não roda diretamente em Linux ARM?",
    "expected": "ISA e ABI/formato diferentes.",
    "related": [
      "abi-native",
      "neon-arm",
      "cross-build"
    ],
    "reference": "https://github.com/ARM-software/abi-aa",
    "testLanguage": "text"
  },
  {
    "id": "simd-x86",
    "title": "SIMD x86 com SSE2",
    "aliases": [
      "sse2",
      "simd x86",
      "intrinsics x86"
    ],
    "level": "avançado",
    "explanation": "SIMD aplica operações a várias lanes. SSE2 pertence à base x86-64 e fornece vetores de 128 bits. Intrinsics expressam operações da ISA em linguagem de alto nível. Extensões AVX exigem suporte de CPU e sistema.",
    "practice": "Comece por versão escalar correta. Compare resultados, trate cauda e alinhamento. Selecione extensões opcionais conforme capacidade.",
    "example": "#include <emmintrin.h>\n#include <cassert>\nint main(){float a[4]={1,2,3,4},b[4]={5,6,7,8},out[4];_mm_storeu_ps(out,_mm_add_ps(_mm_loadu_ps(a),_mm_loadu_ps(b)));assert(out[0]==6&&out[3]==12);}",
    "pitfalls": "O exemplo usa float SSE, disponível em x86-64. Não leia além do buffer. SIMD não garante ganho.",
    "exercise": "Compare quatro somas com escalar.",
    "expected": "6,8,10,12.",
    "related": [
      "cache-layout",
      "x86-isa",
      "neon-arm"
    ],
    "reference": "https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html",
    "testLanguage": "cpp"
  },
  {
    "id": "neon-arm",
    "title": "SIMD ARM com NEON",
    "aliases": [
      "simd arm",
      "intrinsics arm"
    ],
    "level": "avançado",
    "explanation": "Advanced SIMD permite operações vetoriais em ARM compatível. Intrinsics descrevem vetores e operações. Disponibilidade depende de arquitetura e configuração; variantes têm semântica e requisitos próprios.",
    "practice": "Mantenha fallback escalar. Teste resultados em ARM real e meça largura de banda, temperatura e tempo de quadro.",
    "example": "// Ilustrativo, requer alvo ARM e arm_neon.h:\n// float32x4_t v=vaddq_f32(a,b);",
    "pitfalls": "Não foi executado em ARM. Não prometa aceleração ou suporte a toda CPU. Cuide de alinhamento, limites e cauda.",
    "exercise": "Projete fallback de soma de vetores.",
    "expected": "Resultados equivalentes com tolerância numérica.",
    "related": [
      "arm-isa",
      "simd-x86",
      "cross-build"
    ],
    "reference": "https://arm-software.github.io/acle/neon_intrinsics/advsimd.html",
    "testLanguage": "text"
  },
  {
    "id": "cross-build",
    "title": "Toolchains e sysroot para compilação cruzada",
    "aliases": [
      "sysroot",
      "toolchain cmake",
      "compilação cruzada avançada"
    ],
    "level": "avançado",
    "explanation": "Cross build separa ferramentas do host de bibliotecas do alvo. Sysroot representa headers e bibliotecas do destino. CMake toolchain informa compilador, sistema e busca. libc e ABI precisam combinar com distribuição.",
    "practice": "Defina target e sysroot, compile função simples, inspecione formato e execute no hardware. Registre versões e flags.",
    "example": "cmake -S . -B build-arm -DCMAKE_TOOLCHAIN_FILE=arm-toolchain.cmake\ncmake --build build-arm",
    "pitfalls": "O comando requer arquivo e toolchain reais. Cross build não garante drivers ou inicialização.",
    "exercise": "Liste insumos para Linux ARM64.",
    "expected": "Compilador, linker, sysroot, bibliotecas e teste real.",
    "related": [
      "arm-isa",
      "abi-native",
      "neon-arm"
    ],
    "reference": "https://cmake.org/cmake/help/latest/manual/cmake-toolchains.7.html",
    "testLanguage": "text"
  },
  {
    "id": "sanitizer-lab",
    "title": "Validação de memória com ASan e UBSan",
    "aliases": [
      "laboratório asan",
      "validação de memória c++",
      "asan ubsan c++"
    ],
    "level": "avançado",
    "explanation": "ASan detecta várias violações de memória e UBSan instrumenta operações indefinidas específicas. Cobertura depende dos caminhos exercitados; aprovação não demonstra ausência de todos os bugs.",
    "practice": "Compile exemplos próprios com sanitizadores, execute casos válidos e rejeições artificiais em processos separados. Preserve diagnóstico e saída.",
    "example": "#include <vector>\n#include <cassert>\nint main(){std::vector<int>v(8,3);for(auto&x:v)x+=1;assert(v.at(7)==4);}",
    "pitfalls": "Instrumentação altera tempo e memória. Não compare como benchmark Release. Não execute código arbitrário do chat.",
    "exercise": "Valide escrita dentro de limites e falha artificial isolada.",
    "expected": "Caso válido passa; falha deve ser detectada.",
    "related": [
      "c-alloc",
      "cpp-zero",
      "cpp-errors"
    ],
    "reference": "https://clang.llvm.org/docs/AddressSanitizer.html",
    "testLanguage": "cpp"
  },
  {
    "id": "engine-core",
    "title": "Arquitetura de engine nativa C++",
    "aliases": [
      "engine nativa c++",
      "arquitetura engine c++",
      "simulação determinística c++"
    ],
    "level": "avançado",
    "explanation": "Engine separa simulação, plataforma, renderer, áudio e persistência. Interfaces evitam acoplar regras ao backend. Passo fixo, entradas registradas e seeds explícitas ajudam reprodução; determinismo multiplataforma exige cuidado adicional.",
    "practice": "Comece por núcleo headless, teste colisões e transições, conecte backend depois. Limite recursos e meça antes de otimizar.",
    "example": "#include <cassert>\nstruct World{int x=0;void tick(int input){x+=input;}};\nint main(){World a,b;for(int i=0;i<60;i++){a.tick(2);b.tick(2);}assert(a.x==120&&a.x==b.x);}",
    "pitfalls": "Exemplo não é engine gráfica. Float, concorrência e ordem de iteração podem quebrar determinismo.",
    "exercise": "Reproduza sequência de entradas.",
    "expected": "Estados finais iguais no teste controlado.",
    "related": [
      "cache-layout",
      "cpp-poly",
      "cpp-atomic"
    ],
    "reference": "https://gameprogrammingpatterns.com/game-loop.html",
    "testLanguage": "cpp"
  }
];
