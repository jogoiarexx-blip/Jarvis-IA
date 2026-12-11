# JARVIS IA

**Versão integrada: 0.8.0-beta.1; candidata: 0.8.1-beta.1.** O histórico de CP01–90 permanece intacto; os títulos V1–V4 abaixo são nomes de ciclos de desenvolvimento, não releases estáveis. A proposta 4.0.0 foi suspensa. O [roadmap de maturidade](ROADMAP-BETA.md) passa a orientar as próximas versões.
- CP00: implementado.
- CP01: edição, exclusão, importação validada e testes automatizados implementados; CI aprovado.
- CP02: grafo de conceitos, visualização filtrável e diagnóstico implementados; CI aprovado.
- CP03: interpretação textual limitada e conversa implementadas; CI aprovado.
- CP04: planejamento e execução local autorizada de relatórios implementados; CI aprovado.
- CP05: histórico de experiências e seleção adaptativa de estratégias implementados; CI aprovado.

- CP06: rede neural própria e laboratório XOR implementados; CI aprovado.
- CP07: aprendizado supervisionado com dados do usuário e validação implementados; CI aprovado.
- CP08: Q-Learning e laboratório de reforço implementados; CI aprovado.
- CP09: memória associativa vetorial e busca contextual implementadas; CI aprovado.
- CP10: contexto de sessão, histórico e referências implementados; CI aprovado.
- CP11: biblioteca textual, indexação, extração revisável e recuperação contextual implementadas; CI aprovado. PDF pendente.
- CP12: biblioteca de habilidades, composição e execução autorizada implementadas; CI aprovado.
- CP13: interpretador restrito, worker e integração com habilidades implementados; CI aprovado.
- CP14: integração REST GitHub, leitura, análise lexical, revisão e commits autorizados implementados; CI aprovado.
- CP15: comunicação opcional por voz via navegador implementada; CI aprovado.
- CP16: interface responsiva, núcleo animado, painel e perfil implementados; CI aprovado.
- CP17: inferência indexada, cache limitado, indexação documental incremental e benchmark em Worker implementados; CI aprovado.
- CP18: auditoria lógica, suspensão de conclusões conflitantes e correções autorizadas implementadas; CI aprovado.
- CP19: orquestração de consultas e relatórios, painel de previsão neural e auditoria implementados; CI aprovado.
- CP20: V1.0, backup/restauração e correções implementados; CI aprovado; validação de navegador a verificar.

