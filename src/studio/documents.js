import {stagePlan,resizeChapters} from './campaign.js';
export {stagePlan} from './campaign.js';
import {isGame,isCanvas,fresh,validate,fold,kinds,palettes,switchKind,siteItems} from './model.js';

export const design={
 corrida:{
  pitch:'Corrida em perspectiva com rolagem contínua e tráfego por faixas.',
  objective:'Alcance o fim do trecho. Desvie dos veículos e recolha os prismas.',
  controls:'Setas ou A/D para virar, cima ou W para acelerar e baixo ou S para frear. Espaço usa o turbo. No toque, use o painel direcional e o botão de ação.',
  system:'A pista avança mesmo sem acelerar. O turbo consome a reserva e protege de impacto enquanto está ativo. Prisma recupera energia. Uma colisão normal custa uma vida e reduz o ritmo.',
  check:'Faça uma ultrapassagem com turbo e outra sem ele. Compare o dano, a energia e o avanço até a chegada.'
 },
 plataforma:{
  pitch:'Travessia lateral com saltos, ilhas suspensas e portal de saída.',
  objective:'Pegue todos os cristais e alcance o portal na última ilha.',
  controls:'Setas ou A/D para andar. Espaço ou cima para saltar. No toque, use as setas e Salto.',
  system:'Solte e pressione de novo para o segundo salto. Uma queda ou uma sentinela retira vida. Após cair, o personagem retorna à última plataforma segura.',
  check:'Teste um salto duplo, uma queda e o retorno ao ponto seguro. Verifique se o portal só abre depois do último cristal.'
 },
 coleta:{
  pitch:'Exploração em visão superior em uma arena de ruínas.',
  objective:'Recolha os cristais e entre no portal evitando os guardiões.',
  controls:'Setas ou WASD para mover, espaço para impulso. No toque, use o direcional e Impulso.',
  system:'Pilares bloqueiam o caminho. Um impulso curto concede proteção e precisa recarregar. Os guardiões perseguem o jogador.',
  check:'Teste a colisão com os pilares, o intervalo entre impulsos e a entrada no portal antes e depois de reunir todos os cristais.'
 },
 sobrevivencia:{
  pitch:'Sobrevivência em uma arena vista de cima, com perseguidores e impulsos.',
  objective:'Permaneça vivo até o fim do cronômetro de cada fase.',
  controls:'Setas ou WASD para mover, espaço para impulso. No toque, use o direcional e Impulso.',
  system:'Desvie dos guardiões, use os pilares para mudar de direção e recolha os cristais opcionais para ganhar pontos e recarregar o impulso.',
  check:'Compare o dano com e sem impulso. Confira a conclusão com o tempo esgotado e a derrota ao perder a última vida.'
 },
 labirinto:{
  pitch:'Exploração WebGL em primeira pessoa.',
  objective:'Encontre os cristais e chegue à saída liberada.',
  controls:'W/S para avançar e recuar, A/D para deslocar, Q/E para girar, Shift para correr. Use os botões no celular.',
  system:'Labirinto conectado, construído a partir da semente. Paredes bloqueiam a passagem. Não há combate ou limite de tempo.',
  check:'Percorra o mapa, colete todos os cristais e atravesse a saída. Confira a colisão com as paredes.'
 }
};

