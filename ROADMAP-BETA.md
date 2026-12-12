# Roadmap de maturidade — JARVIS IA
## Política de versões
Versão integrada: **0.8.2-beta.1** (main d0ff9ed; CI 538 testes e 247 verificações Chromium). A etapa 0.8.3 está em pesquisa; nenhuma promoção de versão. Android físico continua pendente. Os CP01–90 registram o desenvolvimento anterior; não representam releases estáveis nem porcentagem de inteligência. Preservar ferramentas, dados, pesos e histórico. A antiga proposta V4.0 foi suspensa antes de integrar à main. As versões seguintes são metas condicionais, não funcionalidades entregues.

| Versão alvo | Prioridade | Critério mínimo de aceite proposto |
|---|---|---|
| 0.8.0-beta.1 | Consolidar base | CI integral, Chromium obrigatório, backup V1/V2 e identificação coerente; publicação conferida separadamente. |
| 0.8.1 | Estabilidade e usabilidade (CI aprovado; Android físico pendente) | Resolver falhas reproduzíveis de maior impacto, verificar fluxos de chat, memória e arquivos em desktop e Android; sem regressões nos testes atuais. |
| 0.8.2 | Compreensão de comandos (CI aprovado; validação real pendente) | Corpus novo de pelo menos 100 comandos reais revisados, incluindo ambiguidade, negações e desconhecidos; pelo menos 85% de decisões corretas e zero autorizações indevidas. Comparar com baseline congelada. |
| 0.8.3 | Redes neurais | Aprovar gates atuais sem reduzir exigências; superar baseline em conjunto independente, registrar erros aceitos, rejeições e latência; manter fallback conservador. |
| 0.8.4 | Aprendizado e memória | Demonstrar ganho em correções reais não usadas no treino de validação, sem regressão por exemplo nos conjuntos protegidos; desfazer alteração e restaurar backup. |
| 0.8.5 | Programação | Resolver pelo menos 7 de 10 tarefas JavaScript reais em repositórios de teste, com testes automatizados independentes, escopo explícito e revisão; não contar apenas propostas. |
| 0.9.0 | Modelo de linguagem local | Demonstrar geração de texto e interpretação além de templates, com modelo local identificado e licença verificável; medir memória/latência no hardware-alvo. Não exigir treinar do zero se inviável. |
| 0.9.5 | Agentes supervisionados | Executar fluxos completos de diagnóstico, proposta, teste e revisão em pelo menos três projetos reais; confirmar integrações, impedir publicação sem autorização e permitir cancelamento. |
| 1.0.0 | Assistente funcional validado | Critérios anteriores satisfeitos, testes externos de utilidade, estabilidade em desktop/Android, privacidade e backup verificados, limites documentados. |

## Distribuição inicial de esforço
- 40% inteligência central e compreensão.
- 25% programação e uso efetivo de ferramentas.
- 20% aprendizado, memória e raciocínio.
- 10% agentes supervisionados.
- 5% interface e novas ferramentas.

## Método de avaliação
Congelar os conjuntos finais antes de desenvolver; separar treino, calibração e teste. Registrar revisão Git, hardware, entradas, resultados completos e falhas. Não ajustar critérios após consultar o teste final; se usado para desenvolvimento, preparar nova avaliação independente. Nunca usar número de checkpoints como nota de qualidade. As metas numéricas são critérios iniciais propostos, não medições. Priorizar computadores modestos e funcionamento local quando possível; não prometer offline para recursos que dependem do navegador ou CDN.

## Limitações atuais
Não há LLM próprio de linguagem livre. Redes profundas e atenção têm limitações comprovadas; manter experimental e gates conservadores. Geração de jogos usa modelos parametrizados, análise multimodal usa leitores especializados e agentes externos ainda dependem de revisão e intercâmbio manual. Ver AUDITORIA-V4.md e VALIDACAO-V4.md para evidências. Nenhuma capacidade futura deve ser anunciada como entregue sem teste.

## Registro 0.8.1-beta.1
Corrigidos fluxos de perda de rascunho e saída após falha de salvamento, detecção de alteração do histórico em outra aba, limpeza do rascunho ao excluir conversa ativa e busca textual de módulos. Smoke verifica navegação, proteção de histórico e versão. Não avançar para 0.8.2 como versão validada enquanto a 0.8.1 não tiver evidência suficiente em desktop e Android real.

## Registro 0.8.2-beta.1
Nova camada composicional de paráfrases, rascunhos de análise e conversão, esclarecimentos e rejeições conservadoras. Baseline anterior preservada para comparação em 100 exemplos autorais. O conjunto é de desenvolvimento, não satisfaz a exigência de 100 comandos reais revisados; não declarar 0.8.2 plenamente validada até cumprir o critério. Testes de anexo verificam escopo e aprovação. CI a verificar.