## V2.0 — Multimodal
- CP21: Motor universal de arquivos implementado; CI aprovado
- CP22: leitura PDF textual e DOCX, tabelas DOCX e indexação implementadas; CI aprovado; DOC legado e tabelas PDF pendentes
- CP23: conversão textual e geração PDF/DOCX/TXT/HTML implementadas; CI aprovado
- CP24: conversão, filtros, redimensionamento, histograma, Sobel e binarização implementados; CI aprovado
- CP25: OCR local experimental por moldes tipográficos, revisão, exportação e indexação implementados; CI aprovado; navegador a verificar
- CP26: processamento local de áudio, WAV PCM16, análise de sinal, silêncio, recorte, normalização e mono implementados; CI aprovado; navegador a verificar
- CP27: reconhecimento acústico experimental de vocabulário ensinado, segmentação, comparação DTW, rejeição, memória e exportação implementados; transcrição livre pendente; CI aprovado; navegador a verificar
- CP28: metadados, quadros PNG, miniaturas, análise amostrada de cenas/movimento, OCR e tentativa de extração de áudio implementados; CI aprovado; navegador a verificar
- CP29: CSV/XLSX, edição textual, fórmulas restritas, estatísticas, inconsistências, gráficos, exportação e indexação implementados; CI aprovado; navegador a verificar
- CP30: importação textual PPTX, roteiro editável, geração determinística a partir de documentos e planilhas, imagens, gráfico, análise e exportação PPTX implementados; CI aprovado; navegador a verificar
- CP31: auditoria estática de código/projetos, dependências, ciclos, heurísticas de bugs e desempenho em games, relatório, GitHub e indexação implementados; CI aprovado; navegador a verificar
- CP32: inventário ZIP, extração limitada, criação ZIP, auditoria CP31, assets e duplicatas SHA-256 implementados; CI aprovado; navegador a verificar
- CP33: inventário GLB/glTF/OBJ, geometria, materiais, texturas, animações, estimativas e prévia wireframe parcial implementados; CI aprovado; navegador a verificar
- CP34: catálogo explícito de conversores, fila sequencial, validação de saídas, histórico, reempacotamento GLB/glTF autocontido e limites implementados; CI aprovado; navegador a verificar
- CP35: interpretação restrita de tarefas, seleção compatível, plano e execução autorizada, encadeamento, alternativa opcional, histórico adaptativo e integração com chat implementados; CI aprovado; navegador a verificar
- CP36: memória de observações revisadas com origem, modalidades, extração de relatórios, recuperação lexical, associações e integração chat/roteador/backup implementadas; CI aprovado; navegador a verificar
- CP37: rede neural própria para classificação de intenções, treino local em Worker, exemplos corrigidos, avaliação separada, rejeição e integração simbólica implementados; CI aprovado; navegador a verificar
- CP38: pós-condições por formato, comparação de texto/células/bytes de modelos, dimensões e PCM, bloqueio de divergências e fallback autorizado implementados; CI aprovado; navegador a verificar
- CP39: carregamento sob demanda de 13 módulos, cache multimodal limitado com invalidação, reutilização de vocabulário neural na avaliação e benchmark comparativo em Worker implementados; CI aprovado; navegador a verificar
- CP40: correções de integração, preservação CSV, limpeza de sessão, validação de cadeias, revisão responsiva e testes de integração implementados; release candidate 2.0.0-rc.1; CI aprovado; execução específica Chromium e validação de navegador a verificar

## V3.0 — Inteligência e autonomia (em desenvolvimento)
- CP41: gramática composicional restrita, corpus autoral de regressão separado do treino neural, preflight por tipo, até quatro etapas autorizadas, interrupção por falha e integração com chat implementados; CI aprovado; navegador a verificar.
- CP42: memória isolada por projeto, registros revisados com fonte/versão/situação, histórico de revisões, divergências por assunto, recuperação lexical, integração com auditoria, chat e backup implementados; CI aprovado; navegador a verificar.
- CP43: raciocínio por objetivos com evidências explícitas do projeto, regras condicionais, provas com fontes, alternativas e lacunas, bloqueio de contradições, detecção de ciclos, chat e relatório implementados; CI aprovado; navegador a verificar.
- CP44: MLP ampliada treinada do zero, corpus técnico autoral, comparação com baseline CP37 e regressão antiga, correções locais, ativação reversível e precedência simbólica implementadas; CI aprovado; navegador a verificar.
- CP45: coordenador de missões locais, seis papéis executores/validadores, dependências, orçamento, supervisão, cancelamento cooperativo, relatórios e memória revisada implementados; CI aprovado; navegador a verificar.
- CP46: leitura de backup GameForge v1, GAME_SPEC, GDD, CAPACIDADES e GF14, fingerprint, auditoria parcial, checkpoints revisáveis e memória implementados; CI e navegador a verificar.
- CP46-C (intermediário): interface conversacional, histórico local opcional, modo de voz com transcrição revisável e leitura automática, atalhos e testes implementados; CI aprovado; navegador a verificar.
- CP46-D (intermediário): linguagem conversacional restrita, recuperação de conhecimentos com fontes, consultas ao projeto ativo, preparação de missões e navegação por botões, personalidade JARVIS e correções de voz/histórico implementados; CI aprovado; navegador a verificar.
- CP46-E (intermediário): respostas revisadas persistentes com recuperação explícita, sugestões neurais restritas e revisáveis, expansão de perguntas naturais e leitura de voz segmentada; CI aprovado; navegador a verificar.
- CP46-F (intermediário): anexo no chat, revisão de plano CP41/CP45/CP46, execução aprovada, progresso, cancelamento cooperativo, resultados e downloads temporários, resumo de missão em memória; CI aprovado; navegador a verificar.
- CP47: propostas restritas de patches JS/JSON, diff unificado, SHA-256, aprovação e reversão verificada, cópia original e integração com anexos do chat implementados; CI aprovado; navegador a verificar.
- CP48: validação estática de patches com parser em Worker/Node --check, comparação de alertas, dependências e linhas, reversão SHA-256, descarte de candidatas reprovadas, dois padrões adicionais e feedback explícito por regra implementados; CI aprovado; navegador a verificar.
- CP49: geração de protótipos Canvas 2D em três gêneros, GDD estruturado, fases, controles, pontuação, vidas, plano revisável, exportação HTML offline e integração chat implementados; CI aprovado; navegador a verificar.
- CP50: integração de propostas GameForge/GitHub com base exata e autorização, benchmark V3 em Worker e CI, checklist de lançamento e versão 3.0.0-rc.1 implementados; CI e navegador a verificar.

