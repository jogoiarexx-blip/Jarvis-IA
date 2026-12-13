export const RUST_LESSONS=[
  {
    "id": "ownership",
    "title": "Ownership em Rust",
    "aliases": [
      "ownership",
      "propriedade rust",
      "ownership rust"
    ],
    "level": "intermediário",
    "explanation": "Cada valor tem um proprietário; a transferência de um valor não Copy invalida o vínculo anterior. Ao terminar a vida útil, o proprietário libera os recursos por Drop quando aplicável. A regra permite controlar memória sem coletor de lixo obrigatório e sem exigir free manual para objetos comuns.",
    "practice": "Modele a propriedade de entidades e assets antes de implementar. Passe referências para leitura e transfira o valor quando a função realmente assumir responsabilidade.",
    "example": "fn main(){let a=String::from(\"jogo\");let b=a;assert_eq!(b,\"jogo\");}",
    "pitfalls": "Usar a após a transferência falha na compilação. Clone pode alocar e copiar conteúdo; não o use apenas para silenciar o compilador.",
    "exercise": "Transfira uma String para uma função e devolva seu comprimento.",
    "expected": "A função possui a String; o vínculo anterior não é mais utilizável.",
    "related": [
      "borrowing",
      "lifetimes",
      "drop-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html"
  },
  {
    "id": "borrowing",
    "title": "Borrowing e referências Rust",
    "aliases": [
      "borrowing",
      "borrow checker",
      "empréstimos rust",
      "referências rust"
    ],
    "level": "intermediário",
    "explanation": "Referências emprestam acesso sem transferir propriedade. Para uma região de memória, referências compartilhadas permitem leitura conforme os contratos de interior mutability; uma referência mutável fornece acesso exclusivo durante o empréstimo. O compilador verifica usos e validade.",
    "practice": "Receba &World para consultar e &mut World para alterar. Separe fases de atualização e desenho para reduzir empréstimos conflitantes.",
    "example": "fn main(){let mut v=vec![1,2];let r=&mut v;r.push(3);assert_eq!(v.len(),3);}",
    "pitfalls": "Não mantenha um empréstimo mutável enquanto usa outro acesso conflitante. Índices estáveis ou divisão de campos podem resolver o desenho sem clones.",
    "exercise": "Leia o comprimento de um vetor sem transferi-lo.",
    "expected": "Uma função que recebe &[i32] pode retornar len e o vetor permanece disponível.",
    "related": [
      "ownership",
      "lifetimes",
      "slices-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html"
  },
  {
    "id": "lifetimes",
    "title": "Lifetimes em Rust",
    "aliases": [
      "lifetimes",
      "lifetime rust",
      "tempo de vida rust"
    ],
    "level": "avançado",
    "explanation": "Lifetimes relacionam validade de referências. Anotações como 'a expressam relações entre entradas e saídas; não prolongam a vida de um objeto. O compilador infere muitas relações e aplica regras de elisão em assinaturas simples.",
    "practice": "Retorne referência apenas se o dado pertence a uma entrada que permanece válida. Retorne valor possuído quando criar texto ou estrutura local.",
    "example": "fn first<'a>(a:&'a str,_b:&str)->&'a str{a}\nfn main(){assert_eq!(first(\"mapa\",\"fase\"),\"mapa\");}",
    "pitfalls": "Não use 'static para esconder erro de vida útil. Retornar referência a String local é inválido.",
    "exercise": "Explique por que uma referência a variável local não pode escapar da função.",
    "expected": "O objeto termina sua vida antes de o chamador usar a referência.",
    "related": [
      "ownership",
      "borrowing",
      "traits-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html"
  },
  {
    "id": "types-rust",
    "title": "Tipos e conversões Rust",
    "aliases": [
      "tipos rust",
      "variáveis rust",
      "conversões rust"
    ],
    "level": "básico",
    "explanation": "Rust possui inteiros de larguras específicas, usize para tamanhos e índices, floats, bool, char e tipos compostos. let é imutável por padrão; mut permite mudança. Conversões as podem truncar ou perder precisão; TryFrom permite tratar conversões que falham.",
    "practice": "Use tipos coerentes com formatos de save e coordenadas. Trate overflow com checked_add quando entrada não é confiável.",
    "example": "fn main(){let x=250u8;assert_eq!(x.checked_add(10),None);assert!(u8::try_from(300u16).is_err());}",
    "pitfalls": "Overflow inteiro pode falhar ou envolver conforme configuração e operação. Não confunda char Unicode com byte.",
    "exercise": "Converta 300u16 em u8 sem truncar silenciosamente.",
    "expected": "u8::try_from retorna Err.",
    "related": [
      "option-rust",
      "result-rust",
      "struct-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch03-02-data-types.html"
  },
  {
    "id": "struct-rust",
    "title": "Structs e impl Rust",
    "aliases": [
      "struct rust",
      "impl rust",
      "structs rust"
    ],
    "level": "básico",
    "explanation": "Struct agrupa campos tipados; impl define métodos associados. &self consulta, &mut self modifica e self pode consumir o objeto. Campos privados em módulos ajudam a manter invariantes.",
    "practice": "Separe estado do jogador da renderização. Defina métodos de dano com limites de vida e teste sem abrir janela.",
    "example": "struct Player{hp:u32}\nimpl Player{fn damage(&mut self,n:u32){self.hp=self.hp.saturating_sub(n);}}\nfn main(){let mut p=Player{hp:5};p.damage(8);assert_eq!(p.hp,0);}",
    "pitfalls": "Não exponha todos os campos se mudanças externas violarem invariantes. Métodos não são despacho dinâmico por padrão.",
    "exercise": "Implemente dano que nunca produz vida negativa.",
    "expected": "Dano acima da vida produz zero.",
    "related": [
      "types-rust",
      "enums-rust",
      "traits-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch05-03-method-syntax.html"
  },
  {
    "id": "enums-rust",
    "title": "Enums e match Rust",
    "aliases": [
      "enum rust",
      "match rust",
      "pattern matching rust"
    ],
    "level": "intermediário",
    "explanation": "Enums podem ter variantes com dados distintos. match decompõe valores por padrões e precisa ser exaustivo. Estados de jogo podem expressar dados válidos para cada fase em vez de vários booleanos independentes.",
    "practice": "Modele menu, gameplay e fim de partida em enum. Use match para atualizar a cena e transições explícitas.",
    "example": "enum State{Menu,Playing(u32),Done}\nfn main(){let s=State::Playing(3);let n=match s{State::Playing(v)=>v,State::Menu|State::Done=>0};assert_eq!(n,3);}",
    "pitfalls": "Um wildcard pode ocultar nova variante que deveria ter tratamento próprio. Casar por valor pode mover conteúdo.",
    "exercise": "Acrescente estado Paused e atualize match.",
    "expected": "Todos os estados relevantes devem estar tratados.",
    "related": [
      "struct-rust",
      "option-rust",
      "game-loop-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch06-02-match.html"
  },
  {
    "id": "option-rust",
    "title": "Option em Rust",
    "aliases": [
      "option rust",
      "some none rust"
    ],
    "level": "intermediário",
    "explanation": "Option<T> representa presença Some(T) ou ausência None. Operações map, and_then e unwrap_or permitem compor valores opcionais sem ponteiro nulo implícito.",
    "practice": "Use get de vetores para índices vindos de mapa ou jogador. Trate ausência como parte normal da lógica.",
    "example": "fn main(){let items=[10,20];assert_eq!(items.get(2).copied().unwrap_or(0),0);}",
    "pitfalls": "unwrap em None causa panic. Valor padrão pode esconder erro quando ausência deve ser informada.",
    "exercise": "Busque índice 5 em array de dois elementos.",
    "expected": "get retorna None sem acesso fora dos limites.",
    "related": [
      "enums-rust",
      "result-rust",
      "collections-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html"
  },
  {
    "id": "result-rust",
    "title": "Result e tratamento de erros Rust",
    "aliases": [
      "result rust",
      "tratamento de erros rust",
      "operador interrogação rust"
    ],
    "level": "intermediário",
    "explanation": "Result<T,E> separa sucesso Ok de erro Err. O operador ? propaga erro compatível com o retorno da função. Erros recuperáveis devem preservar contexto; panic indica condição que não será tratada normalmente naquele ponto.",
    "practice": "Valide parâmetros de saves, mapas e arquivos. Propague falhas de leitura sem sobrescrever arquivos bons ou transformar tudo em panic.",
    "example": "fn parse(s:&str)->Result<u32,std::num::ParseIntError>{let n=s.parse::<u32>()?;Ok(n)}\nfn main(){assert_eq!(parse(\"42\").unwrap(),42);assert!(parse(\"x\").is_err());}",
    "pitfalls": "Não use unwrap indiscriminadamente em dados externos. Não descarte causa de erro ao mapear para mensagem genérica.",
    "exercise": "Leia um número inválido e trate o erro.",
    "expected": "Resultado Err, sem panic.",
    "related": [
      "option-rust",
      "types-rust",
      "tests-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html"
  },
  {
    "id": "slices-rust",
    "title": "Slices e Strings Rust",
    "aliases": [
      "slice rust",
      "slices rust",
      "string rust",
      "str rust"
    ],
    "level": "intermediário",
    "explanation": "&[T] é visão emprestada de sequência; &str representa texto UTF-8 válido. String possui buffer de texto. Índices de bytes não correspondem sempre a caracteres, e limites de slice de texto precisam estar em fronteiras UTF-8.",
    "practice": "Receba &str em funções de leitura e &[T] para buffers. Use chars quando precisar iterar valores Unicode e get para fronteiras opcionais.",
    "example": "fn main(){let s=\"ação\";assert_eq!(s.chars().count(),4);assert!(s.get(0..2).is_none());}",
    "pitfalls": "Não indexe String por inteiro como em arrays. chars não conta necessariamente grafemas percebidos pelo usuário.",
    "exercise": "Conte caracteres de ação e compare com len.",
    "expected": "Quatro valores Unicode; comprimento UTF-8 é seis bytes.",
    "related": [
      "borrowing",
      "lifetimes",
      "collections-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch04-03-slices.html"
  },
  {
    "id": "collections-rust",
    "title": "Vec e HashMap Rust",
    "aliases": [
      "vec rust",
      "hashmap rust",
      "coleções rust"
    ],
    "level": "intermediário",
    "explanation": "Vec armazena elementos contiguamente e pode realocar ao crescer. HashMap associa chaves e valores; entry permite combinar consulta e inserção. Capacidade e comprimento são distintos, e referências a elementos podem impedir alterações concorrentes na coleção.",
    "practice": "Reserve capacidade para entidades de tamanho conhecido, mantenha IDs em vez de referências longas e separe remoção da iteração.",
    "example": "fn main(){let mut m=std::collections::HashMap::new();*m.entry(\"gold\").or_insert(0)+=3;assert_eq!(m[\"gold\"],3);}",
    "pitfalls": "Não dependa da ordem de HashMap. Indexação direta pode panic; use get para dados externos.",
    "exercise": "Some dois itens à chave gold.",
    "expected": "Use entry e obtenha cinco.",
    "related": [
      "borrowing",
      "option-rust",
      "iterators-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch08-01-vectors.html"
  },
  {
    "id": "traits-rust",
    "title": "Traits e generics Rust",
    "aliases": [
      "trait rust",
      "traits rust",
      "generics rust"
    ],
    "level": "avançado",
    "explanation": "Traits descrevem comportamentos que tipos implementam. Parâmetros genéricos com bounds permitem exigir operações em compilação. Trait objects como dyn Trait permitem despacho dinâmico para traits compatíveis, normalmente através de referência ou Box.",
    "practice": "Defina trait para atualização de entidades ou backend. Escolha genéricos para tipos conhecidos e despacho dinâmico para coleções heterogêneas quando adequado.",
    "example": "trait Damage{fn damage(&self)->u32;}\nstruct Sword;impl Damage for Sword{fn damage(&self)->u32{5}}\nfn hit<T:Damage>(w:&T)->u32{w.damage()}\nfn main(){assert_eq!(hit(&Sword),5);}",
    "pitfalls": "Não presuma que todo trait pode ser usado como dyn. Genéricos podem aumentar tamanho de binário por monomorfização.",
    "exercise": "Implemente Damage em outro tipo.",
    "expected": "hit funciona sem mudar a assinatura.",
    "related": [
      "struct-rust",
      "lifetimes",
      "ecs-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch10-02-traits.html"
  },
  {
    "id": "iterators-rust",
    "title": "Iteradores e closures Rust",
    "aliases": [
      "iteradores rust",
      "iterator rust",
      "closures rust"
    ],
    "level": "intermediário",
    "explanation": "Iteradores produzem valores sob demanda. Adaptadores como map e filter são preguiçosos; consumidores como sum e collect realizam processamento. iter empresta, iter_mut empresta mutavelmente, into_iter pode consumir a coleção.",
    "practice": "Use iteradores para filtros de entidades e laços simples quando melhorarem legibilidade. Meça alocações ao usar collect.",
    "example": "fn main(){let v=vec![1,2,3];let sum:i32=v.iter().filter(|&&x|x>1).sum();assert_eq!(sum,5);assert_eq!(v.len(),3);}",
    "pitfalls": "Não suponha que toda cadeia é mais rápida. Capturas de closure podem mover ou emprestar dados conforme uso.",
    "exercise": "Some apenas valores maiores que dois em [1,2,3,4].",
    "expected": "Resultado sete.",
    "related": [
      "collections-rust",
      "borrowing",
      "traits-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch13-02-iterators.html"
  },
  {
    "id": "drop-rust",
    "title": "Drop e smart pointers Rust",
    "aliases": [
      "drop rust",
      "box rust",
      "rc rust",
      "arc rust",
      "smart pointers rust"
    ],
    "level": "avançado",
    "explanation": "Box<T> possui valor alocado; Rc<T> compartilha propriedade em uma thread; Arc<T> usa contagem atômica adequada a compartilhamento quando o tipo também satisfaz requisitos de thread. Drop permite limpeza quando o objeto é destruído. Weak evita certos ciclos de propriedade.",
    "practice": "Use Box para valores que precisam de indireção, Arc para dados compartilhados realmente necessários e ownership direto como padrão.",
    "example": "fn main(){let a=std::rc::Rc::new(String::from(\"asset\"));let b=a.clone();assert_eq!(std::rc::Rc::strong_count(&b),2);drop(a);assert_eq!(std::rc::Rc::strong_count(&b),1);}",
    "pitfalls": "Arc não torna qualquer conteúdo mutável seguro. Ciclos de Rc/Arc podem vazar memória. Drop não garante execução em abort.",
    "exercise": "Descreva a diferença entre clone de Rc e clone de String.",
    "expected": "Rc aumenta contagem; String normalmente copia o buffer.",
    "related": [
      "ownership",
      "threads-rust",
      "borrowing"
    ],
    "reference": "https://doc.rust-lang.org/book/ch15-00-smart-pointers.html"
  },
  {
    "id": "threads-rust",
    "title": "Concorrência e Send/Sync Rust",
    "aliases": [
      "threads rust",
      "send sync rust",
      "mutex rust",
      "concorrência rust"
    ],
    "level": "avançado",
    "explanation": "Send indica que um tipo pode ser transferido entre threads; Sync indica que referências compartilhadas podem ser compartilhadas com segurança. Mutex protege acesso, canais transferem mensagens e thread::scope permite empréstimos limitados ao escopo.",
    "practice": "Separe carregamento e simulação por mensagens. Não bloqueie a renderização aguardando recursos demorados; limite filas.",
    "example": "fn main(){let value=std::sync::Arc::new(std::sync::Mutex::new(0));let v=value.clone();std::thread::spawn(move||*v.lock().unwrap()+=1).join().unwrap();assert_eq!(*value.lock().unwrap(),1);}",
    "pitfalls": "Rust seguro evita data races, mas não deadlocks, starvation ou erros de protocolo. Trate mutex envenenado conforme contexto.",
    "exercise": "Atualize contador em duas threads e aguarde join.",
    "expected": "Resultado dois com sincronização.",
    "related": [
      "drop-rust",
      "ownership",
      "async-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch16-00-concurrency.html"
  },
  {
    "id": "async-rust",
    "title": "Async e Future Rust",
    "aliases": [
      "async rust",
      "future rust",
      "await rust"
    ],
    "level": "avançado",
    "explanation": "Uma função async produz Future. O executor faz polling e a tarefa pode suspender em await até o progresso necessário. A biblioteca padrão fornece contratos, mas não um runtime assíncrono geral completo. Async não equivale a paralelismo.",
    "practice": "Use I/O assíncrono para operações externas e tarefas CPU em workers apropriados. Não faça trabalho bloqueante longo no executor.",
    "example": "async fn load()->u32{42}\nfn main(){let _future=load();}",
    "pitfalls": "Criar Future não garante executar seu corpo. Bloqueios e cancelamento precisam ser tratados; exemplo não executa a Future.",
    "exercise": "Explique a diferença entre criar uma Future e esperar sua conclusão.",
    "expected": "A criação produz estado; executor/poll permite avançar até Ready.",
    "related": [
      "threads-rust",
      "result-rust",
      "traits-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch17-01-futures-and-syntax.html"
  },
  {
    "id": "modules-rust",
    "title": "Módulos e crates Rust",
    "aliases": [
      "módulos rust",
      "crate rust",
      "mod rust"
    ],
    "level": "intermediário",
    "explanation": "Crate é unidade de compilação; pacote Cargo pode conter crate biblioteca e executáveis. mod organiza namespace e visibilidade, pub expõe itens e use importa nomes. Uma API pública deve preservar contratos internos.",
    "practice": "Separe game core em lib.rs e launcher em main.rs; organize física, input e renderização em módulos.",
    "example": "mod combat{pub fn damage(hp:u32,n:u32)->u32{hp.saturating_sub(n)}}\nfn main(){assert_eq!(combat::damage(5,9),0);}",
    "pitfalls": "use não carrega arquivo arbitrário. pub não torna todos os campos internos públicos. Dependências são parte do manifesto.",
    "exercise": "Exponha somente a função de dano.",
    "expected": "Módulo pode ocultar detalhes internos.",
    "related": [
      "struct-rust",
      "cargo-rust",
      "tests-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html"
  },
  {
    "id": "cargo-rust",
    "title": "Cargo, manifestos e dependências",
    "aliases": [
      "cargo.toml",
      "cargo build",
      "cargo lock",
      "dependências rust",
      "cargo avançado"
    ],
    "level": "intermediário",
    "explanation": "Cargo gerencia pacotes, dependências, build e testes. Cargo.toml declara requisitos, Cargo.lock registra versões resolvidas; --locked impede atualização inesperada do lockfile. Build scripts e macros procedurais podem executar código durante compilação.",
    "practice": "Fixe toolchain, revise dependências e preserve Cargo.lock de aplicativos. Para lógica sem dependências externas, use cargo test --offline --locked após gerar lockfile.",
    "example": "cargo generate-lockfile --offline\ncargo test --offline --locked\ncargo build --release --locked",
    "pitfalls": "Não rode Cargo de repositórios desconhecidos com credenciais. Um pacote resolvido não garante segurança ou licença adequada.",
    "exercise": "Identifique arquivos necessários para repetir o build.",
    "expected": "Manifesto, lockfile, toolchain e fontes da revisão.",
    "related": [
      "modules-rust",
      "profiles-rust",
      "tests-rust"
    ],
    "reference": "https://doc.rust-lang.org/cargo/reference/manifest.html"
  },
  {
    "id": "tests-rust",
    "title": "Testes automatizados Rust",
    "aliases": [
      "cargo test",
      "testes rust",
      "test rust"
    ],
    "level": "intermediário",
    "explanation": "Rust possui harness de testes integrado. #[test] marca funções e assert macros verificam invariantes; testes de integração exercitam API pública. cargo test também pode executar doctests. Testes de compilação negativa podem verificar que contratos de tipos são rejeitados.",
    "practice": "Teste colisão, vida, parsing e simulação com seeds fixas. Separe testes que necessitam GPU ou dispositivo.",
    "example": "fn damage(hp:u32,n:u32)->u32{hp.saturating_sub(n)}\n#[test] fn no_negative(){assert_eq!(damage(2,3),0);}\nfn main(){assert_eq!(damage(10,3),7);}",
    "pitfalls": "Não confunda teste de lógica com teste gráfico. Não ignore falhas nem reduza assert para aprovar versão.",
    "exercise": "Teste dano zero e superior à vida.",
    "expected": "O primeiro preserva vida; o segundo produz zero.",
    "related": [
      "result-rust",
      "cargo-rust",
      "game-loop-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch11-00-testing.html"
  },
  {
    "id": "profiles-rust",
    "title": "Profiles e otimização Rust",
    "aliases": [
      "cargo release",
      "profile release rust",
      "lto rust",
      "otimização rust"
    ],
    "level": "avançado",
    "explanation": "Cargo diferencia perfis dev, release, test e bench. Opções como opt-level, LTO, debug e codegen-units afetam tamanho, tempo de build e desempenho. Overflow checks e panic strategy também podem diferir por perfil.",
    "practice": "Compare builds com a mesma entrada e hardware. Registre tempo de quadro, alocações, memória e tamanho; mantenha símbolos para diagnóstico quando necessário.",
    "example": "cargo build --release\ncargo test --release",
    "pitfalls": "Release não garante maior desempenho em todo caso. LTO pode aumentar tempo de compilação; strip dificulta investigação.",
    "exercise": "Compare dois perfis com mesmo benchmark.",
    "expected": "Reporte tempo, tamanho, configuração e resultados corretos.",
    "related": [
      "cargo-rust",
      "tests-rust",
      "cross-rust"
    ],
    "reference": "https://doc.rust-lang.org/cargo/reference/profiles.html"
  },
  {
    "id": "unsafe-rust",
    "title": "Unsafe e FFI Rust",
    "aliases": [
      "unsafe rust",
      "ffi rust",
      "ponteiros brutos rust"
    ],
    "level": "avançado",
    "explanation": "unsafe permite operações específicas que exigem contratos que o compilador não consegue verificar, como desreferenciar ponteiro bruto ou certas chamadas externas. As demais regras de tipos continuam válidas. FFI exige compatibilidade de ABI, layout e propriedade de recursos.",
    "practice": "Isole interfaces nativas em módulos pequenos, documente invariantes e exponha API segura apenas se todos os caminhos preservarem contratos.",
    "example": "#[repr(C)] struct Point{x:i32,y:i32}\nfn main(){assert_eq!(std::mem::size_of::<Point>(),8);}",
    "pitfalls": "repr(C) não torna toda estrutura adequada a FFI. Unsafe não é otimização automática; ponteiro inválido ainda pode causar UB.",
    "exercise": "Explique quem deve liberar buffer vindo de biblioteca externa.",
    "expected": "Depende do contrato da biblioteca e alocador; não misture desalocadores.",
    "related": [
      "ownership",
      "traits-rust",
      "cross-rust"
    ],
    "reference": "https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html"
  },
  {
    "id": "cross-rust",
    "title": "Compilação Rust para Windows e ARM",
    "aliases": [
      "rust exe",
      "executável rust",
      "cross compilation rust",
      "rust arm",
      "rust r36s"
    ],
    "level": "avançado",
    "explanation": "Rust compila para targets específicos que definem arquitetura, sistema e ABI. Windows x64 MSVC produz PE; ARM Linux exige target, linker, sysroot e bibliotecas correspondentes. Instalar target com rustup não fornece automaticamente linker e dependências.",
    "practice": "Compile e teste no Windows para distribuir EXE; para R36S confirme ABI e sistema, depois escolha backend compatível. Meça no aparelho.",
    "example": "rustc --print target-list\ncargo build --release --target x86_64-pc-windows-msvc",
    "pitfalls": "O comando Windows exige toolchain e linker adequados. Não declare compatibilidade ARM ou 30 FPS sem teste no dispositivo.",
    "exercise": "Diferencie x86_64-pc-windows-msvc de aarch64-unknown-linux-gnu.",
    "expected": "Arquitetura, SO e ABI distintos; binários não intercambiáveis.",
    "related": [
      "cargo-rust",
      "profiles-rust",
      "unsafe-rust"
    ],
    "reference": "https://doc.rust-lang.org/rustc/targets/index.html"
  },
  {
    "id": "game-loop-rust",
    "title": "Game loop e colisões Rust",
    "aliases": [
      "game loop rust",
      "física rust",
      "colisão rust"
    ],
    "level": "avançado",
    "explanation": "Um loop de jogo separa eventos, simulação e renderização. Passo fixo favorece reprodução de lógica; acumulador e limite de subpassos controlam picos. Instant mede tempo monotônico. Colisões AABB podem ser testadas sem biblioteca gráfica.",
    "practice": "Mantenha estado em structs, aplique entrada por tick e teste lógica headless. Depois conecte renderer e áudio.",
    "example": "fn overlap(a:(i32,i32),b:(i32,i32))->bool{a.0<b.1&&a.1>b.0}\nfn main(){assert!(overlap((0,10),(5,15)));assert!(!overlap((0,10),(10,15)));}",
    "pitfalls": "O exemplo testa intervalos unidimensionais; AABB 2D exige ambos os eixos. Passo discreto pode perder colisões rápidas.",
    "exercise": "Estenda a colisão para dois eixos.",
    "expected": "Exija sobreposição horizontal e vertical.",
    "related": [
      "struct-rust",
      "tests-rust",
      "ecs-rust"
    ],
    "reference": "https://doc.rust-lang.org/std/time/struct.Instant.html"
  },
  {
    "id": "ecs-rust",
    "title": "ECS e arquitetura de jogos Rust",
    "aliases": [
      "ecs rust",
      "bevy ecs",
      "entity component system rust"
    ],
    "level": "avançado",
    "explanation": "Entity Component System separa identidade, dados de componentes e sistemas que operam sobre consultas. Implementações variam na organização da memória e agendamento. Bevy usa ECS como base, mas APIs mudam entre versões.",
    "practice": "Comece com posição e velocidade; defina sistemas com acesso explícito e teste ordem de atualização. Fixe versão da engine antes de gerar código.",
    "example": "fn main(){let mut positions=[0.0f32,5.0];let velocity=[2.0f32,1.0];for(p,v)in positions.iter_mut().zip(velocity){*p+=v*0.5;}assert_eq!(positions,[1.0,5.5]);}",
    "pitfalls": "O exemplo é simulação de dados, não Bevy. ECS não garante FPS e não substitui desenho de gameplay.",
    "exercise": "Atualize posições usando velocidades em passo fixo.",
    "expected": "As posições seguem p+=v*dt.",
    "related": [
      "traits-rust",
      "game-loop-rust",
      "collections-rust"
    ],
    "reference": "https://bevy.org/learn/"
  },
  {
    "id": "graphics-rust",
    "title": "Renderização Rust com wgpu e engines",
    "aliases": [
      "wgpu",
      "bevy gráficos",
      "macroquad",
      "gráficos rust"
    ],
    "level": "avançado",
    "explanation": "wgpu oferece abstração gráfica baseada em conceitos WebGPU; engines e frameworks como Bevy e macroquad expõem níveis diferentes de controle. Recursos, shaders, pipelines e apresentação precisam respeitar limites do adaptador. A versão da biblioteca determina APIs concretas.",
    "practice": "Escolha framework conforme escopo, fixe versão e comece com janela e quadro simples. Meça draw calls, GPU e memória; mantenha fallback quando necessário.",
    "example": "// Roteiro: escolher adaptador -> criar device/queue -> pipeline -> render pass -> apresentar.",
    "pitfalls": "Não trate pseudocódigo como API compilável. Suporte a GPU e backend varia; o Jarvis ainda não gera jogos Rust com renderer real.",
    "exercise": "Liste critérios de primeiro teste de renderer.",
    "expected": "Janela, quadro apresentado, erros registrados e compatibilidade no alvo.",
    "related": [
      "ecs-rust",
      "game-loop-rust",
      "cross-rust"
    ],
    "reference": "https://wgpu.rs/"
  }
];