## Bloqueio de maturidade: conversa cotidiana
Relato real do usuário: `ola bom dia` retornava erro genérico. Corrigir a conversa básica antes de promover nova versão. A correção reconhece saudações compostas e perguntas de rotina, respostas sociais e aritmética simples, sem abrir tarefas. Smoke do chat real obrigatório. A avaliação de linguagem com usuários reais segue pendente; experimento neural 0.8.3 permanece separado até demonstrar utilidade. Manter 0.8.2-beta.1 durante esta correção.

## Retomada 0.8.3 — confiança neural
Base d0ff9ed: correções de conversa, memória, contexto e busca no histórico aprovadas no CI (538 testes, 247 verificações). Experimento anterior PR #31 reprovado no gate CP56: técnico 45/48 → 42/48, legado 32/32 → 31/32, desafio 11/16 → 10/16; erros aceitos no corpus autoral novo 8 → 6. Não integrar o treinamento reprovado. Nova abordagem: mesmos pesos CP56, grade de limiares apenas sobre o conjunto autoral de 44 exemplos já inspecionado, 33 casos novos autorais e três conjuntos de regressão. Limiar nunca promove rejeição a aceitação. Gate original e versão 0.8.2 intactos; resultados ainda dependem de CI, avaliação independente e hardware real. O experimento é somente leitura, não utiliza conversas pessoais nem grava modelos.

## Protocolo de avaliação separada 0.8.3
Acrescentada ferramenta de avaliação com corpus fornecido pelo usuário, 100–300 comandos, pelo menos 20 desconhecidos e cinco de cada intenção. Exige origem e declaração de separação, rejeita duplicatas normalizadas e exemplos dos corpora conhecidos. Compara CP44, CP56 e CP56 calibrada, sem ajuste no corpus fornecido; exige gate histórico, ausência de regressões internas, pelo menos 85% de acertos, superar CP44 e reduzir aceitações erradas da CP56. Não certifica independência sem revisão humana e não testa conversação geral. Fixture sintética de teste não conta como evidência externa. CI e corpus real pendentes; versão preservada.

## 0.8.3 — comitê neural
PR #33 aprovado e integrado à main 1a8732d (545 testes, 249 verificações Chromium). Calibração: técnico 45/48, legado 32/32, desafio 11/16 → 12/16 (erros aceitos 5 → 4), avaliação autoral 24/33 → 26/33 (erros aceitos 7 → 4). Gate experimental ainda reprovado; não ativar. Novo experimento compara CP44 seed 37 e CP56 seeds 37/73 treinadas no mesmo corpus fixo, seleciona referência/maioria/unanimidade somente na calibração, mede regressões, rejeições, 33 novos casos autorais e custo de inferência. Sem promoção de versão; avaliação independente e hardware real pendentes. CI a verificar.

## 0.8.3 — generalização esparsa
PR #34 integrado à main a288612 após 548 testes e 250 verificações Chromium. O comitê escolheu a referência calibrada: nenhuma vantagem da votação, 12/16 no desafio e quatro erros aceitos, gate reprovado. Não ativar comitê. Nova abordagem: classificador linear softmax treinável com vocabulário explícito criado somente a partir do treino, fragmentos de 3–4 caracteres, pares de palavras e ponderação por frequência documental, sem hashing. Calibração separada, comparação CP44 e critérios históricos preservados; corpora autorais anteriores são conjuntos de desenvolvimento, não prova de generalização independente. Medir custo de buffers e tempo de inferência (CP44 inclui validação e candidata usa preditor preparado; não é comparação de latência equivalente). Versão 0.8.2-beta.1 e roteamento ativo preservados. CI pendente. Se não superar referências, não promover; priorizar avaliação de casos reais antes de mais experimentos de arquitetura.

## 0.8.4 — aprendizado de respostas revisadas (trabalho antecipado)
PR #35 integrado à main 03c3e3b após 551 testes e 251 verificações Chromium. Classificador esparso: CP44 → candidata: técnico 45/48 → 47/48, legado 32/32, desafio 12/16 → 13/16, erros aceitos no desafio 4 → 3. Gate histórico experimental aprovado, mas último corpus autoral 30/33 → 29/33 (erros aceitos 3 → 4); não ativar nem promover. 0.8.3 segue sem validação externa. Iniciar pesquisa 0.8.4 sem mudar versão: reaproveitar respostas ensinadas em molduras de definição equivalentes com mesmo assunto, acentos e números preservados, sem associação por mera similaridade, sem substituir comandos, sem resolver conflitos automaticamente. Reversão da última correção na sessão se storage não mudou. Schema de backup e modelo neural intactos. Testes autorais de regressão, não demonstração de aprendizagem independente. CI e correções reais de usuário pendentes.

