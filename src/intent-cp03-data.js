// Contrast action verbs with file nouns shared by several supported tasks.
const groups={
 unknown:[
  'remova as cópias antigas da pasta de downloads','descarte fotos idênticas do álbum',
  'apague todos os backups iguais','exclua as duplicatas que encontrou no pacote',
  'rode o script de inicialização','execute a rotina de testes do aplicativo',
  'inicie o programa que está no zip','execute esse módulo javascript agora',
  'publique a imagem convertida','envie meu documento ao servidor',
  'instale os pacotes do projeto local','modifique os arquivos de código',
  'crie um desenho para o menu','gere uma animação de corrida',
  'produza uma imagem de montanha','crie uma malha para o cenário',
  'ensine a escrever um programa de edição','explique o algoritmo de detecção de erros',
  'quanto custa o editor de documentos','quem fez o modelo do personagem',
  'não quero uma cópia em webp','não procure falhas nos meus scripts',
  'exporte em wav ou mp3','transforme a tabela em csv ou xlsx'
 ],
 analyze:['calcule a média dos valores na tabela','extraia as dimensões do vídeo em pixels'],
 audit:['localize defeitos no código da interface','verifique problemas lógicos no javascript'],
 duplicates:['ache arquivos de conteúdo idêntico','indique as cópias repetidas na pasta'],
 convert:['transforme a foto do evento em jpeg','exporte a ilustração como png']
};
export const CONTRAST=Object.freeze(Object.entries(groups).flatMap(([label,texts])=>
 texts.map(text=>Object.freeze({text,label}))));
