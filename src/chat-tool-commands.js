// Classificação pura: não abre painéis nem executa ações.
export function classifyChatToolCommand(input){
 if(typeof input!=='string')return null;
 if(/^\s*(?:jarvis[, ]+)?(?:criar jogo em java|criar jogo java|gerar jogo em java|gerar jogo java|criador de jogos java)[.!?\s]*$/i.test(input))return 'java';
 if(/^\s*(?:jarvis[, ]+)?(?:empacotar jogo web|exportar jogo web em exe|criar exe de jogo web|transformar jogo web em exe)[.!?\s]*$/i.test(input))return 'web-desktop';
 if(/^\s*(?:jarvis[, ]+)?(?:criar jogo em c\+\+|gerar jogo em c\+\+|criar jogo nativo|gerar jogo nativo)[.!?\s]*$/i.test(input))return 'native';
 if(/^\s*(?:jarvis[, ]+)?(?:build engine|planejar desenvolvimento|criar jogo pelo gdd|desenvolver jogo pelo gdd)[.!?\s]*$/i.test(input))return 'development';
 if(/^\s*(?:jarvis[, ]+)?(?:planejar programa[cç][aã]o|analisar pedido de programa[cç][aã]o)(?:\s*:|[.!?\s]*$)/i.test(input))return 'programming';
 if(/^\s*(?:jarvis[, ]+)?(?:criar jogo modular|gerar jogo modular|gerador modular)[.!?\s]*$/i.test(input))return 'modular';
 if(/^\s*(?:jarvis[, ]+)?(?:autocorre[cç][aã]o supervisionada|laborat[oó]rio de corre[cç][aã]o|validar corre[cç][aã]o)[.!?\s]*$/i.test(input))return 'repair';
 if(/^\s*(?:jarvis[, ]+)?(?:criar jogo em (?:rust|c#|python)|gerar jogo em (?:rust|c#|python)|gerador multilinguagem)[.!?\s]*$/i.test(input))return 'poly';
 return null;
}
