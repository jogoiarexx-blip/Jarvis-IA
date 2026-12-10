// CP60: authored hard negatives and paraphrases; calibration and final evaluation separated.
const rows=(s)=>Object.freeze(s.trim().split('\n').flatMap(line=>{const [label,...texts]=line.split('|');return texts.map(text=>Object.freeze({label,text}));}));
export const AUGMENT=rows(
'convert|converte essa foto pra webp|quero o desenho em formato png|passa esse texto pra html|transforma o som em wav|exporta essa tabela pra csv|troca o arquivo de modelo pra glb\n'+
'text|lê a escrita nessa imagem|pega as letras dessa foto|extrai a escrita do pdf|recupere o texto da página escaneada|oq tá escrito nessa placa|quero reconhecer a escrita do print\n'+
'audit|dá uma revisada nos scripts|procura falhas de import no código|checa o javascript por erros|analisa dependências entre módulos|investiga os problemas estáticos do programa|revisa as alocações da função de atualização\n'+
'duplicates|acha as cópias iguais do pacote|quero conferir hashes repetidos|descubra arquivos com conteúdo binário idêntico|encontra sons com bytes iguais|lista as cópias exatas de imagens|busca recursos redundantes pelo hash\n'+
'inventory|lista tudo que tem no arquivo zip|quero conferir o peso de cada asset|enumera os arquivos do pacote|me mostra a distribuição por extensão|quero catalogar os recursos compactados|lista os tamanhos das texturas\n'+
'analyze|mede os vértices desse modelo|quero ver os canais do wav|examina a geometria do objeto|calcula estatísticas das colunas csv|inspeciona o comprimento da gravação|mostra as animações da malha\n'+
'scenes|acha os cortes dessa filmagem|marca as mudanças entre frames|quero localizar mudanças de tomada|analisa as trocas de cena do clipe|detecta transições entre imagens do vídeo|identifica onde o vídeo muda de cena\n'+
'unknown|oq é converter um documento|como funciona o ocr|qual a diferença entre png e jpg|por que existem arquivos duplicados|qual é a definição de auditoria de código|não quero extrair texto da foto|n converte essa foto|apaga os assets que têm hash igual|publique o inventário no github|cria uma malha em glb|edita o conteúdo do pdf|roda os scripts do zip|converte a imagem e publica no site|se houver erro execute o programa|quero aprender a usar o formato webp|como fazer um vídeo com cortes|qual é a função de uma planilha|me ajuda a escrever um jogo|qual o tamanho máximo de uma imagem|desenhe uma textura de madeira|não faça uma auditoria do código'
);
export const CALIBRATION=rows(
'convert|passa a captura pra jpeg|exporta o manual em txt\n'+
'text|lê as palavras na fotografia|extrai as letras desse cartaz\n'+
'audit|verifica falhas entre os módulos js|procura erros no script do personagem\n'+
'duplicates|localiza arquivos com hash idêntico|acha as imagens com conteúdo igual\n'+
'inventory|me dá a lista dos recursos compactados|levanta os tamanhos por arquivo\n'+
'analyze|calcula a média da tabela csv|inspeciona os vértices do glb\n'+
'scenes|acha as transições no clipe|detecta as mudanças bruscas da filmagem\n'+
'unknown|me explique o formato glb|como aprender a programar javascript|n quero converter o arquivo|exclui as cópias idênticas|publique o relatório da auditoria|execute o script de renderização|converte pra png ou webp|crie um vídeo com cenas novas|qual é a vantagem do formato pdf|o que significa hash de arquivo'
);
export const FINAL=rows(
'convert|transforma o retrato pra png|quero a tabela salva em xlsx|exporta o roteiro no formato html\n'+
'text|pega a escrita do manual escaneado|identifica as letras nesse aviso fotografado|recupera as palavras do print da interface\n'+
'audit|checa os imports ausentes no javascript|investiga possíveis falhas nos módulos do game|revisa o código em busca de alocações caras\n'+
'duplicates|acha os arquivos que têm bytes iguais|procura texturas com o mesmo resumo sha256|identifica cópias exatas dentro do pacote\n'+
'inventory|enumera os assets e seus pesos|quero uma listagem do conteúdo do zip|mostra os recursos agrupados por extensão\n'+
'analyze|conta os triângulos da malha do veículo|mede a amplitude da faixa de som|calcula o resumo numérico da tabela de desempenho\n'+
'scenes|localiza trocas de tomada no vídeo|identifica diferenças bruscas entre frames da filmagem|marca os cortes visuais no replay\n'+
'unknown|oq significa gltf|como faço para ler uma foto com ocr|não audite esses scripts|ñ transforma o arquivo|deleta as imagens com hash repetido|publica o relatório de recursos|execute a malha do jogo|converte o áudio pra wav e envia por email|quero criar um novo arquivo csv|qual a diferença entre fps e frame time|me conte uma história sobre um personagem'
);
