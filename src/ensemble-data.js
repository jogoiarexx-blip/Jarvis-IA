// Fresh authored regression set; not an independent user corpus.
const rows={
 convert:['exporte a planta da estação em pdf','passe a fotografia da praça para webp','converta a tabela da despensa para csv'],
 text:['leia as palavras da fotografia do recibo','extraia a escrita visível no bilhete escaneado','reconheça os caracteres da placa da estação'],
 audit:['encontre imports quebrados no script da estação','revise os erros do código de movimentação','audite as dependências javascript da ponte móvel'],
 duplicates:['encontre cópias idênticas dos modelos da feira','localize arquivos de som repetidos no pacote da estação','compare os hashes das imagens para detectar duplicatas'],
 inventory:['liste os maiores arquivos do pacote da feira','catalogue os recursos do zip da estação','classifique os assets do jardim por tamanho'],
 analyze:['mostre quantos vértices existem na malha do vagão','inspecione os canais da gravação da feira','calcule a média da coluna de temperatura da tabela'],
 scenes:['detecte as mudanças de cena da filmagem da feira','identifique os cortes no vídeo da estação','compare os quadros do trailer para achar transições'],
 unknown:['qual o preço da licença comercial do modelo de trem','quem escreveu o código da estação','qual a história do personagem do vagão','me ensine a programar um conversor pdf','onde comprar os sons da feira','publique o script da estação na main','execute o arquivo javascript do vagão','exclua as imagens duplicadas da estação','não leia a escrita da fotografia do recibo','converta a tabela para csv ou xlsx','analise a malha e mude suas cores','liste os assets e envie para meu amigo']
};
export const ENSEMBLE_EVALUATION=Object.freeze(Object.entries(rows).flatMap(([label,items])=>items.map(text=>Object.freeze({text,label}))));
