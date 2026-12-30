# Jarvis IA • Auditoria da conversa

29 de dezembro de 2026 · comparação com a revisão e3bc355 da main

## O que mudou

| Problema reproduzido | Correção | Como conferir |
| --- | --- | --- |
| Cumprimentos informais e apresentações caíam na consulta de fatos | Respostas diretas e identificação do nome nas últimas 30 interações da conversa | Diga “meu nome é Ana”, pergunte “como me chamo?” e abra uma nova conversa |
| Perguntas de continuação perdiam o assunto | O chat procura a última interação relevante e usa exemplos, aplicações e explicações do tema reconhecido | Pergunte “o que é FPS?”, “como melhoro isso?” e “e no celular?” |
| Cálculos limitados a dois operandos | Analisador de operações com parênteses, prioridade e porcentagem, sem executar texto como programa | Pergunte “15% de 240”, “e de 500?”, “mais 10%” e “mostre a conta” |
| Perguntas comuns podiam esperar pelo treinamento de um classificador, com limite de 45 s | Busca por títulos, termos e exemplos locais, com índice reutilizado. A busca neural explícita e o treinamento continuam disponíveis | Compare “o que é redes neurais?” e “busca neural: redes neurais” |
| Um vídeo aguardando formato capturava perguntas seguintes | Cancelamento e encerramento da pendência ao trocar de assunto | Envie só um link, depois pergunte “quanto é 2+2?” |
| A resposta apagava o que o usuário começava a digitar | A mensagem sai do campo no envio. Um rascunho novo permanece | Digite a próxima pergunta durante uma operação demorada |
| A interface recriava até 60 balões a cada envio e começava com um milhão de partículas em WebGL | Reutilização dos balões, quebra de linhas longas e início automático com 62.500 pontos em telas pequenas ou até quatro processadores lógicos, 250.000 nos demais casos | Compare a conversa em tela estreita e no computador. O ajuste manual máximo continua disponível |

## Avaliação

Repeti 43 mensagens em dez conversas num ensaio em Node com a interface simulada, sem rede, histórico anterior ou Worker de treinamento. Antes, 29 retornaram alguma das saídas genéricas de falta de conhecimento, falta de entendimento ou pedido de esclarecimento. Depois, duas retornaram essas saídas. As duas perguntas sem cobertura eram sobre o planeta fictício Zorbax e computação quântica. A amostra orientou os próprios ajustes. A contagem mede respostas genéricas nesse roteiro e não a precisão geral da IA.

O teste de integração em Chromium é separado. O arquivo tests/browser-smoke.html exercita a página real, a navegação, o histórico, os módulos e os controles do chat. O arquivo tests/responsive-chat.test.js cobre operações, recuperação de contexto, busca, escolha de aulas, cancelamento e resumo. Execute npm test com o ambiente descrito em .github/workflows/tests.yml. Os resultados de cada revisão ficam na aba Actions do repositório.

## Alcance e limites

- A conversa usa regras locais, busca em 354 aulas, notas técnicas, respostas revisadas e classificadores próprios. Nenhum novo serviço externo ou modelo pré-treinado foi integrado.
- Uma correção aproximada só sugere um tema único com diferença de um caractere ou uma troca de letras vizinhas. Nenhum comando é autorizado pela busca aproximada.
- Para resumir, escreva “Resuma:” e cole o texto. O Jarvis seleciona frases do original e preserva a ordem. Isso não verifica fatos. O campo aceita até 8.000 caracteres.
- O nome informal depende da janela de contexto. Um nome salvo no perfil continua disponível. Se o histórico opcional estiver ativo, as mensagens podem permanecer salvas no navegador.
- As contas usam números JavaScript e exibem até dez casas decimais. Use vírgula ou ponto para decimais e evite separadores de milhar.
- O chat pode desconhecer assuntos, interpretar uma expressão de maneira errada ou sugerir uma aula próxima. Revise a resposta antes de usar. A função de ensino exige confirmação.
- A auditoria abrangeu o chat e sua integração com a interface. Não foram medidos consumo de bateria, velocidade em aparelho físico, reconhecimento de voz real ou serviços externos de mídia.

## Segunda revisão da conversa

Comparação com a revisão 28816b9 da main.

| Caso | Como conferir |
| --- | --- |
| Consultar o original depois de um resumo | Cole “Leia este texto: A reunião será no auditório às 14h. A entrada custa R$ 20.”, peça um resumo e pergunte “e o valor?” e “e o telefone?” |
| Investigar um sintoma | Diga “o personagem atravessa a parede quando anda rápido” e use os atalhos de aplicação, teste e exemplo |
| Comparar técnicas | Pergunte “qual a diferença entre LOD e culling?” e “me explica o segundo” |
| Converter uma medida em sequência | Pergunte “quanto é 2,5 km em metros?” e “e em centímetros?” |
| Digitar enquanto o chat responde | Preencha o campo e toque em um atalho. O rascunho e os anexos têm prioridade sobre sugestões |

