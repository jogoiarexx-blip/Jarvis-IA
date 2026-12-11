// Previously inspected development set; used only to select thresholds.
const rows={
 convert:['passe a imagem do letreiro para webp','transforme o texto da licenca em docx','salve a tabela do inventario em csv','exporte a malha da ponte em gltf'],
 text:['extraia a escrita do cartaz da garagem','obtenha os caracteres da foto da embalagem','leia as palavras do documento escaneado','reconheca as letras da captura do placar'],
 audit:['investigue erros de importacao do script da ponte','procure dependencias quebradas no codigo da interface','revise os scripts de colisao do jogo','encontre alocacoes no loop do codigo'],
 duplicates:['localize texturas da garagem com conteudo identico','compare hashes dos sons para achar copias','encontre arquivos de modelo repetidos','identifique recursos binarios iguais no zip'],
 inventory:['liste os tamanhos dos recursos da garagem','catalogue os assets do arquivo compactado','mostre os maiores recursos da pasta','classifique os arquivos por categoria e tamanho'],
 analyze:['quantos triangulos tem o modelo da ponte','inspecione os vertices da malha do veiculo','mostre a duracao da gravacao de som','calcule a media dos dados da planilha'],
 scenes:['localize cortes entre quadros da filmagem da ponte','detecte mudancas de cena no video da garagem','compare frames para achar cortes no replay','identifique transicoes entre as tomadas do trailer'],
 unknown:['quanto custa a licenca do shader comercial','quem criou o modelo da locomotiva','me conte a trama do jogo do castelo','me explique o funcionamento do codec de video','ensine a escrever um script de camera','qual programa abre o formato gltf','qual o preco do pacote de texturas','onde compro a planilha de orcamento','suba a textura para o repositorio remoto','rode o script da ponte no computador','apague os modelos repetidos da garagem','mande o arquivo de audio para o cliente','nao transforme a foto da ponte em png','converta o video para wav ou mp3','analise a malha e altere os vertices','procure os sons duplicados e remova os originais']
};
export const CALIBRATION=Object.freeze(Object.entries(rows).flatMap(([label,items])=>items.map(text=>Object.freeze({text,label}))));

 // New authored regression set, not independent user data.
const fresh={
 convert:['mude a foto da vitrine para png','transforme a tabela de vendas em xlsx','exporte a malha do barco para glb'],
 text:['recupere as letras da placa da oficina','extraia as palavras do folheto digitalizado','leia o texto visivel na captura da janela'],
 audit:['revise dependencias do script do barco','procure erros de importacao no codigo do menu','investigue alocacoes no loop de animacao'],
 duplicates:['compare hashes das imagens do mercado','encontre copias identicas dos sons da cidade','localize arquivos de textura repetidos no pacote'],
 inventory:['liste os maiores recursos do porto','classifique os arquivos da garagem por tamanho','catalogue os modelos do arquivo zip'],
 analyze:['quantos vertices tem a malha da locomotiva','mostre os canais da faixa de som','calcule a media da coluna de latencia'],
 scenes:['identifique cortes na gravacao da corrida','compare quadros para encontrar transicoes do filme','detecte mudancas bruscas de cena no replay'],
 unknown:['qual o preco de uma textura de asfalto','qual a origem historica do modelo do trem','quem escreveu o script do menu','qual aplicativo permite abrir uma planilha xlsx','me explique o conceito de formatos de imagem','publique a malha da aeronave no servidor','execute o codigo do barco','apague os sons repetidos do mercado','nao extraia o texto do folheto','converta a planilha para csv ou pdf','analise o audio e envie a gravacao','liste os arquivos e remova os maiores']
};
export const EVALUATION=Object.freeze(Object.entries(fresh).flatMap(([label,items])=>items.map(text=>Object.freeze({text,label}))));
