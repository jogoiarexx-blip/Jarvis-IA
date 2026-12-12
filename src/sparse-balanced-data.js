// Author-written training additions. Not a test corpus.
const additions={
 convert:['troque o formato da foto do corredor para jpeg','exporte a lista de compras como csv','transforme o relatório da inspeção em pdf','passe o modelo do elevador para gltf'],
 text:['transcreva as letras do aviso na parede','obtenha a escrita da etiqueta fotografada','extraia o conteúdo escrito do formulário escaneado','reconheça os caracteres da imagem do relógio'],
 audit:['inspecione imports ausentes no script da câmera','investigue vazamentos de objetos no código do elevador','revise dependências circulares dos módulos javascript','detecte alocações desnecessárias no loop da física'],
 duplicates:['encontre imagens com conteúdo binário idêntico no arquivo','compare hashes dos modelos da oficina para achar cópias','localize sons com bytes iguais no pacote','identifique duplicatas exatas dos recursos do cenário'],
 inventory:['catalogue os arquivos do pacote da fábrica','liste o tamanho dos modelos da oficina','mostre quais arquivos ocupam mais espaço no zip','classifique os recursos do galpão por formato'],
 analyze:['conte os vértices da malha do elevador','inspecione os materiais do modelo do corredor','calcule as médias da coluna de consumo da tabela','mostre os metadados da gravação da oficina'],
 scenes:['ache mudanças de cena na filmagem do elevador','compare os quadros do vídeo para encontrar cortes','detecte transições visuais na gravação do corredor','localize cortes entre tomadas do documentário'],
 unknown:['quanto custa comprar o modelo do elevador','qual é a licença da textura do corredor','quem produziu a gravação da oficina','qual programa abre arquivos csv','explique a diferença entre malha e textura','ensine a escrever um código de conversão de imagem','o que significa extrair texto de uma fotografia','qual a história do personagem da oficina','onde encontro um tutorial de shaders','qual é o preço de um pacote de efeitos sonoros','qual a utilidade dos metadados de vídeo','o que é uma cópia binária de arquivo','publique o relatório da inspeção no site','envie a imagem do corredor por email','execute o script do elevador no computador','apague as cópias dos sons da oficina','altere os vértices da malha do elevador','crie um novo mapa da fábrica','instale o programa que abre arquivos glb','não extraia as letras do aviso','não converta o documento da fábrica','não liste os modelos do galpão','converta a fotografia para png ou webp','extraia o texto somente se eu aprovar','analise o modelo e altere seus materiais','liste os arquivos e apague os maiores','compare os hashes e envie os arquivos duplicados','detecte cortes no vídeo mas não modifique a gravação']
};
const fresh={
 convert:['mude a fotografia do jardim para jpeg','salve o relatório da manutenção em docx','exporte o modelo da cancela como glb'],
 text:['extraia a escrita do rótulo fotografado','recupere os caracteres da página digitalizada','leia as palavras do letreiro na captura'],
 audit:['procure imports ausentes no script da cancela','verifique ciclos de dependência nos módulos do painel','investigue alocações no loop da simulação'],
 duplicates:['localize sons com conteúdo idêntico no arquivo compactado','encontre arquivos de imagem com o mesmo hash','compare bytes dos modelos para descobrir cópias'],
 inventory:['liste os recursos mais pesados da manutenção','catalogue as texturas e sons do pacote','mostre a distribuição dos arquivos por tamanho'],
 analyze:['conte os triângulos da malha da cancela','calcule a média da coluna de duração','verifique os canais da gravação do jardim'],
 scenes:['identifique mudanças de cena no vídeo da manutenção','localize transições entre as tomadas do documentário','compare os frames para detectar cortes no filme'],
 unknown:['qual o valor comercial do arquivo da cancela','o que é um codec de áudio','como funciona a compressão de imagens','quem fez os modelos do jardim','onde comprar uma licença para editar arquivos pdf','envie o relatório da manutenção para o cliente','execute a aplicação da cancela','remova as texturas duplicadas do arquivo','não analise a gravação do jardim','converta o relatório para pdf ou txt','extraia a escrita e modifique o documento','inventarie os recursos e apague os maiores']
};
const flatten=o=>Object.freeze(Object.entries(o).flatMap(([label,rows])=>rows.map(text=>Object.freeze({text,label}))));
export const BALANCED_TRAIN=flatten(additions);
export const BALANCED_EVALUATION=flatten(fresh);
