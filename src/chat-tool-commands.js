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
 if(/^\s*(?:jarvis[, ]+)?(?:aprendizado adaptativo|treinar com corre[cç][oõ]es)[.!?\s]*$/i.test(input))return 'adaptive';
 if(/^\s*(?:jarvis[, ]+)?(?:analisar arquivos em conjunto|an[aá]lise multimodal)[.!?\s]*$/i.test(input))return 'multifile';
 if(/^\s*(?:jarvis[, ]+)?(?:diagnosticar recomp|emula[cç][aã]o)(?:\s*:\s*(.{1,500}))?\s*$/i.test(input))return 'emulation';
 if(/^\s*(?:jarvis[, ]+)?(?:preparar tarefa open\s*bot|integrar open\s*bot|enviar tarefa ao bot)[.!?\s]*$/i.test(input))return 'openbot';
 if(/^\s*(?:jarvis[, ]+)?(?:criar campanha|gerar campanha|gerar mapas e miss[oõ]es)[.!?\s]*$/i.test(input))return 'campaign';
 if(/^\s*(?:jarvis[, ]+)?(?:criar mundo 3d|gerar mundo 3d|criar prot[oó]tipo 3d)[.!?\s]*$/i.test(input))return 'world3d';
 if(/^\s*(?:jarvis[, ]+)?(?:criar arena 2d|gerar arena 2d)[.!?\s]*$/i.test(input))return 'arena2d';
 if(/^\s*(?:jarvis[, ]+)?(?:interpretar gdd|analisar gdd)[.!?\s]*$/i.test(input))return 'gdd';
 if(/^\s*(?:jarvis[, ]+)?testar c[oó]digo isolado[.!?\s]*$/i.test(input))return 'isolated';
 if(/^\s*(?:jarvis[, ]+)?corrigir m[uú]ltiplos arquivos[.!?\s]*$/i.test(input))return 'correction';
 if(/^\s*(?:jarvis[, ]+)?(?:gerar componente|criar componente)[.!?\s]*$/i.test(input))return 'component';
 if(/^\s*(?:jarvis[, ]+)?(?:analisar arquitetura|mapear arquitetura)[.!?\s]*$/i.test(input))return 'architecture';
 if(/^\s*(?:jarvis[, ]+)?(?:analisar ast|an[aá]lise sint[aá]tica)[.!?\s]*$/i.test(input))return 'ast';
 return null;
}
