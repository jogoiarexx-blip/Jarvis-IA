// Editable fiction and production goals, separate from executable settings.
const ideas={
 corrida:[
  ['Lia, piloto da costa','Uma tempestade se aproxima. O último comboio precisa cruzar as pontes antes que o vento feche a estrada.','A última luz da ponte fica para trás. A cidade recebe o comboio em segurança.'],
  ['Davi, cartógrafo das estradas','A maré apagou as antigas rotas. A equipe procura um novo caminho para ligar as cidades costeiras.','Cada trecho registrado volta ao mapa. A primeira linha de transporte reabre ao amanhecer.']
 ],
 plataforma:[
  ['Nina, viajante das ilhas','As ilhas se afastaram. Os cristais guardam a energia que mantém abertos os portais entre elas.','O último portal acende. Por entre as nuvens, os moradores voltam a se encontrar.'],
  ['Caio, guardião do observatório','Um cometa espalhou as lentes do observatório pelos cumes. Recupere a luz antes da passagem seguinte.','A cúpula se abre e o cometa aparece inteiro no visor. A equipe tem sua primeira fotografia.']
 ],
 coleta:[
  ['Íris, pesquisadora de campo','Uma expedição perdeu contato nas ruínas. Cristais espalhados alimentam os portais que ligam os acampamentos.','Com os portais ativos, a mensagem da expedição finalmente chega ao vale.'],
  ['Noa, mensageiro das ruínas','As antigas torres se apagaram. Reúna fragmentos luminosos para abrir caminho até a próxima torre.','O vale inteiro responde em luz, de uma torre à outra.']
 ],
 sobrevivencia:[
  ['Maya, técnica da estação','A estação isolada espera a próxima janela de comunicação. Atravesse cada período de vigília até o sinal retornar.','Um sinal rompe o silêncio. A estação volta a se comunicar com a base.'],
  ['Tom, guia da reserva','A neblina fecha as trilhas e as sentinelas se aproximam. Mantenha-se em movimento até o amanhecer.','A neblina se dissipa e revela a rota de volta para casa.']
 ],
 cidade:[
  ['Lia, guia da serra','A cidade perdeu o sinal do farol. Recupere os cristais nos bairros da colina.','O farol volta a iluminar a serra.'],
  ['Caio, mensageiro','As ruas guardam os fragmentos de energia da cidade. Encontre todos antes de voltar ao farol.','A cidade recebe o sinal de volta.']
 ],
 labirinto:[
  ['Ari, explorador do arquivo','Os corredores do arquivo mudaram de posição. Recolha os cristais para reativar a saída.','O portal revela o céu pela primeira vez em anos.'],
  ['Sol, piloto da missão','Uma falha isolou o módulo central. Os cristais de emergência estão nos corredores laterais.','O anel de saída brilha em verde. O módulo volta a funcionar.']
 ]
};
export function story(s){
 const [hero,premise,ending]=ideas[s.kind][(s.seed-1)%2];
 return {hero:s.hero||hero,premise:s.premise||premise,ending:s.ending||ending};
}
export function milestones(s){
 const tests=s.kind==='corrida'?'freio, tráfego, turbo e danos':s.kind==='plataforma'?'saltos, quedas e pontos de retorno':
  ['cidade','labirinto'].includes(s.kind)?'câmera, cristais e a saída':s.kind==='coleta'?'cristais, obstáculos e portal':'impulso, dano e cronômetro';
 return [
  '## Plano de produção',
  '1. Validar o controle. Testar '+tests+' com teclado e toque.',
  '2. Revisar o desafio. Registrar em que ponto uma pessoa nova para de avançar. Mudar uma variável e repetir o teste.',
  '3. Conferir arte e legibilidade. Verificar contraste dos objetivos, leitura do placar e área segura dos controles em tela pequena.',
  '4. Medir o desempenho. Repetir o percurso em modo econômico e na qualidade escolhida. Registrar tempo de quadro e falhas de entrada.',
  '5. Preparar a entrega. Abrir o HTML sem rede, reproduzir a condição de vitória e recuperar o projeto em outra sessão.'
 ];
}
