# JARVIS IA V0.8.2 Beta

**Versão candidata 0.8.2-beta.1 — linguagem.** Assistente técnico local, com regras, memória, classificadores neurais treináveis e ferramentas supervisionadas. [Notas da Beta](VALIDACAO-V4.md) · [Roadmap de maturidade](ROADMAP-BETA.md) · [Auditoria CP89](AUDITORIA-V4.md) · [Roadmap](ROADMAP.md). A aprovação do CI desta revisão e a publicação no Pages devem ser verificadas separadamente.

### Resolução por etapas

Diga **“planejar viagem”**, **“planejar compra”** ou **“quero estudar 240 páginas em 7 dias, já li 35”**. Complete o dado solicitado, corrija um valor e use **Conferir resposta**. Para recuperar uma tarefa depois de mudar de assunto, diga “retomar viagem”, “retomar a compra”, “retomar estudos” ou “onde paramos?”. A compra simples é separada do orçamento com vários itens, que continua em “retomar compras”.

Para dividir uma tarefa, experimente **“divida a criação de um jogo em etapas”** ou **“divida em etapas pesquisar fornecedores, comparar propostas e montar orçamento”**. Marque “concluí 1” e use “reabrir 1” se precisar.

[Exemplos de conversa, verificações e limites](RACIOCINIO-CONTEXTUAL.md)

### Conversas em português brasileiro

Experimente “piso numa sala de 5 por 3”, “cada caixa cobre 2 m²”, “receita de brigadeiro”, “retoma o piso pra mim” e “cada caixa sai por 62 reais”. O Jarvis recupera a medida da sala e estima nove caixas por R$ 558,00, com a margem padrão de 10%.

Abra **Gerenciar memórias** para consultar, corrigir ou excluir anotações. Para continuar uma tarefa no chat, diga “onde paramos?”. Consulte **Recursos e limites** antes de usar o clipe. [Veja os testes, resultados e limitações](AUDITORIA-PTBR.md).

### Tutoria conversacional — exercício, orientação e conferência

Em **Conversar com JARVIS**, experimente “Quero aprender sobre LOD” (ou um título/alias conhecido), “Me passa um exercício”, “Me dá uma dica” e “Como confiro?”. O Jarvis usa a aula local em contexto, mantém a progressão de “Próxima” e apresenta o critério da solução com sua referência. A conferência é uma orientação para autoavaliação, não correção automática de respostas abertas ou execução de código. Títulos exatos não dependem do treino neural; consultas incertas mantêm os limites anteriores. Sem nova API de IA, modelo pré-treinado ou alteração de armazenamento.

## Histórico da V1.0
Protótipo independente de IA simbólica e laboratórios neurais próprios. Abra o GitHub Pages ou sirva a raiz por HTTP local. Execute `npm test` com Node 22. Ensine fatos e regras, consulte a memória, importe TXT/MD/JSON e combine ações autorizadas. Exporte backup antes de restaurar. Dados locais não sincronizam entre dispositivos. Voz pode usar serviços do navegador; GitHub usa token temporário. Não é um modelo de linguagem geral, não gera código autonomamente. OCR experimental para imagens disponível no CP25; PDF digitalizado pendente. Veja ARCHITECTURE.md e ROADMAP.md.

## V2.0 em desenvolvimento
CP21–25: central local de arquivos, leitura PDF textual/DOCX, conversão de documentos, processamento de imagens e OCR experimental de letras maiúsculas sem acentos e dígitos. Arquivos originais ficam apenas na sessão. OCR usa moldes tipográficos gerados no navegador, sem IA externa; revise os resultados. CP26 adiciona análise local de áudio, recorte, normalização e conversão WAV PCM16 a 24 kHz. CP27 adiciona reconhecimento experimental de palavras/comandos ensinados com características acústicas locais; não transcreve fala livre. CP28 adiciona metadados e análise amostrada de vídeos, miniaturas, extração de quadros e OCR experimental; extração de áudio depende do navegador. CP29 adiciona planilhas CSV/XLSX, cálculo restrito e análise estatística local. Apresentações e OCR de PDF digitalizado ainda pendentes.

CP30: apresentações com roteiro local editável, leitura textual de PPTX, uso de dados de planilhas, imagens e exportação PPTX. Layout original não preservado; biblioteca de exportação sob demanda.

CP31: auditoria estática local de código e projetos, dependências e sugestões de desempenho para games, integração com arquivo aberto no GitHub e memória documental. Não executa fontes nem modifica projetos automaticamente.

CP32: inventário de arquivos ZIP e assets, extração selecionada, duplicatas por SHA-256, auditoria CP31 e criação ZIP. Limites explícitos; não executa arquivos nem remove duplicatas automaticamente.

CP33: análise de modelos 3D GLB/glTF/OBJ, geometria, materiais, animações, estimativas de memória, prévia wireframe parcial e recomendações. Não altera os modelos nem carrega recursos externos.

CP34: central de conversões em lote, rotas explícitas, validação de assinatura/estrutura básica, histórico e GLB/glTF autocontidos. Arquivos ficam locais; limites de memória e perdas documentados.

CP35: seleção inteligente de ferramentas por comando explícito, compatibilidade, planos encadeados, execução local autorizada, alternativas opcionais e histórico adaptativo. No chat use tarefa: para preparar o comando.

CP36: memória multimodal revisada com fontes, etiquetas, observações de relatórios, recuperação por associação lexical e integração com chat e backup. Não confunde observações com fatos comprovados.

CP37: rede neural própria de intenções em português (6368 parâmetros), treinável no navegador, correções locais, avaliação separada e integração segura com roteador. Não usa pesos externos nem executa ações automaticamente.

CP38: verificação de conteúdo e estrutura por formato, bloqueio de resultados divergentes e alternativa textual autorizada. Sem promessa de preservação visual ou semântica completa.

CP39: módulos pesados sob demanda, índice multimodal reutilizado, avaliação neural otimizada, diagnóstico de recursos e benchmarks locais em Worker. Resultados de tempo variam por dispositivo.

## V2.0 RC — CP40
Candidato 2.0.0-rc.1. Consulte [validação e limitações](VALIDACAO-V2.md) e [roadmap V3.0](ROADMAP.md). Execute `npm test`; o smoke Chromium roda quando `CHROME_BIN` ou Chrome/Chromium estiver disponível.

## V3.0 em desenvolvimento — CP41
Planos locais de até quatro etapas. Use `plano: inventariar assets; auditar projeto; encontrar duplicatas` no chat, selecione o ZIP e revise o plano. Conversões verificadas alimentam a etapa seguinte; relatórios mantêm o arquivo atual. Nenhuma ação externa automática.

CP42: memória de projetos com fontes, versões, histórico, divergências e recuperação contextual isolada. Selecione um projeto e use `projeto: carregamento de texturas` no chat. Auditoria estática pode preparar registro revisável.

CP43: raciocínio simbólico por objetivos com evidências explícitas do projeto, fontes, hipóteses de desempenho, lacunas, alternativas, ciclos e suspensão de contradições. Use `raciocínio: candidato a teste de lod` após selecionar um projeto. Não executa ações nem comprova causalidade.

CP44: rede ampliada 16680 parâmetros, 192 exemplos-base, avaliação técnica de 48 frases e regressão CP37. Treine e compare no painel neural, ative opcionalmente ou volte à original. Sem modelos externos.

CP45: equipe de agentes locais com missões de auditoria, desempenho e raciocínio, plano revisável, orçamento, dependências, supervisão, cancelamento e relatório. Use `agentes: desempenho` no chat; selecione missão e arquivo. Nenhum código executado ou alterado.

