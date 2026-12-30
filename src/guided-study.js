import {simpler} from './local-language.js';
const analogies={
 'Programação':[
  'Imagine um placar que começa no zero. A palavra pontos é o nome desse placar. O sinal += manda somar ao número que já estava lá. Se você ganhar dez pontos, quanto aparece?',
  'Uma função é como uma calculadora com uma tarefa definida. Aqui entram dois números, os pontos que você tinha e o prêmio. Some os dois para saber o que sai.',
  'Pense na altura mínima para entrar em um brinquedo. Quem mede exatamente o mínimo também pode entrar. O sinal >= inclui a igualdade.',
  'Teste os três vizinhos do limite. Com 49 ainda falta um ponto, com 50 chegou à meta e com 51 passou. Assim você detecta se o 50 foi esquecido.'
 ],
 'Sites':[
  'A página é como uma folha de jornal. h1 marca a manchete e p marca o parágrafo. Troque só o texto entre as marcas e recarregue a página.',
  'O HTML contém a notícia e o CSS escolhe a aparência. Diminua a janela. Se precisar arrastar para o lado para ler, alguma coisa ficou larga demais.',
  'O botão funciona como um interruptor. A cada clique, o texto que estava escondido aparece ou volta a ficar escondido.',
  'Imagine que o navegador procura uma pasta pelo nome. Se o nome ou uma letra maiúscula estiver diferente, ele pode deixar de encontrar o arquivo de estilo.'
 ],
 'Jogos':[
  'Imagine uma corrida contra o relógio. Pegue três chaves e vá até a porta. Tente abrir com duas e depois com três. Quando ela deve abrir?',
  'Você tem 120 passos para distribuir igualmente entre 60 fotos do movimento. Divida 120 por 60 para descobrir quantos passos cabem em cada foto.',
  'Uma chave recolhida sai do chão. Mesmo que você fique no mesmo lugar, só havia uma chave para guardar.',
  'Para vencer, três coisas precisam acontecer juntas. Ter as três chaves, chegar ao portal e ainda ter tempo. Se faltar uma, a condição falha.'
 ],
 'Inteligência artificial':[
  'Pense em separar cartas em caixas. Antes de escolher a caixa, descubra se a pessoa quer comprar algo ou resolver um problema. Se faltar informação, pergunte.',
  'Use uma lista de exercícios para estudar e uma prova diferente para conferir o aprendizado. Repetir a mesma questão pode medir só memorização.',
  'Imagine cinco grupos iguais de 20 mensagens. Se acertou 16 em cada grupo, multiplique por cinco para saber quantas acertaria em 100.',
  'Quando duas caixas parecem servir, faça uma pergunta que separe as opções. Depois, confira se a resposta levou mais pessoas ao atendimento certo.'
 ]
};
// Four short projects. Navigation is confined to the last active lesson.
const paths=[
 ['Programação','programacao|programar|logica de programacao|javascript',[
  ['Guardar a pontuação','Vamos programar um placar em JavaScript. Uma variável guarda o valor que muda durante a partida.','let pontos = 0;\npontos += 10;','Qual é o valor de pontos ao executar essas duas linhas?','10. A variável começa em zero e recebe mais dez.'],
  ['Reutilizar a regra','Crie uma função para somar pontos. Passe a pontuação anterior e o valor da recompensa.','function somar(atual, premio) {\n  return atual + premio;\n}\nconst total = somar(10, 15);','Qual é o valor de total?','25. O retorno da função é a soma de 10 e 15.'],
  ['Tomar decisões','Defina uma meta. A comparação >= inclui a própria meta.','const pontos = 50;\nconst venceu = pontos >= 50;','Com 50 pontos, venceu é verdadeiro ou falso?','Verdadeiro. O operador aceita valores iguais ou maiores que 50.'],
  ['Testar os limites','Verifique o resultado para um valor abaixo da meta, outro igual e outro acima.','function atingiuMeta(pontos) {\n  return pontos >= 50;\n}\n[49, 50, 51].map(atingiuMeta);','Quais são os três resultados na ordem?','Falso, verdadeiro e verdadeiro. O teste com 50 detecta uma troca acidental de >= por >.']
 ]],
 ['Sites','site|sites|pagina web|pagina na internet|site responsivo|html e css|desenvolvimento web',[
  ['Montar uma página','Vamos criar uma página de notícias. Comece pelo conteúdo. Salve o exemplo como index.html e abra no navegador.','<!doctype html>\n<html lang="pt-BR">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Notícias</title>\n<main><h1>Notícias</h1><p>Inscrições abertas.</p></main>\n</html>','Qual elemento representa o título principal visível?','O h1. O elemento title identifica a aba do navegador.'],
  ['Separar o visual','Na mesma pasta, crie estilo.css. Adicione a linha link antes de main e coloque as regras de estilo no arquivo CSS.','<link rel="stylesheet" href="./estilo.css">\n\nmain { max-width: 42rem; margin: auto; padding: 1rem; }\nbody { font: 1rem/1.6 system-ui; }','Como verificar se a página se adapta a uma tela estreita?','Reduza a largura da janela. Confira se as linhas quebram e se o texto cabe sem rolagem horizontal.'],
  ['Criar uma ação','Adicione ao final de main um botão e um texto recolhido. Carregue o arquivo app.js depois desses elementos.','<button id="abrir" type="button">Mostrar prazo</button>\n<p id="prazo" hidden>Até sexta-feira</p>\n<script src="./app.js"></script>\n\n// Em app.js\nconst botao = document.querySelector("#abrir");\nbotao.onclick = () => {\n  document.querySelector("#prazo").hidden = false;\n  botao.hidden = true;\n};','O que deve acontecer ao acionar o botão?','O prazo deve aparecer e o botão deve sumir. Teste com o mouse e com Tab seguido de Enter.'],
  ['Conferir a publicação','Antes de publicar, confira os arquivos na pasta que será servida e teste em computador e celular.','index.html\nestilo.css\napp.js','Se o estilo funcionar localmente e falhar no site, por onde começar?','Confira o caminho relativo, as maiúsculas no nome e se o arquivo foi publicado. Veja na aba Rede do navegador se houve erro 404.']
 ]],
 ['Jogos','jogo|jogos|game|games|jogo 2d|desenvolvimento de jogos',[
  ['Definir a primeira fase','Vamos planejar uma fase curta. Escolha uma ação principal, uma meta e uma condição de derrota.','Pegue 3 chaves e alcance o portal antes de 60 segundos.','Como testar se o portal abre cedo demais?','Tente entrar com 0, 1, 2 e 3 chaves. O portal deve liberar a entrada somente com as três.'],
  ['Mover com o tempo','Calcule o deslocamento pela velocidade em pixels por segundo multiplicada pelo tempo decorrido em segundos.','const velocidade = 120;\nconst dt = 1 / 60;\nconst deslocamento = velocidade * dt;','Quantos pixels são percorridos por quadro a 60 FPS?','Dois. A 30 FPS seriam quatro pixels por quadro, mantendo os mesmos 120 pixels por segundo.'],
  ['Coletar uma vez','Ao tocar em uma chave ativa, marque-a como coletada antes de aumentar o contador.','if (tocou && !chave.coletada) {\n  chave.coletada = true;\n  total += 1;\n}','Se o jogador ficar sobre a chave por dez quadros, quanto soma?','Apenas uma unidade, porque o estado da chave muda no primeiro contato.'],
  ['Testar a vitória','Separe o estado de vitória da renderização. Confirme a regra no limite do cronômetro.','const venceu = total >= 3 && noPortal && tempo > 0;','O jogador vence com três chaves no portal e tempo exatamente zero?','Não. A regra exige tempo maior que zero. Se quiser incluir o instante final, mude a regra e o teste juntos.']
 ]],
 ['Inteligência artificial','ia|inteligencia artificial|aprendizado de maquina',[
  ['Definir a tarefa','Vamos planejar um classificador de mensagens para um portal. Defina as categorias antes de coletar exemplos.','“Meu boleto não abre” → suporte\n“Quero conhecer o portal” → comercial','O que fazer com “preciso de ajuda”?','Pedir mais detalhes ou marcar como ambígua. A mensagem não aponta com clareza para nenhuma das duas categorias.'],
  ['Separar os exemplos','Use parte dos exemplos para aprender e outra parte para testar. Mantenha cópias e variações muito próximas no mesmo grupo.','Treino — “o boleto não abre”\nTeste — “a tela fica em branco ao entrar”','Por que evitar a mesma mensagem no treino e no teste?','A repetição pode inflar o resultado por memorização. Queremos avaliar a capacidade de lidar com exemplos novos.'],
  ['Medir os erros','Registre quantas previsões coincidem com os rótulos conferidos e quais categorias se confundem.','De 20 mensagens, 16 foram classificadas corretamente.','Qual é a porcentagem de acertos?','16 ÷ 20 = 0,8 ou 80%. Verifique também os erros em cada categoria.'],
  ['Tratar a dúvida','Quando a intenção estiver incerta, peça uma informação que separe as duas alternativas.','“Você já usa o portal e encontrou um erro ou quer conhecer o serviço?”','Como verificar se a pergunta ajudou?','Compare quantas mensagens foram encaminhadas corretamente antes e depois, usando exemplos semelhantes e revisão humana.']
 ]]
];
const prefix='Trilha · ';
export function guidedStudy(q,previous){
 const match=q.match(/^(?:quero aprender|quero comecar a aprender|(?:me )?(?:ensina|ensine|ajuda a aprender|ajude a aprender)|como (?:eu )?(?:comeco|comecar) a aprender|iniciar trilha|trilha)(?: (?:a|de|sobre))? (?:programar (?:em |um |uma )?|(?:criar|fazer|montar|desenvolver) (?:um |uma |meu primeiro |minha primeira )?)?(.+?)(?: do zero| para iniciantes)?$/);
 const last=previous?.topic?.match(/^Trilha · (.+) · ([1-4])$/);
 let path=match&&paths.find(([,keys])=>keys.split('|').includes(match[1])),step=0,answer=false;
 if(!path&&last){
  path=paths.find(([title])=>title===last[1]);
  step=Number(last[2])-1;
  if(!path)return null;
  if(simpler.test(q))return {topic:previous.topic,text:path[0]+' · Etapa '+(step+1)+' de 4\n\n'+analogies[path[0]][step]+'\n\n'+path[2][step][3]};
  if(/^(?:avancar|proxim[ao](?: passo| etapa| aula)?|continua|continuar|vamos continuar)$/.test(q)){
   if(step===3)return {text:'Você chegou ao final da trilha de '+path[0]+'. Revise o projeto e teste as situações descritas nas quatro etapas.'};
   step++;
  }else if(/^(?:anterior|voltar|voltar etapa|etapa anterior)$/.test(q))step=Math.max(0,step-1);
  else if(/^(?:ver resposta|mostrar resposta|gabarito|conferir|qual a resposta)$/.test(q))answer=true;
  else if(/^(?:por onde comecar|reiniciar trilha|comecar de novo)$/.test(q))step=0;
  else if(!/^(?:repete|repetir etapa|rever etapa)$/.test(q))return null;
 }
 if(!path)return null;
 const [title,,steps]=path;
 const [name,intro,example,exercise,expected]=steps[step];
 return {topic:prefix+title+' · '+(step+1),text:title+' · Etapa '+(step+1)+' de 4\n'+name+'\n\n'+intro+'\n\n'+example+'\n\n'+exercise+
  (answer?'\n\nResposta comentada\n'+expected:'\n\nPeça “ver resposta” para conferir.')};
}