export function targetLabel(kind,n){
 if(kind==='corrida')return n+' m';
 if(kind==='sobrevivencia')return n+' s';
 return n+(n===1?' cristal':' cristais');
}
const headings={corrida:'Traçado',coleta:'Expedição',plataforma:'Travessia',sobrevivencia:'Resistência',labirinto:'Exploração'};
export function makeDocument(project){
 const s=validate(project);
 const general=['Título: '+s.title,'Gênero: '+kinds[s.kind],'Tema: '+palettes[s.theme][0],'Semente: '+s.seed,'Resumo: '+s.summary];
 if(!isGame(s)){
  const items=siteItems(s);
  return ['# Briefing — '+s.title,...general,'','## Objetivo',s.summary,
   'Ação principal: '+s.cta,'Contato: '+(s.contact||'A definir antes do lançamento.'),
   '','## Estrutura','Apresentação, navegação e '+items.length+' cartões em '+new Set(items.map(r=>r.category)).size+' categorias.',
   s.kind==='cardapio'?'Filtro por categoria, sacola com quantidades e resumo do pedido. Confirmação comercial fora do site.':
   s.kind==='portfolio'?'Projetos filtráveis, detalhes de cada trabalho e contato.':'Recursos, perguntas frequentes e contato.',
   '','## Conteúdo',...s.items.split('\n').map(x=>'- '+x),'','## Conferência','Revisar os textos, preços e contato. Testar a navegação por teclado e por toque. Conferir o site em tela estreita.',
   'Site estático, sem banco de dados, autenticação ou processamento de pagamentos.','','## Anotações',s.notes].join('\n');
 }
 const d=design[s.kind],canvas=isCanvas(s);
 const lines=['# GDD — '+s.title,...general,'Fases: '+(canvas?s.stages:1)];
 if(canvas)lines.push('Vidas: '+s.lives,'Dificuldade: '+s.difficulty,'Velocidade: '+s.speed);
 if(['plataforma','coleta','labirinto'].includes(s.kind))lines.push('Cristais: '+s.goal);
 if(['corrida','sobrevivencia'].includes(s.kind))lines.push('Duração: '+s.duration);
 if(!canvas)lines.push('Dimensão: '+s.size);
 lines.push('','## 01 · Visão e público',d.pitch,'Para uma pessoa, em sessões curtas no celular ou computador.',
  '','## 02 · Objetivo',d.objective,'','## 03 · Controles',d.controls,
  '','## 04 · Sistemas',d.system);
 if(canvas)lines.push('Cada cristal vale 100 pontos. As vidas são restauradas ao entrar na próxima fase. O placar continua. Uma derrota permite repetir a fase com o saldo de entrada.',
  'Regras personalizadas',s.rules||'Nenhuma recompensa adicional.');
 if(canvas&&s.logic)lines.push('Eventos programados no editor · veja eventos.txt no pacote de fontes.');
 lines.push('','## 05 · Progressão','| '+headings[s.kind]+' | Cenário | Meta | Semente | '+(canvas?'Pressão':'Tamanho')+' |','| --- | --- | --- | --- | --- |');
 for(const stage of stagePlan(s))lines.push('| '+stage.level+'. '+stage.name+' | '+palettes[stage.theme][0]+' | '+targetLabel(s.kind,stage.target)+' | '+stage.seed+' | '+(canvas?stage.pressure:s.size+' × '+s.size)+' |');
 if(Object.keys(s.chapters).length)lines.push('','Ajustes individuais: '+JSON.stringify(s.chapters));
 if(s.kind==='corrida')lines.push('A duração configura a extensão da pista. O tempo de chegada depende do ritmo.');
 lines.push('','## 06 · Direção visual e desempenho',canvas?'Ilustração vetorial em camadas. Paleta '+palettes[s.theme][0]+' com cores '+palettes[s.theme].slice(1).join(', ')+'. Simulação em passos fixos e resolução interna limitada.':'WebGL com neblina e geometria compartilhada. Minimapa e faixas de luz com a cor de destaque do tema.',
  'Qualidade: '+({auto:'automática',low:'econômica',high:'alta'})[s.quality],
  '','## 07 · Teste de aceitação',d.check,'Confirme pausa, reinício, controles por toque e teclado. Meça a fluidez no dispositivo de destino.',
  '','## 08 · Escopo','Modelo local jogável. O resumo e as anotações orientam a direção do projeto. Recursos descritos apenas em texto não são implementados automaticamente.',
  '','## Anotações',s.notes);
 return lines.join('\n');
}
export function detectKind(text){
 const s=fold(text);
 if(/\b(cardapio|menu digital|restaurante|pizzaria|confeitaria|doceria|lanchonete)\b/.test(s))return 'cardapio';
 if(/\bportfolio\b/.test(s))return 'portfolio';
 if(/\b(landing page|produto|site|pagina de vendas|website)\b/.test(s))return 'produto';
 if(/\b(corrida|carros?|rally|automobilismo)\b/.test(s))return 'corrida';
 if(/\b(plataforma[s]?|pular|saltos?)\b/.test(s))return 'plataforma';
 if(/\bsobrevivencia\b/.test(s))return 'sobrevivencia';
 if(/\b(labirinto|3d)\b/.test(s))return 'labirinto';
 if(/\b(coleta|exploracao|aventura|cristais)\b/.test(s))return 'coleta';
 return null;
}
function themeFrom(n){
 for(const [name,pattern] of Object.entries({aurora:/\b(aurora|neon|noturn[ao]|roxo|noite)\b/,glacial:/\b(glacial|neve|gelo|azul)\b/,floresta:/\b(floresta|verde|selva|mata|reserva)\b/,litoral:/\b(litoral|por do sol|praia|costa)\b/}))if(pattern.test(n))return name;
}
export function propose(text,current=null){
 if(typeof text!=='string'||!text.trim()||text.length>2000)throw Error('Descreva sua ideia em até 2.000 caracteres.');
 const n=fold(text);
 if(/\b(nao|nunca|exceto|sem|nem|apagar|publique|executar)\b/.test(n))throw Error('Separe mudanças positivas e específicas. Publicar e executar exigem ações próprias.');
 const kind=detectKind(n);
 const s=current?(kind?switchKind(current,kind):{...current}):fresh(kind||'coleta');
 const title=text.trim().match(/(?:chamad[oa]|nome(?:ado)?|t[ií]tulo|batizad[oa]|renomear para)\s*[:=]?\s*["“]?([^",;\n”]+?)(?=["”,;\n]|\s+com\s+|\s+de\s+\d+\s+fases|[.!?]*$)/i);
 if(title)s.title=title[1].trim();
 const theme=themeFrom(n);
 if(theme)s.theme=theme;
 for(const [key,word] of Object.entries({stages:'fases?|niveis?',goal:'cristais|cristal',duration:'segundos?|s',lives:'vidas?'})){
  const m=n.match(new RegExp('(?:(adicione|adicionar|some|mais|retire|remova|menos) +)?(\\d+) *(?:'+word+')\\b'));
  if(m)s[key]=!m[1]?+m[2]:s[key]+(/retire|remova|menos/.test(m[1])?-1:1)*Number(m[2]);
 }
 for(const [key,word] of Object.entries({speed:'velocidade',difficulty:'dificuldade',seed:'semente'})){
  const m=n.match(new RegExp(word+' *(?:para|de|:|=)? *(\\d+)'));
  if(m)s[key]=Number(m[1]);
 }
 if(/\bfacil\b/.test(n))s.difficulty=1;
 if(/\bdificil\b/.test(n))s.difficulty=4;
 if(/\bmais rapido\b/.test(n))s.speed+=10;
 if(/\bmais lento\b/.test(n))s.speed-=10;
 if(/\b(economico|leve|celular fraco)\b/.test(n))s.quality='low';
 if(s.kind==='labirinto')s.stages=1;
 s.chapters=resizeChapters(s.chapters,s.stages);
 if(!current){
  s.notes='Pedido original\n'+text.trim();
  if(!isGame(s)){
   const desc=text.match(/\b(?:para|sobre)\s+(.{3,120}?)(?=(?:[,;]|$))/i);
   if(desc)s.summary=desc[1].trim();
  }
 }
 return validate(s);
}

// Read only known settings. Extra prose remains visible as design notes.
export function readDesign(raw,base){
 if(typeof raw!=='string'||!raw.trim()||raw.length>60000)throw Error('Use texto ou Markdown de até 60 mil caracteres.');
 const text=raw.replace(/\r\n?/g,'\n');
 const parts=text.split(/^## Anotações[ \t]*$/m);
 const known={titulo:'title',nome:'title',resumo:'summary',genero:'kind',tema:'theme',fases:'stages',vidas:'lives',dificuldade:'difficulty',velocidade:'speed',semente:'seed',cristais:'goal',objetivo:'objective',duracao:'duration',dimensao:'size',qualidade:'quality'};
 const attrs={},unknown=[];
 for(const line of parts[0].split('\n')){
  const match=line.trim().replace(/\*\*/g,'').match(/^(?:[-*] )?([^:]{1,30}):\s*(.*)$/);
  const key=match&&Object.hasOwn(known,fold(match[1]))?known[fold(match[1])]:null;
  if(key&&match[2]){
   if(Object.hasOwn(attrs,key))throw Error('Campo repetido: '+match[1]);
   attrs[key]=match[2].trim();
  }else if(line.trim())unknown.push(line);
 }
 const kind=attrs.kind?detectKind(attrs.kind):base.kind;
 if(!kind||!gamesOnly(kind))throw Error('Gênero não suportado. Use corrida, coleta, plataforma, sobrevivência ou labirinto.');
 const s=switchKind(base,kind);
 for(const [key,value] of Object.entries(attrs)){
  if(key==='kind')continue;
  if(key==='theme'){
   const theme=themeFrom(fold(value));
   if(!theme)throw Error('Tema desconhecido.');
   s.theme=theme;
  }else if(key==='quality'){
   const q=fold(value);
   if(!['automatica','economica','alta'].includes(q))throw Error('Qualidade desconhecida.');
   s.quality=({automatica:'auto',economica:'low',alta:'high'})[q];
  }else if(key==='objective'){
   if(/^\d+$/.test(value))s[['corrida','sobrevivencia'].includes(kind)?'duration':'goal']=Number(value);
   else unknown.push('Objetivo: '+value);
  }else if(['title','summary'].includes(key))s[key]=value;
  else{
   if(!/^\d+\s*%?$/.test(value))throw Error('Valor numérico inválido para '+key);
   s[key]=Number(value.replace('%',''));
  }
 }
 s.chapters=resizeChapters(s.chapters,s.stages);
 if(parts.length>1){
  const overrides=parts[0].match(/^Ajustes individuais: (.+)$/m);
  s.chapters=overrides?JSON.parse(overrides[1]):{};
  s.notes=parts.slice(1).join('## Anotações').trim();
  const rules=parts[0].match(/^Regras personalizadas\n([\s\S]*?)(?:\nEventos programados[^\n]*)?\n\n## 05/m);
  if(rules)s.rules=rules[1]==='Nenhuma recompensa adicional.'?'':rules[1];
 }else if(unknown.length)s.notes=unknown.join('\n').slice(0,12000);
 return {project:validate(s),recognized:Object.keys(attrs),unmapped:unknown.length};
}
const gamesOnly=kind=>isGame({kind});
