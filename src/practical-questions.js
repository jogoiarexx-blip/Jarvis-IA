// Input is normalized and checked by the lesson routers. Match whole questions
// so a second task or a competing language cannot silently change the topic.
// Only the closed read-only patterns below accept “sem” or “ou”.
function normalizeQuestion(s) {
 return s.replace(/^(?:oi|ola)[, ]+/, '').replace(/[, ]+por favor$/, '')
  .replace(/\b(?:pra|pro)\b/g,'para').replace(/\.(exe|jar)\b/g,'$1')
  .replace(/^(?:como (?:eu )?(?:faco para |posso |consigo )?|da para |consigo |posso |tem como |quero saber como )/, 'como ');
}

export function javaProblem(input) {
 const s=normalizeQuestion(input);
 if(/^((?:no |com o )?jpackage[, ]+)?(?:qual (?:e )?a diferenca entre |quando (?:usar|escolher) |comparar )?(?:app-image (?:e|ou|vs) exe|exe (?:e|ou|vs) app-image)(?: (?:no|do|com o) jpackage)?$/.test(s) && s.includes('jpackage')){
  return 'No Windows, --type app-image cria uma pasta com o inicializador .exe e o runtime. Distribua a pasta inteira. Use --type exe para criar um instalador que configura o aplicativo no computador do jogador.';
 }
 const plan=s.match(/^como (?:transformar|converter|exportar|gerar|criar|compilar|empacotar) (.+)$/);
 if(!plan)return null;
 const parts=plan[1].replace(/\b(?:meu|o|um|do|de|em|para|com)\b/g,' ').replace(/ +/g,' ').trim();
 if(!/^(?:(?:(?:jogo|projeto|programa|aplicativo|app) )?(?:java|jar)(?: jpackage)? (?:exe|executavel|windows|instalador)|(?:exe|executavel|instalador) (?:(?:jogo|projeto|programa|aplicativo|app) )?(?:java|jar))(?: windows)?(?: jpackage)?$/.test(parts))return null;
 return 'No Windows, compile o projeto Java e coloque o JAR e suas dependências em dist. Com o JDK 21, teste primeiro a pasta gerada por jpackage --type app-image. Para criar um instalador, use --type exe com WiX compatível instalado. Nos exemplos, troque game.jar pelo nome do seu arquivo e configure a classe principal no manifesto ou com --main-class.';
}

export function rustProblem(input) {
 const s=normalizeQuestion(input).replace(/^(?:em|no) rust[, ]+(.+)$/, '$1 em rust');
 const match=s.match(/^como (.+) (?:em|no) rust$/);
 if(!match)return null;
 const task=match[1].replace(/\b(?:uma|minha|a|o) /g,'');
 const avoidMove=/^(?:(?:evito|evitar) (?:mover|move de|transferir propriedade de)|emprestar) string$/;
 const byReference=/^(?:usar|passar|ler) string (?:para funcao )?sem (?:mover|perder propriedade|transferir propriedade|fazer move)$/;
 if(!avoidMove.test(task)&&!byReference.test(task))return null;
 return 'Para ler a String sem mover o valor, receba &str e passe &nome. A variável original continua disponível depois da chamada.\n\nfn mostrar(texto: &str) { println!("{}", texto); }\nfn main() {\n    let nome = String::from("Lua");\n    mostrar(&nome);\n    println!("{}", nome);\n}';
}