## V4.0 — 40 checkpoints (CP51–90)

Plano aprovado na conversa; etapas futuras são metas, não funcionalidades comprovadas. Requisitos: IA independente, modular, GitHub Pages e hardware modesto. Cada checkpoint requer testes, revisão de regressões, evidência e publicação; qualidade de linguagem e desempenho reais não podem ser inferidos de notas subjetivas.

### Fase 1 — Inteligência conversacional
- CP51: Compreensão avançada do português — implementado; corpus autoral 71/71, CI 272/272 e Chromium 63 verificações aprovadas.
- CP52: Ampliação do vocabulário e conhecimento técnico — implementado; 66 notas autorais em 8 áreas, 236 entradas de vocabulário, busca local e integração ao chat; CI 280/280, Chromium 67 verificações e Pages aprovados.
- CP53: Interpretação de perguntas complexas — implementado; decomposição de até 4 consultas, comparação e relações autorais, hipóteses de diagnóstico e lacunas explícitas; CI 285/285, Chromium 69 verificações e Pages aprovados.
- CP54: Composição de respostas contextualizadas — implementado; composição com proveniência, deduplicação textual, divergências explícitas e modos de continuidade; CI 291/291 e Chromium 72 verificações aprovadas.
- CP55: Personalidade e conversação natural — implementado; diálogo social restrito, cinco estilos, retomada após agradecimento, repetição sem reexecução e pausas de voz por pontuação; CI e Pages aprovados na revisão eb0f2c9.

### Fase 2 — Redes neurais
- CP56: Ampliação da arquitetura neural — implementado; MLP 512→48→24→8, 26.000 parâmetros, treinamento local, comparação CP44, gate e ativação reversível; CI 305/305, Chromium 86 verificações e Pages aprovados; gate dos pesos-base bloqueado.
- CP57: Representação vetorial de palavras — implementado; embeddings estatísticos PPMI locais, 879 palavras e 66 dimensões, busca aproximada opcional e benchmark autoral; CI 308/308, Chromium 91 verificações e Pages aprovados.
- CP58: Rede neural para classificação de contexto — implementado; MLP 12→16→3, 259 parâmetros, comparação com/sem histórico, laboratório local ligado ao assunto do chat; CI 312/312, Chromium 95 verificações; deploy não confirmado.
- CP59: Mecanismo experimental de atenção — implementado; atenção cruzada Q/K/V, 5940 parâmetros, treinamento local, gradientes verificados, comparação com cosseno; CI 316/316, Chromium 100 verificações e Pages aprovados.
- CP60: Treinamento, generalização e avaliação neural — implementado; corpus ampliado, calibração separada, comparação CP44/CP56 e relatório exportável; CI 319/319, Chromium 105 verificações e Pages aprovados.

