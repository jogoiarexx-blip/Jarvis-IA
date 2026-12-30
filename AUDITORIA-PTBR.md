# Conversas em português brasileiro — 30/12/2026

## Base e método

Parti da [main em 4c2578d](https://github.com/jogoiarexx-blip/Jarvis-IA/commit/4c2578d6175e8dc7623097e91cae40b0792888bb). Mantive os fluxos recentes de retomada, despensa, cálculo de piso, simulado e pesquisa de aulas. Li AGENTS.md, README, ARCHITECTURE, JARVIS_APRENDIZADO_CONVERSACIONAL e AUDITORIA-CONVERSA antes das alterações.

Os [cenários e critérios](tests/ptbr-cases.js) foram registrados no [commit de medição](https://github.com/jogoiarexx-blip/Jarvis-IA/commit/edcf3909fc42dd9883f36b09ba2359266564cfe7) antes de editar a aplicação. O [teste no Chromium](tests/ptbr-browser.html) envia as mensagens pelo formulário real. Cada cenário abre uma conversa. Os seis últimos selecionam um arquivo CSV, conferem o conteúdo original e verificam se a execução foi habilitada. A primeira versão do teste só registrava as pendências. A versão final reprova o fluxo se houver alguma.

As regras combinam fatos, valores, ausência de contradições e estado da interface. Para aprovar o piso após mudar para uma receita, o Jarvis precisa recuperar 15 m², calcular nove caixas e, no turno seguinte, obter R$ 558,00. Para aprovar o alerta sobre gás, a resposta precisa orientar a saída e conter o número de emergência e o alerta sobre interruptores, sem incluir o preparo do bolo. As regras são verificações específicas, sujeitas a falsos positivos e negativos. Como a implementação foi ajustada com esses exemplos, a taxa não estima acerto em conversa livre.

## Comparação por cenário

A mesma sequência no formulário com DOM simulado passou de **26 para 66 respostas em 66**, ou **9 para 34 cenários completos em 34**. A coluna de turnos usa ordem a partir de 1. Os índices de pendências no log do navegador começam em 0.

| Cenário | Turnos | Antes | Depois |
| --- | --- | --- | --- |
| apresentacao | 1 | 0/1 | 1/1 |
| receita | 2, 3, 4 | 1/3 | 3/3 |
| estoque | 5, 6, 7 | 3/3 | 3/3 |
| troca | 8, 9, 10, 11, 12 | 3/5 | 5/5 |
| reparo | 13, 14, 15 | 0/3 | 3/3 |
| torneira | 16, 17, 18 | 1/3 | 3/3 |
| risco | 19 | 0/1 | 1/1 |
| estrutura | 20 | 1/1 | 1/1 |
| obra | 21, 22, 23, 24, 25 | 3/5 | 5/5 |
| orcamento | 26, 27, 28, 29, 30 | 0/5 | 5/5 |
| conta | 31 | 1/1 | 1/1 |
| dupla | 32 | 0/1 | 1/1 |
| incompleta | 33 | 1/1 | 1/1 |
| estudo | 34, 35, 36 | 0/3 | 3/3 |
| trilha | 37, 38, 39, 40, 41 | 3/5 | 5/5 |
| programacao | 42, 43 | 0/2 | 2/2 |
| jogos | 44, 45 | 0/2 | 2/2 |
| jogo_lento | 46 | 0/1 | 1/1 |
| arquivo | 47 | 0/1 | 1/1 |
| formato | 48 | 0/1 | 1/1 |
| negacao | 49 | 0/1 | 1/1 |
| multiplas | 50 | 0/1 | 1/1 |
| incerta | 51 | 0/1 | 1/1 |
| desconhecida | 52 | 1/1 | 1/1 |
| memoria | 53 | 0/1 | 1/1 |
| negada | 54 | 0/1 | 1/1 |
| negado_jogo | 55 | 0/1 | 1/1 |
| simulado | 56, 57, 58, 59, 60 | 5/5 | 5/5 |
| file_csv | 61 | 0/1 | 1/1 |
| file_negado | 62 | 1/1 | 1/1 |
| file_composto | 63 | 1/1 | 1/1 |
| file_ambiguo | 64 | 0/1 | 1/1 |
| file_invalido | 65 | 0/1 | 1/1 |
| file_vazio | 66 | 1/1 | 1/1 |

## O que mudou

- **Roteamento.** O chat verifica riscos domésticos antes de montar planos, inclusive com arquivo selecionado. Aceita duas contas independentes e uma correção com pedido explícito de cálculo ou explicação. Fragmentos nunca voltam ao roteador de ações. Comandos externos, alternativas ambíguas e negações bloqueiam a preparação de anexos.
- **Contexto.** O histórico por conversa continua sendo a origem dos dados de cada tarefa. A retomada explícita recupera a atividade, inclusive depois de um desvio. O orçamento usa centavos e mantém o desfazer após uma alteração negada. A área do terreno e a área construída continuam separadas.
- **Memória.** “Gerenciar memórias” abre as anotações locais. A lista permite consultar, editar e excluir com confirmação. A edição compara a nota com a versão atual antes de gravar. O teste simula uma alteração em outra aba. A verificação não é uma transação entre abas. Histórico e respostas ensinadas continuam separados. Mantive o formato v1 e o fluxo de backup existente.
- **Estudo.** A busca tenta títulos e apelidos do catálogo, aceita perguntas sobre a origem, exemplos e limitações. Só monta os conjuntos de termos do texto completo quando há pesquisa. Referências cadastradas não indicam acesso atual ao site. Pedidos de preços locais pedem uma cotação. Os alertas usam as [referências de prevenção já documentadas](AUDITORIA-CONVERSA.md), a [orientação do Corpo de Bombeiros de MS](https://www.bombeiros.ms.gov.br/cbmms-orienta-acoes-cruciais-em-caso-de-choque-eletrico/) e a [cartilha da Defesa Civil de Blumenau](https://defesacivil.blumenau.sc.gov.br/static/cartilhas/cartilha_condominios.pdf?v=2). A orientação não substitui uma inspeção presencial.
- **Jogos e programação.** O guia de desempenho usa uma cena repetível e uma comparação de FPS. Mantém os próximos passos sobre quedas contínuas e travamentos pontuais. Aulas reutilizam os exemplos existentes. Os testes de consulta não executam código enviado pelo usuário. Permanecem as regras sobre o Qwen opcional e as restrições do GitHub Pages.
- **Arquivos e celular.** O menu “Recursos e limites” descreve formatos, dependências e servidor local. Os atalhos usam a extensão como sugestão. O planejador continua verificando o conteúdo e exigindo aprovação. O usuário pode corrigir o pedido após uma rejeição. A área de anexos tem altura limitada e os botões de formato podem ser rolados horizontalmente.
- **Manutenção.** A inspeção de dependências apontou o peso do motor de anexos e do roteador de ferramentas. Ambos passam a ser importados sob demanda. O limite do arquivo é compartilhado entre o painel e o motor. A verificação de risco fica em um módulo leve. O controlador principal permanece grande e ainda merece extração gradual com testes de prioridade entre rotas.

## Validação e reprodução

Use `npm test` com Node e Chromium disponíveis. Para repetir só as verificações do navegador, use `node --test tests/browser-smoke.test.js`. O teste inicia um servidor em loopback, abre um perfil descartável e grava `PERFIL_PTBR`. As perguntas estão em [ptbr-cases.js](tests/ptbr-cases.js) e os casos adicionais em [ptbr-routing.test.js](tests/ptbr-routing.test.js).

- Na máquina local, a base teve 998 aprovações, 2 falhas e 26 testes ignorados. Depois, foram 1.006 aprovações, 3 falhas e 26 ignorados. O lançador local do Chromium sai com código 127 nos dois testes de navegador, um deles novo. O LeakSanitizer falha sob rastreamento. Os ignorados incluem ambientes de compilação ausentes, áudio no navegador e a suíte separada de linguagens.
- Na [medição inicial no Actions](https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/52727980968), a aplicação original passou em 1.020 testes, com 7 ignorados e nenhuma falha. Foram 653 verificações de interface. O novo teste ainda não exigia aprovação das 66 mensagens.
- A [primeira revisão](https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/52729236527) acertou as 66 mensagens, mas falhou na reexplicação de uma trilha. A correção restringiu o reconhecimento de ordens negadas para preservar “não entendi, explica como se eu fosse iniciante”. O teste original foi mantido. O [laboratório de linguagens](https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/52729236485) aprovou 12 de 12, incluindo os sete casos separados do fluxo principal e uma verificação de origem e exemplo nas 22 aulas.
- A [segunda revisão](https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/52729768601) detectou uma sobreposição entre o exemplo de uma aula e o exemplo próprio de um diagnóstico de colisão. O pedido de exemplo foi separado entre tutoria e diagnóstico, preservando o teste original.
- Verificações exploratórias locais com DOM simulado conferiram 31 turnos complementares e a correspondência dos exercícios e gabaritos de 354 aulas e 42 fichas. Em um teste direto do módulo de aulas, “Para que serve” seguido do título e “Qual a fonte?” recuperaram a explicação, o exemplo e a referência ou a indicação de material interno nos 396 casos. A exatidão de cada aula e a qualidade de cada exemplo exigem revisão de conteúdo.

## Desempenho

Na simulação local em Node 24.24, alternei sete processos novos por versão. A mediana do tempo de importação caiu de 69,49 para 47,68 ms e a variação inicial de heap de 3,81 para 2,70 MiB. A mediana da soma dos tempos internos de envio das 66 mensagens caiu de 368,59 para 247,98 ms. Esses tempos não incluem pintura de tela ou rede.

Em um ensaio separado, com o mesmo comando válido “converter para json” e o mesmo CSV em ambas as versões, o primeiro plano passou de 4,19 para 6,26 ms. O segundo passou de 0,56 para 0,84 ms. Uma versão intermediária carregava os módulos só no envio e levou 21,66 ms no primeiro pedido. Agora a seleção antecipa a importação sem entregar o arquivo ao motor. O primeiro plano ainda tem custo adicional.

## Como interpretar os testes no navegador

A página de avaliação usa um iframe de 360 × 720 e a mesma ordem de mensagens nas duas versões. Conta recursos JavaScript e bytes decodificados quando a navegação fica disponível. Os tempos vão do envio à conclusão do manipulador. As medições de heap são estimativas fornecidas pelo Chromium antes e depois da sequência, sem forçar a coleta de lixo. O teste também reduz a tela para 320 × 568, confere o campo de envio, a altura do botão de conversão, a recusa de execução e a edição de uma nota com conflito simulado.

O navegador roda sem interface gráfica e sem GPU, ao mesmo tempo que outros testes do GitHub Actions. Cada execução usa um perfil limpo. A carga da máquina, o custo de abrir módulos pela primeira vez e o momento da coleta de lixo variam. Uma execução por revisão não basta para garantir velocidade em outros aparelhos.

### Resultados no Chromium

A [revisão validada antes da publicação](https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/52730260392) passou em 1.028 testes, com 7 ignorados e zero falhas. As 653 verificações originais da interface passaram, assim como os controles adicionais de arquivo, tela e memória. Os resultados por turno coincidiram com a simulação local nas duas versões.

| Medida do navegador | Base | Revisão validada |
| --- | ---: | ---: |
| Respostas aceitas | 26/66 | 66/66 |
| Cenários completos | 9/34 | 34/34 |
| Scripts no início | 109 | 76 |
| JavaScript decodificado | 654.810 bytes | 401.996 bytes |
| Navegação disponível | 694 ms | 674 ms |
| Tempo mediano por mensagem | 3,1 ms | 2,7 ms |
| Percentil 95 por mensagem | 32,5 ms | 52,5 ms |
| Heap inicialmente em uso | 2.971.363 bytes | 2.537.513 bytes |
| Heap ao fim da sequência | 17.117.787 bytes | 13.087.128 bytes |

A queda no volume de JavaScript foi de 38,6%. A latência dos turnos mais lentos piorou nesta execução. Os quatro maiores tempos foram a pergunta sobre um protocolo desconhecido (160 ms), a apresentação (70 ms), o primeiro plano de CSV (67 ms) e a consulta sobre async/await (53 ms). A próxima medição deve isolar buscas sem resultado e o primeiro uso de cada ferramenta, repetindo os ensaios no mesmo equipamento.

### Limites e próximos testes

- Testar digitação com teclado virtual, rotação, foco e leitura de controles em Android de pouca memória e iPhone. Os tamanhos simulados não reproduzem esses aparelhos.
- Medir o primeiro uso de conversores em conexão lenta, sem cache e perto dos limites de arquivo. O ensaio com CSV não representa um PDF grande ou uma gravação longa.
- Validar separadamente WebGPU no hardware de destino e o serviço local de vídeo com rede. O roteiro automatizado não comprova um download externo.
- Aplicar uma nova amostra cega de conversas reais anonimizadas. Conferir afirmações, origem, edição de dados e decisões de não agir em vez de usar a taxa desta bateria como nota geral.