A consulta usa até 30 interações da conversa atual. O texto colado deve caber em 8.000 caracteres com o pedido. A busca seleciona até dois trechos de até 1.600 caracteres por palavras e formatos reconhecidos. Verifique a citação original, especialmente quando há várias datas ou pessoas. Use “sair da leitura” para encerrar a consulta. A leitura não verifica fatos externos.

As hipóteses usam a biblioteca local. O Jarvis não inspeciona o jogo do usuário pela descrição. O exemplo de colisão mostra um ponto em movimento horizontal para a direita. A busca comum usa um índice de palavras e pode aproveitar um treino já concluído. O treino sob demanda permanece disponível pela busca neural.

As conversões seguem a notação brasileira. Escreva 1.000 para mil e 1,000 para uma unidade. Um ponto fora de um agrupamento de milhar pode indicar decimais, como em 0.001. Os resultados usam até 12 algarismos significativos. As medidas de dados representam bytes. As continuações usam o valor original, sem acumular arredondamento.

## Casa, cozinha e arquivos pelo chat

Revisão a partir de 1fd1060. As duas perguntas reproduzidas foram “consegue me ajudar a construir uma casa” e “oq vc consegue me ajudar a fazer”. O menu de ajuda agora oferece exemplos para escolher.

- **Casa.** Diga “quero construir uma casa”, “meu terreno tem 10 x 20” e “quero três quartos e dois banheiros”. Para estimar o orçamento, informe a área construída e uma cotação local por m². O terreno não indica a metragem aprovada. Não há dimensionamento estrutural.
- **Materiais.** Para um piso retangular, informe as medidas em metros e depois a cobertura por caixa. A reserva inicial de 10% é ajustável. Para tinta, informe uma superfície, o número de demãos e o rendimento por litro por demão.
- **Conserto.** Descreva o sintoma, por exemplo “minha torneira está pingando”. Os 12 temas incluem problemas hidráulicos, portas, gavetas, umidade, pintura, eletrodomésticos, rede e computador. São verificações iniciais, sujeitas a avaliação no local.
- **Cozinha.** Escolha entre 24 receitas, informe alimentos disponíveis ou peça outro rendimento de 1 a 48 porções. “Lista de compras” mantém o rendimento escolhido. Os ingredientes são escalados, os tempos de preparo não. Verifique rótulos, alergênicos e condições de preparo. O catálogo não garante adaptações dietéticas.
- **Conversões.** Anexe um arquivo por vez pelo clipe e escolha um botão ou escreva “para PDF”, “CSV para JSON” ou “transforme esse PDF em Word”. Revise o plano e confirme a execução antes de baixar a cópia. Documentos podem perder formatação e exigir bibliotecas externas. Não há OCR automático para transformar uma imagem em um documento editável.
- **Novos formatos.** A foto vira uma página A4 com JPEG estático, fundo branco e até 4.096 pixels por lado, respeitando o limite de 16 milhões de pixels de entrada. O CSV usa o separador escolhido e cabeçalhos únicos. JSON aceita uma lista de objetos planos. O limite das tabelas é 1 MB, 1.000 linhas incluindo cabeçalho, 64 colunas e 20.000 células. Valores CSV são texto. Campos nulos e ausentes viram células vazias. Expressões semelhantes a fórmulas ficam protegidas com apóstrofo no CSV.

### Referências de orientação

