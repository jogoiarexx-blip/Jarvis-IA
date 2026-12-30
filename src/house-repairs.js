// Start with observations and reversible checks. Never size a structure or walk
// the user through live electrical work or a gas repair.
export function hazard(q){
 if(/\b(?:jogo|codigo|simulador|ficcao|personagem)\b/.test(q))return null;
 let text;
 if(/\b(?:cheiro de gas|gas vazando|vazamento de gas|botijao vazando|vaza gas|vazando gas)\b/.test(q))
  text='Saia do local com as outras pessoas. Não acenda chamas, não toque em interruptores nem use telefone dentro do ambiente. Já em local seguro, chame os Bombeiros pelo 193 no Brasil. Não tente reparar nem testar o vazamento.';
 else if(/\b(?:rachaduras?|trincas?|desabamento|cedendo|estalos na laje|parede inclinada|teto caindo)\b/.test(q)&&/\b(?:casa|chao|terreno|parede|teto|pilar|viga|laje|muro|estrutura|desabamento)\b/.test(q))
  text='Se houver estalos, deformação ou abertura crescente, saia do imóvel e afaste as pessoas. De um lugar seguro, chame a Defesa Civil (199) ou os Bombeiros (193) no Brasil. Não cubra a abertura nem tente escorar a estrutura por conta própria. Peça uma inspeção presencial.';
 else if(/\b(?:tomada|fiacao|disjuntor|quadro eletrico|choque eletrico|chuveiro eletrico|torneira eletrica|resistencia (?:de|do) chuveiro|fio desencapado|curto circuito|rede eletrica)\b/.test(q)&&!/tomada de decis/.test(q))
  text='Pare de usar o circuito. Não toque em fios, partes molhadas ou pessoas ainda em contato com a eletricidade. Não religue o disjuntor repetidamente. Afaste-se e chame um eletricista habilitado. Se houver fumaça, faíscas ou vítima, ligue 193 no Brasil de um lugar seguro.';
 else if(/\b(?:dimensionar|calcular|fazer|construir|derrubar|remover|quebrar|dimensionamento|tamanho|espessura|profundidade|ferro|ferragem)\b/.test(q)&&/\b(?:laje|pilar|fundacao|sapata|viga|parede estrutural|muro de arrimo|alicerce)\b/.test(q))
  text='Não é seguro definir medidas, armaduras ou demolição só pelo chat. Peça avaliação de um engenheiro habilitado antes de intervir. Reúna planta existente, medidas, uso pretendido, fotos e informações sobre o solo para a visita.';
 return text?{topic:'Segurança em casa',text}:null;
}
const cases=[
 ['Torneira',/\btorneiras?\b/,'Se for uma torneira comum de água fria, seque a área e veja se a água sai pelo bico fechado, pela base ou por baixo da pia. Antes de desmontar qualquer peça, feche o registro e abra a torneira para aliviar a pressão.','Onde aparece a primeira gota? Diga “no bico”, “na base” ou “embaixo da pia”.'],
 ['Pia entupida',/\b(?:pia|ralo|tanque)\b.*(?:entupid|nao desce|escoando devagar)|(?:desentupir|desentupo|desentupa|entupiu).*\b(?:pia|ralo|tanque)\b/,'Se já usou um produto químico, não mexa no ralo, não use desentupidor e não misture produtos. Chame um encanador e informe o produto. Caso contrário, use luvas, retire só os resíduos visíveis da grade e teste o escoamento com pouca água.','Se apenas a pia estiver lenta e não houver produto no ralo, tente um desentupidor de borracha com água cobrindo a borda. Se outros ralos também voltarem ou houver esgoto, pare e chame um profissional.'],
 ['Descarga',/\b(?:descarga|caixa acoplada|vaso sanitario)\b/,'Se a água corre sem parar para o vaso, veja se o botão volta à posição normal. Feche o registro de alimentação para evitar desperdício.','Em caixa acoplada, água pelo extravasor sugere problema na boia. Se o nível estiver abaixo dele e a água continuar passando, peça a verificação da vedação de saída.'],
 ['Vazamento na pia',/\b(?:sifao|cano|pia|registro|mangueira)\b.*(?:vaza|ping|gota|furo|furad)|(?:vazamento|pingando).*\b(?:pia|cano|registro|sifao)\b/,'Feche o registro se for seguro, mantenha a água longe de instalações elétricas e coloque uma bacia sob o ponto. Seque a área para localizar a origem.','Se só pinga ao escoar, verifique visualmente o alinhamento e a junta do sifão. Se vaza mesmo sem uso, mantenha o registro fechado e chame um encanador.'],
 ['Umidade na parede',/\b(?:infiltracao|goteira|mofo|parede umida|parede mofada|umidade na parede|telhado vazando)\b/,'Anote quando a mancha aumenta. Após chuva, investigue a vedação externa com um profissional. Perto de banheiro ou cozinha mesmo sem chuva, peça uma verificação da tubulação.','Não cubra a umidade com tinta. Mantenha distância de instalações elétricas, não suba no telhado e só refaça o acabamento depois de resolver a origem e secar a área.'],
 ['Porta',/\b(?:porta|dobradica)\b/,'Abra devagar e observe onde a porta toca o batente. Veja se há parafusos frouxos ou madeira inchada por umidade.','Com a folha apoiada, aperte com chave manual apenas os parafusos frouxos e teste de novo. Para rangido, use lubrificante indicado para dobradiças e limpe o excesso. Não desbaste a madeira antes de identificar a causa.'],
 ['Gaveta',/\b(?:gaveta|corredica)\b/,'Esvazie a gaveta, verifique se algum objeto bloqueia o trilho e retire a poeira com um pano seco.','Confira se os dois trilhos estão paralelos. Ajuste apenas parafusos soltos e teste a gaveta vazia. Se o trilho estiver torto, meça a peça antes de comprar outra.'],
 ['Pintura',/\b(?:pintura|tinta descascando|pintar|pinto a parede|parede descascando)\b/,'A superfície precisa estar firme, seca e limpa. Resolva infiltrações primeiro. Proteja o piso, ventile o ambiente e teste a compatibilidade do produto em uma área pequena.','Siga o rótulo para preparação e intervalo entre demãos. Não lixe revestimento antigo de composição desconhecida. Posso estimar litros se você informar a área, as demãos e o rendimento.'],
 ['Geladeira',/\b(?:geladeira|refrigerador|freezer)\b/,'Verifique a regulagem conforme o manual, se as saídas de ar estão livres e se algo impede a porta de fechar.','Feche uma folha de papel na porta e puxe de leve. Se sair sem resistência em apenas um trecho, confira limpeza e encaixe da borracha. Se continuar sem gelar, procure assistência. Não abra o circuito de refrigeração.'],
 ['Lavadora',/\b(?:maquina de lavar|lavadora)\b/,'Anote o código no visor e o momento da falha. Com a máquina parada e desligada, observe por fora se há mangueira dobrada, registro fechado ou carga concentrada em um lado.','Redistribua as roupas e consulte o limite no manual. Havendo vazamento ou cheiro de queimado, mantenha distância da água e procure assistência. Não abra o painel.'],
 ['Internet',/\b(?:wi[ -]?fi|roteador|internet caindo|internet (?:esta |ta |muito )*lenta|sem internet)\b/,'Compare dois aparelhos perto do roteador. Se só um falhar, desligue e ligue o Wi-Fi nele. Se todos falharem, verifique os indicadores do modem e se a operadora informou uma interrupção.','Compare perto e longe. Se só piorar longe, tente uma posição central e livre de obstáculos. Evite o botão Reset, que pode apagar configurações.'],
 ['Computador lento',/\b(?:pc|computador|notebook)\b.*(?:lent|trava|demora)/,'Salve os arquivos, reinicie e compare o tempo de abertura de um único aplicativo. No Windows, use Ctrl + Shift + Esc para observar CPU, memória e disco.','Confira o espaço livre e os programas de inicialização que você conhece. Diga qual recurso fica perto de 100% e em que momento, sem enviar dados pessoais.']
];
export function repairChat(q,last){
 if(/\b(?:jogo|codigo|personagem|html|minecraft|api|porta \d+|porta usb|porta de rede|porta logica|acesso a internet|acessar a internet)\b/.test(q))return null;
 const failed=/^(?:(?:eu )?ja (?:fiz|tentei|testei|reiniciei)(?: isso| tudo| o pc)?(?:[, ]+(?:e |mas )?)?)?(?:nao (?:funcionou|resolveu|adiantou|melhorou|deu certo)|(?:ainda (?:esta|ta)|continua|segue) (?:muito )?(?:lento|lenta|ruim|igual|travando|caindo|assim))$/.test(q);
 if(last?.topic==='Conserto · Computador lento'){
  const give=text=>({topic:last.topic,text});
  if(failed){
   if(/memoria|ram|cpu|processador|disco/.test(last.q))return give('O consumo continua alto mesmo depois de fechar os aplicativos? Compare o uso logo após reiniciar com o uso ao abrir um único programa. A lentidão afeta tudo ou só um programa?');
   return give('Vamos isolar a causa. A lentidão afeta tudo ou só um programa? Se puder, durante a lentidão anote o uso de CPU, memória e disco. Diga, por exemplo, “CPU 20%, memória 95%, disco 30%”.');
  }
  if(/^(?:em |no )?(?:tudo|todos|todos os programas|pc inteiro|computador inteiro)$/.test(q))return give('Compare o uso de CPU, memória e disco com o computador parado e depois ao abrir um arquivo local. Qual recurso mais subiu?');
  if(/^(?:so|apenas) (?:em |no )?(?:um (?:programa|aplicativo)|navegador|chrome|jogo)$/.test(q))return give('Teste o mesmo aplicativo com um documento pequeno ou uma única aba. Se ficar rápido, reabra os itens um por um. Se continuar lento, compare com outro aplicativo fazendo a mesma tarefa.');
  if(/^(?:a |o )?(?:cpu|processador|ram|memoria|disco)\b/.test(q)){
   const levels=[...q.matchAll(/\b(cpu|processador|memoria|ram|disco) *(?:(?:ta|esta|fica|em|a|no) *)*[:=]? *(\d{1,3}) *%/g)].map(m=>({name:m[1],value:Number(m[2])}));
   if(levels.some(v=>v.value>100))return give('Confira as porcentagens de uso total, entre 0 e 100%.');
   if(levels.length>1){
    const high=levels.filter(v=>v.value>=80).sort((a,b)=>b.value-a.value);
    if(!high.length)return give('Nenhum valor informado chegou a 80%. Compare novamente durante o travamento. A lentidão afeta tudo ou só um programa?');
    const top=high[0];
    return give('Maior uso observado — '+top.name.toUpperCase()+' em '+top.value+'%. É uma pista, não uma confirmação da causa. '+repairChat(top.name+' '+top.value+'%',last).text);
   }
  }
  const item=q.match(/^(?:e )?(?:o |a )?(disco|cpu|processador|ram|memoria)(?: esta| ta| fica| chegou| vai)?(?: em| a| perto de| no| nos)? (?:100 ?%|[89]\d ?%|alto|alta|no limite)$/)?.[1];
  const advice={
   disco:'Ordene os processos pela coluna Disco. Observe por alguns minutos se há atualização, sincronização ou cópia em andamento. Se continuar em 100% sem atividade aparente, preserve uma cópia dos arquivos importantes e consulte o diagnóstico do fabricante.',
   cpu:'Ordene pela coluna CPU. Anote o processo de maior consumo, feche normalmente um aplicativo conhecido e compare o uso depois de um minuto. Não encerre processos do sistema.',
   ram:'Ordene por Memória. Feche abas ou aplicativos dispensáveis e repita o mesmo teste. Se a memória sobe sem parar ao repetir uma ação, anote o programa e os passos para investigar.'
  };
  if(item)return {topic:last.topic,text:advice[item==='processador'?'cpu':item==='memoria'?'ram':item]};
 }
 if(last?.topic==='Conserto · Internet'){
  if(failed)return {topic:last.topic,text:'Para separar uma falha do aparelho de uma falha da rede, compare dois aparelhos no mesmo local. Acontece só no celular ou em todos os aparelhos?'};
  if(/^(?:e |acontece )?(?:so|apenas) (?:no |em |num |no meu )?(?:celular|notebook|um aparelho|um dispositivo)$/.test(q))
   return {topic:last.topic,text:'Se os demais aparelhos funcionam, teste esse aparelho perto do roteador e depois em outra rede conhecida. Desative e reative o Wi-Fi e reinicie o aparelho. Se falhar em várias redes, procure o suporte do aparelho.'};
  if(/^(?:e |acontece )?(?:em |com |nos )?todos(?: os aparelhos| os dispositivos)?$/.test(q))
   return {topic:last.topic,text:'Se todos falham, confira se a operadora registrou indisponibilidade e anote as luzes do modem. Se possível, compare com um aparelho conectado por cabo. Se o cabo funcionar, investigue o Wi-Fi. Se também falhar, informe isso à operadora.'};
 }
 const back=last?.topic?.startsWith('Conserto · ')&&/^(?:e |agora )?(?:(?:e |fica |pinga |vaza |esta |ta )?(?:no bico|na base|embaixo da pia|por baixo|no pe|pela base|pelo bico)|como (?:faco|testo|conserto|arrumo|resolvo)(?: isso)?|mais detalhes|proximo passo|nao resolveu|continua|e agora)$/.test(q);
 const match=back?cases.find(c=>last.topic==='Conserto · '+c[0]):cases.find(c=>c[1].test(q));
 if(!match){
  if(/^(?:consertos?|reparos?|preciso de (?:um )?conserto|quero consertar algo)$/.test(q))return {topic:'Consertos em casa',text:'Qual é o objeto e o sintoma? Posso orientar sobre torneira pingando, pia entupida, descarga, porta raspando, gaveta, geladeira, máquina de lavar e Wi-Fi.'};
  return null;
 }
 const [title,,start,next]=match;
 if(!back&&!/\b(?:consert\w*|concertar|repar\w*|arrum\w*|resolv\w*|como|problema|defeito|vaza\w*|ping\w*|estrag\w*|emperr\w*|rangen\w*|rang\w*|barulho|raspa\w*|trav\w*|entup\w*|nao|lento|lenta|ruim|cai\w*|quebr\w*|descasca\w*|infiltracao|mofo|goteira|umida|sem internet|desentup\w*)\b/.test(q))return null;
 let detail=next;
 if(title==='Torneira'){
  if(/bico/.test(q))detail='Se pinga pelo bico fechado, a vedação ou o cartucho pode estar gasto. Identifique marca e modelo e procure o reparo compatível. Siga o manual com o registro fechado. Não force o mecanismo.';
  if(/base|no pe/.test(q))detail='Na base, confira se a água vem da junção da bica móvel ou da fixação à pia. Na bica móvel pode ser o anel de vedação. Confira a peça pelo modelo antes de trocar.';
  if(/embaixo|por baixo/.test(q))detail='Se pinga embaixo mesmo sem usar a torneira, mantenha o registro fechado e peça a avaliação do flexível e das conexões. Se só aparece ao escoar, confira o sifão.';
 }
 return {topic:'Conserto · '+title,text:title+'\n\n'+(back&&title!=='Torneira'?'':start+'\n\n')+detail};
}

export const repairOptions=()=>cases.map(([title,,start,next])=>({
 title,open:()=>({topic:'Conserto · '+title,text:title+'\n\n'+start+'\n\n'+next})
}));