CP46: importação somente leitura de backup .gameforge.json do [GameForge Studio](https://github.com/jogoiarexx-blip/gameforge-ia), arquitetura, GDD, contratos GF14 e checkpoints. Veja [guia](GAMEFORGE-INTEGRACAO.md).

CP46-C: chat com mensagens separadas, novas conversas, histórico local opcional, exportação, atalhos e modo de voz. Abra Conversar com JARVIS e toque em Modo de voz. Reconhecimento depende do navegador; não é ChatGPT/Claude generativo. O histórico não integra o backup geral.

CP46-D: peça 'analise meu jogo', 'quero melhorar o FPS do jogo', 'o que você sabe sobre LOD?' ou 'lembre que ...'. O chat recupera conhecimentos locais, prepara tarefas revisáveis e abre módulos pelo botão. Não gera respostas livres nem executa alterações automaticamente.

CP46-E: corrija uma resposta em Ensinar e corrigir respostas e consulte depois com 'o que eu te ensinei sobre LOD?'. Sugestões neurais usam pesos locais treinados e exigem revisão. Leitura de voz segmentada, sem microfone contínuo.

CP46-F: anexe um arquivo no chat e peça 'converter para WebP', 'extrair texto', 'auditar código', 'analise meu jogo' ou 'analise o backup do GameForge'. Revise o plano, execute e baixe os resultados antes de trocar de conversa. Não executa código do anexo.

CP47: anexe JS/JSON no chat e peça `proponha correções no código`. Revise diff e alertas, aprove e baixe a cópia candidata, patch, pacote de reversão, original e relatório. Não substitui nem executa o arquivo; JS exige testes reais.

CP48: ao aprovar um patch no chat, o Jarvis valida sintaxe sem executar código, compara alertas/dependências e verifica reversão. Falhas liberam somente original e relatório. Parser JS no navegador depende de Acorn fixado via CDN; offline falha fechado. Após testar no jogo, registre sucesso/falha declarados; isso não retreina automaticamente a rede.

CP49: peça `criar protótipo` no chat ou anexe GDD TXT/MD com Título, Gênero (coleta/sobrevivência/corrida), Fases, Dificuldade, Objetivo e Semente. Revise e baixe index.html, GDD e manifesto. Jogo 2D independente offline; não é backup nativo GameForge.

CP50: versão 3.0.0-rc.1. Painel Validação V3.0 executa benchmark local; GitHub importa pacote de patch após leitura do destino e exige revisão/commit manual; GameForge exporta proposta de game.js baseada em manifesto GF14 atual. Veja [VALIDACAO-V3.md](VALIDACAO-V3.md).

CP51: compreensão restrita de português informal (oq, vc, pra, pfv, variantes de frases), consultas de projeto, contexto e pedidos de anexos revisáveis. Roadmap V4 ampliado para 40 checkpoints. Não é LLM e não converte perguntas em autorização.

CP52: biblioteca técnica local, 66 conceitos em oito áreas. Pergunte 'O que é LOD?', 'Oq vc sabe sobre PPU?' ou use Biblioteca técnica. Definições, aplicações e limites, com referências de aprofundamento quando disponíveis. Não diagnostica automaticamente projetos.

CP53: pergunte 'Qual a diferença entre CPU e GPU?', 'Como LOD afeta o FPS?' ou 'O que é LOD? O que é KTX2?'. O Jarvis separa assuntos, relaciona conceitos cadastrados e indica informações faltantes. Diagnósticos são hipóteses, nunca medição automática.

CP54: respostas com fontes e tipos de evidência separados. Após uma consulta técnica, peça 'resuma', 'como aplicar isso?', 'quais são os limites?' ou 'mostre as fontes'. 'Como aplicar LOD no meu jogo?' consulta também registros do projeto ativo, se houver. Divergências explícitas permanecem a revisar; não executa mudanças.

CP54-UI: nova interface escura inspirada no modelo enviado, com menu lateral recolhível em telas pequenas e atalhos para anexar, voz, projetos e arquivos. Configurações e histórico permanecem acessíveis no menu.

CP55: converse com frases como 'valeu', 'tudo bem?', 'não entendi' ou 'repita a última resposta'. Após uma consulta, 'obrigado' e 'resuma' preservam a continuidade. Configure o modo conciso ou outros estilos em Configurações. 'Ok' e 'pode continuar' não autorizam ações; use controles de revisão existentes.

CP56: em Ferramentas → Rede neural de linguagem, treine e compare a rede profunda (26 mil parâmetros). O treinamento é local e cancelável; somente ative se o gate permitir e após revisar o relatório. Desative para voltar à configuração anterior. Não é um LLM.

CP57: em Biblioteca técnica, use Vetores de palavras para aprender representações locais, buscar conceitos próximos, visualizar palavras em contextos semelhantes e avaliar recuperação. A opção de sugestões no chat é desligada por padrão. Afinidade não comprova significado ou verdade.

CP58: em Ferramentas → Contexto neural experimental, treine e compare classificadores com e sem assunto anterior. Use o assunto atual do chat ou digite outro e classifique uma nova mensagem. A rede é experimental e não altera o roteamento de ações.

CP59: em Ferramentas → Atenção neural experimental, treine Q/K/V e veja pesos para palavras candidatas. Compare com cosseno CP57. Experimento de recuperação supervisionada; não é Transformer completo e não modifica o chat.

CP60: em Ferramentas → Avaliação de generalização neural, compare CP44/CP56 com e sem ampliação do corpus, limiares calibrados e resultados finais separados. Exporte relatório JSON. As redes atuais não são alteradas.

CP61: Ferramentas → Central de memória. Revise e salve uma anotação com assunto e fonte; edite/exclua quando necessário. Consulte no chat `memória: LOD`, `memória da conversa: LOD` ou `memória do projeto: LOD`. Cada escopo é separado; anotações persistentes entram no backup geral, conversas não. Não inclua credenciais ou informações sensíveis.

CP62: na Central de memória selecione o método híbrido ou use `memória semântica: versões detalhadas objetos`. Variantes `memória semântica da conversa:` e `memória semântica do projeto:` consultam somente o escopo indicado. Aproximações são sugestões com fonte e score, não fatos confirmados.

E04: `memória híbrida: LOD` mostra conversa, anotações e projeto ativo na mesma resposta. Cada camada continua separada. Nada é gravado e nada é executado.

CP63: Ferramentas → Associações de conhecimento. Explore LOD e relações técnicas; selecione dois conhecimentos e justifique a associação para registrar ou reforçar (até 3). Use `associações: LOD` ou `associações do projeto: LOD`. Relações sugeridas não comprovam causas ou soluções.

CP64: Ferramentas → Aprendizado com erros e correções. Registre problema, tentativa, evidência, revisão e resultado (funcionou, falhou ou inconclusivo). Consulte `experiências: travamento textura` ou `lições do projeto: travamento textura`. O relato não é garantia e não executa correções; repita o teste na revisão atual. Até 120 experiências, 120 mil caracteres, escopos isolados e backup geral.

CP65: Ferramentas → Revisão de conhecimentos. Analise notas gerais ou registros ativos do projeto e experiências CP64 do mesmo escopo. Compare conteúdo e fontes, registre decisão e justificativa. Alterações nas entradas exigem nova revisão. A auditoria não apaga, mescla ou confirma fatos automaticamente. Para editar conhecimentos use os painéis originais. Chat: `revisar conhecimentos` ou `revisar conhecimentos do projeto`.

CP66: Ferramentas → Raciocínio lógico avançado. Selecione memória geral ou projeto ativo, informe objetivo e, opcionalmente, regras temporárias e hipóteses. Compare a base com o cenário; hipóteses não são salvas. Chat: `lógica: objetivo` ou `lógica do projeto: objetivo`. Negação explícita: `não: condição`. Não é verificação externa nem autorização para agir.

CP67: Ferramentas → Investigação de causas. Escolha categoria e descreva o problema, registre resultados observados com evidência e compare hipóteses. As experiências CP64 do mesmo escopo são contexto, não comprovação de causa. Exportação JSON local; nenhuma execução automática. Chat: `investigar: desempenho: queda fps` ou `investigar do projeto: gráficos: tela verde`.

CP68: Ferramentas → Comparação de soluções. Informe de duas a seis alternativas, pesos de 0 a 10, notas de 0 a 10 (10 é sempre melhor), compatibilidade e evidências. Notas desconhecidas em critérios ativos impedem classificação. Empates são preservados; resultados parciais não elegem um vencedor definitivo. Exemplo gráfico sem notas inventadas. Chat: `comparar soluções: reduzir consumo de memória`. Exportação JSON local.

CP69: Ferramentas → Planejamento dinâmico. Prepare até 30 tarefas com ID, prioridade, dependências e título; aprove e registre início, conclusão, falha ou nova tentativa com evidência. Tarefas dependentes ficam bloqueadas; independentes continuam prontas. Um plano local ativo por navegador, geral ou ligado a projeto. Exporte antes de remover. Chat: `planejamento dinâmico: otimizar jogo`, `andamento do plano` ou `andamento do plano do projeto`. Nenhuma execução automática.

CP70: Ferramentas → Autonomia supervisionada. Selecione projeto ativo, missão (auditoria, desempenho ou raciocínio), objetivo, revisão e arquivo local quando necessário. Prepare e revise o plano, depois autorize uma execução de leitura. O coordenador consulta experiências CP64, executa CP45, prepara CP67 e alternativas CP68 sem notas quando aplicável, e usa o grafo CP69 para bloquear dependências em falhas. Relatório exportável; nenhuma alteração, publicação ou execução de código dos arquivos. Chat: `autonomia: investigar desempenho`.

CP71: Ferramentas → Análise sintática de código (AST). Carregue ou cole JavaScript .js/.mjs/.cjs, até 100 mil caracteres, e selecione modo módulo/script/automático. Parser Acorn 8.14.1 local (MIT, cópia sem modificação do Node v22.16.0). Funções, classes, imports, exports, chamadas e alertas estruturais, sem executar código. Outras linguagens ainda usam auditoria heurística. Chat: `analisar ast`. Exportação JSON.

CP72: Ferramentas → Arquitetura de software. Selecione arquivos ou pasta JavaScript (até 24 fontes, 500 mil caracteres). Mapeie imports relativos exatos, dependentes, grupos cíclicos e alcance de revisão de um arquivo. Caminhos inferidos e imports externos/dinâmicos são separados; não confunda amostra com arquitetura completa ou execução real. Chat: `analisar arquitetura`. Exportação JSON.

CP73: Ferramentas → Geração de componentes. Gere módulos JavaScript parametrizados de pool de objetos, cooldown, vida/dano, inventário, estados e LOD. Informe nome da classe, caminho, parâmetro e caminhos existentes (opcional). Sintaxe validada pelo AST; baixe o módulo e revise a integração. Sem geração livre por LLM ou alteração automática de arquivos. Chat: `gerar componente`.

CP74: Ferramentas → Correções de múltiplos arquivos. Carregue até 24 fontes JavaScript (500 mil caracteres no total). Informe até 12 operações JSON `replace` (path, before, after) ou `create` (path, after). O Jarvis prepara uma candidata, compara sintaxe e dependências, lista arquivos afetados e bloqueia novos imports não resolvidos, dependências externas/dinâmicas e grupos cíclicos. Aprovação explícita exporta pacote com conteúdo anterior e posterior; não altera o repositório. Chat: `corrigir múltiplos arquivos`.

CP75: Ferramentas → Ambiente isolado de testes. Forneça uma única função JavaScript síncrona pura, com parâmetros numéricos/booleanos, declarações locais no bloco principal, operadores permitidos, if, while e return. Informe até 24 casos JSON com args e expected. Interpretador AST, sem eval, acesso host, chamadas, objetos, imports ou execução arbitrária. Worker com cancelamento e limite de 5 s, orçamento de operações e relatório exportável. Não é um runtime JS completo. Chat: `testar código isolado`.

CP76: Ferramentas → Interpretação de GDDs. Cole ou carregue Markdown/TXT de até 100 mil caracteres. Revise referências por linha, categorias, restrições e lacunas temáticas. Selecione até 18 trechos para gerar rascunho CP69, sem sobrescrever plano ativo. Extração heurística, não interpretação semântica irrestrita. Chat: `interpretar GDD`. Exportação JSON.

CP77: Ferramentas → Criador de arenas 2D. Configure título, ondas, inimigos, dificuldade, semente e vida. Revise, gere e teste a prévia isolada (teclado/toque), ou baixe HTML autônomo e manifesto. Reutiliza componentes CP73 de vida e cooldown; contém obstáculos, combate de mira automática, moedas e melhorias. Modelo parametrizado, não criação irrestrita de qualquer gênero. Protótipos CP49 preservados. Chat: `criar arena 2d`.

CP78: Ferramentas → Criador de mundos 3D. Configure labirinto de 9, 13 ou 17 células por lado, cristais, semente e resolução. Revise e gere HTML autônomo com WebGL, câmera primeira pessoa, colisões e objetivos. Teclado/toque, pausa e reinício. Prévia isolada sinaliza primeiro quadro, indisponibilidade ou falha WebGL. Sem bibliotecas externas. Modelo de exploração, não geração 3D irrestrita. Chat: `criar mundo 3d`.

CP79: Ferramentas → Gerador de campanhas e missões. Configure 2–6 fases, dificuldade inicial e semente. Gera mapas CP78 com progressão limitada, cristais obrigatórios, suprimento opcional, extração, recompensas e desbloqueio de fases. Validação de conectividade e prévia tática em grade; exportação JSON para integração manual. Não gera campanhas arbitrárias nem exporta um jogo 3D completo de campanha. Chat: `criar campanha`.

CP80: Ferramentas → Otimização de jogos existentes. Selecione uma pasta ou arquivos (até 4096 entradas). Inventário em disco, duplicatas de assets por SHA-256, auditoria parcial de código e até quatro modelos GLB/glTF/OBJ; recomendações de reuso, LOD, materiais, texturas e compressão com critérios de aceite. Compare três medições declaradas por revisão, mesmo cenário/hardware/configurações, FPS, P95 de frame, carregamento e memória; revisão visual e gameplay obrigatórias para liberar candidata para revisão final. Sem modificação automática ou benchmark interno. Chat: `otimizar jogo existente`.

CP81: exporte o backup JSON do GameForge e analise no painel Integração GameForge. Use Enviar revisão ao GameForge para gerar `jarvis-gameforge-exchange.json`. No Studio importe o relatório com o projeto original aberto. Identidade e SHA-256 de nome, GDD, instrução e arquivos textuais precisam coincidir. Recomendações somente leitura; não aplica código, não sincroniza em tempo real nem inclui binários de modelos. Ambas as versões devem ter CP81.

CP82: Ferramentas → Integração Open Bot e agentes externos. Informe proprietário/repositório, SHA de 40 caracteres, especialidade, objetivo, até 12 arquivos e 8 critérios. Revise e autorize exportação do prompt/JSON, use manualmente no agente externo e cole retorno no formato indicado. Reabra tarefa JSON para conferência posterior. Retorno verifica vínculo e escopo, exige evidência declarada e sempre revisão humana. Sem API Open Bot confirmada, sem execução ou publicação automática. Chat: `preparar tarefa open bot`.

CP83: Ferramentas → Diagnóstico de emulação e recomp. Consulte nove áreas técnicas (PPU, SPU, RSX, áudio, entrada, boot/HLE, desempenho, ARM e precisão numérica). Informe revisão, plataforma e cenário; cole log ou carregue TXT/LOG de até 160 KB. Classifica menções por linha e métricas explicitamente rotuladas, sugere testes de investigação e exporta JSON. Referências documentais de Twisted Metal e inFAMOUS fixadas por commit. Não comprova causa, gameplay, FPS real ou equivalência; não executa ou altera código. Chat: `diagnosticar recomp` ou `emulação: SPU DMA`.

CP84: no chat, abra o modo de voz. Fale individualmente ou autorize Iniciar conversa por voz (até cinco envios, 90 segundos, escuta de até 15 segundos por tentativa). O reconhecimento final alimenta o chat, a síntese fala a resposta e, na sessão autorizada, reabre o microfone após a fala. Transcrição provisória não é enviada. Parar, fechar, trocar conversa, ocultar aba, editar rascunho ou anexar arquivo encerra sessão. Não há escuta simultânea à síntese. Disponibilidade e qualidade dependem das APIs de fala do navegador, que podem usar serviços remotos; nenhum áudio salvo pelo Jarvis.

CP85: Ferramentas → Análise multimodal de arquivos. Selecione até 8 arquivos, 16 MiB cada e 48 MiB no total; informe projeto, revisão e pergunta. Revise o plano e autorize análise de documentos, códigos, imagens, modelos, áudio, vídeo e outros formatos suportados pelos leitores existentes. Relatório por fonte, associações lexicais, indicação de falhas e exportação JSON. Não há transcrição de áudio, visão generativa, execução de código ou aprendizado automático; algumas ferramentas carregam bibliotecas externas. Chat: `analisar arquivos em conjunto`.

CP86: treinamento local de intenções reutiliza buffers Float64 de ativação; rede supervisionada reutiliza intermediários sem alterar formato de pesos. Em Desempenho cognitivo, Comparar processamento neural A/B executa benchmark em Worker com aquecimento, três pares alternados, medianas e equivalência de estados e previsões. O preditor preparado evita revalidar/copiar pesos para cada consulta do lote. Ganhos dependem do dispositivo; não equivale a medir o Jarvis completo ou RAM total.

CP87: os vetores PPMI do corpus técnico mantêm Float32 e armazenam somente componentes não nulos quando índices Uint8 + valores Float32 são menores que o vetor denso. Biblioteca técnica → Liberar índice temporário descarta a referência ao cache reconstruível, sem apagar dados salvos. A interface informa bytes dos buffers de vetores/índices e referência densa; não mede RAM total, overhead de objetos ou coleta de lixo. Testes comparam todos os vetores de palavras, consultas e vizinhos com a versão densa.

CP88: Ferramentas → Aprendizado adaptativo supervisionado. Com CP56 treinada, informe 1–12 exemplos corrigidos e 4–24 exemplos separados de validação. A candidata é treinada do zero com corpus anterior e correções, em Worker cancelável. Rejeita sobreposição com corpus fixo ou treino, exige gate CP56, preservação de acertos e ausência de novos erros aceitos nos conjuntos avaliados, aprendizado das correções e ganho na validação. Aplicação explícita preserva ativação; reversão só nesta sessão e se o modelo não mudou. Não é treinamento contínuo autônomo nem aprendizado de linguagem livre. Chat: `aprendizado adaptativo`.

CP89: [Auditoria da V4.0](./AUDITORIA-V4.md). Backup geral V2 inclui respostas revisadas e resultados declarados de patches; restaura V1 sem apagar esses dois módulos quando ausentes. Histórico de conversa continua separado. Mediana de benchmarks corrigida para amostras pares; sessão de voz encerra envio automático ao terminar. CI a verificar.

CP90: versão 0.8.0-beta.1 (reclassificação de maturidade), identificação consistente na interface, verificação obrigatória do Chromium no CI e validação de compatibilidade do backup V2. Documentação final em [VALIDACAO-V4.md](VALIDACAO-V4.md). Não é um LLM, e a rede profunda CP56 permanece condicionada ao gate existente. Os 90 checkpoints são histórico de desenvolvimento, não uma medida de inteligência ou maturidade. O lançamento 4.0.0 foi cancelado antes da integração à main.

0.8.1-beta.1: busca por nome de ferramenta sem acentos, confirmação antes de descartar rascunho ou conversa cujo salvamento falhou e detecção de snapshot local divergente. Não garante atomicidade entre abas; exporte a conversa e recarregue se houver conflito. A Beta 0.8.0 teve 521 testes e 199 verificações Chromium aprovados; Android físico ainda não validado. A versão 0.8.1 está em validação.

0.8.2-beta.1: camada conservadora de paráfrases sobre CP51, com pedidos educados, objetos e formatos explícitos, esclarecimento quando faltam argumentos e gramática estrita de execução preservada. Corpus autoral de 100 casos compara baseline e candidata; não é avaliação independente nem de linguagem livre. Aprovação com comandos reais e Android físico continuam pendentes. Nenhum modelo neural novo ou autorização de execução automática.

Correção de conversa básica (0.8.2): saudação composta como `ola bom dia` agora passa pela conversa social, sem consulta de clima automática. Perguntas explícitas de data, hora, agenda e clima continuam no módulo de rotina; cálculos simples usam operações delimitadas e nunca eval. Testes do chat real cobrem a regressão enviada pelo usuário. Sem mudança de versão, sem promessa de linguagem livre.

### Conversa, contexto e histórico

- O chat e a transcrição final de voz usam o mesmo fluxo. Experimente `oq é uma IA?`, `vc sabe qnt é 9x9?` ou `O que é uma placa de vídeo?` seguido de `E ela ajuda nos jogos?`. Para corrigir o assunto, diga `Não, quis dizer LOD`.
- Em **Histórico e privacidade**, ative **Salvar conversas neste navegador** para reabri-las ao recarregar. O histórico conserva os turnos antigos em separado dos 30 usados pela memória de trabalho. Exporte em texto para leitura ou em JSON para restaurar em outro navegador. O histórico tem limite local de 12 conversas, 1.000 turnos por conversa e 600 mil caracteres de mensagens. Quando esse limite é atingido, a gravação informa a falha e o histórico da sessão ainda pode ser exportado como texto.
- Use `Lembre que prefiro respostas curtas`, `Qual é a minha preferência de respostas?` e `Esqueça a preferência de respostas`. A preferência confirmada também fica visível na Central de memória. Correções de resposta salvas em **Ensinar e corrigir respostas** são reutilizadas quando a pergunta volta a aparecer.
- Para estudar em ordem, diga `Vamos estudar três temas: LOD, texturas e iluminação`. Continue com `Próxima`, volte com `Anterior` ou consulte `Onde paramos?`. Com o histórico ativo, é possível retomar depois de recarregar. Também dá para dizer `Tenho dois projetos, GameForge e Prismal` e então `O segundo` para escolher o assunto da conversa.
- Pergunte `O que conversamos sobre iluminação?` para localizar menções na conversa atual e nas conversas que você salvou neste navegador. Cada resultado abre a mensagem de origem. Em **Histórico e privacidade**, **Buscar nas conversas salvas** filtra a lista pelo conteúdo, mesmo quando o assunto não aparece no título. Os trechos aparecem na hora da busca, sem ser copiados para o histórico de outra conversa.
- A rede local de contexto tem 307 parâmetros e é treinada de forma determinística com exemplos autorais quando necessária. Ela ajuda a reconhecer continuações em perguntas compatíveis. As respostas usam a base disponível. Conversas salvas e correções pessoais não entram no treinamento, e o chat não gera respostas livres de um LLM.

Experimento 0.8.3 — retomada do roadmap: em Rede neural profunda, Avaliar confiança neural compara a CP56 de referência a uma saída calibrada sem alterar pesos, armazenamento ou conversa. Escolhe limiares em 44 exemplos autorais já inspecionados e avalia 33 casos novos mais regressões históricas. Não equivale a validação externa; a versão permanece 0.8.2-beta.1.

0.8.3 experimental: Avaliar corpus separado recebe JSON com version:1, source, confirmedIndependent:true e cases:[{text,label}]. São necessários 100–300 casos inéditos, 20 desconhecidos e cinco de cada intenção suportada. Compara modelos fixos CP44, CP56 e saída calibrada. Não treina com os casos de avaliação, não salva nem ativa modelos. Declaração de independência exige revisão humana; CI e corpus real pendentes.

0.8.3 experimental — Comparar comitê neural: CP44 e duas CP56 treinadas com sementes diferentes, votação selecionada apenas na calibração, comparação com referência calibrada e critérios históricos. Nenhuma alteração de pesos ativos; maior custo de inferência a medir. CI a verificar. A ferramenta de avaliação externa anterior avalia a CP56 calibrada, não este comitê.

0.8.3 experimental — Comparar representação esparsa: classificador softmax linear com vocabulário explícito de palavras e fragmentos, sem colisões de hashing. Treina no corpus fixo e relata qualidade e buffers de parâmetros. Os resultados são de desenvolvimento, não independentes. A latência CP44 inclui validação; a candidata usa preditor preparado. O comitê anterior não demonstrou ganho, por isso permanece desativado. CI a verificar, versão de produto preservada.

0.8.4 experimental: uma definição ensinada e revisada pode responder a outra pergunta de definição com assunto idêntico (por exemplo, O que é LOD? / O que significa LOD?). A resposta mantém fonte declarada e pergunta original. Não usa similaridade para presumir equivalência; conflitos só têm recuperação exata. Desfazer última correção nesta sessão preserva o snapshot anterior se a memória não mudou. Sem novo formato de backup, ativação neural ou mudança de versão. CI pendente.

0.8.4 experimental — pergunte “O que já tentamos sobre LOD?” ou “O que já tentamos no projeto sobre LOD?”. A busca combina experiências registradas diretamente e casos de assuntos conectados por relações revisadas ou da biblioteca. Mostra fracassos e resultados inconclusivos sem recomendá-los como soluções; mantém fonte e revisão. Não modifica memória, código ou modelos. CI e avaliação real pendentes.

0.8.4 experimental — “O que podemos tentar sobre LOD?” ou “O que podemos tentar no projeto sobre LOD?” classifica tentativas anteriores como candidatas para reteste, investigação de falhas, inconclusivas ou hipóteses. Verifica registros de mesma descrição no escopo, preserva evidências e revisões; recomenda apenas testes, nunca executa soluções. CI e avaliação real pendentes.

0.8.4 experimental — em Associações de conhecimento, consulte Sugerir próximos testes e abra Registrar resultado de um teste recomendado. Selecione a tentativa, resultado, evidência e revisão; confirme para atualizar a memória de experiências. O próximo relatório considera o novo resultado sem apagar anteriores. Desfazer disponível na mesma sessão enquanto memória e escopo permanecem compatíveis. Não altera pesos ou executa testes; CI pendente.

### GDD no chat — análise de documentos longos
Os comandos naturais “Vamos criar um jogo”, “Analise” e “Analise e crie o jogo” foram corrigidos na main após CI de 569 testes e 265 verificações Chromium. O analisador passa a examinar todas as linhas elegíveis de um GDD de até 100 mil caracteres, contando temas e sinalizações no documento inteiro, com amostra rastreável de até 180 trechos incluindo evidências tardias. Limite de 120 seções resumidas; demais entram nos totais. Não equivale a compreensão semântica nem implementação de todos os requisitos. CI da ampliação pendente.

### Acompanhamento do roadmap GDD
Após aprovar a análise do GDD no chat, baixe o roadmap com referências e critérios e use **Preparar acompanhamento do roadmap**. Confirme o preenchimento do Planejamento dinâmico, selecione o escopo e revise antes de aprovar. Um plano local existente não é substituído. O painel registra início, conclusão, falha e nova tentativa com justificativa, bloqueia dependências pendentes e indica progresso. Consulte `andamento do plano` (ou `andamento do plano do projeto`). Os critérios detalhados permanecem no relatório original; resultados são declarados pelo usuário, não testes executados pelo Jarvis. Nenhuma alteração em jogos é automática.

### Investigação de falhas dos checkpoints
No Planejamento dinâmico, selecione uma tarefa com falha atual e a categoria do problema; use **Investigar falha do checkpoint**. A investigação recebe a justificativa, revisão e escopo, consulta experiências anteriores e apresenta hipóteses e testes controlados. O painel mostra tarefas bloqueadas e falhas anteriores. Não muda o estado do plano, não executa correções nem trata resultados anteriores como prova da causa atual.

### Revisão de código ligada à investigação
Após analisar hipóteses, selecione um JS/JSON suspeito no painel Investigação de causas. Prepare a candidata, revise o diff e confirme a validação estática; baixe a cópia, patch, original e contexto quando disponíveis. A seleção do arquivo é humana, o catálogo é restrito e a validação não executa o jogo. Alterar investigação, arquivo ou escopo invalida a preparação; nenhum estado de checkpoint é alterado automaticamente.

### Triagem de múltiplos arquivos na investigação
Execute a investigação e selecione até 16 arquivos JS/TS/JSON da mesma pasta. A triagem usa menções de nomes, alertas da categoria e relações de dependência estáticas para sugerir ordem de revisão. Arquivos sem evidência ficam sem classificação; imports ausentes podem estar fora da amostra. Os limites adicionais do auditor são 200 mil caracteres por arquivo e 2 milhões no total. Caminhos de subpastas não são preservados no seletor. Escolha explicitamente um arquivo JS/JSON sugerido para preparar um patch pelo fluxo já existente; não há correção automática nem diagnóstico causal.

### Triagem de projeto ZIP na investigação
Selecione um ZIP (até 128 MiB) em vez de arquivos avulsos, execute a triagem e exporte o JSON. O inventário conserva caminhos, categorias e resumo de até 120 diretórios; a análise prioriza fontes mencionadas no erro e lê até 64 fontes JS/TS/JSON, 200 KB por entrada e 2 MB no total. Dependências/builds e entradas inseguras são ignoradas ou recusadas pelo leitor ZIP. O relatório indica omissões e relações estáticas, não causas comprovadas. A transferência direta de caminhos ZIP ao sistema de patches fica pendente; extraia e revise a fonte individualmente. Nenhum código executado ou arquivo alterado.

### Correção revisável de projetos ZIP
Após triagem ZIP, selecione um JS/JSON sugerido e use **Preparar patch no ZIP selecionado**. Revise o diff e confirme **Validar e reconstruir ZIP**. A nova cópia é liberada apenas após validação estática e conferência SHA-256 de cada arquivo, caminhos e diretórios explícitos. Um arquivo por operação; ZIP de até 64 MiB, até 256 entradas, até 64 MiB descompactados, nenhuma entrada bloqueada. Não preserva necessariamente permissões, datas, comentários, ordem ou compressão; a cópia usa armazenamento sem compressão. Mantenha o original para reversão exata. Não execute nem substitua a build sem testes reais. O relatório de correção contém o caminho original e hashes. A transferência para o patch ZIP não exige extração manual.

### Lote de patches em ZIP
A triagem ZIP permite selecionar até oito fontes suspeitas no seletor de lote (ou uma no seletor comum). Revise todas as candidatas; somente uma transação aprovada e integralmente validada gera o ZIP. Compara grafo estático, imports ausentes, ciclos e dependências declaradas em amostra de até 64 fontes/2 MB; omissões explicitadas. Se uma fonte não tiver correção, qualquer validação falhar ou a integridade divergir, não libera o pacote. A reversão exata usa o ZIP original. Não gera reparos semânticos coordenados nem executa testes do jogo; limites do ZIP permanecem.

### Testes comparativos declarativos em ZIP
Antes de preparar um lote, opcionalmente informe até 16 testes em JSON, por exemplo `[{"kind":"json","path":"src/config.json","key":["speed"],"expected":4}]` ou `[{"kind":"const","path":"src/math.js","key":"pi","expected":3.141592653589793}]`. Compara os ZIPs exatos por hash e executa somente leitura JSON e interpretação de uma declaração const isolada em Worker com prazo de 5 s. Sem eval, importação de fontes, rede pelo código testado ou execução arbitrária. Mudança nos testes invalida aprovação; se algum teste solicitado falhar, não libera a candidata. Sem testes informados, mantém somente a validação estática. Não executa jogos, DOM, módulos ou mede desempenho. Limites existentes de ZIP permanecem.

### Interpretador de funções puras (testes ZIP)
Use `[{"kind":"function","path":"src/damage.js","key":"damage","args":[100,20],"expected":80}]` para testar uma única declaração de função isolada, com parâmetros, const locais, return, if/else com blocos, operadores aritméticos, comparações estritas e lógica booleana. Exemplo: `export function damage(hp, hit){ const left = hp - hit; if(left < 0){ return 0; } return left; }`. O interpretador lê uma gramática própria limitada (12 mil caracteres, 1024 tokens, 32 níveis de análise, 2048 operações, oito argumentos). Sem chamadas, loops, acesso a objetos, importação, strings na função ou coerção implícita de tipos. Não é uma implementação completa da semântica JavaScript; requer testes reais separados. Worker e aprovação de lote permanecem.

### Interpretador de programas puros e rastreamento
Até oito funções no mesmo arquivo, chamadas locais limitadas a oito níveis, variáveis `let` com atribuição, arrays de até 64 itens, objetos de até 32 propriedades próprias, leitura por índice e `for (const item of array)`. Argumentos podem ser coleções JSON de números, booleanos e null, limitadas em tamanho e profundidade. Cada execução mantém o limite de 2048 operações e registra até 120 instruções/iterações com nome da função e linha; erros de execução mostram a última instrução registrada, não necessariamente a causa exata. Retorno final escalar; sem importações, chamadas externas, mutação de objetos, acesso a protótipos, loops arbitrários ou execução real de JS. Não é depurador de navegador nem semântica completa de JavaScript. O Worker mantém prazo de 5 s.

### Aprendizado supervisionado de testes declarativos
Após concluir testes comparativos do ZIP, revise a experiência proposta e confirme o salvamento. O registro usa a memória de experiências existente, isolada por projeto ou escopo geral. Guarda problema, revisão, regras de patch, resumo dos resultados e hashes da base, candidata e especificação de testes; não guarda argumentos, código ou trace. Uma melhora com todos os testes passando é sucesso apenas no interpretador; resultados divergentes são falhas do teste; erros/não suportados ou ausência de melhora são inconclusivos (salvo divergência de valor). Sem testes comparativos concluídos não há registro. A recuperação usa o fluxo existente de experiências e recomendações, com reteste obrigatório; não treina pesos neurais nem comprova correção do jogo. Alterar investigação ou seleção invalida revisão pendente.

### Seleção adaptativa de estratégias
A investigação ordena estratégias do mesmo problema e escopo pelo histórico revisado: reteste na mesma revisão, reteste em outra revisão, resultado inconclusivo e investigação de falhas/conflitos. Casos semelhantes aparecem separadamente e não entram na contagem. Repetições da mesma comparação ZIP (hashes de base, candidata e testes) são agrupadas; regras de um lote recebem evidência apenas para o conjunto completo. A preparação de patch mostra a avaliação da combinação selecionada e a confirmação recalcula a partir da memória atual. A ordem é heurística e não estima probabilidade; não aplica regras automaticamente, não treina pesos e não comprova funcionamento do jogo. Registros declarados não são verificação independente.

### Escola de português — treinamento CP56
Em Rede neural de linguagem → Escola de português do Jarvis, treine o currículo de 96 exemplos adicionais em Worker. A primeira rodada (72 exemplos) acertou 45/54 contra 37/54, mas perdeu acertos históricos. A segunda (288 exemplos totais) acertou 26/30 frases autorais reservadas contra 22/30, reduziu erros aceitos de 5 para 1 nesse conjunto e preservou os acertos históricos (46/48 técnico, 32/32 legado, 11/16 desafio). Ainda reprovou o critério de erros aceitos no desafio (4, máximo 3). Relatórios reais em `reports/intent-school-training.json` e `reports/intent-school-round2.json`. A candidata pode ser consultada e exportada sem substituir a rede ativa. Corpus autoral não equivale a avaliação externa; sem LLM, geração de respostas livres ou mudança de versão.

### Escola de contexto conversacional
Treinamento real da rede contextual de 307 parâmetros por 150 épocas: 104 → 146 pares assunto/mensagem. Avaliação autoral separada: 20/24 → 22/24 no português informal, 23/24 preservados no conjunto anterior, nenhuma nova falsa continuação nos conjuntos avaliados. O classificador candidato é escolhido apenas se não perder acertos nem introduzir falsa continuação nesses conjuntos e melhorar o informal. O chat utiliza essa seleção apenas na continuação de leitura já protegida por expressões explícitas e assunto anterior. Não autoriza tarefas, não é LLM nem validação independente. Relatório `reports/context-school-training.json`; painel Contexto neural permite reproduzir o treinamento. O classificador CP56 de ferramentas permanece inalterado.

### Escola de respostas técnicas
Classificador softmax supervisionado de 970 parâmetros, 65 formas de perguntas no treino, 160 épocas. Avaliação autoral separada: 22/24 acertos, oito pedidos desconhecidos rejeitados, nenhum modo incorreto aceito. Usa sufixo de conceito exato e único na biblioteca e gramática integral de leitura, sem ações nem perda de termos em perguntas compostas. Seleciona definição, aplicação prática, limites ou fontes; respostas continuam fundamentadas em notas locais e memórias. Rotas existentes, respostas revisadas e perguntas complexas têm precedência. Não gera linguagem livre, não mede conversação geral nem altera os modelos de contexto e ferramentas. Relatório em `reports/question-school-training.json`.

### Escola de raciocínio em múltiplas etapas
24 relações técnicas direcionadas autorais, cada uma com condição, explicação e teste observável. Pergunte `Como InstancedMesh afeta FPS?` ou `Qual a relação entre KTX2, VRAM e FPS?`. Busca caminhos simples de até três relações por segmento, com dois a quatro conceitos exatos e limite de 256 estados. Mostra condições e medições em cada etapa, referências locais e lacunas sem inventar conexões. Não inverte relações, não presume causalidade transitiva, não diagnostica o jogo nem executa ações. As relações diretas anteriores permanecem disponíveis. Aprendizado simbólico de conhecimento, sem alteração de pesos neurais. Avaliação autoral, não independente.

### Autocrítica de evidências antes de responder
A composição de respostas consulta a memória de fatos completa (até 2 mil registros) para encontrar a negação explícita de fatos selecionados, inclusive quando a negação não apareceu entre os cinco resultados da busca. Pares contraditórios são mostrados como divergências e retirados dos blocos de conhecimento, sem escolher um vencedor. Regras, trechos de documentos e registros de projetos conservam sua proveniência; divergências de projeto e estados sem verificação/resolução declarada recebem aviso. Correspondência lexical sem conceito técnico exato não é conclusão. A revisão não altera a memória, não decide verdade externa, não detecta toda contradição semântica e não muda pesos neurais. Limitada à composição contextual, não a todas as respostas do chat.

### Aprendizado por conversação — perguntas equivalentes
Respostas revisadas podem ser recuperadas em sete famílias de perguntas (definição, finalidade, aplicação, exemplo, limites, riscos e fontes) com assunto textual idêntico. Não mistura famílias, não ignora acentos ou números e não generaliza por similaridade. Múltiplos registros equivalentes suspendem a transferência, mantendo consultas exatas; o editor avisa antes de salvar outro registro. No chat, `corrigir a última resposta` prepara a pergunta anterior para revisão explícita, sem gravar automaticamente. Preserva esquema de backup, fontes e desfazer. Aprendizado simbólico, não treinamento neural ou verificação externa.

### CP01 — Perguntas práticas de Java e Rust

O chat reconhece variações de perguntas sobre empacotamento Java para Windows, comparação entre app-image e exe no jpackage e empréstimo de String em Rust. Experimente “Como transformar meu jogo Java em .exe?” ou “Como evito mover uma String em Rust?”. A resposta começa com orientação prática e inclui a lição e sua referência. O reconhecimento usa regras locais para essas três situações. Não treina a rede neural, compila ou executa comandos. Perguntas fora dos padrões seguem o fluxo normal do chat.

### CP02 — Busca local em 314 aulas

Digite “Buscar aula sobre game loop” e escolha uma das consultas sugeridas para distinguir Java, Rust e C++. Também é possível descrever uma necessidade, como “Como reduzir alocações repetidas de partículas?”. O chat apresenta explicação, aplicação, exemplo, cuidados e a referência cadastrada na aula. A busca cobre 13 catálogos, incluindo as 17 aulas de programação geral.

O índice é criado em memória na primeira consulta. Títulos e nomes alternativos têm prioridade. A busca também considera termos pouco frequentes nas explicações, aplicações e cuidados. Perguntas espontâneas exigem correspondência mais forte que buscas explícitas. Palavras em comum podem indicar apenas material relacionado. O sistema não verifica a referência na internet nem treina pesos neurais.

### CP03 — Treino de intenções com exemplos contrastantes

Em **Ferramentas → Rede neural de linguagem**, mantenha “Treino CP03” marcado e use **Treinar e comparar CP56**. O treinamento substitui a cópia local da CP56 quando termina e a deixa inativa até a confirmação. Exporte um backup antes de substituir pesos que deseja conservar. A atualização do site por si só preserva pesos anteriores. Desmarque a opção para reproduzir o treino clássico.

São 192 exemplos clássicos, 168 das rodadas da escola e 32 novos casos que diferenciam pedidos com substantivos em comum, como localizar e apagar cópias. Os 200 espaços pessoais continuam disponíveis. Exemplos que repetem o currículo são recusados. O relatório permite comparar a mesma arquitetura antes (classicGate) e depois (comparison.gate), além da referência CP44. O modelo classifica intenções e pode sugerir ações sujeitas às regras de autorização.

Com 100 épocas, semente 37 e nenhum exemplo pessoal, a CP56 passou de 11/16 para 14/16 no desafio. Aceites incorretos caíram de cinco para um e recusas de pedidos válidos subiram de zero para uma. O conjunto técnico ficou em 45/48, com dois aceites incorretos antes e um depois, e o legado em 32/32. São conjuntos autorais de desenvolvimento consultados durante a escolha do currículo. Os resultados não medem conversação livre nem desempenho em usuários independentes.

### CP04 — Estudo em etapas e comparação de desempenho

No chat, pergunte “Como reduzir draw calls passo a passo?” ou “Explique em etapas como transformar meu jogo Java em .exe”. Também há roteiros para entender ownership em Rust e identificar sobreajuste. Cada roteiro reúne práticas, critérios de conferência e referências cadastradas.

Para outros assuntos, use “Passo a passo de LOD até KTX2”. A busca percorre as relações cadastradas nas 314 aulas, dentro de um catálogo por vez, com até três ligações em qualquer direção. São sugestões de estudo. Uma relação temática por si só não estabelece causa ou pré-requisito. Se faltar uma ligação ou houver dúvida entre aulas, o chat pede mais detalhes.

Experimente “Antes 30 FPS e 800 draw calls, depois 45 FPS e 400 draw calls”. Use FPS positivos e contagens inteiras sem separador de milhar. O chat calcula as variações e o tempo equivalente por quadro a partir dos valores informados. Não mede o jogo nem determina a causa da variação.

### CP05 — Continuação de aulas no chat

Experimente “Buscar aula sobre game loop Java”, “E em Rust?”, “Explica melhor” e “Como aplico isso no meu jogo?”. A troca usa dez grupos de assuntos com correspondências cadastradas. O chat abre a aula relacionada na linguagem pedida. Não traduz automaticamente o programa e não inspeciona seu jogo nessa consulta.

Em uma aula, “continua” avança para aplicação, exercício e conferência. Em “Passo a passo de LOD até KTX2”, “próxima” detalha uma etapa por vez. O progresso é reconstruído a partir dos últimos 30 turnos da conversa atual, inclusive ao restaurar um histórico salvo. Agradecimentos breves preservam o tema. Listas guiadas mantêm seus controles anteriores. Continuar uma aula não autoriza executar uma tarefa.

## Estúdio de jogos e sites

[Abrir o Estúdio](./studio.html) pelo menu lateral ou peça no chat “Crie um GDD de plataforma chamado Salto Astral com 6 fases”, “Crie um jogo de corrida com 4 vidas”, “Crie um site de portfólio” ou “Continuar meu jogo”. O chat oferece uma proposta. Confira o modelo escolhido e os campos antes de aplicar.

- **Visual** traz a capa e ajustes por modelo. No celular, abra **Ajustes**. Use **Executar** para abrir a prévia em iframe isolado. Use **Parar prévia** para encerrar. A edição de parâmetros reinicia a prévia. Não há execução de código bruto importado.
- **Jogos** incluem corrida em perspectiva, plataforma com salto duplo, coleta, sobrevivência e labirinto WebGL. Os jogos 2D aceitam até 12 fases. Em **Editar fases**, personalize tema, meta, semente e pressão ou teste uma fase específica. O labirinto 3D usa uma única fase, minimapa, paredes iluminadas e geometria estática agrupada.
- **Sites** incluem portfólio, cardápio e página de produto. Revise textos e preços de demonstração. Atualize o conteúdo dos cartões usando uma linha por item e separadores verticais. A sacola calcula quantidades e oferece um resumo para copiar. Não há pagamento ou envio automático.
- **GDD** é gerado com parâmetros, controles, progressão, direção visual, testes e anotações. Para textos externos, use campos como Título, Gênero, Fases, Vidas, Dificuldade, Semente e Objetivo numérico. Revise o que foi reconhecido. A prosa não se transforma automaticamente em mecânicas ou modelos 3D. Para sites, a aba gera o briefing.
- **Código** permite editar o projeto em JSON, conferir sintaxe do JavaScript gerado localmente com Acorn e programar eventos nos jogos Canvas. As funções aoColetar, aoSofrerDano e aoPassar suportam condições, operações numéricas e acréscimos a pontos, vidas e escudo. O interpretador aceita instruções limitadas, sem laços, chamadas externas, acesso a arquivos ou APIs do navegador.
- **Salvar** cria uma versão local. Até 18 projetos e 12 versões por projeto, dependendo do espaço disponível. O rascunho automático é opcional e existe um por navegador. Use **Projetos** para recuperar um rascunho ou importar o projeto JSON. Use **Versões** para restaurar ou criar uma cópia. Exporte separadamente antes de limpar os dados do navegador.
- **Exportar** oferece o HTML independente, o ZIP com fontes e documento, o JSON reeditável e o documento em Markdown. O ZIP contém as notas de projeto. Os textos e canais de contato configurados no site aparecem na exportação. Não coloque dados confidenciais.

### Retomar, testar e distribuir

- **Começar** · [Galeria de nove modelos](./studio.html#novo) ou [projetos do navegador](./studio.html#projetos). No chat, experimente “Continue o jogo Costa Turbo e adicione duas fases”. A busca usa o nome salvo. Se dois projetos tiverem o mesmo nome, escolha qual editar. A alteração é uma proposta até ser aplicada e salva.
- **Personalizar a campanha** · Nos jogos 2D, escolha clima, cor do personagem ou carro e recompensas. Em coleta e sobrevivência, abra Editar fases para pintar cristais, guardas, pilares e início no mapa. O editor verifica caminhos entre casas, sem garantir que a dificuldade escolhida seja adequada.
- **Testar** · A tecla F ou um toque no indicador da meta revela o FPS. A qualidade automática reduz a resolução interna após dois intervalos lentos, sem alterar o passo da simulação. No HTML independente de um jogo 2D, pause para salvar a fase ou salve o próximo trecho após vencer. O retorno acontece no início da fase salva, no mesmo navegador, quando o armazenamento está disponível. A prévia isolada não grava partidas.
- **Montar um site** · Em Editar cartões e fotos, adicione, remova e ordene itens. Fotos de até 12 MB e 40 megapixels são convertidas localmente para WebP. O orçamento total é 850 mil caracteres de imagens codificadas por projeto. As versões locais reaproveitam fotos idênticas.
- **Entregar um jogo** · Exportar → Site do jogo gera uma página de apresentação e jogar.html. Extraia ambos na mesma pasta. O pacote público não contém o histórico, o código de eventos original ou as notas de projeto. O navegador recebe o programa necessário para jogar.
- **Continuar a programação** · No ZIP de projeto, rode `npm test` e `npm run build` com Node.js 20 ou superior. Não há dependências para instalar. A reconstrução usa os arquivos HTML, CSS e JS do pacote. O Estúdio reabre o ZIP original lendo apenas projeto.json, sem executar scripts do ZIP. Mudanças feitas diretamente no código exportado não retornam ao editor.

### CP06 — Ajustar a proposta no chat

Antes de abrir o Estúdio, envie uma linha por mensagem no mesmo chat.

1. Crie um GDD de plataforma chamado Salto Astral com quatro fases
2. Adicione duas fases
3. Fase 6: tema glacial e meta 8
4. Mostre o GDD

Use **Revisar proposta** para conferir os valores, depois **Criar projeto**. Salvar e executar são ações separadas. Para voltar uma alteração no chat, diga “Desfaça o último ajuste”. Isso afeta só a proposta do chat. Para editar uma versão salva no navegador, use “Continue o jogo Salto Astral e adicione duas fases”.

O chat aceita até seis ajustes de jogo por mensagem. Exemplo de corrida com “carro azul e chuva”. Nos jogos 2D, indique a fase para mudar tema, pressão de 1 a 10, semente ou meta. A meta usa metros na corrida, segundos na sobrevivência e cristais nos demais jogos 2D. Se uma alteração reconhecida exceder os limites, a proposta anterior fica intacta.

Para sites, experimente “Crie um cardápio de pizzaria”, “Adicione item: Pudim | Doces | Pudim da casa | 9,90”, “Botão: Ver sabores” e “Mostre o briefing”. Use dados de demonstração quando compartilhar conversas.

A proposta é reconstruída pelas mensagens consecutivas do Estúdio dentro dos últimos 30 turnos. Uma mudança de assunto ou a saída do pedido inicial dessa janela encerra a sequência. O reconhecimento usa regras locais. Pedidos fora dos formatos aceitos podem seguir para a conversa geral. A edição feita em outra aba não retorna ao chat.

### CP07 — Revisão de jogos existentes

Escreva “Analise meu jogo” no chat e abra a otimização de jogos. Selecione uma pasta ou arquivos e clique em **Auditar jogo**. Também é possível colar até 100 mil caracteres em **Ou cole um trecho JavaScript** e usar **Analisar trecho**. Cada ação analisa apenas a entrada indicada. O código fica no navegador e a análise não executa o projeto.

O painel de revisão usa a árvore de sintaxe dos arquivos JS, MJS e CJS. Distingue callbacks diretos de animação e funções candidatas pelo nome. Confira arquivo, linha e coluna, prioridade, exemplo adaptável e teste recomendado. Também sinaliza erros de sintaxe e imports relativos explícitos de JavaScript ausentes na seleção ou com grafia diferente. Para guardar uma cópia do diagnóstico, use **Baixar revisão TXT**. O JSON geral inclui a auditoria heurística anterior, que pode produzir resultados diferentes.

Clique em **Usar como referência**, edite o código no seu projeto e analise novamente com os mesmos caminhos. A referência dura enquanto o painel estiver carregado. A comparação agrupa as ocorrências por caminho, função e regra. Exige os mesmos arquivos JavaScript e fica indisponível se houver erros, omissões de JS ou mais de 100 alertas. A comparação de medições A/B continua separada.

Há limites de 64 arquivos de código, 200 mil bytes por arquivo, 2 milhões de bytes no total e 50 mil tokens por arquivo JS. Não há resolução completa de escopo, chamadas indiretas, empacotadores ou frequência real. Um alerta pode ser intencional. Confira as condições ao redor da linha antes de alterar o código. A redução de alertas por si só não comprova ganho de FPS.

### CP08 — Corrigir uma cópia do jogo

1. No chat, peça “Corrija o código do meu jogo” e abra a otimização. Escolha uma pasta ou arquivos e use **Auditar jogo**. Para um trecho colado, clique em **Analisar trecho**.
2. Em **Preparar correções**, confira o caminho, a posição, o trecho original, a substituição e as condições de uso. Marque só as propostas desejadas.
3. Para fazer sua própria correção, abra **Editar um arquivo manualmente**, escolha o arquivo e use **Propor edição manual**. Marque a diferença resultante. A proposta manual parte do original e substitui as sugestões automáticas daquele arquivo. **Restaurar original** recupera as sugestões.
4. Use **Validar seleção**, confira o resultado, marque a aprovação e baixe o ZIP. Mudar qualquer seleção ou texto exige nova validação. A exportação confere novamente os arquivos. Extraia em uma cópia de teste com a mesma estrutura de pastas. O ZIP traz apenas os arquivos alterados.

A análise de sintaxe local aceita JS, MJS e CJS dentro dos limites do CP07. Até 100 sugestões automáticas por auditoria. Exemplos incluem corrigir a grafia de imports relativos com extensão quando o módulo está na seleção, revisar nomes comuns como Math.pi e document.getElementByID, remover pausas debugger, silenciar logs constantes no loop e substituir uma cadeia específica de distância entre dois vetores THREE.Vector3. Confirme os tipos, os nomes locais e os efeitos na jogabilidade. O analisador não comprova equivalência, desempenho ou funcionamento do projeto.

A revisão fica na memória da aba. Nova análise, troca de seleção de arquivos, mudança do trecho colado ou recarga descartam edições pendentes. A cópia manual requer quebras de linha uniformes. Os originais não são executados, gravados ou publicados pelo painel.

## Expansão de conhecimento após o CP08

No chat, experimente “Busca neural: personagem atravessa a parede em alta velocidade”, “Continua”, “Assuntos relacionados” e “Compare LOD com InstancedMesh”. Uma pergunta ambígua pode trazer até três botões. Escolha a aula que corresponde à dúvida. A comparação coloca lado a lado a explicação, a aplicação e os cuidados de dois assuntos cadastrados.

Digite **Treinar busca neural** e abra o painel para consultar a classificação ou ensinar uma pergunta. Revise a aula selecionada antes de confirmar. O painel aceita até 120 exemplos pessoais, guardados no navegador fora do backup geral. A exclusão descarta os pesos em uso. O próximo treino recomeça com os exemplos restantes. Para evitar compartilhar dados pessoais, use frases de estudo genéricas.

A primeira busca neural treina em um Worker. A rede tem 8.192 entradas esparsas de palavras, pares e fragmentos, 112 unidades com ativação tanh e 354 saídas. São 957.152 pesos float32 sem vieses. O treino parte de uma semente fixa e usa dez épocas de descida estocástica com softmax amostrado. Os 2.915 exemplos-base vêm de títulos, nomes alternativos, descrições de situações, explicações, aplicações, exemplos resolvidos e cuidados. Os pesos permanecem em memória na aba. Uma nova sessão treina outra vez. A CP56 e os exemplos pessoais de intenção continuam independentes.

O catálogo passou de 314 para 354 aulas. As novas aulas cobrem desempenho, mecânicas de jogo, produção, web, avaliação de dados, treinamento neural, métodos de estudo e engenharia de software. A rede ordena temas com apoio de termos em comum. Nomes exatos e associações pessoais têm tratamento explícito. A pontuação serve para ordenar candidatos. A resposta vem do conteúdo cadastrado. Não há execução de tarefas por essa rede, busca em tempo real ou geração livre de respostas.

Três formatos de cálculo mostram contas reproduzíveis, com premissas explícitas.

- Calcule o orçamento para 60 FPS com 19,5 ms
- Quanto pesa uma textura 4096x4096 RGBA8 com mipmaps?
- Quantos parâmetros tem uma rede densa 512 → 48 → 24 → 8?

### Avaliação de recuperação local

Rode `node scripts/evaluate-study.mjs` e `npm test`. As colunas de posição contam consultas em que a aula esperada aparece na posição indicada. A coluna de respostas diretas conta acertos entre consultas que abriram uma aula. Em outras consultas a busca pode mostrar alternativas ou se abster.

| Conjunto autoral | Busca por palavras em 1º | Híbrida em 1º | Híbrida entre as 3 | Diretas corretas / emitidas |
| --- | ---: | ---: | ---: | ---: |
| 30 perguntas usadas no desenvolvimento | 5 | 29 | 29 | 22 / 22 |
| 24 perguntas adicionais revisadas no desenvolvimento | 5 | 23 | 24 | 12 / 12 |
| 263 enunciados de exercícios fora do treino | 7 | 69 | 96 | 7 / 10 |
| 20 novas perguntas autorais reservadas | 1 | 11 | 12 | 6 / 6 |

### CP19 — Busca neural de aulas

O painel mostra o tempo de preparação, o espaço dos pesos, os termos em comum e o sinal neural. As pontuações ordenam as aulas e não são probabilidades. Experimente “Busca neural: apertar e soltar botão no intervalo entre quadros”. Quando as pistas apontam para mais de uma aula, o chat pode pedir uma escolha.

Na comparação com o [CP18](https://github.com/jogoiarexx-blip/Jarvis-IA/commit/513096112a4ab0dc8768d959f234d44cf05ecec6), os exercícios passaram de 48 para 69 acertos na primeira posição e de 69 para 96 nas três primeiras. As respostas diretas passaram de oito corretas e cinco incorretas para sete corretas e três incorretas. Das demais consultas desse conjunto, 205 receberam opções e 48 ficaram sem sugestão. Alguns enunciados dependem de contexto ausente. Nas 20 novas perguntas, a primeira posição permaneceu em 11 acertos, as três primeiras passaram de 11 para 12 e as seis respostas diretas foram corretas nas duas versões. Em outro grupo de 20 controles sem tema, nenhuma aula foi sugerida.

As frases de teste não integram o treino. Os dois primeiros grupos e os exercícios orientaram ajustes de vocabulário e critérios. O novo grupo foi escrito antes da decisão final e medido depois. Todos são autorais. Os resultados combinam rede, termos e regras, sem demonstrar generalização independente. O catálogo continua com 354 aulas.

Medições em Node.js 24.24.0 no ambiente de desenvolvimento, mediana de três execuções de cada versão com o mesmo script. O treino passou de 639 para 1.046 ms. O tempo mediano por consulta passou de 0,20 para 0,23 ms e o percentil 95 passou de 0,38 para 0,42 ms. A consulta inclui a ordenação e a seleção da resposta, sem interface ou treino. Os pesos passaram de 2,61 para 3,65 MiB. No navegador o painel mede também a preparação do Worker e do índice. Falta validar em Android físico.

### CP09 — Continuar um jogo a partir de um ZIP

1. No chat, escreva “Importar projeto ZIP” e abra a otimização de jogos.
2. Selecione o ZIP e clique em **Auditar jogo**. A extração local analisa uma cópia em memória. O código importado não é executado pelo painel.
3. No **Mapa do projeto**, filtre pelo caminho de um arquivo. Navegue entre as referências, examine quem pode depender dele e confira o texto original. O mapa indica possíveis pontos de entrada, pacotes, ciclos e caminhos ausentes.
4. Use **Editar cópia deste arquivo** para abrir um JS, MJS ou CJS da amostra no editor do CP08. Proponha a edição, marque as mudanças e valide a seleção. Confira os avisos de dependências, aprove e escolha entre o ZIP de alterações e **Baixar projeto completo**.
5. Reimporte a cópia para outra rodada. O ZIP original permanece intacto. Edições pendentes ficam apenas na aba. Para projetos do Estúdio, o ZIP do código-fonte inclui arquivos separados e uma versão offline. Reconstrua a versão offline depois das mudanças conforme o LEIA-ME do projeto. O editor visual do Estúdio continua lendo apenas projeto.json.

O fluxo aceita ZIP clássico de um volume, UTF-8, Store ou Deflate, sem criptografia, até 128 MiB de arquivo, 64 MiB descompactados, 16 MiB por entrada e 4.096 entradas. Deflate depende de DecompressionStream com deflate-raw. Entradas especiais, nomes ambíguos, taxas de compressão extremas e falhas de integridade interrompem a importação. Arquivos grandes podem pressionar a memória em celulares.

O inventário cobre todo o ZIP. A análise de código segue a amostra do CP07. O mapa examina referências diretas de páginas HTML com até 200 mil bytes cada, um milhão de bytes no total, e limita o conjunto a 6.000 ligações locais ou pendências. Caminhos dinâmicos, redirecionamentos, pacotes e resoluções de build exigem conferência. A validação não executa nem recompila o jogo.

A exportação completa mantém os caminhos, diretórios, binários e o conteúdo dos arquivos fora da análise. A saída usa Store e pode ser maior. Comentários do ZIP, permissões, datas e compactação original não são preservados. Antes de liberar a saída, o Jarvis relê o ZIP e compara os bytes de cada arquivo com o resultado esperado. Confira os dados privados antes de compartilhar qualquer cópia.

### Núcleo de partículas do Jarvis

O núcleo usa um único canvas na abertura e na conversa por voz. Em **Modo de voz → Partículas**, escolha Automático, 1 milhão, Econômico ou Sem movimento. O painel mostra a quantidade em uso. A preferência fica no navegador. A redução de movimento do sistema tem prioridade.

Em WebGL 2, um programa de vértices calcula cada ponto pelo identificador, sem baixar texturas ou uma lista de posições. Automático parte de 1.000.000 de pontos e ajusta a carga observando o intervalo entre quadros. O modo máximo fixa 1.000.000, com custo dependente da GPU. Econômico usa 62.500. Na ausência de WebGL 2, o desenho em Canvas 2D usa 4.600 pontos. A animação pausa fora de vista.

Durante a leitura, a esfera reage ao início e às marcações de palavra que a voz do navegador fornece. Pulsos na velocidade de leitura mantêm a animação em vozes sem essas marcações. A escuta muda a cor e reage a eventos de transcrição. O efeito não lê nem grava o áudio e não pede outra permissão de microfone. O tamanho do código é independente da memória gráfica usada durante o desenho.

### CP10 — Planejar uma funcionalidade em um jogo web

Peça “Adicionar painel ao jogo” e importe um ZIP pelo painel de otimização. Clique em **Auditar jogo** e abra **Planejar uma funcionalidade**. Escolha o HTML de entrada e o canto que fica livre dos controles. Combine contador de quadros da página, cronômetro independente e tela cheia. Gere o plano, confira as inserções e os dois arquivos propostos, aprove e baixe a cópia completa.

O planejador parte do ZIP original. Para aproveitar edições feitas no CP08, exporte a cópia corrigida e importe-a primeiro. Use um HTML UTF-8 de até 1 MB com fechamentos explícitos de head e body, sem base de URL personalizada. Nomes de arquivo ocupados bloqueiam a proposta. O código local é gerado por modelo e não executa o jogo importado. O empacotamento verifica a cópia. Extraia e teste a página escolhida. Restrições de conteúdo, scripts do jogo ou etapas de compilação podem interferir no painel.

Os FPS estimam a frequência de callbacks de desenho do navegador enquanto o painel está aberto. A simulação interna pode ter frequência diferente. O relógio continua com o painel fechado até ser pausado ou zerado. Tela cheia depende de suporte do navegador.

### CP11 — Carreira no jogo exportado

No chat use “Adicionar carreira ao jogo”. Importe um ZIP web sem o painel do CP10, escolha **Auditar jogo → Planejar uma funcionalidade → Carreira** e selecione a página de entrada. Revise o código gerado, aprove e extraia a cópia. Abra a página escolhida. O painel pode combinar a carreira com as ferramentas do CP10.

- Cada fase inédita rende 60 XP e 25 moedas. Cada 100 XP aumenta o nível. A primeira vitória de fase, o marco de três fases e a vitória final permitem resgates únicos. Em campanhas curtas do Estúdio, o marco acompanha a quantidade de fases.
- A loja vende cores para o painel. O inventário permite trocar as cores adquiridas sem pagar novamente. São moedas fictícias.
- Nos jogos 2D do Estúdio com a estrutura reconhecida, a passagem de fase aciona o salvamento da próxima fase e atualiza o bônus escolhido. O ponto anterior é substituído. A retomada começa no início da fase. Zerar a carreira mantém o ponto de retomada.
- Nos demais jogos, inclusive o labirinto 3D, integre a chamada abaixo ao evento de conclusão. Use um identificador inteiro estável de 1 a 999 e indique a última fase com `final: true`. O jogo externo continua responsável por salvar a partida.

```js
window.dispatchEvent(new CustomEvent('jarvis:fase', {detail: {fase: 1, final: false}}))
```

O progresso depende do armazenamento local do mesmo navegador e origem. Mudanças na configuração ou no caminho podem iniciar outra carreira. O painel avisa quando só consegue manter os dados na sessão. O estado local é editável e não serve para uma economia competitiva.

## CP12 — Cidade 3D no Estúdio

Abra [Cidade 3D](studio.html?modelo=cidade) e clique em **Executar**. Também é possível pedir “Crie um jogo de cidade 3D com 6 cristais e semente 218”. Ajuste a dimensão ímpar de 9 a 17, escolha de 2 a 8 cristais e mude o tema. Exporte o GDD, o HTML independente ou o pacote com fontes. Para adicionar a carreira, use o pacote com fontes no painel de recursos. A vitória emite o evento de conclusão da fase única.

Use WASD para andar, Q/E para girar, Shift para correr e C para trocar de câmera. No toque, use os botões da tela. Recolha os pontos azuis do radar e alcance o farol quando ele ficar verde.

O modelo exige WebGL e gera um bairro estilizado com relevo, iluminação por face e neblina. A qualidade baixa reduz a resolução e a distância dos detalhes. A colisão segue os quarteirões. Prédios não têm interiores e pedestres são decorativos.

## CP13 — Direção e missões urbanas

Peça “Crie um jogo de cidade 3D com carros e trânsito” ou abra [Cidade 3D](studio.html?modelo=cidade). O HTML exportado e o pacote de fontes incluem a simulação de trânsito e a missão.

- Use **Dirigir** ou F junto ao carro laranja. W acelera, S freia e dá ré, A/D viram. No celular use as setas. Pare para descer.
- A pé, use **G** ou o botão de ação junto à porta amarela da Oficina. Aproxime-se do balcão e fale com Bia. Para sair, afaste-se do balcão e use a ação novamente.
- Leve a bateria a Rui na Estação rosa. Ative os dois painéis laterais e fale novamente com Rui para elevar o limite de 9 para 13 m/s.
- A missão é opcional. A vitória continua exigindo coletar os cristais e chegar ao farol. Reiniciar apaga o progresso da missão.

Há um carro dirigível e dois interiores em primeira pessoa. Os demais veículos circulam em um circuito fixo, com parada por proximidade. Os pedestres da rua são decorativos. O modo econômico usa dois veículos de trânsito em vez de quatro.

## CP14 — Personalização de Cidade 3D em português

No campo **O que vamos mudar?**, digite “carro azul, personagem verde, prédios altos, trânsito leve, missão de entrega e 6 cristais”. Clique em **Ver alterações**, confira os campos e aplique. Outra mensagem pode ajustar “mecânica Júlia e técnico André”. Use **Executar** para testar.

- Escolha prédios baixos, mistos ou altos. O trânsito leve usa um carro, o normal usa quatro e o intenso usa seis. No modo econômico, os dois últimos usam dois e quatro.
- A missão opcional mantém a rota original. A missão de entrega exige levar a bateria à Estação. A missão de reparo também exige religar os painéis e falar com o técnico. Em todos os casos, recolha os cristais e alcance o farol.
- As configurações acompanham o JSON, o GDD e os jogos exportados. Projetos anteriores recebem valores padrão quando faltam campos. O salvamento guarda o projeto, não uma partida em andamento.

Os comandos ajustam parâmetros existentes. Para cores fora do vocabulário e nomes de até vinte letras, use os campos do editor. As regras atuais não criam novos tipos de missão.

### Proposta de encerramento desta sequência do Estúdio

Os próximos quatro checkpoints são uma proposta de planejamento, separada do roteiro de versões da Beta.

- CP15 — Editor de mapa urbano com validação das rotas.
- CP16 — Editor de missões, diálogos e recompensas.
- CP17 — Salvamento de partida e retomada do progresso.
- CP18 — Testes de desempenho, compatibilidade e revisão dos jogos exportados.

## CP15 — Editor de mapa urbano

Em [Cidade 3D](studio.html?modelo=cidade), abra **Ajustes → Editar mapa da cidade**. No computador, o botão também aparece na lateral. O editor começa com o mapa gerado pela semente do projeto.

1. Escolha Rua, Prédio, Praça, Cristal ou Farol. Toque nas casas para pintar. Rua apaga uma peça e Farol transfere a saída.
2. Use **Ver rotas** para destacar caminhos a pé do início até os objetivos. Se um destino ficar isolado, abra uma passagem na coluna e linha indicadas. A contagem começa em 1 no canto superior esquerdo.
3. Clique em **Aplicar mapa** e depois em **Executar**. Salve uma versão para retomar mais tarde. O JSON, o GDD e a exportação do jogo incluem a planta.

As praças são transitáveis. O início, os prédios de missão, as entradas, a vaga do carro e o circuito do trânsito têm restrições de edição. A validação verifica acesso a pé, sem simular manobras de carro. No mapa personalizado, altere a quantidade de cristais com os pincéis. Para redimensionar, aplique **Mapa automático** antes de mudar a dimensão.

## CP16 — Missões, diálogos e recompensas

Abra [Cidade 3D](studio.html?modelo=cidade) e, em **Ajustes**, escolha **Editar missão e diálogos**. Dê um título à missão, escolha a carga e defina quantos cristais o jogador precisa ter coletado para receber a tarefa. Os cristais permanecem no inventário. Confira as falas na prévia e use **Aplicar missão**. Salve uma versão do projeto para retomar a edição.

A entrega termina quando o técnico recebe a carga. O reparo, opcional ou obrigatório, inclui os dois painéis e uma última conversa. A esquerda e a direita correspondem à visão de quem entra na Estação. As falas aceitam até 140 caracteres e os marcadores `{carga}`, `{tecnico}`, `{mecanica}` e `{premio}`.

| Recompensa | Efeito após a conclusão |
|---|---|
| Turbo | A velocidade máxima do carro sobe de 9 para 13 m/s. |
| Ímã de cristais | O raio de coleta passa de 0,65 para 2 m. |
| Passo veloz | A velocidade a pé nas ruas aumenta 35%. |

Cada cidade tem uma missão configurável. As falas são texto e a ordem das etapas segue o tipo escolhido. O projeto, o GDD e o jogo exportado guardam a configuração. Reiniciar a partida zera a missão e o benefício.

## CP17 — Retomar uma partida de Cidade 3D

Em [Cidade 3D](studio.html?modelo=cidade), escolha **Executar** e depois **Salvar partida**. Na próxima vez, execute a mesma configuração, escolha **Retomar** ou **Auto** e toque em **Continuar**. O jogo volta em pausa, com o carro parado. Você pode dirigir, entrar nos prédios ou concluir a missão a partir do ponto salvo.

- **Retomar** usa o último salvamento manual. **Auto** usa um espaço separado. Cada botão mostra os cristais coletados e o tempo de partida.
- A coleta de cristais, o avanço da missão e a ativação de painéis acionam o salvamento automático. Depois do primeiro progresso, salvamento manual ou retomada, o jogo também salva na pausa e a cada 30 segundos de jogo. Para garantir a posição exata antes de fechar, use **Salvar partida**. Reiniciar não apaga os espaços.
- São guardados a posição, a câmera, o veículo, o trânsito, o interior atual, o tempo, os cristais, os painéis e a etapa da missão. O jogo recupera a recompensa pela etapa concluída. O diálogo temporário é substituído pelo objetivo atual.
- O salvamento é local ao navegador, origem e configuração. Projetos com configuração de jogo idêntica na mesma origem compartilham os espaços. Uma alteração no mapa ou na missão pode exigir reabrir a versão anterior. Limpar dados do site remove as partidas. O navegador pode limitar o armazenamento de arquivos locais ou sessões privadas.
- O ZIP, o GDD e o JSON do projeto não incluem partidas. O Estúdio mantém a prévia isolada e atende apenas aos dois espaços da configuração em execução.

## CP18 — Desempenho e auditoria do Estúdio

A [auditoria dos nove modelos](AUDITORIA-ESTUDIO-CP18.md) registra as medições, os limites das exportações e as próximas verificações em hardware físico. Os dois modelos 3D têm controles laterais em telas baixas e largas, radar com base reutilizável e pausa do desenho. A Cidade 3D também usa vértices compactados e seleção de setores visíveis.

Para testar pelo navegador, abra [a verificação de renderização 3D](tests/studio-render.html) pelo GitHub Pages ou em um servidor HTTP local com WebGL habilitado.

## CP20 — Memória de correções e continuidade

Em **Configurações → Ensinar e corrigir respostas**, registre uma pergunta completa, a resposta e a fonte. Confira o texto e confirme o salvamento. Para revisar algo anterior, digite “Busque no histórico por LOD” e escolha **Revisar resposta antiga**. O editor exibe a resposta antiga como referência e deixa o campo da correção vazio.

- Depois de “O que é LOD?”, pergunte “E como uso isso?”. Se houver uma correção aprovada para “Como aplicar LOD?”, o Jarvis pode recuperar essa explicação e a fonte. Uma pergunta sobre riscos, limites, finalidade, exemplos ou fontes procura a categoria correspondente.
- “Corrigir a última resposta” abre a revisão com o assunto da continuação quando a referência é clara. O salvamento exige confirmação. É possível desfazer a última correção salva na sessão.
- Versões equivalentes com texto igual são agrupadas. Quando os textos divergem, use **Comparar correções** para consultar as versões e suas fontes. Escrever exatamente uma das perguntas registradas continua selecionando a resposta daquela pergunta.
- A continuidade considera até 30 turnos da conversa atual. A pesquisa explícita alcança o histórico disponível neste navegador. A memória de respostas revisadas é local, separada do histórico e compartilhada entre conversas nesse navegador. Limpar uma conversa não apaga correções salvas separadamente.

Esta etapa recupera conteúdo revisado. Ela não treina pesos com o histórico, não confirma a veracidade das fontes e não autoriza ações externas.

## CP21 — Planejamento de pedidos compostos

No chat, experimente estas duas mensagens na mesma conversa.

1. “Planejar programação: melhorar o HUD e otimizar FPS sem publicar”
2. “Completar plano de programação: Three.js para Android com meta de 60 FPS”

O Jarvis atualiza as perguntas pendentes e conserva as restrições. Também aceita “Planeje o desenvolvimento de um jogo de corrida em Godot para Android”. Para substituir uma meta, escolha **Revisar plano de programação**, edite o pedido e clique em **Analisar pedido**. O complemento acrescenta texto. Ao trocar de conversa ou recarregar, o rascunho em edição é descartado.

O painel separa ações, alternativas, restrições, metas declaradas, ordem de trabalho e critérios de teste. O texto “hoje roda a 24 FPS” é uma menção. “Meta de 60 FPS” é um objetivo. “Mínimo de 60 FPS e no máximo 30 FPS” pede revisão. O analisador compara valores na mesma unidade e pode sinalizar metas que pertencem a cenas diferentes. Os identificadores como L1-2 indicam a linha e o trecho de origem.

**Preparar acompanhamento** preenche o editor de planejamento dinâmico após confirmação. As pendências entram antes das tarefas de implementação. O plano pode ter até 30 etapas nessa transferência. Um plano aprovado existente fica intacto. O JSON completo continua disponível em **Exportar rascunho JSON**.

A interpretação usa regras locais de português e vocabulário técnico. Condições extensas, negações encadeadas e dependências implícitas podem exigir edição. O recurso não inspeciona o repositório, executa código ou publica alterações.

## CP22 — Diagnóstico entre módulos JavaScript

Digite **Corrigir múltiplos arquivos** no chat e abra o painel. Para testar sem enviar código, selecione **Testar exemplo de renomeação**. O exemplo troca a exportação de `fps` por `frameRate` em `config.js`. A primeira validação identifica a quebra em `hud.js` e indica que `game.js` depende da interface indiretamente.

Escolha **Revisar e incluir ajustes de importação** depois de conferir a proposta. O ajuste usa `import {frameRate as fps} from "./config.js"` para manter o nome usado no HUD. A validação é repetida antes de liberar a exportação. O pacote JSON inclui as alterações e sugestões de testes por arquivo. A aplicação e os testes do comportamento ficam para revisão humana.

Para analisar seu projeto, carregue a pasta e selecione **Diagnosticar arquivos**. A análise aceita até 24 arquivos JavaScript, 100 mil caracteres por arquivo, 500 mil no total e 12 operações por proposta. O painel também limita o carregamento por tamanho em bytes. Revise os arquivos ignorados.

- A comparação usa caminhos relativos exatos e nomes importados ou reexportados em módulos ECMAScript. Detecta exportações padrão ausentes e segue reexportações por estrela. Uma pendência anterior aparece separada das regressões novas.
- Novos nomes ausentes ou inconclusivos impedem a exportação da candidata. Uma sugestão exige a retirada de um único nome e a inclusão de outro no mesmo módulo, com trecho identificável. Essa correspondência não comprova que as funções tenham comportamento equivalente.
- A análise é parcial para CommonJS, módulos externos, carregamento dinâmico, leitura de propriedades de namespaces e reexportações ambíguas. Não verifica tipos, assinaturas ou execução em tempo real. O painel não executa o código carregado nem escreve nos arquivos originais.

## CP23 — Cópia ZIP revisada

Digite **Corrigir múltiplos arquivos** e abra **Projeto ZIP**. Confira os caminhos, inclusive a pasta raiz do ZIP. Em **Substituir trecho sem escrever JSON**, selecione um módulo, informe um trecho único e a substituição. Adicione ao rascunho. Revise a comparação, avalie eventuais ajustes de importação e selecione **Revisar e baixar cópia ZIP**.

O painel lê módulos UTF-8 com extensão .js, .mjs ou .cjs em minúsculas. Aceita até 24 módulos, 100 mil bytes por módulo e 500 mil bytes de fontes no total. Exclui node_modules, .git, vendor, build e dist da análise. A cópia aceita até 64 MiB descompactados. Ao aprovar, o Jarvis relê as fontes, revalida a proposta e confere os bytes de cada entrada após reabrir o ZIP. A compactação, as permissões e as datas originais podem mudar.

Os demais arquivos mantêm seu conteúdo. O Jarvis não executa o projeto nem regenera páginas HTML ou builds derivados. Revise as mudanças e teste uma cópia de confiança antes de integrar.

## CP24 — Conversa, cartão de ponto, vida ao ar livre e criação de jogos

O chat aceita 8.000 caracteres e usa até 30 trocas da conversa aberta. O histórico local continua opcional. Experimente “O que você falou sobre abrigo?”, “Resuma nossa conversa” ou “E o segundo item?”. A recuperação mostra trechos do histórico. Mensagens técnicas longas podem reunir até três aulas por títulos e sinônimos reconhecidos. Ferramentas específicas mantêm limites próprios. É uma interpretação local por regras e busca, sujeita a ambiguidades.

### Cartão de ponto

Peça “Faça uma folha de ponto de fevereiro de 2028, de segunda a sexta, 08:00, 12:00, 13:00 e 17:00”. Depois, “E março?”. Com dois horários o modelo calcula o período inteiro. Para uma pausa, passe os quatro horários na ordem. Sem horários, o cartão começa em branco.

Use **Editar cartão de ponto**. Confira cada dia, informe nome e empresa se desejar e exporte CSV ou imprima. Alterações manuais duram até fechar o editor. O chat retoma a escala solicitada. O modelo usa segunda a sexta por padrão e admite sábado ou todos os dias. Saída mais cedo que a entrada indica virada de dia. Cada turno deve ter menos de 24 horas. Não desconta feriados, não calcula adicionais e não certifica frequência.

### Sobrevivência na vida real

Pergunte “Como montar uma cobertura de lona no acampamento?” e depois “E se tiver raios?”. O guia apresenta referências públicas por assunto, incluindo Bombeiros, Ministério da Saúde, Defesa Civil, NPS e Scouts. Cobre preparação, orientação, abrigo temporário, água, tempestades, enchentes, riscos de combustão e resgate. Não acompanha alertas em tempo real nem dimensiona edificações. Em risco imediato no Brasil, acione os bombeiros pelo 193.

### Jogos

Experimente “Como equilibrar moedas e missões no meu jogo?” e depois “Me dê um exemplo”. Há seis tópicos adicionais de design e testes integrados à consulta de aulas de jogos.

Peça “Queria que você fizesse um jogo de corrida chamado Brisa com quatro fases, cenários variados e dificuldade crescente”. Em modelos 2D do Estúdio, a proposta alterna as paletas disponíveis e ajusta a pressão por fase. Confira a campanha, peça ajustes como “5 vidas” e abra o Estúdio para revisar, executar e salvar. A criação usa os modelos existentes e não implementa automaticamente toda mecânica citada em texto livre.

## CP25 — Retomar um assunto e continuar

Experimente “Como montar uma barraca na trilha?”, mude de assunto e depois escreva “Volte ao refúgio”. A resposta cita a troca localizada. Peça “Continua” para aprofundar o assunto recuperado e “Próxima” para avançar no roteiro de campo.

A seleção usa grupos de termos relacionados e dá mais peso ao tema e à pergunta do que a palavras ocasionais da resposta. O alcance é de 30 trocas no chat aberto. Se a conversa foi salva, a retomada pode ser reconstruída enquanto o trecho de origem ainda estiver nessa janela. Os termos cobertos são limitados e podem ser ambíguos. A citação não executa ações. Para pesquisar conversas salvas, use “O que conversamos sobre iluminação volumétrica?”.

O guia de campo acrescenta condensação, fixação, reparos provisórios de tecido e varetas e armazenamento de comida e resíduos. As respostas incluem as fontes consultadas. Em situações reconhecidas de resgate, enxurrada, trovoada ou risco de combustão, o guia prioriza os alertas e omite instruções de montagem. Não faz inspeção física, consulta meteorológica ou avaliação estrutural.

## CP26 — Raciocínio em várias mensagens

- **Condições.** Experimente “Se tenho chave e tenho energia então abro a porta. Se abro a porta, entro. Tenho chave. Entro?”. O chat pede confirmação da premissa que falta e recalcula ao receber “sim” ou “não”. Use frases curtas separadas por ponto, repita os termos e termine com a pergunta. Aceita até 16 frases e quatro premissas por regra. A hipótese fica na conversa, sem ensinar fatos à memória geral. As conclusões dependem das regras declaradas e não verificam o mundo real.
- **Jornada.** Pergunte “Trampei das 13:15 às 21:45, qts horas deu?”, responda “30 min” e depois “e em 22 dias?”. O cálculo aceita turnos inferiores a 24 horas, uma pausa, virada de dia e até 366 dias iguais. Para quatro horários, informe entrada, início da pausa, retorno e saída em ordem. A conta de duração não altera o cartão e não calcula remuneração.
- **Relações técnicas.** Pergunte “Pq LOD e KTX2 ajudam no FPS?”, depois “e instancing?” e “como eu testo isso?”. O último conceito é o alvo. O Jarvis usa até três caminhos direcionados de até três relações cada, recuperados do catálogo técnico. Um caminho descreve condições que precisam ser verificadas no projeto. A busca por termos e regras locais tem cobertura limitada.
