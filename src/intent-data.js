// CP37: authored Portuguese intent examples. Fixed holdout, never used for training.
export const LABELS=['convert','text','audit','duplicates','inventory','analyze','scenes','unknown'];
const train={
 convert:['converter para webp','transforme em pdf','exportar para docx','quero mudar o formato para png','pode converter isto em jpg','salve uma versao em wav','preciso de uma copia no formato xlsx','troque o formato para glb','gostaria de transformar em pptx','gere uma versao em html','quero passar para csv','mude a extensao para txt'],
 text:['extrair texto','leia as letras da imagem','quero obter o texto do documento','reconhecer caracteres da foto','o que esta escrito na imagem','transcrever as letras impressas','preciso do conteudo textual','faca o ocr da figura','copie as palavras do documento','obtenha as palavras escritas','identifique o texto na fotografia','quero ler a escrita'],
 audit:['auditar projeto','procure bugs no codigo','encontre erros de programacao','verifique dependencias do projeto','revise o codigo fonte','quero detectar falhas no script','investigue problemas de desempenho no codigo','faca uma auditoria do repositorio','preciso descobrir importacoes quebradas','examine a estrutura do codigo','avalie possiveis bugs','busque problemas de programacao'],
 duplicates:['encontrar duplicatas','procure arquivos repetidos','verifique copias identicas','descubra quais arquivos sao iguais','quero encontrar duplicados','compare hashes para achar copias','localize recursos duplicados','busque repeticoes de arquivos','identifique assets identicos','existe algum arquivo duplicado','preciso detectar copias redundantes','mostre arquivos com conteudo igual'],
 inventory:['inventariar assets','liste os arquivos do zip','quero saber quais recursos existem','mostre a lista de arquivos','veja quais assets ocupam espaco','catalogue os recursos do pacote','identifique os maiores arquivos','quero um inventario de texturas','liste o conteudo do arquivo compactado','classifique os assets por categoria','mostre o tamanho dos recursos','faca um levantamento dos arquivos'],
 analyze:['analisar modelo','avalie a geometria do personagem','quero saber quantos triangulos tem','examine os materiais do modelo','calcule estatisticas da planilha','qual a duracao do audio','mostre os metadados do video','analise as colunas da tabela','verifique a amplitude do som','preciso de um resumo numerico','inspecione os vertices da malha','avalie os dados da planilha'],
 scenes:['analisar cenas','encontre mudancas de cena','detecte cortes no video','quero localizar transicoes entre quadros','observe as mudancas visuais','identifique movimento no video','compare quadros do filme','procure mudancas entre cenas','preciso detectar transicoes visuais','faca uma analise de cenas','quais quadros mudaram','verifique os cortes do filme'],
 unknown:['bom dia como vai','qual e a capital do brasil','conte uma piada','compre um computador','envie um email','apague meu repositorio','execute este programa','qual o clima de hoje','obrigado pela ajuda','escreva um romance','jogue futebol comigo','qual e a sua idade']
};
const hold={
 convert:['gostaria de mudar este arquivo para webp','passe este documento em pdf','quero uma versao no formato gltf','troque para png'],
 text:['quero recuperar as letras da foto','obtenha o texto escrito na figura','preciso ler os caracteres da imagem','extraia as palavras impressas'],
 audit:['descubra falhas no codigo fonte','investigue bugs de programacao','quero revisar as dependencias do codigo','procure importacoes ausentes no projeto'],
 duplicates:['ache os arquivos que sao copias identicas','mostre os assets duplicados','quero localizar arquivos repetidos','verifique quais recursos tem conteudo igual'],
 inventory:['faca um catalogo dos assets','quero listar os recursos do zip','mostre os arquivos mais pesados','levante o tamanho dos arquivos do pacote'],
 analyze:['quantos vertices existem neste modelo','quero analisar os numeros da tabela','mostre a frequencia do audio','avalie os materiais da malha'],
 scenes:['descubra as transicoes de cena do video','quero comparar os quadros do video','localize cortes entre cenas','detecte mudancas visuais no filme'],
 unknown:['me diga uma receita','qual o preco da gasolina','abra minha conta bancaria','ligue para meu amigo']
};
const flatten=o=>Object.entries(o).flatMap(([label,texts])=>texts.map(text=>({text,label})));
export const TRAIN=Object.freeze(flatten(train).map(Object.freeze));
export const HOLDOUT=Object.freeze(flatten(hold).map(Object.freeze));