### Fase 3 — Memória e aprendizado
- CP61: Memória de curto e longo prazo — implementado; central de memória, anotações revisadas persistentes, recuperação da conversa atual e do projeto ativo, backup validado; CI 324/324, Chromium 114 verificações e Pages aprovados.
- CP62: Memória semântica avançada — implementado; recuperação híbrida CP57/CP61, escopos isolados, avaliação sintética; CI 329/329, Chromium 117 verificações; CP62 publicado.
- CP63: Associação entre conhecimentos — implementado; grafo associativo delimitado, relações técnicas, vínculos revisados, sugestões de problemas/soluções e exploração com proveniência; CI a verificar.
- CP64: Aprendizado com erros e correções — integrado à main ef00c65; registro explícito de tentativas, evidências, revisão e resultado, recuperação conservadora por escopo, backup validado; CI do PR aprovado, deploy a verificar.
- CP65: Consolidação e revisão de conhecimentos — integrado à main c712cdf; auditoria não destrutiva de duplicidades, divergências e idade, decisões justificadas com referência à versão analisada, escopos isolados, backup validado; CI do PR aprovado, deploy a verificar.

### Fase 4 — Raciocínio e autonomia
- CP66: Raciocínio lógico avançado — integrado à main f22a8e0; encadeamento de regras, negação explícita, suspensão por conflito, provas e comparação de hipóteses temporárias; CI do PR aprovado, deploy a verificar.
- CP67: Investigação de causas de problemas — integrado à main 363d4b9; catálogo de hipóteses e testes controlados em cinco categorias, evidências declaradas, experiências anteriores isoladas por escopo, relatório exportável; CI do PR aprovado, deploy a verificar.
- CP68: Comparação de soluções alternativas — integrado à main c509ef0; matriz ponderada com cinco critérios, filtro de compatibilidade, notas desconhecidas, empates, dominância e exportação; CI do PR aprovado, deploy a verificar.
- CP69: Planejamento dinâmico — integrado à main 011e50d; grafo de tarefas, dependências, prioridades, registro de falhas e novas tentativas, revisão supervisionada, backup e exportação; CI do PR aprovado, deploy a verificar.
- CP70: Autonomia supervisionada dos agentes — integrado à main 3c4591b; orquestração local CP45/CP64/CP67/CP68/CP69, aprovação explícita, limite de ações e relatórios, cancelamento e bloqueio de falhas; CI do PR aprovado após correção do aviso, deploy a verificar.

### Fase 5 — Programação inteligente
- CP71: Análise sintática profunda de códigos (AST) — integrado à main 2ff0c87 para JavaScript; parser Acorn local, inventário estrutural, erros sintáticos, chamadas e alertas de laços; CI do PR aprovado após correção MIME do servidor Chromium, deploy a verificar.
- CP72: Compreensão de arquiteturas de software — integrado à main 1606690; mapa AST de imports relativos, módulos, dependentes, ciclos e alcance transitivo de revisão, cobertura parcial explícita; CI do PR aprovado, deploy a verificar.
- CP73: Geração de código por componentes — integrado à main 57567d8; seis modelos parametrizados, contrato de API, validação AST, caminhos e colisões declaradas, exportação JS; CI do PR aprovado, deploy a verificar.
- CP74: Correções envolvendo múltiplos arquivos — integrado à main e568b0e; operações exatas, nova candidata, comparação AST/arquitetura, bloqueios e pacote revisado; CI do PR aprovado, deploy a verificar.
- CP75: Ambiente isolado de execução e testes — integrado à main e961ea7; interpretador AST restrito a funções numéricas/booleanas, casos esperados, orçamento, Worker cancelável e relatório; CI do PR aprovado, deploy a verificar.