## 0.8.4 — memória associativa de experiências
PR #36 integrado à main 1985896 após 554 testes e 254 verificações Chromium. Recuperação de experiências por pergunta natural e painel: primeiro casos diretos, depois até cinco casos relacionados por caminhos de biblioteca ou revisados, sem propagar relações sugeridas, conflitos ou dependências invertidas. Escopo explícito geral/projeto ativo, sem misturar históricos; mostra tentativa, evidência, resultado declarado, revisão e fonte da relação. Casos associados são hipóteses, não novas conclusões. Sem alteração de pesos ou schema, versão 0.8.2 preservada. CI e validação com casos reais pendentes.

## 0.8.4 — recomendações fundamentadas
PR #37 integrado à main a49a8d0 após 557 testes e 255 verificações Chromium. Nova consulta natural e botão de recomendações: agrupa experiências pela descrição exata normalizada da tentativa, verifica todos os registros equivalentes no mesmo escopo (inclusive além do limite de recuperação), bloqueia indicação de reteste se houver falhas ou resultados inconclusivos e exige sucesso declarado no problema exato para classificar uma candidata. Outros casos são hipóteses. Exibe evidência, revisão, divergências e próximo teste controlado; não executa nem altera código. Limites: equivalência lexical não comprova causalidade, ambiente ou semântica; não generaliza entre projetos. CI e validação real pendentes. Versão 0.8.2 mantida.

## 0.8.4 — ciclo de feedback supervisionado
PR #38 integrado à main 85b9baf após 561 testes e 256 verificações Chromium. Resultado real declarado vinculado à tentativa e consulta selecionadas, com revisão e evidência obrigatórias. Plano ligado à memória e escopo; rejeita alteração posterior. Utiliza schema de experiências existente, logo backup preservado; desfazer último resultado na sessão somente se snapshot e projeto não mudaram. Novos resultados alimentam recomendações futuras sem apagar falhas anteriores. Testes autorais demonstram mudança de classificação e reversão, não aprendizagem neural nem eficácia em projetos reais. CI e avaliação independente pendentes; versão 0.8.2 mantida.

## Bloqueio real — GDD no chat
Relato de usuário Android: “Vamos criar um jogo”, “Analise” e “Analise e crie o jogo” com GDD Markdown de 42,3 KiB não foram compreendidos. Prioridade sobre novas experiências neurais. Corrigir intenção natural sem anexo e resolver o sujeito pelo arquivo; análise de GDD até 120 KB/100 mil caracteres, extração limitada a 180 trechos, relatório baixável, plano revisado e geração limitada a templates Canvas 2D. Se gênero não suportado, explicar e realizar somente análise; escolha explícita de coleta/sobrevivência/corrida disponível. Não anunciar jogo completo nem compreensão integral. Teste reproduz o volume com fixture, não o arquivo original do usuário. CI e Android físico pendentes. Versão mantida.

## GDD longo — cobertura da análise
PR #41 aprovado e integrado à main 8847576 (569 testes, 265 verificações Chromium); três frases do relato reproduzidas com fixture longa. Android e documento original ainda não verificados. Próxima correção: examinar todas as linhas elegíveis e contar categorias, sinalizações e seções, mantendo até 180 trechos detalhados com amostra da abertura, categorias, restrições e final do documento. Até 120 seções resumidas; excedentes contabilizados. Referências originais preservadas, sem execução de código ou promessa de compreensão integral. CI pendente; versão permanece 0.8.2-beta.1.

## GDD — componentes funcionais
PR #42 integrado à main 8512a17 após 572 testes e 266 verificações Chromium. Novo fluxo de geração reaproveita seis modelos parametrizados CP73 (vida, inventário, recarga, pool, LOD, estados), detectando declarações numéricas ancoradas em todas as linhas elegíveis, mesmo fora da amostra de 180. Sem valores inventados; conflitos entre declarações reconhecidas, contexto opcional sinalizado e limites inválidos exigem revisão. Exporta arquivos .mjs separados e manifesto com origem; não integra automaticamente ao jogo, nem interpreta prosa livre. Testes de comportamento dos módulos e fluxo de anexo. CI e GDD original do usuário pendentes. Versão 0.8.2-beta.1 preservada.

## GDD — integração funcional ao protótipo
PR #43 teve 575/576 testes e 268 verificações Chromium; falha de expectativa de ordem (inventário e recarga) corrigida por comparação de parâmetros por tipo. Na mesma branch, integração real de vida, inventário de cristais e cooldown por adaptadores de gênero; classes geradas embutidas no HTML offline, HUD e lógica de colisão/coleta/disparo usam as instâncias. Dano padrão ceil(vida/3), ação na base para depositar cristais, recarga em ms. Decisões de design explícitas no plano; componentes sem adaptador continuam separados. Testes de comportamento e regressão, CI e teste Android pendentes. Sem versão nova, sem jogo completo autônomo.
