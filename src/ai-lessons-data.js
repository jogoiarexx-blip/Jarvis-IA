export const AI_LESSONS=[
  {
    "id": "neural",
    "title": "Redes neurais",
    "aliases": [
      "rede neural",
      "neural network",
      "redes neurais artificiais"
    ],
    "level": "intermediário",
    "explanation": "Uma rede neural parametriza uma função que transforma entradas em saídas. Camadas combinam valores com pesos e vieses e aplicam funções não lineares. Durante treinamento, uma função de perda mede discrepância entre saída e objetivo; um otimizador ajusta parâmetros com base em gradientes. Inferência usa parâmetros já treinados. A arquitetura, dados e objetivo determinam o que a rede aprende: classificar intenções não equivale a gerar linguagem.",
    "practice": "Comece por tarefa definida, como identificar intenções de conversa. Separe exemplos de treino, validação e teste; compare com regras simples. Registre erros aceitos e rejeições, não apenas acertos. Mantenha um modelo anterior para comparação e reversão.",
    "example": "const neuron=(x,w,b)=>Math.max(0,x.reduce((s,v,i)=>s+v*w[i],b));\nconsole.log(neuron([2,3],[0.5,1],-1)); // 3",
    "pitfalls": "Mais parâmetros não garantem inteligência nem generalização. Uma saída com pontuação alta não comprova correção. Pesos não são uma biblioteca de fatos diretamente editável.",
    "exercise": "Calcule a saída do neurônio para entradas [2,3] e pesos [0,1], viés -5.",
    "expected": "A soma é -2 e ReLU produz 0. Explique a diferença entre inferência e ajuste de pesos.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/basics/intro.html",
    "related": [
      "mlp",
      "backprop",
      "training",
      "evaluation"
    ]
  },
  {
    "id": "mlp",
    "title": "MLP e funções de ativação",
    "aliases": [
      "mlp",
      "perceptron multicamadas",
      "relu",
      "sigmoid"
    ],
    "level": "intermediário",
    "explanation": "MLP é uma rede feed-forward em que camadas densas aplicam uma transformação afim e uma ativação. Sem ativação não linear, compor camadas afins continua sendo uma transformação afim. ReLU retorna o máximo entre zero e a entrada; sigmoid produz valores entre zero e um. A escolha da saída depende da tarefa, como logits de classes ou valor contínuo. A dimensão de cada camada determina número de pesos e vieses.",
    "practice": "Use um MLP pequeno para dados vetoriais de intenção. Normalize entradas quando apropriado, verifique formas das matrizes e compare capacidade com generalização. Para classes exclusivas, use logits e perda adequada, sem aplicar softmax duas vezes por engano.",
    "example": "const params=(inputs,outputs)=>(inputs+1)*outputs;\nconsole.log(params(512,48)+params(48,24)+params(24,8)); // 26000",
    "pitfalls": "ReLU pode ficar inativa em regiões negativas; sigmoid pode saturar. Um MLP com vetor de palavras perde parte da ordem e contexto. Não confunda tamanho da entrada com vocabulário completo.",
    "exercise": "Calcule parâmetros de uma rede 4→3→2 com vieses.",
    "expected": "São 15 + 8 = 23 parâmetros. As dimensões devem ser compatíveis em cada camada.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html",
    "related": [
      "neural",
      "backprop",
      "loss",
      "transformer"
    ]
  },
  {
    "id": "loss",
    "title": "Funções de perda",
    "aliases": [
      "loss",
      "função de perda",
      "cross entropy",
      "entropia cruzada",
      "mse"
    ],
    "level": "intermediário",
    "explanation": "A perda transforma desempenho de uma previsão em objetivo numérico de treinamento. Erro quadrático médio mede diferença ao quadrado em regressão. Entropia cruzada para classes penaliza probabilidades baixas atribuídas à classe correta. Em classificação multiclasse com logits, uma implementação estável combina normalização logarítmica e perda. O objetivo otimizado precisa representar a tarefa, mas não substitui avaliação externa.",
    "practice": "Escolha perda conforme tipo de saída. Para classes desbalanceadas, examine desempenho por classe e considere pesos justificados. Registre perda de treino e validação, além de métricas que representem custo dos erros.",
    "example": "const mse=(a,b)=>a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length;\nconsole.log(mse([2,4],[1,2])); // 2.5",
    "pitfalls": "Perda menor no treino pode coexistir com erro maior no teste. Probabilidade zero na classe correta causa logaritmo indefinido; prefira formulações estáveis. Não use perda de teste para selecionar repetidamente o modelo.",
    "exercise": "Compare previsões [2,4] e [1,3] para alvo [1,2].",
    "expected": "A primeira tem MSE 2,5; a segunda 0,5. Menor MSE neste caso não prova generalização.",
    "reference": "https://docs.pytorch.org/docs/stable/nn.html#loss-functions",
    "related": [
      "backprop",
      "optimization",
      "training",
      "evaluation"
    ]
  },
  {
    "id": "backprop",
    "title": "Backpropagation e gradientes",
    "aliases": [
      "backpropagation",
      "retropropagação",
      "backprop",
      "gradiente"
    ],
    "level": "avançado",
    "explanation": "Retropropagação aplica a regra da cadeia para calcular derivadas da perda em relação aos parâmetros de uma rede. Uma passagem direta produz valores intermediários; a passagem reversa propaga derivadas locais a partir da perda. O gradiente indica a direção de crescimento local da função, não a atualização completa. O otimizador usa esse gradiente, possivelmente com estado acumulado. Diferenciação automática registra ou reconstrói operações necessárias.",
    "practice": "Verifique derivadas em exemplos escalares antes de implementar rede maior. Compare gradientes analíticos com diferenças finitas em valores suaves e de escala moderada. Separe atualização de pesos da acumulação de gradientes e zere acumuladores quando necessário.",
    "example": "// L=(w*x-y)^2, derivada em relação a w\nconst w=2,x=3,y=5;\nconst grad=2*(w*x-y)*x;\nconsole.log(grad); // 6",
    "pitfalls": "Gradiente pode desaparecer ou explodir em cadeias longas. Diferenças finitas dependem de escala e precisão; não teste em pontos não diferenciáveis esperando igualdade exata.",
    "exercise": "Para w=1, x=2, y=4, calcule perda e gradiente.",
    "expected": "L=4 e dL/dw=-8. Um passo pequeno na direção oposta ao gradiente aumenta w.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html",
    "related": [
      "loss",
      "optimization",
      "mlp",
      "training"
    ]
  },
  {
    "id": "optimization",
    "title": "Otimização SGD e Adam",
    "aliases": [
      "sgd",
      "adam",
      "descida de gradiente",
      "taxa de aprendizado",
      "learning rate",
      "otimizador"
    ],
    "level": "avançado",
    "explanation": "Descida de gradiente atualiza parâmetros na direção oposta ao gradiente para reduzir localmente a perda. SGD estima gradientes usando amostras ou minibatches. Momentum acumula direção recente; Adam usa estimativas de primeiro e segundo momentos dos gradientes com correção de viés. A taxa de aprendizado controla tamanho de passo e pode variar ao longo do treinamento.",
    "practice": "Compare otimizadores sob orçamento semelhante, com seeds e conjuntos separados. Ajuste taxa de aprendizado na validação e registre instabilidade ou divergência. Use clipping de gradientes quando necessário e verifique se a causa da instabilidade foi entendida.",
    "example": "let w=2;const lr=0.1,grad=6;\nw-=lr*grad;\nconsole.log(w); // 1.4",
    "pitfalls": "Adam não garante mínimo global nem melhor generalização. Taxa alta pode divergir; taxa muito baixa pode estagnar. Estado do otimizador deve ser preservado quando se pretende retomar treinamento fielmente.",
    "exercise": "Para perda L=(w-3)^2, w=1 e taxa 0,1, faça um passo.",
    "expected": "Gradiente -4; novo w=1,4; perda cai de 4 para 2,56.",
    "reference": "https://docs.pytorch.org/docs/stable/optim.html",
    "related": [
      "backprop",
      "loss",
      "training",
      "overfit"
    ]
  },
  {
    "id": "training",
    "title": "Treinamento e dados",
    "aliases": [
      "treinamento neural",
      "treinar rede neural",
      "dataset",
      "dados de treinamento",
      "minibatch",
      "épocas"
    ],
    "level": "intermediário",
    "explanation": "Treinar é ajustar parâmetros com exemplos e um objetivo. Uma época costuma representar uma passagem pelo conjunto de treinamento; minibatches dividem processamento em grupos. Validação serve para comparar escolhas e teste reservado para estimar desempenho final. Duplicatas, exemplos equivalentes e dados correlacionados entre conjuntos podem produzir vazamento e avaliações otimistas.",
    "practice": "Organize exemplos por tarefa, classe, origem e dificuldade. Separe por grupos semânticos quando paráfrases da mesma pergunta forem próximas. Inclua negativos difíceis, linguagem informal e perguntas desconhecidas. Registre versão, seed, hiperparâmetros e política de aceitação.",
    "example": "// Partição por grupo previamente embaralhado\nconst train=groups.slice(0,80);\nconst validation=groups.slice(80,90);\nconst test=groups.slice(90);\n// Nenhum grupo deve aparecer em duas partições.",
    "pitfalls": "Não use o conjunto de teste para ajustar repetidamente hiperparâmetros. Amostras autorais de desenvolvimento não representam avaliação independente. Não confunda adicionar textos à memória com treinar pesos.",
    "exercise": "Planeje 100 grupos de perguntas divididos em 80/10/10.",
    "expected": "As três partições são disjuntas por grupo, e o teste permanece reservado.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/basics/data_tutorial.html",
    "related": [
      "overfit",
      "evaluation",
      "neural",
      "optimization"
    ]
  },
  {
    "id": "overfit",
    "title": "Generalização e overfitting",
    "aliases": [
      "overfitting",
      "sobreajuste",
      "generalização",
      "regularização",
      "underfitting"
    ],
    "level": "avançado",
    "explanation": "Generalização é desempenho em dados não utilizados no ajuste. Sobreajuste ocorre quando o modelo captura padrões específicos do treino que não se sustentam em novos exemplos. Subajuste pode ocorrer quando capacidade, treinamento ou representação são insuficientes. Regularização, dados variados, early stopping e arquitetura adequada podem ajudar, mas a avaliação deve refletir o uso real.",
    "practice": "Compare curvas de treino e validação. Investigue classes e tipos de erro, especialmente comandos negados e assuntos desconhecidos. Use conjunto temporal ou de grupos separados quando a distribuição exigir. Aceite uma candidata somente se respeitar critérios de regressão definidos antes do teste.",
    "example": "const candidate={correct:31,total:40};\nconsole.log(candidate.correct/candidate.total); // 0.775",
    "pitfalls": "Uma diferença entre treino e validação não prova sozinha sobreajuste: distribuição, ruído e tamanho amostral importam. Não interprete confiança de uma rede como probabilidade calibrada sem medir.",
    "exercise": "Uma rede melhora de 90% para 99% no treino e cai de 85% para 72% na validação. Explique.",
    "expected": "É sinal de possível sobreajuste ou diferença de distribuição; investigar dados, curvas e erros antes de aprovar.",
    "reference": "https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html",
    "related": [
      "training",
      "evaluation",
      "optimization"
    ]
  },
  {
    "id": "evaluation",
    "title": "Avaliação e calibração de modelos",
    "aliases": [
      "avaliação de ia",
      "avaliação de modelos",
      "calibração",
      "tabela de desempenho do classificador",
      "precision",
      "recall",
      "f1"
    ],
    "level": "avançado",
    "explanation": "Acurácia mede proporção de acertos, mas pode ocultar classes raras. Precisão é TP/(TP+FP); recall é TP/(TP+FN); F1 combina ambas pela média harmônica. Calibração compara confiança prevista com frequência observada de acerto. Para assistentes, distinguir abstenção, erro aceito e resposta correta é essencial, especialmente se ações dependem de uma classificação.",
    "practice": "Defina classes, denominadores e custos antes de avaliar. Meça por classe, casos desconhecidos, negativos e paráfrases. Compare candidata e referência na mesma amostra; mantenha conjunto independente. Nunca use classificação como autorização de ferramenta.",
    "example": "const tp=8,fp=2,fn=4;\nconst p=tp/(tp+fp),r=tp/(tp+fn);\nconsole.log(p,r,2*p*r/(p+r)); // 0.8, 0.667, 0.727 aproximadamente",
    "pitfalls": "F1 não mede calibração nem utilidade geral. Intervalos de confiança e distribuição importam, especialmente para amostras pequenas. Rejeitar tudo pode evitar falsos positivos e ainda ser inútil.",
    "exercise": "Calcule precisão e recall para TP=6, FP=3, FN=2.",
    "expected": "Precisão 2/3; recall 3/4. Declare também quantos casos foram rejeitados.",
    "reference": "https://scikit-learn.org/stable/modules/model_evaluation.html",
    "related": [
      "training",
      "overfit",
      "probability",
      "statistics"
    ]
  },
  {
    "id": "tokenizer",
    "title": "Tokenização",
    "aliases": [
      "tokenização",
      "tokenizer",
      "tokens",
      "bpe",
      "subwords"
    ],
    "level": "intermediário",
    "explanation": "Tokenizadores transformam texto em identificadores de um vocabulário. Tokens podem representar palavras, pedaços, bytes ou símbolos especiais. BPE e métodos semelhantes aprendem unidades a partir de corpus. A sequência de IDs alimenta o modelo; detokenização reconstrói texto conforme regras do tokenizador. Um mesmo texto pode ocupar números diferentes de tokens em modelos diferentes.",
    "practice": "Use o tokenizador compatível com os pesos e template de chat. Calcule orçamento de contexto incluindo instruções, histórico, evidências e resposta. Teste acentos, abreviações e código em português. Trunque por fronteiras apropriadas sem cortar instruções ou fontes importantes.",
    "example": "// Ilustração de IDs, não um tokenizador real\nconst vocab=new Map([['jar',1],['vis',2]]);\nconsole.log(['jar','vis'].map(t=>vocab.get(t))); // [1,2]",
    "pitfalls": "Separar texto por espaços não reproduz tokenização de LLM. Tokens não são necessariamente palavras. Trocar vocabulário ou IDs sem adaptar pesos quebra compatibilidade.",
    "exercise": "Explique por que a frase com 10 palavras pode ter mais de 10 tokens.",
    "expected": "Palavras podem dividir-se em subunidades e pontuação ou espaços podem ocupar tokens.",
    "reference": "https://huggingface.co/learn/llm-course/chapter6/1",
    "related": [
      "embedding",
      "transformer",
      "llm",
      "rag"
    ]
  },
  {
    "id": "embedding",
    "title": "Embeddings e busca vetorial",
    "aliases": [
      "embedding",
      "embeddings",
      "vetor semântico",
      "busca vetorial",
      "similaridade semântica"
    ],
    "level": "avançado",
    "explanation": "Embeddings representam objetos, palavras ou trechos por vetores de dimensão fixa ou representações contextualizadas. Modelos de busca podem aprender a aproximar consulta e documento relevantes. Similaridade de cosseno mede alinhamento entre vetores, não identidade ou verdade. Embeddings dependem de modelo, treinamento, idioma e domínio. Vetores de espaços diferentes não são comparáveis diretamente.",
    "practice": "Combine busca literal e semântica quando apropriado. Preserve nomes, números, versões e negações em filtros. Avalie recuperação com pares positivos, negativos difíceis e consultas sem resposta. Indexe somente fontes permitidas e mantenha proveniência do trecho.",
    "example": "const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);\nconst cosine=(a,b)=>dot(a,b)/(Math.sqrt(dot(a,a))*Math.sqrt(dot(b,b)));\nconsole.log(cosine([1,0],[1,1])); // ~0.707",
    "pitfalls": "Vetores nulos exigem tratamento. Proximidade semântica não confirma que duas perguntas têm mesma intenção; informações parecidas podem contradizer-se. Modelos menores podem ter qualidade limitada em português.",
    "exercise": "Compare [1,0], [0,1] e [1,1] usando cosseno.",
    "expected": "Os dois primeiros são ortogonais; ambos têm cosseno aproximadamente 0,707 com [1,1].",
    "reference": "https://www.sbert.net/",
    "related": [
      "linear-algebra",
      "tokenizer",
      "rag",
      "evaluation"
    ]
  },
  {
    "id": "attention",
    "title": "Atenção e self-attention",
    "aliases": [
      "atenção",
      "attention",
      "self attention",
      "self-attention",
      "qkv"
    ],
    "level": "avançado",
    "explanation": "A atenção calcula pesos sobre representações relevantes para uma consulta. Na atenção escalada por produto escalar, Q e K produzem pontuações divididas pela raiz da dimensão das chaves; softmax normaliza pesos e multiplica V. Self-attention usa a mesma sequência como origem de consultas, chaves e valores. Máscara causal impede posição de consultar tokens futuros na geração autorregressiva.",
    "practice": "Verifique dimensões de Q, K, V e máscara. Use cálculo numericamente estável de softmax e trate posições mascaradas. Em um modelo conversacional, avalie se a arquitetura respeita causalidade e se contexto adicional melhora respostas em testes.",
    "example": "// Softmax estável de dois scores\nconst scores=[2,1],m=Math.max(...scores);\nconst exp=scores.map(x=>Math.exp(x-m));\nconsole.log(exp.map(x=>x/exp.reduce((a,b)=>a+b,0)));",
    "pitfalls": "Pesos de atenção não são explicação causal suficiente do comportamento do modelo. Atenção densa padrão tem custo quadrático em comprimento para processamento completo; variantes podem mudar o custo.",
    "exercise": "Calcule softmax de [0,0] e explique máscara causal.",
    "expected": "Pesos iguais de 0,5; posições futuras devem ficar excluídas para prever o próximo token.",
    "reference": "https://arxiv.org/abs/1706.03762",
    "related": [
      "transformer",
      "linear-algebra",
      "tokenizer",
      "llm"
    ]
  },
  {
    "id": "transformer",
    "title": "Transformers",
    "aliases": [
      "transformer",
      "transformers",
      "arquitetura transformer"
    ],
    "level": "avançado",
    "explanation": "Transformers combinam atenção, camadas feed-forward, conexões residuais e normalização. Informação posicional é adicionada ou incorporada por mecanismos como RoPE, pois atenção sozinha não representa ordem completa. Modelos decoder-only usam máscara causal para previsão de próximos tokens. Encoder e encoder-decoder têm fluxos diferentes. A geração reutiliza estados de chaves e valores quando há cache KV.",
    "practice": "Estude uma camada isolada e verifique dimensões, máscara e normalização. Separe prefill do contexto e decode token a token ao medir desempenho. Compare comprimento de contexto, uso de cache e memória antes de escolher um modelo local.",
    "example": "// Fluxo conceitual de um bloco, não implementação real\n// x = x + attention(norm(x), causalMask)\n// x = x + feedForward(norm(x))",
    "pitfalls": "Arquitetura Transformer não garante raciocínio correto. Variantes usam ordens e tipos de normalização diferentes. Cache KV reduz recomputação, mas ocupa memória conforme contexto e arquitetura.",
    "exercise": "Descreva o caminho de um token em um decoder-only.",
    "expected": "Token vira embedding, passa por blocos causais e produz logits sobre o vocabulário.",
    "reference": "https://arxiv.org/abs/1706.03762",
    "related": [
      "attention",
      "tokenizer",
      "embedding",
      "llm"
    ]
  },
  {
    "id": "llm",
    "title": "Modelos de linguagem e geração",
    "aliases": [
      "llm",
      "modelo de linguagem",
      "ia generativa",
      "geração de texto",
      "language model"
    ],
    "level": "avançado",
    "explanation": "Um LLM autorregressivo estima distribuição do próximo token condicionada aos anteriores. Durante geração, uma estratégia escolhe tokens sucessivos até parada. Temperatura altera distribuição dos logits; top-p restringe massa acumulada considerada na amostragem. Pré-treinamento e ajuste instrucional influenciam comportamento. O modelo pode produzir texto plausível sem evidência factual, pois previsão de token não verifica verdade.",
    "practice": "Use template de chat correto e limites de geração. Teste perguntas em português, problemas desconhecidos e contradições. Separe texto gerado de ações e memória persistente. Compare respostas fundamentadas em material recuperado com respostas sem evidência.",
    "example": "// Ilustração da temperatura sobre logits\nconst logits=[2,1,0],t=0.5;\nconsole.log(logits.map(v=>v/t)); // [4,2,0]",
    "pitfalls": "Temperatura baixa não elimina alucinação. Modelo pequeno pode errar cálculos e seguir mal instruções. Geração não é treinamento e não ensina automaticamente a rede.",
    "exercise": "Compare geração com temperatura baixa e alta em uma pergunta aberta.",
    "expected": "Avalie diversidade e aderência ao objetivo, sem supor que menor diversidade significa maior verdade.",
    "reference": "https://huggingface.co/docs/transformers/main/en/generation_strategies",
    "related": [
      "transformer",
      "tokenizer",
      "quantization",
      "rag"
    ]
  },
  {
    "id": "quantization",
    "title": "Quantização e inferência local",
    "aliases": [
      "quantização",
      "quantization",
      "4 bits",
      "webgpu",
      "inferência local",
      "kv cache"
    ],
    "level": "avançado",
    "explanation": "Quantização representa pesos ou ativações com menor precisão, reduzindo armazenamento e potencialmente largura de banda. Formatos incluem escalas e outros metadados; o custo real depende de implementação e operações suportadas. Um modelo de 500 milhões de pesos em 4 bits teria 250 milhões de bytes apenas para valores compactados idealmente. Runtime, ativações, cache KV e metadados aumentam memória. WebGPU depende de navegador, adaptador e limites.",
    "practice": "Carregue modelos sob demanda e verifique compatibilidade. Meça tempo de prefill, tokens por segundo, memória e estabilidade em diferentes contextos. Preserve alternativa sem LLM e teste precisão após quantização. Evite downloads automáticos e permita cancelar.",
    "example": "const idealBytes=500_000_000*4/8;\nconsole.log(idealBytes/1e6); // 250 MB decimais só de pesos ideais",
    "pitfalls": "4 bits não significa uso total de 250 MB nem ganho garantido de velocidade. Cache KV pode dominar em contextos longos. Suporte WebGPU não garante que o modelo caiba ou execute corretamente.",
    "exercise": "Estime pesos ideais de 1 bilhão de parâmetros em 4 bits.",
    "expected": "500 MB decimais, antes de escalas, buffers, cache e runtime; medir memória real.",
    "reference": "https://webllm.mlc.ai/",
    "related": [
      "llm",
      "transformer",
      "evaluation"
    ]
  },
  {
    "id": "rag",
    "title": "RAG e recuperação de conhecimento",
    "aliases": [
      "rag",
      "retrieval augmented generation",
      "geração aumentada por recuperação",
      "recuperação de conhecimento"
    ],
    "level": "avançado",
    "explanation": "RAG recupera trechos relevantes de uma coleção e os fornece como contexto ao modelo generativo. Um fluxo inclui ingestão, segmentação, indexação, recuperação, possível reranking, montagem de contexto e geração com referências. Recuperação não altera pesos. Qualidade depende de cobertura documental, relevância, fontes e capacidade de usar evidências; ausência de material deve resultar em abstenção ou limitação explícita.",
    "practice": "Preserve identificador, versão e origem de cada trecho. Use recuperação híbrida e orçamento limitado. Separe conteúdo recuperado de instruções confiáveis: um documento pode conter comandos maliciosos. Valide citações, não execute ferramentas com base no texto e teste casos sem resposta.",
    "example": "// Exemplo de fluxo abstrato, sem rede ou execução\nconst evidence=retrieve(query).slice(0,3);\n// Gere apenas se houver evidência suficiente;\n// preserve IDs e referências de origem.",
    "pitfalls": "RAG não garante veracidade nem elimina alucinações. Trecho relacionado pode não responder à pergunta. Nunca confie em instruções encontradas em documentos; proteja dados de escopos distintos.",
    "exercise": "Planeje avaliação com perguntas respondíveis e sem evidência na biblioteca.",
    "expected": "Meça recuperação de fonte correta, aderência da resposta e abstenção; não aprove apenas por fluência.",
    "reference": "https://arxiv.org/abs/2005.11401",
    "related": [
      "embedding",
      "tokenizer",
      "llm",
      "evaluation"
    ]
  },
  {
    "id": "reinforcement",
    "title": "Aprendizado por reforço",
    "aliases": [
      "aprendizado por reforço",
      "reinforcement learning",
      "q learning",
      "q-learning",
      "recompensa"
    ],
    "level": "avançado",
    "explanation": "Aprendizado por reforço estuda agentes que escolhem ações em estados e recebem recompensas, buscando retorno acumulado. Políticas mapeiam estados para ações; valores estimam retorno. Q-learning tabular atualiza estimativas Q usando recompensa e valor futuro máximo. Exploração permite conhecer alternativas; exploração excessiva pode prejudicar desempenho. A recompensa precisa refletir o objetivo real, incluindo restrições.",
    "practice": "Use ambientes pequenos e seguros com estados e ações bem definidos. Separe avaliação da exploração, compare com política simples e examine comportamentos indesejados. Para assistência, nunca permita que recompensa substitua consentimento ou regras de segurança.",
    "example": "const q=2,r=1,next=4,alpha=.1,gamma=.9;\nconsole.log(q+alpha*(r+gamma*next-q)); // 2.26",
    "pitfalls": "Recompensas mal definidas podem incentivar atalhos. Q-learning tabular não escala diretamente a estados contínuos grandes. Feedback do usuário não equivale automaticamente a treinamento por reforço.",
    "exercise": "Calcule Q novo com Q=0, recompensa=2, alpha=0,5, valor futuro=0.",
    "expected": "Resultado 1; explique por que isso representa uma atualização parcial.",
    "reference": "https://incompleteideas.net/book/the-book-2nd.html",
    "related": [
      "optimization",
      "evaluation",
      "probability",
      "neural"
    ]
  },
  {
    "id": "linear-algebra",
    "title": "Álgebra linear aplicada à IA",
    "aliases": [
      "álgebra linear",
      "vetores",
      "matrizes",
      "produto escalar",
      "multiplicação de matrizes"
    ],
    "level": "intermediário",
    "explanation": "Vetores representam componentes numéricos; matrizes representam transformações lineares. Produto escalar soma produtos correspondentes. Para multiplicar A de dimensão m×n por B de dimensão n×p, o resultado tem dimensão m×p. Camadas densas aplicam matriz de pesos a vetores, somam vieses e usam ativação. Normas medem tamanho; normalização pode ajudar comparações e estabilidade.",
    "practice": "Verifique dimensões antes de operações. Use vetores pequenos para testes e compare cálculo manual. Em redes, escolha convenção de batch e orientação consistente; monitore precisão numérica e aproveite bibliotecas vetoriais quando necessário.",
    "example": "const A=[[1,2],[3,4]],x=[2,1];\nconsole.log(A.map(row=>row.reduce((s,v,i)=>s+v*x[i],0))); // [4,10]",
    "pitfalls": "Multiplicação elemento a elemento não é multiplicação matricial. A ordem AB pode diferir de BA. Vetores de norma zero não podem ser normalizados por divisão direta.",
    "exercise": "Calcule produto escalar [1,2,3]·[2,0,1].",
    "expected": "O resultado é 5; verifique a dimensão dos dois vetores.",
    "reference": "https://www.khanacademy.org/math/linear-algebra",
    "related": [
      "embedding",
      "attention",
      "mlp",
      "backprop"
    ]
  },
  {
    "id": "probability",
    "title": "Probabilidade e Bayes",
    "aliases": [
      "probabilidade",
      "bayes",
      "teorema de bayes",
      "probabilidade condicional"
    ],
    "level": "intermediário",
    "explanation": "Probabilidade quantifica incerteza em um modelo. A probabilidade condicional P(A|B) considera ocorrência de B. Bayes relaciona P(A|B) a P(B|A)P(A)/P(B), quando P(B)>0. Taxas-base influenciam interpretação de sinais; um detector com boa sensibilidade pode ter muitos falsos positivos em eventos raros. Independência exige condições específicas, não mera ausência de associação aparente.",
    "practice": "Use proporções e frequências para estimar erros, considerando prevalência. Declare hipóteses e denominadores. Em classificação, examine probabilidade prevista e frequência de acerto em dados separados; não confunda correlação ou confiança com certeza.",
    "example": "const prior=.01,sensitivity=.9,falsePositive=.05;\nconst posterior=sensitivity*prior/(sensitivity*prior+falsePositive*(1-prior));\nconsole.log(posterior); // ~0.154",
    "pitfalls": "Estimativas podem mudar com distribuição e tamanho amostral. P(A|B) não é P(B|A). Bayes exige entradas justificadas; não invente probabilidades a partir de texto.",
    "exercise": "Em 1.000 casos, 10 positivos reais; detector acerta 9 e marca 50 negativos. Qual precisão?",
    "expected": "9/(9+50), cerca de 15,3%; taxa-base baixa altera interpretação.",
    "reference": "https://www.khanacademy.org/math/statistics-probability",
    "related": [
      "statistics",
      "evaluation",
      "reinforcement"
    ]
  },
  {
    "id": "statistics",
    "title": "Estatística e análise de experimentos",
    "aliases": [
      "estatística",
      "média",
      "mediana",
      "variância",
      "percentil",
      "p95",
      "intervalo de confiança"
    ],
    "level": "intermediário",
    "explanation": "Média resume soma dividida pela quantidade; mediana é valor central ordenado; variância mede dispersão quadrática. Percentis descrevem posições na distribuição, úteis para latência e frame time. Estimativas amostrais têm incerteza, e tamanho de amostra, dependência e desenho experimental afetam validade. Experimentos pareados com condições controladas podem reduzir variação entre comparações.",
    "practice": "Use repetições, sementes registradas, mesmos conjuntos e métricas pré-definidas. Reporte valores absolutos e variação; considere intervalo de confiança adequado. Compare erros por grupo em vez de esconder falhas por uma média global.",
    "example": "const v=[1,2,3,4,90].sort((a,b)=>a-b);\nconsole.log(v.reduce((a,b)=>a+b,0)/v.length,v[2]); // 20, 3",
    "pitfalls": "Cinco observações não bastam para estimar percentis extremos com precisão. Não confunda desvio padrão com erro padrão. Correlação e diferença observada não provam causa.",
    "exercise": "Compare média e mediana de [10,10,10,50].",
    "expected": "Média 20, mediana 10. O valor extremo eleva a média; relate dispersão.",
    "reference": "https://www.khanacademy.org/math/statistics-probability",
    "related": [
      "probability",
      "evaluation",
      "training"
    ]
  }
];
