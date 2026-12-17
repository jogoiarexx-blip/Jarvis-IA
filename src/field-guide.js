// Public guidance, paraphrased. Never derive emergency procedures from game mechanics.
const sources={
 umidade:'https://www.rei.com/learn/expert-advice/how-to-prevent-condensation-in-a-tent.html',
 reparo:'https://www.rei.com/learn/expert-advice/tent-repair-how-to.html',
 alimentos:'https://www.nps.gov/articles/camp-safety-during-your-stay.htm',
 lona:'https://www.scouts.org.uk/activities/survival-shelters/',
 socorro:'https://www.cbmerj.rj.gov.br/corpo-de-bombeiros-rj-alerta-sobre-os-riscos-de-atividades-em-trilhas-e-montanhas/',
 busca:'https://www.nps.gov/articles/gtgemergencyplan.htm',
 kit:'https://www.nps.gov/articles/10essentials.htm',
 campo:'https://www.nps.gov/subjects/camping/finding-and-setting-up-a-campsite.htm',
 montagem:'https://www.rei.com/learn/expert-advice/tent-set-up.html',
 chuva:'https://www.nps.gov/seki/planyourvisit/camping-safety.htm',
 rio:'https://www.defesacivil.pr.gov.br/Pagina/Enxurrada',
 agua:'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/e/enchentes/cuidados-com-a-agua',
 quimica:'https://www.cdc.gov/water-emergency/about/',
 fogo:'https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center/Portable-Heaters--Camping-Equipment'
};
const guides=[
 ['Resgate',/\b(perdid[oa]s?|me perdi|desorientad[oa]|resgate|socorro|sinalizar|sem sinal)\b/,
 'No Brasil, ligue 193 se estiver em risco. Pare em lugar seguro, mantenha o grupo junto e informe localização, último ponto conhecido, roupa, feridos e bateria. Evite andar sem rumo. Se o local apresentar perigo imediato, saia da zona de risco e avise sobre a mudança.',
 'Abra o mapa do celular e procure as coordenadas da posição atual. Diferencie o último ponto confirmado de um palpite. Se já pediu resgate, mantenha o telefone disponível e sinalize com apito ou lanterna quando ouvir buscas.', ['socorro','busca']],
 ['Enxurrada',/\b(enxurrada|enchente|alagamento|cabeca d.agua|rio subindo|correnteza|atravessar o rio)\b/,
 'Afaste-se da margem e procure uma área mais alta por um caminho seco. Não atravesse água em movimento a pé ou de carro. Em risco no Brasil, acione os bombeiros pelo 193.',
 'A água pode esconder buracos e erosão. Não volte para pegar equipamento. Antes de acampar, identifique uma saída para terreno alto sem depender de cruzar um córrego.', ['rio','socorro']],
 ['Tempestade',/\b(raios?|trovao|trovoes|temporal|tempestade|trovejando)\b/,
 'Ao ouvir trovão, procure um edifício fechado adequado ou veículo fechado de teto rígido. Barraca, lona e árvore isolada não protegem dos raios.',
 'Espere pelo menos 30 minutos após o último trovão antes de voltar ao acampamento. Planeje a saída antes da chuva e interrompa a montagem se houver trovoada.', ['chuva']],
 ['Combustão',/\b(fogo|fogueira|fogareiro|braseiro|aquecedor|carvao|cozinhar)\b/,
 'Nunca use fogareiro, brasa ou aquecedor a combustível dentro da barraca. Mesmo com uma abertura, há risco de intoxicação por monóxido de carbono.',
 'Planeje refeições que possam ser consumidas sem aquecimento. Confira restrições locais. Se houver suspeita de intoxicação, saia para o ar livre e acione o serviço de emergência.', ['fogo']],
 ['Água',/\b(agua|potavel|hidrata\w+|sede|purificar|ferver|filtrar)\b/,
 'Prefira água potável de origem conhecida. Se suspeitar de combustível ou produtos químicos, use outra fonte. A fervura não elimina esse risco. Para risco microbiológico, o Ministério da Saúde orienta filtrar ou coar e manter a fervura por 5 minutos depois que começar a ferver. Deixe esfriar em recipiente limpo e tampado.',
 'Separe os recipientes de água bruta e tratada. Não mergulhe copos ou mãos no reservatório limpo. Coar remove partículas, mas não torna a água segura sozinho. Água transparente também pode conter microrganismos.', ['agua','quimica']],
 ['Condensação',/\b(condensacao|goticulas|gotas por dentro|molhad[ao] por dentro|umidade|ventilacao|suando|amanheceu molhad[ao])\b/,
 'Gotículas espalhadas na face interna do sobreteto podem ser condensação. Uma goteira localizada junto de costura ou rasgo pede inspeção. Observe o ponto de entrada antes de aplicar remendos.',
 'Abra as saídas de ventilação opostas, mantendo a proteção contra chuva. Afaste o sobreteto do tecido interno e retire roupas molhadas da área de dormir. Em tempo seguro, seque os tecidos e confira se a água volta sempre pelo mesmo ponto.', ['umidade','montagem']],
 ['Fixação e vento',/\b(estacas?|tirantes?|ancoragem|fixacao|fixar|prender|tensionar|rajadas?|vento|ventando|ventania)\b/,
 'Confira no manual quais pontos são estruturais. Prenda os tirantes nesses reforços alinhados às varetas. Alças baixas do sobreteto podem servir apenas para ventilação. Se as estacas cedem ou a estrutura se deforma, interrompa a montagem e procure local seguro.',
 'Teste a montagem em tempo calmo. Ajuste lados opostos aos poucos e verifique se cada estaca continua firme. Deixe os tirantes visíveis e fora da passagem. Depois de chuva, confira se o tecido cedeu. Em trovoada, procure abrigo adequado imediatamente.', ['montagem','chuva']],
 ['Reparo de tecido',/\b(rasgo|rasgou|rasgad[ao]|remendo|remendar|furou|furo|furad[ao]|tela rompida|mosquiteiro)\b/,
 'Identifique se o dano está na tela ou no tecido impermeável. Em local protegido, limpe e seque a peça, estenda a região em superfície plana e use remendo compatível com o material. Se houve dano em ponto de carga, suspenda o uso até avaliação.',
 'Para tela, centralize um remendo próprio sobre a abertura. Para tecido, arredonde os cantos do adesivo, cubra uma margem de tecido íntegro e pressione sem vincos. Siga o tempo de cura do fabricante e teste em casa antes da próxima viagem.', ['reparo']],
 ['Vareta danificada',/\b(varetas?|hastes?|manga de reparo)\b/,
 'Se uma vareta quebrou, retire a tensão da estrutura em local seguro. Cuidado com pontas e farpas. Uma luva de reparo do diâmetro correto permite estabilizar provisoriamente um trecho alinhado.',
 'Com a peça descarregada, centralize a luva sobre a quebra e fixe as duas extremidades com fita apropriada. Se não encaixar sem esforço ou se a peça estiver estilhaçada, interrompa o reparo. Substitua o trecho antes do próximo uso.', ['reparo']],
 ['Comida e resíduos',/\b(comidas?|alimentos?|lixo|residuos|restos de comida|animais silvestres)\b/,
 'Verifique as regras de armazenamento da área. Separe cozinha e dormitório. Guarde comida, lixo e produtos com cheiro fora da barraca, em local autorizado e protegido contra animais.',
 'Se houver armário de segurança obrigatório, use-o. Recolha migalhas e embalagens após cada refeição. Não alimente animais nem deixe sobras no acampamento.', ['alimentos','campo']],
 ['Cobertura de lona',/\b(lona|toldo|tarp)\b/,
 'Para treinar em local permitido e com tempo estável, use uma lona com pontos reforçados, cordins, estacas e apoios próprios. Escolha terreno drenado fora de baixadas e longe de galhos instáveis. Estenda o centro sobre uma linha firme entre os apoios. Abra as laterais em duas inclinações e prenda cantos opostos alternadamente. Deixe a saída livre.',
 'Tensione as laterais até a chuva poder escorrer sem formar bolsas. Marque cordas para evitar tropeços. Teste a drenagem com pouca água antes de usar. Não pendure peso na cobertura nem use chama embaixo. Lona não protege de raios.', ['lona','campo','chuva']],
 ['Abrigo temporário',/\b(abrigos?|refugio|tendas?|barracas?|lona|construcao|construir|montagem|cabana|chuva|chover|chovendo|acampamento|acampar|vento|teto|isolamento|estacas)\b/,
 'Escolha área autorizada, firme, drenada e acima de caminhos de enxurrada. Examine galhos e árvores instáveis. Teste a montagem de dia. Para uma barraca, confira peças, estenda o piso, monte as varetas conforme o manual e prenda a cobertura nos pontos previstos. Preserve a ventilação e a saída.',
 'Ajuste os tirantes aos poucos, alternando lados. Mantenha o sobreteto afastado do tecido interno para evitar transferência de umidade. A base impermeável deve ficar dentro do contorno do piso para não captar chuva. Revise a tensão depois que molhar. Barracas não protegem de raios.', ['campo','montagem','chuva']],
 ['Orientação',/\b(bussola|mapa|navegacao|orientacao|rota|gps|norte|caminho)\b/,
 'Antes de sair, marque no mapa a entrada, as bifurcações, referências visíveis e pontos de retorno. Baixe o mapa offline e leve mapa físico e bússola. Treine em percurso conhecido.',
 'Em cada bifurcação, compare o relevo e a direção da trilha com o mapa. Observe também o aspecto da volta. Se as referências não coincidirem, pare, evite atalhos e peça ajuda se estiver perdido.', ['kit','busca']],
 ['Preparação',/\b(mochila|kit|equipamento|preparacao|frio|suprimentos)\b/,
 'Compartilhe o percurso e a hora de retorno com alguém. Confira clima e regras do local. Leve navegação, lanterna, proteção solar, roupa extra seca, primeiros socorros, ferramentas de reparo, comida de reserva, água e abrigo de emergência.',
 'Faça um ensaio antes da viagem. Abra o mapa sem internet, confira pilhas e luz, monte o abrigo e guarde roupas em saco impermeável. Combine com seu contato quando pedir socorro caso o grupo não retorne.', ['kit','busca']]
];
const marker='Campo · ';
export function fieldGuide(q,turns){
 const prev=turns.at(-1)?.topic||'';
 const context=prev.startsWith(marker);
 const linked=/^(passo a passo|proxim[oa]|detalhes|e |agora |mais |como |explique|detalhe|continua|continue|por que|me (?:da|de)|isso|qual |pode )/.test(q);
 const urgent=/\b(me perdi|estou perdid[oa]|to perdid[oa]|rio subindo|enxurrada)\b/.test(q);
 if(!urgent&&/^(?:tema |fase |crie um site|site |slogan:|cor |cen[a]rio )/.test(q))return null;
 const real=/\b(vida real|na pratica no mato|fora do jogo|sobrevivencia real)\b/.test(q);
 if(!real&&!urgent&&/\b(jogos?|games?|gdd|rpg|minecraft|codigo|javascript|python|programacao|site|simulador|estudio)\b/.test(q))return null;
 if(!urgent&&!real&&/\b(tema|imagens?|animacao|cenarios?|portfolio|musica|historia ficticia)\b/.test(q))return null;
 const field=/\b(sobrevivencias?|bushcraft|selva|mata|mato|floresta|trilhas?|acampar|acampamento|camping|barracas?|tendas?|refugio|abrigos?|lona|tarp|agua potavel|fogareiro|bussola|enxurrada|enchente)\b/.test(q);
 if(!field&&!urgent&&!context&&!(real&&guides.some(g=>g[1].test(q))))return null;
 let hits=guides.filter(g=>g[1].test(q));
 const hazards=hits.filter(g=>['Enxurrada','Tempestade','Resgate','Combustão'].includes(g[0]));
 if(hazards.length)hits=hazards;
 const repair=hits.find(g=>['Condensação','Fixação e vento','Reparo de tecido','Vareta danificada'].includes(g[0]));
 if(repair)hits=hits.filter(g=>!['Abrigo temporário','Cobertura de lona'].includes(g[0]));
 if(hits.some(g=>g[0]==='Cobertura de lona')&&!q.includes('barraca'))hits=hits.filter(g=>g[0]!=='Abrigo temporário');
 let more=context&&linked&&!hits.length&&/\b(proxim[oa]|isso|disso|detalhes|melhor|mais|continua|continue|exemplo|passo a passo|faco|assim)\b/.test(q);
 if(more)hits=guides.filter(g=>prev.slice(marker.length).split(', ').includes(g[0]));
 if(more&&hits.length&&/^(?:continua|continue|proxim[oa]|mais detalhes)$/.test(q)&&hits.every(g=>turns.at(-1).answer.includes(g[3]))){
  const path=['Abrigo temporário','Cobertura de lona','Fixação e vento','Condensação','Reparo de tecido','Vareta danificada','Comida e resíduos','Água','Orientação','Preparação'];
  const i=path.indexOf(hits[0][0]);
  if(i>=0&&i+1<path.length){
   hits=[guides.find(g=>g[0]===path[i+1])];
   more=false;
  }else return {topic:prev,text:'Chegamos ao fim deste trecho do guia. Que condição do local ou equipamento você quer avaliar?'};
 }
 if(!hits.length){
  if(!field||(!/sobrevivencia|trilha|camping|mato|selva/.test(q)&&!context))return null;
  return {topic:marker+'Preparação',text:guides.at(-1)[2]+'\n\nPosso aprofundar montagem de abrigo temporário, água potável, orientação, mochila, tempestades ou resgate. Onde você pretende ir e que equipamento tem?\n'+sources.kit};
 }
 if(context&&!field&&!linked&&!urgent&&!hazards.length&&!repair&&q.split(' ').length>4)return null;
 const selected=hits.slice(0,4);
 const text=selected.map(([name,,intro,detail])=>name+' — '+(more&&!['Enxurrada','Tempestade','Resgate','Combustão','Água'].includes(name)?detail:intro+(more||/passo a passo|detalh|tecnicas|como (?:eu )?(?:conserto|consertar|reparar|remendar|fixar)/.test(q)?' '+detail:''))).join('\n\n');
 const refs=[...new Set(selected.flatMap(g=>g[4]))].map(k=>sources[k]);
 return {topic:marker+selected.map(g=>g[0]).join(', '),text:text+'\n\nReferências\n'+refs.join('\n')};
}
