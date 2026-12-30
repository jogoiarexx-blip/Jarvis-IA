# Estúdio: pedidos naturais para celular

O chat aceita pedidos explícitos como “Crie um jogo de coleta chamado Farol Lilás com 3 fases leve para celular sem ficar feio”. O Estúdio seleciona a qualidade econômica e conserva a intenção visual nas anotações para revisão. A frase não é uma exigência de execução nem define uma aparência nova. É necessário medir desempenho e avaliar gráficos no aparelho alvo; o modo econômico reduz a resolução de renderização do modelo 2D.

A exceção de linguagem é restrita a pedidos de criação com indicação de aparelho fraco ou jogo leve para celular e o final “sem ficar feio” ou “sem que seja feio”. Negações, exclusões, pedidos de publicação e ajustes de projetos existentes continuam com as proteções anteriores. A criação exige revisão explícita e a prévia só executa após ação do usuário.

## Como reproduzir o fluxo

1. No chat, envie o exemplo acima, seguido de “Adicione duas fases” e “Fase 5: tema glacial e meta 3”.
2. Clique em **Revisar proposta**. Confira a campanha de cinco fases e a qualidade econômica; a última fase é glacial e tem meta de três cristais. Confira o pedido original e a meta visual nas anotações. Nenhuma prévia é executada nesse momento.
3. Crie o projeto, salve uma versão e abra Exportar. **Abrir offline · HTML** é um arquivo independente. **Projeto completo · ZIP** fornece o código separado para edição/hospedagem, JSON e GDD. Revise as anotações antes de compartilhar esse ZIP.
4. Abra o HTML offline com a rede desativada e o ZIP extraído sob um caminho de site (por exemplo, /Farol-Lilas/). Jogue, colete um cristal, pause e recomece.

## Evidência de 30/12/2026

Na main 6c17f69, o exemplo sem o final de qualidade abria uma proposta; com “sem ficar feio”, recebia uma resposta de incompreensão. Após a alteração, o Chromium abriu a aba do Estúdio pelo botão do chat, mostrou os ajustes sem executar a prévia e salvou a versão revisada. Os três downloads reais (HTML, ZIP e JSON) preservaram os cinco níveis, modo econômico e parâmetros da fase 5. O HTML offline e a raiz do ZIP extraído, servida localmente em um caminho aninhado, iniciaram em 768 × 432, permitiram coletar um cristal (100 pontos), pausar e reiniciar com pontuação zero. Os pedidos “Não crie um jogo”, “Crie um jogo e publique” e “divida a criação de um jogo em etapas” não abriram uma proposta de criação. O último retornou um plano, não um jogo.

Esse teste usa um projeto sintético de coleta 2D e Chromium desktop. Não é um teste de todos os modelos, da quinta fase em jogo, de aparelhos físicos, nem uma garantia de qualidade visual ou de desempenho. O ZIP separado foi testado por HTTP local, não publicado como um novo site.
