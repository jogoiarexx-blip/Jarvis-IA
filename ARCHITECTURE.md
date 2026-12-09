# Arquitetura
Aplicação estática ES modules, sem dependências ou modelos externos. Motor simbólico por encadeamento progressivo de regras conjuntivas. Memória localStorage por navegador. Ausência de um fato não significa falsidade. Não executa comandos externos. A interface usa textContent para apresentar dados. Futuras ações devem usar permissões explícitas.

CP02: grafo derivado da memória, com nós de conceitos e regras conjuntivas, estados de inferência e diagnóstico de premissas diretas ausentes. Visualização textual filtrável e limitada; não é um grafo semântico de linguagem livre.

CP03: interpretador determinístico de português por padrões explícitos, confirmação de ensino, consultas ao motor simbólico e resposta de esclarecimento. Não compreende linguagem livre, sinônimos arbitrários ou comandos externos.

CP04: planejador regressivo com catálogo fixo de ações locais, pré-requisitos, autorização explícita e verificação de resultados. Fatos ensinados não substituem efeitos operacionais. O relatório é preparado e verificado em memória e disponibilizado por link; o usuário inicia o download. Não executa comandos externos.

CP05: histórico local limitado a 200 execuções; seleção por taxa de sucesso suavizada (sucessos+1)/(tentativas+2), separada por objetivo, com desempate por menor número de tentativas. Duas estratégias fixas de preparação de relatório (direta e serialização JSON). Não altera código, não aprende novas ações e não atribui causalidade a falhas. Histórico separado da memória de fatos.

CP06: rede densa 2–4–1 com sigmoide, 17 parâmetros, inicialização pseudoaleatória reproduzível, erro quadrático e retropropagação SGD. Laboratório XOR com treinamento em lotes temporais e persistência local dos pesos. Não integrado ao interpretador textual; não é modelo de linguagem.

CP07: laboratório supervisionado separado do XOR, classificação binária com duas entradas normalizadas, deduplicação e rejeição de rótulos contraditórios, divisão reproduzível aproximadamente 80/20 por entrada distinta, métricas de acurácia e MSE. Cada treino inicia novos pesos; validação não participa do ajuste. Pesos locais importáveis/exportáveis. Sem garantia de generalização, especialmente em amostras pequenas.

CP08: Q-Learning tabular em labirinto fixo 5×5, quatro ações, alfa 0,2, gama 0,95, exploração epsilon-greedy decrescente, limite de 100 passos por episódio. Recompensas +20 objetivo, -20 armadilha, -3 colisão, -1 movimento. Avaliação gulosa sem atualizar tabela. Persistência local de 100 valores Q, semente e episódios. Laboratório isolado, não integrado ao executor.

CP09: vetores esparsos de frequência de palavras, normalização de acentos, associações bidirecionais ensinadas (peso 0,7), similaridade cosseno e expansão de um salto pelo grafo (peso 0,35). Associações persistidas separadamente no navegador. Sugestões não alteram inferência nem comprovam equivalência semântica. Não usa embeddings pré-treinados.

CP10: contexto de sessão em memória volátil, até 30 turnos, tópico explícito da última consulta ou ensino confirmado. Referências demonstrativas e perguntas complementares reconhecidas por padrões; pronomes ambíguos pedem esclarecimento. Cada consulta reavalia fatos atuais, sem reutilizar conclusões antigas como prova. Nova conversa limpa contexto, não conhecimentos. Não há compreensão irrestrita de linguagem.

CP11: biblioteca local TXT/MD/JSON, segmentação até 800 caracteres, índice vetorial lexical reconstruído em memória, recuperação com nome e número de trecho. Extração de fatos e regras por padrões explícitos do CP03, revisão e confirmação antes de mesclar na memória. Limite 20 documentos e 500 mil caracteres totais. Exclusão remove trechos, não fatos previamente aprovados. PDF/OCR e extração semântica livre não implementados.

CP12: biblioteca local de até 100 habilidades, composição por referências skill:nome, expansão limitada a 100 ações, rejeição de ciclos e ações fora do catálogo CP04. Pré-requisitos de conhecimento e efeitos operacionais separados. Prévia, autorização e execução interrompida em falha. Histórico separado de até 100 resultados. Não gera código nem novas ações primitivas.

CP13: linguagem numérica restrita com let, print, if, repeat e end, expressões binárias, sem eval ou acesso a APIs do host. Worker dedicado com timeout de 2 segundos e limites de instruções, variáveis, saída e aninhamento. Um programa salvo pode ser executado por habilidade run-program com autorização e snapshot. Não executa JavaScript arbitrário nem oferece funções definidas pelo usuário.

CP14: cliente REST GitHub com destino fixo, token somente em memória, leitura pública opcional, listagem de diretórios, análise lexical de texto, edição manual e revisão integral antes/depois. Atualização de arquivo existente com SHA base e confirmação explícita; bloqueio de .github, timeout e rejeição de redirects. Histórico local somente de metadados de commits. Token acessível ao código da mesma página; não é cofre seguro. Sem geração autônoma de alterações ou execução de código remoto.

