// Curated starter corpus of stable elementary facts, authored locally.
// Values are not fetched live. No assertion about current people, prices or events.
export const COUNTRIES=Object.freeze([
 ['Brasil','Brasília','América do Sul'],['Portugal','Lisboa','Europa'],['Argentina','Buenos Aires','América do Sul'],['Chile','Santiago','América do Sul'],['Uruguai','Montevidéu','América do Sul'],['Paraguai','Assunção','América do Sul'],['França','Paris','Europa'],['Alemanha','Berlim','Europa'],['Itália','Roma','Europa'],['Espanha','Madri','Europa'],['Japão','Tóquio','Ásia'],['China','Pequim','Ásia'],['Canadá','Ottawa','América do Norte'],['Estados Unidos','Washington, D.C.','América do Norte'],['México','Cidade do México','América do Norte'],['Austrália','Camberra','Oceania']
].map(([name,capital,continent])=>Object.freeze({name,capital,continent})));
export const PLANETS=Object.freeze(['Mercúrio','Vênus','Terra','Marte','Júpiter','Saturno','Urano','Netuno']);
export const CONCEPTS=Object.freeze([
 ['água',['agua'],'A água é uma substância formada por moléculas de dois átomos de hidrogênio e um de oxigênio (H₂O).','É essencial à vida conhecida e pode existir nos estados sólido, líquido e gasoso.'],
 ['fotossíntese',['fotossintese'],'A fotossíntese é o processo pelo qual plantas, algas e alguns microrganismos usam energia da luz para produzir matéria orgânica.','Na fotossíntese das plantas, água e dióxido de carbono participam do processo, que libera oxigênio.'],
 ['gravidade',['gravidade'],'A gravidade é a interação que atrai corpos com massa; na relatividade geral é descrita pela curvatura do espaço-tempo.','Ela explica a queda dos objetos e contribui para manter planetas em órbita.'],
 ['internet',['internet'],'A internet é uma rede mundial de redes de computadores interligadas por protocolos de comunicação.','A Web é um serviço que funciona sobre a internet, assim como o correio eletrônico.'],
 ['eletricidade',['eletricidade'],'Eletricidade envolve a presença e o movimento de cargas elétricas.','Uma corrente elétrica é o fluxo de cargas; a tensão representa diferença de potencial elétrico.'],
 ['evaporação',['evaporacao'],'Evaporação é a passagem de um líquido para o estado gasoso pela sua superfície.','Pode ocorrer abaixo da temperatura de ebulição.'],
 ['inteligência artificial',['inteligencia artificial','ia'],'Inteligência artificial é a área da computação que desenvolve sistemas capazes de realizar tarefas como reconhecer padrões, prever resultados e resolver problemas.','Nem toda IA é generativa: classificadores e sistemas de regras também podem ser usados em IA.'],
 ['computador',['computador'],'Um computador é um dispositivo que recebe, processa, armazena e fornece informações por meio de instruções.','Seus componentes incluem processador, memória e dispositivos de entrada e saída.'],
 ['sistema solar',['sistema solar'],'O Sistema Solar é formado pelo Sol e pelos corpos que orbitam ao seu redor, incluindo oito planetas.','Também contém planetas anões, asteroides, cometas e satélites naturais.'],
 ['Sol',['sol'],'O Sol é a estrela central do Sistema Solar.','Sua energia é produzida principalmente pela fusão nuclear no núcleo.']
].map(([name,aliases,definition,detail])=>Object.freeze({name,aliases:Object.freeze(aliases),definition,detail})));
