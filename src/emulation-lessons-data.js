export const EMULATION_LESSONS=[
  {
    "id": "emulation",
    "title": "Emulação de consoles",
    "aliases": [
      "emulação",
      "emulador",
      "emulation"
    ],
    "level": "intermediário",
    "explanation": "Um emulador reproduz comportamentos observáveis de uma máquina convidada em outra máquina. CPU, memória, gráficos, áudio, entrada e serviços precisam concordar com o software original. Interpretação executa a semântica de cada instrução; recompilação agrupa e traduz código. HLE substitui interfaces por implementações equivalentes, enquanto LLE busca reproduzir mecanismos de nível inferior. Fidelidade e velocidade são objetivos relacionados, mas distintos.",
    "practice": "Escolha um programa de teste pequeno com resultado conhecido. Compare registros, memória e eventos com uma referência antes de investigar um jogo completo. Isole o primeiro estado divergente, em vez de corrigir apenas o sintoma final.",
    "example": "// Estado convidado simplificado: soma de 32 bits\nconst add32=(a,b)=>(a+b)>>>0;\nconsole.log(add32(0xffffffff,1)); // 0",
    "pitfalls": "Não confunda compatibilidade de uma cena com compatibilidade completa. Aritmética de host, temporização e concorrência podem divergir mesmo quando a imagem parece correta.",
    "exercise": "Defina três testes: CPU, transferência de memória e entrada.",
    "expected": "Compare resultados esperados e declare quais subsistemas ainda não foram verificados.",
    "reference": "https://www.ppsspp.org/docs/development/getting-started/",
    "related": [
      "static-recomp",
      "jit",
      "differential",
      "hle"
    ]
  },
  {
    "id": "static-recomp",
    "title": "Recompilação estática",
    "aliases": [
      "recomp",
      "recompilação",
      "static recompilation",
      "recomp estático"
    ],
    "level": "avançado",
    "explanation": "Recompilação estática traduz instruções convidadas antes da execução para código de destino ou uma representação intermediária. Precisa descobrir blocos básicos, destinos de saltos, chamadas indiretas, convenções de chamada e regiões que contêm dados. Um dispatcher ou fallback interpretado pode tratar caminhos não traduzidos. O código gerado ainda necessita de memória convidada, serviços e dispositivos compatíveis.",
    "practice": "Comece por funções pequenas verificáveis. Preserve estados arquiteturais, flags, exceções e operações de largura fixa. Registre cobertura de blocos, fallbacks e primeira divergência com referência. Use otimizações somente depois de demonstrar equivalência.",
    "example": "// Pseudocódigo de bloco traduzido\nr[3] = (r[4] + r[5]) >>> 0;\npc = nextPC;\n// O dispatcher seleciona o próximo bloco por PC.",
    "pitfalls": "Analisar estaticamente não resolve todos os destinos indiretos nem código automodificável. Código C gerado não é automaticamente decompilação fiel. Fallbacks removidos sem prova podem alterar comportamento.",
    "exercise": "Traduza um bloco fictício com soma, comparação e salto condicional.",
    "expected": "Compare registradores e PC de saída em casos zero, negativo interpretado com sinal e overflow.",
    "reference": "https://llvm.org/docs/LangRef.html",
    "related": [
      "jit",
      "abi",
      "endianness",
      "differential"
    ]
  },
  {
    "id": "jit",
    "title": "Recompilação dinâmica e JIT",
    "aliases": [
      "jit",
      "dynarec",
      "recompilação dinâmica"
    ],
    "level": "avançado",
    "explanation": "Um JIT traduz blocos durante execução e armazena código de host em cache. Pode especializar caminhos frequentes, eliminar trabalho redundante e reutilizar traduções. Deve invalidar código quando o conteúdo convidado relevante muda, manter estado preciso em saídas e respeitar permissões de memória executável. PPSSPP usa recompiladores dinâmicos para diferentes arquiteturas.",
    "practice": "Separe cache de código e memória convidada. Meça misses, custo de compilação, tempo em fallback e pressão de memória. Compare aquecimento inicial com execução estável e valide saltos indiretos e exceções.",
    "example": "// Modelo conceitual, sem código executável gerado\nconst cache=new Map();\nfunction blockFor(pc,compile){\n if(!cache.has(pc))cache.set(pc,compile(pc));\n return cache.get(pc);\n}",
    "pitfalls": "Cache por PC sozinho é insuficiente quando contexto ou bytes mudam. JIT pode ser proibido por plataformas. Não presuma que JIT ou recompilação estática sempre será mais rápido.",
    "exercise": "Simule alteração de um bloco já armazenado.",
    "expected": "Após invalidar, o próximo acesso deve usar a nova tradução; compare estado com interpretador.",
    "reference": "https://www.ppsspp.org/docs/development/developer-tools/",
    "related": [
      "static-recomp",
      "differential",
      "arm",
      "abi"
    ]
  },
  {
    "id": "decomp",
    "title": "Decompilação",
    "aliases": [
      "decomp",
      "decompilador",
      "decompilation",
      "engenharia reversa"
    ],
    "level": "avançado",
    "explanation": "Decompilação tenta reconstruir uma representação de alto nível a partir de código de máquina. Nomes, tipos e estruturas originais podem ter sido removidos pela compilação. O resultado é uma hipótese interpretável, não o código-fonte original. Fluxo de controle, análise de dados, referências cruzadas e convenções de chamada ajudam a inferir comportamento.",
    "practice": "Use Ghidra para identificar funções e referências, renomeie símbolos com evidência e documente hipóteses. Compare o pseudocódigo com instruções reais e testes. Trabalhe com binários aos quais tem acesso legítimo e preserve licenças.",
    "example": "// Pseudocódigo de interpretação de uma função\nif (count == 0) return 0;\n// Verifique no assembly se a comparação usa sinal.",
    "pitfalls": "Não confie automaticamente em tipos inferidos, limites de função ou código morto. Otimizações podem misturar variáveis e transformar loops. Não distribua ativos proprietários sem autorização.",
    "exercise": "Identifique uma função fictícia que soma elementos de um array.",
    "expected": "Registre parâmetros presumidos, tamanho dos elementos e casos que confirmariam ou refutariam a hipótese.",
    "reference": "https://ghidra-sre.org/",
    "related": [
      "static-recomp",
      "abi",
      "differential"
    ]
  },
  {
    "id": "ps3",
    "title": "Arquitetura do PlayStation 3",
    "aliases": [
      "ps3",
      "playstation 3",
      "cell"
    ],
    "level": "avançado",
    "explanation": "O PS3 usa o processador Cell e a GPU RSX. A PPU executa código de propósito geral, enquanto SPUs trabalham com armazenamento local e transferências explícitas. O jogo depende de sincronização, serviços de sistema, memória e comandos gráficos. Um recompilador de PPU não substitui sozinho SPUs, GPU ou sistema operacional.",
    "practice": "Mapeie a sequência boot, inicialização, menu e gameplay. Registre cada subsistema com um critério verificável: estado de threads, trabalhos SPU, comandos RSX, áudio audível e controle efetivo. Compare uma revisão de referência autorizada.",
    "example": "// Matriz didática de validação\nconst subsystems=['PPU','SPU','RSX','áudio','entrada'];\nconst status=Object.fromEntries(subsystems.map(x=>[x,'não verificado']));",
    "pitfalls": "Mostrar menu não prova gameplay. FPS de renderização não prova progresso da simulação. Não assuma que falha gráfica é exclusivamente RSX ou que espera SPU é deadlock.",
    "exercise": "Defina critérios de aceitação separados para menu e gameplay.",
    "expected": "Cada etapa precisa de evidência reproduzível, não apenas uma captura de tela.",
    "reference": "https://rpcs3.net/",
    "related": [
      "ppu",
      "spu",
      "rsx",
      "hle",
      "differential"
    ]
  },
  {
    "id": "ppu",
    "title": "PPU do PS3",
    "aliases": [
      "ppu",
      "power processing unit",
      "powerpc"
    ],
    "level": "avançado",
    "explanation": "A PPU do Cell executa instruções PowerPC de propósito geral e coordena tarefas do software. A tradução precisa respeitar registradores, endereço de instrução, LR, CTR, CR, operações de memória e convenção de chamada. Em determinados ambientes do PS3, descritores de função e TOC participam de chamadas e acesso a dados globais.",
    "practice": "Ao investigar retorno incorreto, compare contexto de entrada e saída de uma função, inclusive registradores especiais e memória. Separe erros de tradução, ABI, chamadas de serviço e sincronização. Reduza o teste ao primeiro bloco divergente.",
    "example": "// Modelo didático de salto com link\nfunction branchLink(s,target){s.lr=s.pc+4;s.pc=target;}\n// Não modela todas as condições e exceções reais.",
    "pitfalls": "Não trate cada chamada indireta como função estática conhecida. A largura de registros, sinal e flags importam. Um endereço de retorno correto não garante que a função preservou o estado exigido.",
    "exercise": "Crie um teste de chamada e retorno em um modelo fictício.",
    "expected": "Verifique PC, LR e registradores preservados de acordo com a convenção selecionada.",
    "reference": "https://rpcs3.net/",
    "related": [
      "ps3",
      "abi",
      "endianness",
      "static-recomp"
    ]
  },
  {
    "id": "spu",
    "title": "SPU, DMA e sincronização",
    "aliases": [
      "spu",
      "dma",
      "local store",
      "getllar",
      "putllc",
      "spurs"
    ],
    "level": "avançado",
    "explanation": "SPUs do Cell executam código vetorial com memória local de 256 KiB por unidade. Transferências entre armazenamento local e memória principal utilizam mecanismos explícitos de DMA. Reservas atômicas, mailboxes, eventos, tags e filas coordenam trabalho. A ordem de operações e a visibilidade de dados influenciam o progresso entre produtor e consumidor.",
    "practice": "Rastreie um trabalho da publicação na fila até conclusão, anotando endereço, tamanho, tag, estado de reserva e sinalização. Compare estados equivalentes na referência. Diferencie espera legítima de ausência de progresso após evento esperado.",
    "example": "// Modelo de fila didático, não implementação Cell\nconst queue=[];\nfunction submit(job){queue.push({job,state:'pending'});}\nfunction consume(){return queue.shift()??null;}",
    "pitfalls": "Não force semáforos ou marque DMA como completo sem preservar dados e ordenação. O modelo de fila não simula MFC, alinhamento, concorrência ou instruções de reserva.",
    "exercise": "Observe uma fila que não avança e liste estados a comparar.",
    "expected": "Identifique produtor, consumidor, condição de espera e evento esperado; sem evidência, mantenha a causa indeterminada.",
    "reference": "https://rpcs3.net/",
    "related": [
      "ps3",
      "ppu",
      "synchronization",
      "differential"
    ]
  },
  {
    "id": "rsx",
    "title": "RSX e tradução gráfica",
    "aliases": [
      "rsx",
      "gpu do ps3",
      "render target",
      "mrt",
      "g-buffer"
    ],
    "level": "avançado",
    "explanation": "O RSX é o processador gráfico do PS3. Emulação e ports podem traduzir comandos, estados e programas gráficos para APIs de destino. Formatos de textura, ordenação de canais, pitch, máscaras de escrita MRT, profundidade, blending e espaço de cor influenciam a saída. G-buffer é uma coleção de dados intermediários em certos renderizadores, não necessariamente a imagem final.",
    "practice": "Capture alvos intermediários equivalentes em uma cena fixa. Compare formato, dimensões, canais, máscara de escrita e valores de pixels em pontos conhecidos. Localize o primeiro passe divergente e só então ajuste tradução de shader ou estado.",
    "example": "// Exemplo de remapeamento conceitual BGRA -> RGBA\nconst rgba=([b,g,r,a])=>[r,g,b,a];\nconsole.log(rgba([20,40,80,255]));",
    "pitfalls": "Trocar canais globalmente sem confirmar formato pode corrigir uma imagem e quebrar outras. Não aplique sRGB a dados lineares indiscriminadamente. Uma tela amarela não identifica a causa.",
    "exercise": "Planeje investigação de um alvo com cores diferentes da referência.",
    "expected": "Compare cada passe e registre o primeiro alvo incorreto, mantendo a cena e câmera iguais.",
    "reference": "https://rpcs3.net/",
    "related": [
      "ps3",
      "differential",
      "endianness",
      "performance"
    ]
  },
  {
    "id": "ps2",
    "title": "Arquitetura do PlayStation 2",
    "aliases": [
      "ps2",
      "playstation 2",
      "emotion engine",
      "pcsx2",
      "vu0",
      "vu1",
      "gs"
    ],
    "level": "avançado",
    "explanation": "A PS2 combina Emotion Engine, unidades vetoriais VU0 e VU1, Graphics Synthesizer e processador IOP, entre outros componentes. A comunicação, DMA, temporização e operações numéricas próprias precisam ser reproduzidas. O renderizador de destino deve preservar efeitos que dependem de formatos, blending e acessos à memória gráfica.",
    "practice": "Separe falha de lógica EE, processamento vetorial, transferência e rasterização GS. Reproduza uma cena curta e compare estados antes da primeira diferença. Use casos pequenos para validar operações vetoriais e arredondamento.",
    "example": "// Modelo de vetor didático, não semântica VU\nconst scale=(v,k)=>v.map(x=>x*k);\nconsole.log(scale([1,2,3,4],2));",
    "pitfalls": "Operações de ponto flutuante do host podem divergir dos modos do hardware. Acelerar um subsistema sem preservar sincronização pode causar falhas. Compatibilidade não é garantida por FPS alto.",
    "exercise": "Escolha uma transformação vetorial e prepare entradas limites.",
    "expected": "Compare valores intermediários com referência e anote tolerâncias justificadas.",
    "reference": "https://pcsx2.net/docs/",
    "related": [
      "emulation",
      "differential",
      "synchronization",
      "performance"
    ]
  },
  {
    "id": "psp",
    "title": "Arquitetura do PSP e PPSSPP",
    "aliases": [
      "psp",
      "ppsspp",
      "allegrex",
      "playstation portable"
    ],
    "level": "avançado",
    "explanation": "O PSP usa CPU Allegrex baseada em MIPS, unidade vetorial VFPU e subsistemas gráficos, áudio e serviços de sistema. PPSSPP traduz instruções para diferentes arquiteturas de host e implementa interfaces do sistema em alto nível. Emular somente a CPU não basta para executar um jogo. O custo de tradução, renderização, sincronização e serviços varia por título.",
    "practice": "Compare um trecho jogável reproduzível em PPSSPP e em uma implementação alternativa legítima. Separe FPS visual, velocidade da simulação, áudio e latência. Valide instruções VFPU, memória e serviços antes de otimizar caminhos frequentes.",
    "example": "// Comparação ilustrativa de estados de duas implementações\nconst equalState=(a,b)=>a.pc===b.pc&&a.reg.every((v,i)=>v===b.reg[i]);",
    "pitfalls": "Não presuma que um port nativo ganhará do JIT já otimizado. Reduzir resolução não corrige divergência de CPU ou timing. Um único jogo não representa toda a plataforma.",
    "exercise": "Defina um teste de 60 segundos com controle, áudio e câmera.",
    "expected": "Compare tempo de quadro, velocidade do jogo, entrada, consumo e diferenças visuais.",
    "reference": "https://www.ppsspp.org/docs/development/getting-started/",
    "related": [
      "jit",
      "arm",
      "performance",
      "native-port"
    ]
  },
  {
    "id": "arm",
    "title": "ARM e AArch64",
    "aliases": [
      "arm",
      "arm64",
      "aarch64",
      "neon",
      "rk3326",
      "r36s"
    ],
    "level": "avançado",
    "explanation": "ARM é uma família de arquiteturas. AArch64 é o estado de execução de 64 bits das arquiteturas Arm relevantes; um aparelho pode usar sistema de 32 bits mesmo com CPU capaz de 64 bits. ABI, compilador, sistema operacional e bibliotecas determinam compatibilidade do executável. SIMD NEON pode acelerar cálculos, mas memória e transferências podem limitar o ganho.",
    "practice": "Identifique arquitetura do sistema e binário, ABI, drivers gráficos e memória disponível antes de compilar. Prepare testes mínimos de entrada, áudio e renderização. Compare implementações escalares e vetoriais com saídas equivalentes.",
    "example": "# Diagnóstico em Linux no dispositivo\nuname -m\ngetconf LONG_BIT\n# Compare com a arquitetura do executável.",
    "pitfalls": "CPU 64 bits não garante usuáriospace 64 bits, suporte a todas as extensões ou APIs gráficas específicas. Não assuma que todo R36S usa a mesma revisão ou imagem de sistema.",
    "exercise": "Planeje um port para um dispositivo de baixa potência.",
    "expected": "Confirme ABI, dependências, driver, memória, temperatura e tempo de quadro no aparelho real.",
    "reference": "https://www.arm.com/architecture",
    "related": [
      "abi",
      "psp",
      "native-port",
      "performance"
    ]
  },
  {
    "id": "abi",
    "title": "ABI e convenções de chamada",
    "aliases": [
      "abi",
      "calling convention",
      "convenção de chamada",
      "toc"
    ],
    "level": "avançado",
    "explanation": "ABI define convenções binárias como passagem de parâmetros, retorno, registradores preservados, alinhamento de pilha e representação de dados. Uma tradução entre arquiteturas pode usar um estado convidado explícito e adaptadores para chamadas de host. A convenção do host não substitui automaticamente a do convidado.",
    "practice": "Documente a ABI específica de cada módulo e arquitetura. Teste funções com múltiplos parâmetros, estruturas, chamadas indiretas e retornos. Verifique alinhamento, larguras e preservação de registros antes de integrar serviços.",
    "example": "// Pseudocódigo de adaptador, sem ABI real\nfunction callGuest(state,fn){\n const args=[state.r[3],state.r[4]];\n state.r[3]=fn(...args);\n}",
    "pitfalls": "O exemplo não preserva registradores nem pilha. Não misture convenções PowerPC, MIPS, x86-64 e AArch64. Tipos de tamanho dependente do host podem corromper dados.",
    "exercise": "Compare um adaptador em uma função fictícia de dois argumentos.",
    "expected": "Verifique resultado, estado dos registradores e pilha segundo a ABI real documentada.",
    "reference": "https://llvm.org/docs/LangRef.html",
    "related": [
      "ppu",
      "arm",
      "static-recomp",
      "endianness"
    ]
  },
  {
    "id": "endianness",
    "title": "Endianness e equivalência numérica",
    "aliases": [
      "endianness",
      "big endian",
      "little endian",
      "ordem de bytes",
      "equivalência numérica"
    ],
    "level": "avançado",
    "explanation": "Endianness descreve a ordem dos bytes de valores multibyte na memória. Uma sequência de bytes pode produzir valores diferentes em interpretação big-endian ou little-endian. Operações numéricas também dependem de largura, sinal, overflow, arredondamento e NaN. Traduzir uma operação por outra parecida não garante equivalência bit a bit.",
    "practice": "Leia dados convidados com ordem de bytes explícita e preserve larguras. Compare bits de saída em casos limites: zero, máximos, negativos, subnormais e NaN quando aplicável. Separe diferenças aceitáveis de divergências arquiteturais.",
    "example": "const v=new DataView(Uint8Array.of(0x12,0x34).buffer);\nconsole.log(v.getUint16(0,false)); // 4660\nconsole.log(v.getUint16(0,true));  // 13330",
    "pitfalls": "Não inverta bytes duas vezes. JavaScript usa Number e operações bitwise de 32 bits; use BigInt ou tipos adequados quando necessário. FMA pode arredondar de forma diferente de multiplicação seguida de soma.",
    "exercise": "Leia um campo de 16 bits em ambas as ordens.",
    "expected": "Demonstre os valores distintos e escolha a ordem da especificação convidada.",
    "reference": "https://llvm.org/docs/LangRef.html",
    "related": [
      "abi",
      "ppu",
      "rsx",
      "differential"
    ]
  },
  {
    "id": "hle",
    "title": "HLE e serviços de sistema",
    "aliases": [
      "hle",
      "high level emulation",
      "emulação de alto nível",
      "syscall"
    ],
    "level": "avançado",
    "explanation": "HLE implementa interfaces esperadas pelo software sem reproduzir todos os detalhes internos do hardware ou sistema original. Um serviço deve preservar contrato observável: parâmetros, retornos, erros, efeitos na memória, callbacks e bloqueios. Stubs que retornam sucesso podem permitir avanço aparente, mas ocultar estado necessário ao jogo.",
    "practice": "Inventarie serviços chamados durante boot e gameplay. Priorize funções por frequência e impacto, documentando implementado, parcial e desconhecido. Crie testes de parâmetros válidos e inválidos e compare efeitos observáveis com referência.",
    "example": "// Exemplo conceitual de serviço não implementado\nfunction service(){return {status:'unsupported'};}\n// Não declare sucesso sem implementar contrato.",
    "pitfalls": "Não substitua todo retorno por zero para fazer boot avançar. Um serviço pode depender de temporização e concorrência. Contrato de uma versão não garante outra.",
    "exercise": "Escolha um serviço fictício que registra callback e retorna erro para entrada inválida.",
    "expected": "Teste registro, chamada, erro e efeitos observáveis; não considere stub como implementação completa.",
    "reference": "https://www.ppsspp.org/docs/development/getting-started/",
    "related": [
      "emulation",
      "ps3",
      "synchronization",
      "differential"
    ]
  },
  {
    "id": "synchronization",
    "title": "Sincronização e temporização",
    "aliases": [
      "sincronização",
      "semaforo",
      "semáforo",
      "deadlock",
      "timing",
      "threads"
    ],
    "level": "avançado",
    "explanation": "Threads e dispositivos podem compartilhar dados, sinalizar eventos e aguardar condições. Uma implementação precisa respeitar relações de ordenação, atomicidade e visibilidade da memória. Deadlock implica ciclo ou condição de espera sem possibilidade de progresso; timeout isolado não prova deadlock. O escalonamento pode afetar reprodutibilidade.",
    "practice": "Registre eventos de produtor e consumidor com identificadores e contador lógico. Compare transições, não apenas timestamps de relógio. Verifique se o dado foi produzido antes da sinalização e se a condição de espera foi corretamente testada.",
    "example": "// Modelo de evento, sem concorrência real\nconst trace=[];\ntrace.push({step:1,event:'data-ready'});\ntrace.push({step:2,event:'signal'});",
    "pitfalls": "Instrumentação pode alterar escalonamento. Não use sleeps arbitrários ou liberação forçada como correção definitiva. Uma execução que passa não garante ausência de corrida.",
    "exercise": "Desenhe um produtor, consumidor e condição de espera.",
    "expected": "Identifique a ordem esperada e evidência que diferenciaria espera legítima, corrida e deadlock.",
    "reference": "https://www.ppsspp.org/docs/development/adhoc/emulation/",
    "related": [
      "spu",
      "hle",
      "differential",
      "performance"
    ]
  },
  {
    "id": "differential",
    "title": "Depuração diferencial",
    "aliases": [
      "debug diferencial",
      "depuração",
      "teste diferencial",
      "comparação de estados"
    ],
    "level": "avançado",
    "explanation": "Depuração diferencial compara duas implementações em entradas e estados equivalentes para localizar a primeira divergência observável. O ponto inicial, configuração, seed, estado de memória e eventos externos precisam ser controlados. Comparar apenas o resultado final amplia o espaço de investigação. Instrumentação por janelas curtas ajuda a reduzir custo.",
    "practice": "Defina checkpoints de boot, chamadas e renderização; compare hashes de regiões relevantes, registros e eventos. Se houver divergência, reduza intervalo até o primeiro ponto diferente. Preserve logs, revisão e ambiente; teste a correção contra casos anteriores.",
    "example": "function firstDiff(a,b){\n for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return i;\n return a.length===b.length?-1:Math.min(a.length,b.length);\n}",
    "pitfalls": "Hashes diferentes não identificam sozinhos causa; endereços e valores não determinísticos podem exigir normalização documentada. Não descarte divergências apenas para fazer o teste passar.",
    "exercise": "Compare duas sequências fictícias [1,2,3] e [1,9,3].",
    "expected": "Primeira divergência no índice 1; investigue a operação imediatamente anterior.",
    "reference": "https://www.ppsspp.org/docs/development/developer-tools/",
    "related": [
      "static-recomp",
      "rsx",
      "spu",
      "performance"
    ]
  },
  {
    "id": "performance",
    "title": "Desempenho de emulação e ports",
    "aliases": [
      "otimização de recomp",
      "desempenho de recomp",
      "fps de emulação",
      "performance de emulação"
    ],
    "level": "avançado",
    "explanation": "Desempenho depende de custo de tradução, execução CPU, renderização GPU, serviços, memória e sincronização. Flips ou frames desenhados não são necessariamente quadros novos de simulação. A 30 FPS o orçamento visual é aproximadamente 33,3 ms, mas áudio e lógica também precisam progredir na velocidade correta. Picos de frame time podem causar travamentos mesmo com média aceitável.",
    "practice": "Compare baseline e candidata no mesmo dispositivo, resolução, save e percurso. Registre frame time mediano e P95, velocidade da simulação, áudio, memória e temperatura. Localize gargalos com profiling e repita sem instrumentação excessiva.",
    "example": "const frames=1800, seconds=60;\nconsole.log(frames/seconds); // 30 FPS visuais\n// Verifique também avanço de lógica e áudio.",
    "pitfalls": "Não prometa 30 FPS estáveis sem testar aparelho real. Desativar sincronização ou efeitos pode aumentar contador e alterar gameplay. PGO e SIMD não são substitutos de correção funcional.",
    "exercise": "Planeje uma comparação de port PSP contra PPSSPP no mesmo aparelho.",
    "expected": "Registre desempenho, compatibilidade, memória e temperatura em várias execuções.",
    "reference": "https://www.ppsspp.org/docs/development/porting/",
    "related": [
      "arm",
      "psp",
      "native-port",
      "differential"
    ]
  },
  {
    "id": "native-port",
    "title": "Port nativo e camada de plataforma",
    "aliases": [
      "port",
      "port nativo",
      "porte de jogo",
      "native port"
    ],
    "level": "avançado",
    "explanation": "Um port adapta software a outra plataforma e pode partir de código-fonte autorizado ou de uma tradução compatível. Camadas de plataforma abstraem entrada, áudio, gráficos, arquivos, tempo e threads. A migração de API requer preservar comportamento, não apenas compilar. Recompilar instruções ainda pode exigir uma camada para serviços do sistema original.",
    "practice": "Comece com inicialização mínima, depois teste arquivos, entrada, áudio, renderização e simulação. Use interface estreita por subsistema e mantenha dados do jogo separados dos componentes do port. Avalie desempenho contra implementação de referência no hardware alvo.",
    "example": "// Interface conceitual de plataforma\nconst platform={readInput:()=>({x:0,y:0}),now:()=>performance.now()};\n// O jogo recebe a interface em vez de depender diretamente do sistema.",
    "pitfalls": "Não inclua material proprietário sem licença. Portabilidade não garante ganho sobre emulação, especialmente quando drivers e bibliotecas têm limitações. Não confunda menu funcional com jogo completo.",
    "exercise": "Planeje etapas de um port para ARM com critérios independentes.",
    "expected": "Cada etapa deve comprovar comportamento e declarar componentes pendentes antes de avançar.",
    "reference": "https://www.ppsspp.org/docs/development/porting/",
    "related": [
      "arm",
      "hle",
      "static-recomp",
      "performance"
    ]
  }
];
