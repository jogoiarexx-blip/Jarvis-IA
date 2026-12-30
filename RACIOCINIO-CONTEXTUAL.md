# Resolução por etapas no chat

O Jarvis organiza dados de uma conversa, calcula o que já tem suporte e pede o primeiro dado que impede a continuação. O botão **Conferir resposta** refaz a conta ou explica o limite da conferência. O chat normal usa regras locais sem serviços de IA. Nenhuma etapa de um plano é despachada como comando.

## Experimente

| Mensagem | Resultado esperado |
| --- | --- |
| Vou viajar 360 km de carro, quanto vou gastar de gasolina? | Guarda a distância e pergunta o consumo em km/L. |
| 12 km/L | Calcula 30 litros e pede o preço. |
| O litro custa R$ 5,80 | Estima R$ 174,00 para um trecho. |
| E se for ida e volta? | Considera dois trechos iguais, 720 km e R$ 348,00. |
| Dividir entre 4 pessoas | R$ 87,00 por pessoa. |
| Na verdade são 5 pessoas | Recalcula para R$ 69,60 por pessoa. |
| Confira sua resposta | Refaz as contas e confere a soma das partes. |
| Quanto é 7 × 8? | Resolve a conta separadamente. |
| Retomar viagem | Recupera o último plano de viagem desta conversa. |

## O que o Jarvis consegue verificar

- **Viagem.** Distância de um trecho, consumo em km/L, combustível em reais por litro, pedágios totais informados e divisão do custo. Confira se a distância informada já inclui a volta.
- **Compra simples.** Um produto por plano, quantidade inteira, preço unitário, desconto percentual antes do frete, comparação com o limite e parcelas sem juros. Para vários produtos, use “orçamento de compras”. Se não informar frete, desconto ou pedágios, a simulação considera zero para esses valores. Não consulta lojas.
- **Estudos.** Páginas, questões, exercícios ou aulas distribuídos em dias disponíveis. O total diário pode variar em uma unidade para fechar a meta. “Já li 35 páginas” informa um acumulado. Uma quantidade concluída maior que a meta é recusada.
- **Obra.** Confere se a quantidade de caixas cobre a área com sobra e se uma caixa a menos seria insuficiente. Para tinta, verifica o rendimento por demão. Para casa, usa a área construída e a cotação, sem substituir a área construída pela do terreno. Essas operações não validam projeto, medidas reais ou preço de mercado.
- **Cálculo.** Recalcula expressões do tópico Cálculo e exibe as operações. O recálculo usa o mesmo interpretador aritmético. Uma divergência da resposta anterior é sinalizada quando a expressão pode ser reconstruída.
- **Tarefas.** A lista inclui roteiros locais e sequências pessoais de duas a oito atividades explicitadas pelo usuário. A conferência recupera as marcações da conversa. Um item marcado não comprova execução, funcionamento ou publicação.

## Implementação e limites

O módulo de [interpretação](src/plan-language.js) recebe frases de até 450 caracteres em uma linha. O [gerenciador de contexto](src/contextual-plan.js) reconstitui até 100 turnos do plano nas últimas 1.000 mensagens da conversa. Quando o início está indisponível, pede os dados de novo. Comandos e números de seleção no menu não viram valores de entrada. A retomada usa o formato atual de histórico e backup.

O [módulo de cálculo](src/plan-calculations.js) define pré-requisitos e uma condição de conferência por operação. Um resultado intermediário inconsistente interrompe o plano. A [revisão](src/answer-review.js) também usa os calculadores existentes de orçamento e obra. A reconstituição usa as mensagens do usuário. A resposta do Jarvis serve apenas para comparação. A conferência aritmética não detecta toda interpretação incorreta do texto nem comprova que os dados fornecidos sejam verdadeiros.

## Validação reproduzível

Execute `node --test tests/contextual-plan.test.js` para as verificações focadas e `npm test` para a suíte completa. O navegador usa o formulário real de [ptbr-browser.html](tests/ptbr-browser.html), com Chromium instalado. Os [35 turnos](tests/context-cases.js) cobrem sete conversas. Os critérios verificam quantidades, dados faltantes, mudança de assunto, correções, continuidade após revisão e limites da execução.

No ensaio local com DOM simulado, a [versão anterior](https://github.com/jogoiarexx-blip/Jarvis-IA/commit/1259872b2d841f6d3805320ead16fa2c1f0dca0e) atendeu a 4 de 35 turnos. A revisão atendeu aos 35. Os exemplos foram usados no desenvolvimento. O resultado mede essas conversas específicas e não estima acurácia geral. Os testes adicionais cobrem 1.200 variações numéricas, dados contraditórios, adulteração de respostas, restauração de backup e preservação do histórico ao desfazer.