CP15: adaptador opcional Web Speech API para transcrição e síntese em português, consentimento antes de escuta, revisão manual e envio pelo chat contextual existente. Sem gravação própria, sem escuta contínua. Serviços de fala do navegador podem usar modelos e processamento remoto; não integram o motor de raciocínio. Texto permanece disponível.

CP16: interface responsiva com navegação entre módulos preservando DOM, núcleo CSS animado com estado de voz observado e preferência de movimento reduzido, painel com contagens reais de fatos, regras e turnos, perfil local de nome e tom. Estilo altera somente apresentação da resposta, não inferência ou permissões. Sem telemetria fictícia.

CP17: inferência por fila de regras habilitadas e índice de premissas pendentes; cache LRU de quatro resultados com limites de tamanho e cópias defensivas, chave por conteúdo. A ordem de provas alternativas pode mudar, não a conclusão lógica. Índice documental reutiliza vetores por identidade e assinatura via WeakMap. Benchmark sintético em Worker com timeout; inferência interativa ainda síncrona. Nenhuma migração de dados persistentes.

CP18: auditoria de negação explícita por prefixo 'não ', rastreamento da prova selecionada e suspensão de respostas contraditórias no chat e consulta direta. Correção de fatos mediante confirmação, reavaliação e histórico local de 100 registros. Não detecta todas as contradições linguísticas nem provas alternativas; não altera regras autonomamente ou verifica fatos externos.

CP19: orquestrador de consultas com auditoria, recuperação associativa e documental; planejamento de relatórios com auditoria do objetivo e seleção histórica de estratégia; execução mantém autorização e verificações. Painel compara previsão numérica dos pesos supervisionados com estado lógico independente. Previsões não são fatos, não autorizam ações e não treinam automaticamente o motor simbólico. Q-Learning e habilidades continuam módulos separados.

CP20: backup versionado com lista explícita de chaves, validação antes da substituição, tentativa de reversão em falha de armazenamento e recarga da página. Históricos validados estruturalmente. Credenciais e contexto volátil excluídos. Habilidades bloqueiam pré-requisitos contraditórios; extração documental precede persistência. Validação de navegador e publicação Pages ainda pendentes.

CP21: identificação por assinaturas e heurística UTF-8 em prefixo de 4096 bytes, extensão apenas indicativa; ZIP/OLE/EBML/MP4 são famílias, não validação de subformatos. Biblioteca de sessão com limites de 32 arquivos, 32 MiB individual e 128 MiB total. Registro extensível de leitores/conversores; somente leitura UTF-8 e conversão para TXT implementadas. Não executa arquivos, não envia conteúdo e não inclui originais no backup. Formatos desconhecidos podem ser preservados sem processamento.

CP22: PDF.js e zip.js carregados sob demanda de CDN com versões fixas; processamento local, dependência de rede para carregar bibliotecas. PDF textual por página, metadados e aviso de páginas vazias; DOCX por XML, tabelas e metadados. Indexação confirmada pelo usuário na biblioteca existente. DOC legado, OCR e reconstrução de tabelas PDF pendentes. Testes PDF simulados, navegador a validar.

CP23: conversores registrados para texto, PDF textual e DOCX; geração TXT/HTML local e PDF/DOCX via jsPDF/docx com versões fixas em CDN. HTML escapa conteúdo, PDF limitado a caracteres latinos, documentos reconstruídos como texto sem layout original. Validação preliminar por assinatura, não validação estrutural completa. PDF com páginas sem texto recusado. Testes reais de bibliotecas no navegador pendentes.

CP24: Canvas e createImageBitmap para conversão PNG/JPEG/WEBP, redimensionamento proporcional, rotação, brilho/contraste, cinza, histograma de luminância, Sobel e limiar Otsu. Limite de 16 milhões de pixels após decodificação; processamento síncrono de pixels. GIF estático, EXIF não preservado, recorte e OCR pendentes. Validação por MIME e assinatura. Testes de navegador pendentes.

CP25: OCR determinístico experimental sem modelos pré-treinados, usando moldes gerados localmente em Canvas (36 símbolos A–Z/0–9, fontes do navegador), binarização Otsu, projeção de linhas/colunas e comparação de ocupação normalizada com limiar de rejeição. Limite de 2048 px por eixo, 4 milhões de pixels processados, 250 linhas e 4000 caracteres. Texto editável, TXT e indexação mediante confirmação. Não é compreensão visual nem OCR geral: não suporta acentos, minúsculas, manuscritos, documentos complexos, caracteres unidos ou PDF digitalizado. Processamento síncrono limitado; testes sintéticos de reconhecimento; qualidade real no navegador a validar.

CP26: processamento local via OfflineAudioContext a 24 kHz, codecs WAV/MP3/OGG/FLAC/AAC dependentes do navegador; PCM16 WAV, RMS/pico/dBFS, forma de onda 128 faixas, estimativa FFT Hann de 2048 pontos no primeiro canal, silêncio RMS em janelas 20 ms, corte, remoção de silêncio nas pontas, normalização de pico e mono. Limites de entrada 32 MiB, 10 min e 16 milhões de amostras após decodificação; a própria decodificação pode alocar memória antes da validação. Sem envio de áudio, sem transcrição, sem preservar metadados. Testes sintéticos de DSP e WAV; codecs e interface reais a validar.