### Fase 6 — Desenvolvimento de jogos
- CP76: Interpretação aprofundada de GDDs — integrado à main 8fd5d91; extração rastreável, 11 categorias temáticas, sinalizações de restrições e ambiguidades, cobertura, rascunho CP69 e exportação; CI do PR aprovado, deploy a verificar.
- CP77: Criação de jogos 2D mais completos — integrado à main 7d61f27; arena Canvas 2D parametrizada, ondas, combate, obstáculos, economia e melhorias, componentes CP73, prévia e exportação; CI do PR aprovado, deploy a verificar.
- CP78: Criação de protótipos 3D — integrado à main 8fc1830; labirinto conectado por semente, primeira pessoa, colisões e coleta, WebGL agrupado, qualidade leve e prévia isolada; CI do PR aprovado após correção de inicialização WebGL, deploy a verificar.
- CP79: Geração de mapas, fases e missões — integrado à main 8fc26fb; campanha determinística de 2–6 fases, objetivos acessíveis, missões opcionais, recompensas, desbloqueio, prévia tática e manifesto JSON; CI do PR aprovado, deploy a verificar.
- CP80: Evolução e otimização de jogos existentes — integrado à main b619d63; inventário local, duplicatas SHA-256, auditoria, modelos, hipóteses de otimização e comparação A/B declarada com critérios visuais e gameplay; CI do PR aprovado, deploy a verificar.

### Fase 7 — Integração e comunicação
- CP81: Integração bidirecional com GameForge — lado Jarvis integrado à main cc1525c; lado GameForge integrado à main 9959bf2; backup v1 de entrada e revisão JSON de retorno vinculada por SHA-256; CI dos dois projetos aprovado, deploy e teste ponta a ponta a verificar.
- CP82: Integração com Open Bot — integrado à main d26e726 como intercâmbio manual de tarefas/retornos, escopo e revisão base, SHA-256, aprovação de exportação e conferência de evidências declaradas; adaptador API do Open Bot não confirmado; CI do PR aprovado, deploy a verificar.
- CP83: Conhecimentos de emulação, recomp e decomp — integrado à main b4800b8; nove áreas técnicas, classificação lexical de logs com evidência por linha, distinção de métricas, protocolos de diagnóstico e referências versionadas de dois projetos; CI do PR aprovado, deploy a verificar.
- CP84: Comunicação por voz mais natural — integrado à main 47fb366; sessão opcional alternada de 5 turnos/90 s, transcrição incremental, interrupção, limites e cancelamento por contexto; CI do PR aprovado, teste com microfone real a verificar.
- CP85: Compreensão multimodal de arquivos — integrado à main e455727; análise conjunta de até 8 arquivos com ferramentas existentes, evidências rastreáveis, associações lexicais e cobertura parcial explícita; CI do PR aprovado, deploy a verificar.

### Fase 8 — Desempenho e validação
- CP86: Otimização do processamento neural — integrado à main e8d7539; reutilização de buffers no treino de intenções e rede supervisionada, preditor por snapshot, benchmark A/B pareado com verificação de equivalência; CI do PR aprovado, ganho de treino não demonstrado.
- CP87: Redução do consumo de memória — integrado à main 6b35f34; armazenamento híbrido esparso/denso Float32 sem quantização, contagem de buffers, liberação explícita do índice derivado e testes de equivalência; CI aprovado, buffers 249480 → 14985 bytes.
- CP88: Aprendizado adaptativo supervisionado — integrado à main 7b7dec2; treino de candidata CP56 com correções revisadas, validação separada, regressão por exemplo, aprovação e reversão na sessão; CI aprovado (515 testes, 196 verificações Chromium).
- CP89: Auditoria geral e correção de regressões — integrado à main c2eebb2; relatório de evidências, backup V2 compatível com V1, mediana corrigida, encerramento do envio automático de voz e novos testes; CI aprovado (519 testes e 196 verificações Chromium).
- CP90: Validação e reclassificação para 0.8.0-beta.1 — proposta V4.0 suspensa por decisão de maturidade; identificação da Beta, notas, compatibilidade de backup e Chromium obrigatório no CI. Aprovação final e deploy a verificar.

- CP51-U (intermediário): interface chat-first, ferramentas recolhidas, saudação com data local, rotina manual e clima opcional Open-Meteo; CI e navegador a verificar.

- CP54-UI (intermediário antes do CP55): interface chat-first inspirada na referência enviada, barra lateral, núcleo central, composer compacto, atalhos e adaptação móvel; sem avanço no total de 40 checkpoints. CI a verificar.
