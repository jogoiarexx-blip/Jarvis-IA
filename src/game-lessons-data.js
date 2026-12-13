export const GAME_LESSONS=[
  {
    "id": "lod",
    "title": "LOD",
    "aliases": [
      "level of detail",
      "nível de detalhe",
      "níveis de detalhe"
    ],
    "level": "avançado",
    "explanation": "LOD seleciona representações com custo menor quando a contribuição visual diminui. A distância é uma aproximação; tamanho projetado, FOV e resolução influenciam a percepção. LOD0 preserva detalhes próximos, LOD1 e LOD2 reduzem triângulos e materiais, e impostores podem representar objetos muito distantes. Histerese evita oscilar entre níveis perto dos limites. HLOD combina representações de grupos de objetos.",
    "practice": "Prepare versões que compartilhem silhueta, pivô e materiais compatíveis. Meça a mesma rota com LOD desligado e ligado. Distribua limites por classe de objeto e ajuste por perfil gráfico, sem esconder obstáculos ou personagens necessários à jogabilidade.",
    "example": "// near, mid, far: modelos já preparados\nconst lod = new THREE.LOD();\nlod.addLevel(near, 0);\nlod.addLevel(mid, 35, 0.1);\nlod.addLevel(far, 90, 0.1);\nscene.add(lod);",
    "pitfalls": "LOD não reduz automaticamente VRAM se todas as versões permanecem carregadas. Trocas abruptas causam popping; duplicar materiais e passes pode anular ganhos. Neblina reduz visibilidade percebida, não o trabalho gráfico por si só.",
    "exercise": "Crie três versões de uma árvore e percorra a mesma rua em ambas as configurações.",
    "expected": "Compare triângulos visíveis, P95 do tempo de quadro e transições; confirme que colisões e navegação continuam coerentes.",
    "reference": "https://threejs.org/docs/#api/en/objects/LOD",
    "related": [
      "culling",
      "streaming",
      "instancing",
      "profiling-game"
    ]
  },
  {
    "id": "culling",
    "title": "Culling",
    "aliases": [
      "frustum culling",
      "occlusion culling"
    ],
    "level": "avançado",
    "explanation": "Frustum culling evita submeter objetos cujos volumes não intersectam o campo visível da câmera. Occlusion culling tenta descartar objetos escondidos atrás de outros e exige informação adicional. Culling por distância usa limites definidos pelo jogo. Volumes muito grandes mantêm grupos inteiros visíveis; volumes desatualizados podem esconder geometria que deveria aparecer.",
    "practice": "Divida uma cidade em setores com volumes coerentes. Combine frustum culling padrão com descarte de setores distantes. Atualize bounding volumes após modificar geometrias ou instâncias, e preserve a simulação de entidades relevantes fora da câmera.",
    "example": "// Para malha estática com geometria alterada:\nmesh.geometry.computeBoundingSphere();\nmesh.frustumCulled = true;",
    "pitfalls": "Culling não desativa IA, colisões ou áudio automaticamente. Não descarte objetos apenas porque seu centro está fora da tela. Occlusion culling não é oferecido automaticamente para toda cena Three.js.",
    "exercise": "Compare setores pequenos e um único agrupamento gigantesco.",
    "expected": "Meça objetos submetidos e tempo CPU/GPU; não aceite desaparecimento de objetos nas bordas.",
    "reference": "https://threejs.org/docs/#api/en/math/Frustum",
    "related": [
      "lod",
      "instancing",
      "streaming"
    ]
  },
  {
    "id": "instancing",
    "title": "InstancedMesh",
    "aliases": [
      "instancing",
      "instanciação",
      "instanciamento"
    ],
    "level": "avançado",
    "explanation": "InstancedMesh reutiliza geometria e material para várias transformações individuais. Isso reduz submissões quando objetos são compatíveis, mas cada instância ainda pode gerar trabalho de vértices e fragmentos. Materiais, sombras e passes podem multiplicar comandos. O agrupamento tem um volume espacial que influencia culling.",
    "practice": "Agrupe postes, janelas, árvores e placas por geometria, material e setor. Atualize apenas matrizes alteradas, marque o buffer necessário e recalcule volumes quando o conteúdo mudar. Separe colisões e identificadores de interação.",
    "example": "const batch = new THREE.InstancedMesh(geometry, material, positions.length);\nconst m = new THREE.Matrix4();\npositions.forEach((p,i)=>batch.setMatrixAt(i,m.makeTranslation(p.x,p.y,p.z)));\nbatch.instanceMatrix.needsUpdate = true;\nbatch.computeBoundingSphere();\nscene.add(batch);",
    "pitfalls": "Não misture materiais incompatíveis ou objetos que precisam de animação de esqueleto individual. Lotes enormes podem reduzir a eficiência do culling; não confunda menos draw calls com menos triângulos.",
    "exercise": "Compare 500 postes individuais com lotes por setor.",
    "expected": "Registre draw calls, CPU, GPU e visibilidade. Preserve posição, material e interação.",
    "reference": "https://threejs.org/docs/#api/en/objects/InstancedMesh",
    "related": [
      "culling",
      "lod",
      "draw-calls"
    ]
  },
  {
    "id": "draw-calls",
    "title": "Draw calls",
    "aliases": [
      "draw call",
      "chamadas de desenho"
    ],
    "level": "intermediário",
    "explanation": "Uma draw call solicita desenho de primitivas com o estado gráfico configurado. Muitas chamadas pequenas podem sobrecarregar a CPU na preparação e submissão. A quantidade efetiva depende de grupos de materiais, passes de sombra, transparência e efeitos. Triângulos, resolução e custo de shader continuam relevantes mesmo quando a quantidade de chamadas é baixa.",
    "practice": "Inspecione renderer.info.render após renderizar. Identifique materiais duplicados e objetos repetidos. Agrupe por setor quando isso reduz chamadas sem prejudicar culling. Faça perfil separado de sombras e pós-processamento.",
    "example": "renderer.render(scene, camera);\nconsole.log(renderer.info.render.calls, renderer.info.render.triangles);",
    "pitfalls": "Contadores podem reiniciar entre renders e passes; ajuste o método de medição conforme a versão do renderer. Não use um limite universal de draw calls para todos os dispositivos.",
    "exercise": "Compare uma rua antes e depois de compartilhar materiais.",
    "expected": "Mantenha a câmera e a iluminação iguais; reporte chamadas e tempo de quadro, não só FPS.",
    "reference": "https://threejs.org/docs/#api/en/renderers/WebGLRenderer",
    "related": [
      "instancing",
      "atlas",
      "profiling-game"
    ]
  },
  {
    "id": "atlas",
    "title": "Atlas de texturas",
    "aliases": [
      "atlas de textura",
      "texture atlas"
    ],
    "level": "avançado",
    "explanation": "Um atlas reúne regiões de várias imagens numa textura única. Coordenadas UV de cada malha apontam para sua região. Isso facilita compartilhar materiais, mas não combina draw calls automaticamente. Mipmaps e filtragem podem amostrar pixels de regiões adjacentes; padding e extrusão de borda reduzem vazamento. Texturas de cor, normal e dados têm usos e espaços de cor distintos.",
    "practice": "Agrupe fachadas, placas e mobiliário de materiais compatíveis. Reserve margens proporcionais aos mipmaps necessários e documente o retângulo UV. Mantenha mapas de normal e dados separados de albedo quando necessário.",
    "example": "// uv local em [0,1], retângulo útil normalizado\nfunction atlasUV(u,v,r){\n  return [r.x+u*r.w, r.y+v*r.h];\n}",
    "pitfalls": "Repetição de UV fora da região pode invadir outras texturas; atlas muito grande pode desperdiçar memória ou ultrapassar limites do dispositivo. Não aplique sRGB a mapas de dados indiscriminadamente.",
    "exercise": "Monte um atlas de quatro fachadas e visualize a distância.",
    "expected": "Não deve haver vazamento visível de regiões; confirme a resolução e os materiais.",
    "reference": "https://threejs.org/docs/#api/en/textures/Texture",
    "related": [
      "ktx2",
      "draw-calls",
      "mipmap"
    ]
  },
  {
    "id": "ktx2",
    "title": "KTX2 e Basis Universal",
    "aliases": [
      "ktx2",
      "ktx",
      "basis universal",
      "basisu"
    ],
    "level": "avançado",
    "explanation": "KTX2 é um contêiner de texturas. Basis Universal permite distribuir representações transcodificáveis para formatos comprimidos adequados à GPU. ETC1S favorece tamanho de distribuição; UASTC tende a oferecer maior qualidade com custo de armazenamento. WebP reduz bytes de transferência, mas normalmente decodifica para pixels antes do upload; não garante economia de VRAM.",
    "practice": "Escolha compressão por tipo de textura, teste qualidade de normais e transparências, gere mipmaps e verifique suporte do dispositivo. Configure KTX2Loader com transcoder compatível e detectSupport antes de carregar. Se o loader faltar, disponibilize alternativa adequada.",
    "example": "// KTX2Loader e renderer já disponíveis\nloader.setTranscoderPath('./basis/');\nloader.detectSupport(renderer);\n// loader.load('./textures/wall.ktx2', onTexture);",
    "pitfalls": "Não confunda tamanho do arquivo com memória residente. Transcodificação tem custo de CPU e formatos suportados variam. Compare qualidade e tempo de carregamento frio/quente.",
    "exercise": "Converta três texturas de um prédio e compare com WebP.",
    "expected": "Reporte bytes transferidos, formato residente quando mensurável, qualidade e tempo de carregamento.",
    "reference": "https://www.khronos.org/ktx/",
    "related": [
      "atlas",
      "mipmap",
      "streaming"
    ]
  },
  {
    "id": "mipmap",
    "title": "Mipmaps",
    "aliases": [
      "mipmap",
      "níveis mip"
    ],
    "level": "intermediário",
    "explanation": "Mipmaps são versões progressivamente menores de uma textura usadas quando ela ocupa poucos pixels na tela. Reduzem aliasing e cintilação e podem melhorar localidade de amostragem. Para uma textura quadrada convencional, a cadeia completa ocupa aproximadamente um terço de memória adicional em relação ao nível base, sem considerar compressão e alinhamento.",
    "practice": "Use filtragem minificante com mipmaps em superfícies distantes. Controle anisotropia conforme dispositivo e necessidade visual. Evite gerar mipmaps inadequados para atlas ou texturas que exigem tratamento especial.",
    "example": "texture.generateMipmaps = true;\ntexture.minFilter = THREE.LinearMipmapLinearFilter;\ntexture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());\ntexture.needsUpdate = true;",
    "pitfalls": "A configuração depende do tipo de textura e níveis fornecidos; não regenere mipmaps de texturas comprimidas indiscriminadamente. Anisotropia tem custo. Mipmaps não reduzem o tamanho do nível base.",
    "exercise": "Observe asfalto em ângulo oblíquo durante movimento.",
    "expected": "Compare cintilação, qualidade, uso de memória e tempo de GPU entre configurações.",
    "reference": "https://threejs.org/docs/#api/en/textures/Texture",
    "related": [
      "atlas",
      "ktx2",
      "profiling-game"
    ]
  },
  {
    "id": "lighting",
    "title": "Iluminação e sombras",
    "aliases": [
      "iluminação",
      "sombras",
      "lighting",
      "shadow maps"
    ],
    "level": "avançado",
    "explanation": "Iluminação em tempo real avalia a contribuição de luzes nos materiais. Shadow maps desenham profundidade do ponto de vista da luz e consultam esse mapa no passe principal. Resolução, número de luzes com sombras e quantidade de objetos desenhados aumentam custo. Luzes estáticas podem ser representadas por iluminação pré-calculada, quando apropriado.",
    "practice": "Use uma luz principal com área de sombra limitada ao local relevante. Desative sombras de objetos distantes e pequenos, use mapas de luz estáticos em interiores e perfis gráficos que ajustem resolução e distância. Preserve iluminação de sinais importantes para gameplay.",
    "example": "sun.castShadow = true;\nsun.shadow.mapSize.set(1024,1024);\n// ajuste a câmera da sombra à área jogável",
    "pitfalls": "Sombras de luz pontual podem exigir múltiplas faces. Bias incorreto causa acne ou sombras deslocadas. Alterar resolução sem reduzir área pode não resolver problemas de qualidade.",
    "exercise": "Compare uma praça com uma e várias luzes com sombras.",
    "expected": "Meça passes, tempo GPU e legibilidade visual; mantenha iluminação funcional.",
    "reference": "https://threejs.org/docs/#api/en/lights/shadows/LightShadow",
    "related": [
      "draw-calls",
      "profiling-game",
      "lod"
    ]
  },
  {
    "id": "physics",
    "title": "Física e passo fixo",
    "aliases": [
      "física",
      "passo fixo",
      "fixed timestep",
      "simulação física"
    ],
    "level": "avançado",
    "explanation": "Simulação com passo fixo integra o estado em intervalos constantes, independentes da frequência de renderização. Um acumulador recebe o tempo real e consome passos discretos. Interpolação entre estados pode suavizar o desenho. Limitar o número de subpassos evita que um atraso provoque acúmulo descontrolado de trabalho.",
    "practice": "Use 1/60 s como ponto inicial, ajustando para o jogo e motor. Preserve posição anterior e atual para renderizar. Limite delta após retomar aba suspensa e defina como lidar com excesso de tempo. Separe input, simulação e câmera.",
    "example": "const step=1/60; let acc=0;\nfunction frame(dt){\n acc+=Math.min(dt,0.1); let n=0;\n while(acc>=step && n<5){ simulate(step); acc-=step; n++; }\n if(n===5 && acc>=step) acc%=step;\n render(acc/step);\n}",
    "pitfalls": "Descartar tempo altera simulação sob carga; não é apropriado para todo multiplayer determinístico. Passo fixo não garante ausência de tunneling. Sistemas dependentes do FPS podem divergir.",
    "exercise": "Simule movimento por dez segundos a 30 e 60 FPS com o mesmo passo.",
    "expected": "A posição deve ser aproximadamente equivalente em condições sem descarte de tempo.",
    "reference": "https://developer.mozilla.org/en-US/docs/Games/Anatomy",
    "related": [
      "collision",
      "animation",
      "profiling-game"
    ]
  },
  {
    "id": "collision",
    "title": "Colisão",
    "aliases": [
      "colisões",
      "collision detection",
      "broad phase",
      "narrow phase"
    ],
    "level": "avançado",
    "explanation": "Broad phase seleciona pares candidatos com volumes simples ou estrutura espacial. Narrow phase verifica contato com formas mais precisas. Resolução de contatos impede ou corrige penetração conforme o modelo físico. Detecção discreta pode perder objetos rápidos entre passos; testes varridos e CCD tratam situações de tunneling.",
    "practice": "Use caixas, cápsulas e colisores simplificados, separados do visual detalhado. Indexe objetos estáticos por setor ou grade espacial e filtre camadas. Para projéteis rápidos, use teste de segmento ou CCD do motor adequado.",
    "example": "function overlap(a,b){\n return a.min.x<=b.max.x && a.max.x>=b.min.x &&\n a.min.y<=b.max.y && a.max.y>=b.min.y &&\n a.min.z<=b.max.z && a.max.z>=b.min.z;\n}",
    "pitfalls": "AABB indica sobreposição de caixas, não contato exato de malhas. Raycast isolado pode ignorar raio de cápsula. Evite colisores complexos dinâmicos sem profiling.",
    "exercise": "Teste um personagem contra parede fina, canto e degrau.",
    "expected": "Não deve atravessar a parede; verifique a velocidades e passos diferentes.",
    "reference": "https://threejs.org/docs/#api/en/math/Box3",
    "related": [
      "physics",
      "streaming",
      "npc"
    ]
  },
  {
    "id": "animation",
    "title": "Animação esquelética",
    "aliases": [
      "animações",
      "animação",
      "skeletal animation",
      "animation mixer"
    ],
    "level": "avançado",
    "explanation": "Animação esquelética usa transformações de ossos e pesos dos vértices para deformar a malha. Clips armazenam poses ao longo do tempo; um mixer combina ações com pesos e transições. Idle, caminhada, corrida e combate precisam de estados coerentes. Root motion e movimentação por código exigem estratégia explícita para evitar deslizamento.",
    "practice": "Valide rig e orientação, configure idle inicial e transições por velocidade e ação. Reaproveite clips apenas entre esqueletos compatíveis ou após retargeting. Atualize mixers apenas para personagens relevantes e preserve estado ao reativar.",
    "example": "const mixer=new THREE.AnimationMixer(character);\nconst idle=mixer.clipAction(idleClip).play();\nconst walk=mixer.clipAction(walkClip);\n// Transição ao começar a andar:\nwalk.reset().play().crossFadeFrom(idle,0.2,false);",
    "pitfalls": "T-pose pode indicar ausência de ação ou rig incompatível. Reduzir atualização de bots pode causar saltos visuais. Não reutilize clips só pelo nome do arquivo.",
    "exercise": "Teste idle, caminhada, corrida e retorno ao idle.",
    "expected": "Não aceite T-pose durante jogo, deslizamento excessivo ou saltos na transição.",
    "reference": "https://threejs.org/docs/#api/en/animation/AnimationMixer",
    "related": [
      "npc",
      "physics",
      "lod"
    ]
  },
  {
    "id": "npc",
    "title": "IA de NPCs e máquina de estados",
    "aliases": [
      "ia de npc",
      "bots",
      "máquina de estados",
      "fsm",
      "npc"
    ],
    "level": "avançado",
    "explanation": "Uma máquina de estados organiza comportamentos como patrulha, busca, ataque, defesa e fuga. Transições dependem de eventos, percepção e objetivos. Uma árvore de comportamento pode decompor decisões hierárquicas. Navegação e decisão são problemas diferentes: escolher proteger um objetivo não garante que exista caminho válido até ele.",
    "practice": "Modele condições de entrada e saída; use prioridades para objetivos e timeouts para estados sem progresso. Atualize percepção e busca de rotas em lotes, enquanto ações críticas permanecem responsivas. Registre estado, alvo e motivo da transição.",
    "example": "function decide(bot,world){\n if(world.objectiveActive && bot.team==='defense') return 'protect';\n if(bot.seesEnemy) return 'engage';\n return 'patrol';\n}",
    "pitfalls": "O exemplo define prioridade simples, não uma IA completa. Evite recalcular rota a cada quadro, abandonar objetivos por um inimigo distante ou congelar ao perder alvo. Teste estados inválidos.",
    "exercise": "Simule bots protegendo um objetivo e um inimigo saindo do campo de visão.",
    "expected": "Bot deve retornar a posição defensiva e reagir a mudanças; registre transições e custo.",
    "reference": "https://gameprogrammingpatterns.com/state.html",
    "related": [
      "pathfinding",
      "animation",
      "profiling-game"
    ]
  },
  {
    "id": "pathfinding",
    "title": "Pathfinding e A*",
    "aliases": [
      "pathfinding",
      "a star",
      "navegação de bots",
      "a*"
    ],
    "level": "avançado",
    "explanation": "A busca A* explora um grafo com custo acumulado g e estimativa h até o objetivo, priorizando f=g+h. Com custos não negativos e condições adequadas da heurística e reabertura, encontra caminho ótimo. Navmesh representa regiões transitáveis; grade representa células. Desviar de obstáculos móveis exige tratamento além de uma rota estática.",
    "practice": "Construa grafo ou navmesh a partir da geometria navegável, não da malha visual inteira. Use fila de prioridade e cache limitado. Distribua recalculações entre bots, invalide rotas bloqueadas e trate objetivos inalcançáveis.",
    "example": "// Heurística Manhattan para grade 4-vizinhos de custo unitário\nconst h=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);\nconst priority=(g,node,goal)=>g+h(node,goal);",
    "pitfalls": "Manhattan não é admissível em grade diagonal com custo inferior ao correspondente; escolha heurística compatível. A* não resolve sozinho colisão entre bots, portas móveis ou tráfego.",
    "exercise": "Monte um mapa com parede e duas passagens, depois bloqueie uma.",
    "expected": "O bot encontra passagem disponível ou declara ausência de rota; meça expansões e tempo.",
    "reference": "https://theory.stanford.edu/~amitp/GameProgramming/",
    "related": [
      "npc",
      "collision",
      "streaming"
    ]
  },
  {
    "id": "streaming",
    "title": "Streaming de mundo aberto",
    "aliases": [
      "streaming",
      "streaming de mundo",
      "mundo aberto",
      "chunk streaming"
    ],
    "level": "avançado",
    "explanation": "Streaming mantém em memória setores necessários à câmera e à simulação, carregando outros antecipadamente e descartando os que perderam relevância. Uma fila com prioridade por distância e direção controla rede, decodificação e criação de recursos. Cache e contagem de referências evitam duplicar ou liberar assets compartilhados.",
    "practice": "Divida mapa em chunks, use raio de entrada menor que raio de saída para histerese e limite trabalhos por quadro. Prepare colisores antes de permitir entrada no setor. Separe recursos compartilhados do estado individual; cancele solicitações obsoletas e descarte respostas atrasadas.",
    "example": "function desired(distance,loaded){\n return loaded ? distance<180 : distance<120;\n}\n// A fila real deve limitar concorrência e validar a revisão do setor.",
    "pitfalls": "Baixar um setor não significa que ele está pronto para desenhar. Descarregar textura compartilhada quebra outras malhas. Neblina pode mascarar transições, mas não substitui o streaming.",
    "exercise": "Dirija por cinco setores, volte ao início e repita o trajeto.",
    "expected": "Registre picos de RAM, tempo de quadro, falhas de colisão e recursos retidos.",
    "reference": "https://threejs.org/manual/en/cleanup.html",
    "related": [
      "lod",
      "culling",
      "collision",
      "ktx2"
    ]
  },
  {
    "id": "profiling-game",
    "title": "Profiling de jogos",
    "aliases": [
      "benchmark de jogo",
      "desempenho de jogos",
      "frame time",
      "frametime",
      "fps"
    ],
    "level": "avançado",
    "explanation": "FPS é o inverso do tempo de quadro; médias podem esconder picos. A 30 FPS o orçamento de quadro é cerca de 33,3 ms e a 60 FPS cerca de 16,7 ms. CPU, GPU, streaming, GC e sincronização podem ser gargalos diferentes. P95 e P99 ajudam a avaliar fluidez. A resolução menor pode ajudar a diagnosticar custo gráfico, não provar sua causa.",
    "practice": "Defina hardware, resolução, percurso, versão e aquecimento. Capture tempos de quadro e contadores em várias repetições; altere uma técnica por vez. Compare qualidade e comportamento, não apenas FPS. Para hardware fraco, ofereça perfis configuráveis de sombras, distância e resolução.",
    "example": "const ms=[15,16,18,22,48].sort((a,b)=>a-b);\nconst p95=ms[Math.ceil(ms.length*0.95)-1];\nconsole.log(p95); // 48",
    "pitfalls": "Cinco amostras são insuficientes para benchmark real. Instrumentação, limites de FPS e abas em segundo plano alteram resultado. Não prometa 30 FPS sem medir no dispositivo.",
    "exercise": "Planeje teste A/B de LOD e instancing com a mesma rota.",
    "expected": "Registre mediana, P95, memória e aparência; aceite melhoria somente sem regressão relevante.",
    "reference": "https://threejs.org/docs/#api/en/renderers/WebGLRenderer",
    "related": [
      "lod",
      "draw-calls",
      "physics",
      "lighting"
    ]
  },
  {
    "id": "pooling",
    "title": "Object pooling",
    "aliases": [
      "object pool",
      "pool de objetos",
      "reutilização de objetos"
    ],
    "level": "intermediário",
    "explanation": "Object pooling mantém objetos reutilizáveis para reduzir alocações repetidas, especialmente partículas e projéteis frequentes. Ao adquirir uma instância, o jogo reinicializa seu estado; ao liberar, remove referências desnecessárias. O pool deve ter limite e política para excesso de demanda. Nem toda alocação justifica pool.",
    "practice": "Preaqueça quantidade moderada de partículas e projéteis, aumente conforme medição e limite pico. Separe ativos de inativos e remova objetos inativos da atualização. Compare frequência de GC e memória retida.",
    "example": "const free=[];\nfunction acquire(){return free.pop() ?? {active:false,x:0};}\nfunction release(p){p.active=false;p.x=0;if(free.length<128)free.push(p);}",
    "pitfalls": "O exemplo exige controle para impedir liberação duplicada. Estado antigo, callbacks e referências podem vazar. Pool de objetos grandes pode piorar memória em vez de reduzir pausas.",
    "exercise": "Teste 1.000 emissões de partículas com e sem pool.",
    "expected": "Compare alocações, heap, picos de quadro e estado correto das partículas.",
    "reference": "https://gameprogrammingpatterns.com/object-pool.html",
    "related": [
      "profiling-game",
      "animation",
      "physics"
    ]
  }
];