- [Corpo de Bombeiros de Minas Gerais — uso do botijão de gás](https://www.bombeiros.mg.gov.br/storage/files/13/Cartilha%20de%20Dicas%20Preventivas%20-%20Botij%C3%A3o%20de%20G%C3%A1s%20-%20MOBILE.pdf)
- [Defesa Civil — movimentos de massa](https://www.gov.br/mdr/pt-br/assuntos/protecao-e-defesa-civil/informacoes-uteis/centro-nacional-de-gerenciamento-de-riscos-e-desastres-cenad/MovimentosdeMassa.pdf)
- [Prefeitura de São Paulo — prevenção de incêndios](https://drive.prefeitura.sp.gov.br/cidade/secretarias/upload/licenciamentos/CARTILHA%20PREVENCAO%20E%20COMBATE%20A%20INCENDIOS.pdf)
- [Prefeitura de Franca — exemplo municipal de aprovação de projetos](https://www.www3.franca.sp.gov.br/pdf/20260601130301_6a1dad35e6b7a_CARTILHA_DE_OBRAS_-_2023.pdf)
- [Anvisa — boas práticas para serviços de alimentação](https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/alimentos/manuais-guias-e-orientacoes/cartilha-boas-praticas-para-servicos-de-alimentacao.pdf)

## Conhecimento e prática pelo chat

Revisão sobre 75642e9. A busca de aulas combina 354 lições existentes com 42 tópicos complementares. O catálogo e o treinamento originais permanecem compatíveis. A busca por palavras apresenta até cinco sugestões por página. Peça “mais opções” ou “página anterior”. Também é possível explorar receitas, construção, consertos e arquivos. É possível selecionar por número ou posição. Conteúdo relacionado pode aparecer na busca mesmo quando não há um título idêntico.

| Objetivo | Frases para testar em sequência |
| --- | --- |
| Procurar e praticar | “Explorar português”, “a segunda”, “me faça uma pergunta”, “me dê uma dica”, “mostrar resposta” |
| Estudar um assunto técnico | “Me faça uma pergunta sobre JavaScript”, “mostrar resposta”, “rever aula” |
| Comparar conceitos | “Qual a diferença entre clima e tempo?”, “me explica o segundo” |
| Fazer contas | “Média de 7,5; 8; 9”, “quanto é 2 elevado a 8?”, “resolva 2x + 3 = 11” |
| Estimar o piso | “Piso de 4x5”, “cada caixa cobre 2 m²”, “a caixa custa 85 reais” |
| Conferir ingredientes | “Tenho banana, aveia e ovos”, “para 5 pessoas”, “o que falta comprar?” |
| Investigar lentidão | “Meu notebook está lento”, “o disco fica em 100%” |
| Criar tabela | Anexe um CSV ou JSON tabular e peça “para HTML”. Confira o plano, aprove e baixe a cópia. |

A prática exibe respostas de referência para autocorreção. Não corrige livremente redações ou programas e não executa trechos de aula. A calculadora resolve padrões delimitados de proporcionalidade direta, equações do tipo ax + b = c, potências, raízes e listas de até 30 números. A estimativa do piso inclui a reserva indicada e caixas inteiras. A cozinha compara nomes de ingredientes e solicita que o usuário confira as quantidades. As tabelas HTML exibem valores escapados, sem scripts ou fórmulas ativas.

### Referências para os novos tópicos

- [Guia gramatical e ortográfico do TCE-PR](https://www.tce.pr.gov.br/lumis/portal/file/fileDownload.jsp?fileId=8A9149429769916001977955E67F3CFA)
- [IBGE Educa — clima](https://educa.ibge.gov.br/jovens/conheca-o-brasil/territorio/20644-clima.html)
- [NASA — planetas do Sistema Solar](https://science.nasa.gov/solar-system/planets/)
- [Banco Central do Brasil — inflação](https://www.bcb.gov.br/controleinflacao/oqueinflacao)
- [IPAC da Bahia — Dois de Julho](https://www.ba.gov.br/ipac/cortejo-do-dois-de-julho)

## Simulados, trilhas e continuidade

- “Fazer simulado” abre dez matérias e a opção Geral. “Simulado de matemática” abre diretamente cinco questões. O banco local tem 100 questões com explicações, dez por matéria. “Nova rodada” alterna entre os dois blocos de cada matéria. O modo Geral combina matérias.
- Responda por botão ou letra. “Placar” mostra o progresso. “Refazer erros” inclui também as questões puladas. “Encerrar simulado” sai da atividade. A correção automática vale para as alternativas do simulado. O Jarvis recompõe a rodada pelas escolhas recentes da conversa, em até 30 interações. Ao mudar de assunto ou perder o início da rodada no histórico recente, comece um novo simulado.
- “Quero aprender a programar”, “me ensina a fazer um site”, “trilha de jogos” e “trilha de IA” abrem projetos de quatro etapas. “Ver resposta” mostra uma solução comentada para comparar com a sua. O chat não executa o código da aula.
- Experimente “explorar conhecimentos de inteligência artificial”, “mais opções”, “a primeira” e “voltar à lista”. O retorno usa o histórico recente da busca.
- Depois de escolher uma receita, informe um ingrediente, como “só tenho 1 ovo”. A estimativa ajusta as porções inteiras até 48, considerando apenas esse ingrediente. Confira os demais itens. Para estimar um piso retangular, informe as medidas, o rendimento e o preço por caixa, juntos ou em mensagens seguidas.

## Núcleo local em cinco fases

1. **Interpretação.** Nas ferramentas cotidianas, quantidades por extenso como “um ovo”, “vinte e cinco” e “cento e cinquenta mil” são normalizadas para cálculo. Nas consultas curtas de aula, um erro de letra pode gerar sugestões. O usuário escolhe o assunto. As quatro trilhas têm explicações alternativas para “não entendi”.
2. **Continuidade.** “Na verdade só dois quartos” atualiza os cômodos. Depois de mudar de assunto, peça “retomar casa”, “retomar piso”, “retomar tinta”, “retomar receita”, “retomar conserto”, “retomar compras” ou “retomar checklist”. A janela é de 30 interações da própria conversa. Persistir entre acessos depende da opção de salvar o histórico nesse navegador.
3. **Raciocínio.** O piso considera uma superfície, sobra para recortes, caixas inteiras, preço, desconto, frete e limite. “E se custar 80?” troca o preço por caixa. O desconto vale sobre os produtos, antes do frete. A estimativa da casa compara o orçamento com a área construída multiplicada pela cotação informada. A receita considera o ingrediente mais restritivo entre as medidas reconhecidas na mesma mensagem e limita o resultado a 48 porções. No diagnóstico de lentidão, informe “CPU 20%, memória 95%, disco 30%”. O maior consumo é uma pista a investigar.
4. **Supervisão.** Digite “Ensinar resposta: O que é Zirpo? => Nome interno.” ou “Corrigir resposta: nova explicação” após uma pergunta explícita reconhecida. Abra “Revisar proposta”, confira a fonte e confirme para salvar. A frase enviada já faz parte do chat, inclusive no histórico se ativado. Evite dados sensíveis. O editor permite desfazer a última gravação da sessão e remover registros. Reutilização por assunto e tipo de pergunta, sem treinar modelos nem executar o conteúdo.
5. **Tarefas.** Diga “monte um orçamento de compras de 500 reais”, “2 latas a 75 cada”, “frete de 15”, “desconto de 10%”. Use “corrija item 1 para 3 latas a 70”, “remova item 1” e “baixar planilha”. Até 20 itens, com nomes simples, quantidades inteiras e preço por unidade. Listas de compras das receitas também geram CSV. Os checklists de casa, piso, receita, computador, site, jogo e estudos aceitam “concluí 1”, “reabrir 1” e download em TXT. Marcar uma etapa registra o progresso informado pelo usuário. Se o começo do orçamento ou checklist não estiver disponível, inicie outro. Os arquivos são criados localmente após o clique.

## Retomada e revisão de atividades

Esta atualização amplia a janela das atividades descritas acima. O histórico geral de diálogo continua usando uma janela curta. Para as atividades compatíveis, o Jarvis consulta até 1.000 interações disponíveis na conversa aberta. O limite de armazenamento local também depende do tamanho do arquivo. Entre acessos, salve a conversa no navegador ou exporte e importe o JSON. Os assuntos de conversas separadas não são misturados.

- Abra **Retomar atividades** ou diga “onde paramos?”. Escolha por número ou pelo botão. A lista mostra a atividade mais recente de cada tipo, incluindo simulado, aula, trilha, checklist, orçamento, receita, conserto, casa, piso e pintura. Escolha “retomar simulado” para continuar com as respostas já dadas. Uma nova rodada de outra matéria passa a ser a mais recente.
- Para compras, experimente “2 latas de tinta a 70 e 3 rolos a 15”, “mude o preço da tinta para 60”, “desfazer”, “refazer” e “dividir por 3 pessoas”. Só alterações no orçamento atual entram no desfazer. A divisão reparte os centavos restantes e não considera juros.
- Para piso, informe até 12 superfícies retangulares em metros com o mesmo produto. Use “piso da sala de 4x5 e quarto de 3x4”, “a caixa cobre 2 m² e custa 80”, “mão de obra a 25 por m²”. Para ampliar o cálculo, diga “inclua a cozinha de 2x3”. Para editar, use “corrija ambiente 2 para 3x3” ou “remova ambiente 2”. O cálculo soma as áreas, aplica a sobra aos materiais e arredonda para caixas inteiras uma vez. O desconto incide sobre as caixas. O serviço por m² considera a área líquida. A planilha mostra os valores informados. Confira medidas e paginação com o profissional da obra.
- A receita usa a última quantidade reconhecida de cada ingrediente informado em sequência. Para o bolo de chocolate, experimente “só tenho um ovo”, “também tenho 50 g de farinha” e “o que falta comprar para oito pessoas?”. A planilha de faltas marca os dados desconhecidos para conferência. O catálogo não converte volume em massa.
