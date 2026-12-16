# Estúdio do Jarvis · auditoria do CP18

16 de dezembro de 2026 · [Abrir o Estúdio](studio.html) · [Cidade 3D](studio.html?modelo=cidade)

## Resultado para quem cria um projeto

O Estúdio entrega seis modelos de jogos e três de sites. O fluxo testado parte de uma configuração, gera arquivos editáveis e permite jogar ou navegar no navegador. No jogo urbano, a pessoa escolhe a planta, as condições da missão e as recompensas. A retomada de uma partida depende dos dados locais do navegador. Para transferir a edição, use o ZIP ou o JSON do projeto.

| Área | O que está disponível | Limite observado |
|---|---|---|
| Jogos 2D | Corrida, plataforma, exploração e sobrevivência com controles de toque e teclado | Regras e fases dependem do modelo escolhido |
| Jogos 3D | Labirinto e cidade em WebGL | Exigem WebGL. A cidade tem dois interiores, um carro dirigível, trânsito em circuito e uma missão configurável |
| Sites | Portfólio, apresentação de produto e cardápio com sacola | Páginas estáticas. A sacola não processa pagamentos |
| Edição | Pedidos em português, revisão, histórico local, GDD de jogos e arquivos de projeto | O interpretador reconhece parâmetros previstos. Alterações feitas à mão no código exportado não voltam pelo JSON |
| Programação | Fontes web e ferramentas locais de teste e compilação do HTML | A verificação deste CP cobre os modelos web. A criação de um jogo arbitrário por descrição e a geração de executáveis nativos ficam fora desta validação |

## Renderização

A comparação usou a versão [CP17](https://github.com/jogoiarexx-blip/Jarvis-IA/commit/59b17b5c35fc118b1d9dfc1d5c4460cb813ef804) e os modelos padrão. No Chromium com SwiftShader, foram instrumentados o quadro inicial e mais 120 quadros com relógio simulado a 30 Hz. O personagem avança por 55 quadros e gira nos últimos 60. A contagem de mudanças na interface começa depois do quadro inicial.

| Cidade 3D | CP17 | CP18 | Redução |
|---|---:|---:|---:|
| Dados estáticos de vértices em bytes | 1.533.240 | 827.472 | 46,0% |
| Dados dinâmicos enviados em bytes | 8.515.728 | 5.677.152 | 33,3% |
| Vértices enviados para desenho | 4.866.327 | 3.151.875 | 35,2% |
| Chamadas de desenho | 1.803 | 1.588 | 11,9% |
| Alterações no DOM observadas | 720 | 4 | 99,4% |
| Retângulos desenhados no radar | 11.737 | 97 | 99,2% |

A geometria do solo passou de intervalos de 1 m para 2 m, com menor detalhe entre os pontos de altura. A posição continua em ponto flutuante e as cores usam um byte por canal. A cidade reutiliza memória de preparação dos vértices e descarta setores fora da visão. O radar desenha a base uma vez. No labirinto, os retângulos do radar caíram de 8.784 para 72. Os dois jogos deixam de solicitar novos quadros quando estão pausados ou finalizados.

Os valores de bytes medem buffers de vértices e transferências. Não representam a memória total do aplicativo. O HTML da cidade passou de 34.530 para 37.304 bytes. Em duas medições por versão, cada uma com 3,5 segundos de cena parada, as duas versões ficaram entre 59,7 e 60,0 FPS no ambiente virtual. Não há evidência de ganho de FPS em hardware físico.

Para repetir o teste do CP18, sirva a raiz por HTTP e abra [a verificação de renderização](tests/studio-render.html) com WebGL ativo. Ela executa somente os modelos padrão isolados, registra os contadores e verifica a pausa e a retomada. As contagens podem mudar se o modelo ou o navegador mudar.

## Compatibilidade e exportações

- As nove configurações padrão foram abertas em nove dimensões simuladas no Chromium, de 320 × 640 até 1536 × 864, incluindo 640 × 360 e 844 × 390 em paisagem. A verificação cobre abertura, largura da página, limites horizontais dos botões e falhas de execução. Também exercita início dos jogos 2D, pausa dos jogos 3D, filtros disponíveis e a sacola do cardápio.
- No celular deitado, os jogos 3D exibem controles ao lado da cena. A 640 × 360, a parte inferior do botão de pausa da cidade passou de 360 para 229 pixels. Informações de salvamento e textos longos ainda podem exigir rolagem.
- Os nove arquivos ZIP passaram na verificação de integridade. Após a extração, os dois testes de cada pacote passaram. O comando de compilação reconstruiu cada HTML independente byte a byte.
- A retomada automática da cidade foi exercitada na Oficina depois de receber a carga. Os testes de regressão do projeto também verificam mapas, requisitos de missão, recompensas e rejeição de dados de partida inválidos.

## Próximas verificações

Priorizar testes prolongados em Android físico, Safari e computadores com gráficos integrados. Medir aquecimento, memória total e tempo de quadro com trânsito intenso. O CP18 encerra a sequência proposta para o Estúdio. O [roteiro geral do assistente](ROADMAP-BETA.md) continua separado. Esta entrega não promove a versão da IA nem demonstra aprendizado neural adicional.
