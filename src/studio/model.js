import {missionDefaults,missionLabels,textLimits,validateMission} from './mission.js';
import {inspectMap} from './city-map.js';
import {urbanDefaults,urbanLabels,checkUrban} from './urban.js';
import {cleanPhotos} from './site-images.js';
import {parseLogic} from './logic.js';
import {cleanChapters} from './campaign.js';
// Only declarative data crosses the project and preview boundaries.
export const kinds={
 corrida:'Corrida arcade',plataforma:'Plataforma',coleta:'Exploração 2D',
 sobrevivencia:'Sobrevivência',labirinto:'Labirinto 3D',cidade:'Cidade 3D',
 portfolio:'Portfólio',cardapio:'Cardápio',produto:'Página de produto'
};
export const palettes={
 litoral:['Litoral','#111b3c','#323b80','#ff875f','#ffce81','#6ce9d7','#fff3da'],
 floresta:['Reserva','#092326','#17504d','#eb8362','#f8ce79','#a6f5b2','#f7f4da'],
 aurora:['Aurora','#101431','#34236c','#db68bf','#faad79','#51e8ff','#f9edff'],
 glacial:['Glacial','#112139','#2a537c','#54a7cb','#ffca87','#80f8ea','#edfaff']
};
export const games=['corrida','plataforma','coleta','sobrevivencia','labirinto','cidade'];
export const isGame=s=>games.includes(s.kind);
export const isCanvas=s=>isGame(s)&&!['cidade','labirinto'].includes(s.kind);
export const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export const limits={stages:[1,12],goal:[1,12],difficulty:[1,5],lives:[1,9],speed:[70,140],duration:[10,120],seed:[1,999999],size:[9,17]};
const defaults={
 corrida:['Costa Turbo','Cruze o litoral ao pôr do sol, drible o tráfego e atravesse a linha de chegada.','litoral'],
 plataforma:['Salto Lunar','Salte entre ilhas suspensas e atravesse o portal antes que suas vidas acabem.','aurora'],
 coleta:['Vale das Luzes','Recupere os fragmentos que iluminam o vale e encontre o portal.','floresta'],
 sobrevivencia:['Noite Polar','Sobreviva à aproximação das sentinelas na última estação do norte.','glacial'],
 cidade:['Alto da Serra','Atravesse a cidade, recupere os cristais e volte ao farol.','litoral'],
 labirinto:['Arquivo Zero','Procure os cristais no labirinto e desbloqueie a saída.','glacial'],
 portfolio:['Estúdio Orla','Design para ideias que merecem sair do papel.','aurora',
 'Identidade visual | Marca | Sistemas de cor, símbolos e tipografia.\nInterfaces digitais | Digital | Produtos fáceis de usar, do celular ao computador.\nCampanhas | Marca | Conceitos e peças para lançamentos.\nSites responsivos | Digital | Da arquitetura de informação à publicação.'],
 cardapio:['Casa de Cacau','Pequenas fornadas, grandes momentos.','litoral',
 'Brownie clássico | Brownies | Chocolate intenso e casquinha fina. | 12,00\nBrownie de castanha | Brownies | Castanha torrada e cacau. | 14,00\nCookie de chocolate | Cookies | Gotas de chocolate e baunilha. | 9,50\nCookie duplo | Cookies | Massa de cacau e chocolate branco. | 11,00'],
 produto:['Nimbo','Organize as ideias da sua equipe em um só lugar.','floresta',
 'Quadros de tarefas | Organização | Agrupe entregas e acompanhe o que está em andamento.\nHistórico de versões | Projetos | Consulte o que mudou a cada revisão.\nVisão semanal | Organização | Encontre prazos e combine prioridades com a equipe.']
};
export function fresh(kind='corrida'){
 if(!Object.hasOwn(defaults,kind))throw Error('Modelo desconhecido.');
 const [title,summary,theme,items='']=defaults[kind];
 return {...missionDefaults,...urbanDefaults,cityMap:'',kind,title,summary,theme,items,notes:'',stages:['labirinto','cidade'].includes(kind)?1:3,goal:5,lives:3,difficulty:2,speed:100,duration:25,seed:71,size:13,
  skin:'#fb594a',weather:'tema',rewards:'escolha',hero:'',premise:'',ending:'',photos:{},chapters:{},logic:'',quality:'auto',rules:'',contact:'',cta:kind==='cardapio'?'Ver cardápio':kind==='produto'?'Conhecer recursos':'Ver projetos'};
}
const max={...textLimits,cityMap:289,hero:64,premise:360,ending:240,logic:4000,title:64,summary:480,notes:60000,items:6000,rules:1500,contact:120,cta:42};
export function siteItems(s){
 const rows=s.items.split('\n').filter(x=>x.trim());
 if(rows.length<1||rows.length>24)throw Error('Inclua entre 1 e 24 itens no site.');
 return rows.map((line,i)=>{
  const parts=line.split('|').map(a=>a.trim());
  const [title,category,description,price]=parts;
  if(parts.length!==(s.kind==='cardapio'?4:3)||!title||!category||!description||title.length>70||category.length>36||description.length>220)
   throw Error('Revise o item '+(i+1)+' e os separadores |.');
  if(s.kind!=='cardapio')return {title,category,description};
  if(!/^\d{1,5}([.,]\d{1,2})?$/.test(price))throw Error('Preço inválido no item '+(i+1)+'. Use 12,50.');
  return {title,category,description,cents:Math.round(Number(price.replace(',','.'))*100)};
 });
}
// Bounded event rules. No expression evaluation or arbitrary JavaScript.
export function compileRules(text){
 if(typeof text!=='string'||text.length>1500)throw Error('Regras inválidas.');
 const rules=[];
 for(const [i,line] of text.split('\n').entries()){
  if(!line.trim()||line.trim().startsWith('#'))continue;
  const m=fold(line).match(/^ao (coletar|passar|sofrer dano) (?:a cada (\d{1,2}) )?(pontos|vida|escudo) \+(\d{1,4})$/);
  const amount=Number(m?.[4]),every=Number(m?.[2]??1);
  if(!m||!every||!amount||amount>({pontos:1000,vida:3,escudo:8})[m[3]]||rules.length>=10)
   throw Error('Regra inválida na linha '+(i+1)+'. Limite de 10 regras. Exemplo: ao coletar a cada 3 escudo +2');
  rules.push({event:m[1],every,effect:m[3],amount});
 }
 return rules;
}
export function validate(data){
 if(!data||typeof data.kind!=='string'||!Object.hasOwn(kinds,data.kind))throw Error('Tipo de projeto inválido.');
 const s=fresh(data.kind);
 for(const k of Object.keys(data))if(!Object.hasOwn(s,k))throw Error('Campo desconhecido: '+k.slice(0,60));
 for(const k of Object.keys(s)){
  if((k==='cityMap'||Object.hasOwn(missionDefaults,k)||Object.hasOwn(urbanDefaults,k)||['skin','weather','rewards'].includes(k))&&data[k]===undefined)continue;
  if(k==='photos'||k==='chapters'||(['logic','hero','premise','ending'].includes(k)&&data[k]===undefined))continue;
  if(!Object.hasOwn(data,k)||typeof data[k]!==typeof s[k])throw Error('Campo obrigatório: '+k);
  if(typeof data[k]==='string'){
   if(/[\u0000-\u0008\u000b-\u001f\u007f]/.test(data[k])||(!['items','notes','rules','logic'].includes(k)&&/[\n\t]/.test(data[k]))||data[k].length>(max[k]??32))throw Error('Revise o tamanho e os caracteres de '+k+'.');
   s[k]=data[k].trim();
  }else s[k]=data[k];
 }
 if(!/^#[a-fA-F0-9]{6}$/.test(s.skin)||!['tema','neve','chuva','limpo'].includes(s.weather)||!['escolha','nenhuma'].includes(s.rewards))throw Error('Cor, clima ou bônus inválidos.');
 checkUrban(s);validateMission(s);
 if(!s.title||!s.summary||!s.cta||!Object.hasOwn(palettes,s.theme)||!['auto','low','high'].includes(s.quality))throw Error('Revise título, apresentação, tema e qualidade.');
 for(const [k,[min,limit]] of Object.entries(limits)){
  if(!Number.isInteger(s[k])||s[k]<min||s[k]>limit)throw Error('Em “'+fields[k]+'”, use um número inteiro de '+min+' a '+limit+'.');
 }
 if(['cidade','labirinto'].includes(s.kind)&&(s.size%2===0||s.goal<2||s.goal>8))throw Error('Use uma dimensão ímpar e 2 a 8 cristais.');
 s.photos=cleanPhotos(data.photos===undefined?{}:data.photos,isGame(s)?0:siteItems(s).length);
 if(!isGame(s)){
  if(s.contact&&!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(s.contact)&&!/^\+?\d{10,15}$/.test(s.contact))throw Error('Use e-mail ou telefone com DDI e DDD, somente números.');
 }
 if(s.cityMap&&s.kind==='cidade'&&inspectMap(s.cityMap,s.size).goal!==s.goal)
  throw Error('Ajuste os cristais no editor do mapa da cidade.');
 s.chapters=cleanChapters(data.chapters===undefined?{}:data.chapters,s,palettes);
 compileRules(s.rules);parseLogic(s.logic);
 return s;
}
export function switchKind(s,kind){
 if(s.kind===kind)return {...s};
 const base=fresh(kind),old=fresh(s.kind);
 const next={...s,kind,chapters:{},photos:{}};
 for(const k of ['title','summary','theme'])if(s[k]===old[k]||isGame(base)!==isGame(s))next[k]=base[k];
 if(!isGame(base)){
  next.cta=base.cta;
  next.items=base.items;
 }
 if(['labirinto','cidade'].includes(kind))next.stages=1;
 if(['labirinto','cidade'].includes(kind))next.goal=Math.min(8,Math.max(2,s.goal));
 return next;
}
export function serialize(s){
 return JSON.stringify({format:'jarvis-studio',version:1,project:validate(s)},null,2);
}
export function deserialize(text){
 if(typeof text!=='string'||text.length>1100000)throw Error('Use um projeto JSON de até 1,1 milhão de caracteres.');
 const obj=JSON.parse(text);
 if(obj?.format!=='jarvis-studio'||obj.version!==1)throw Error('Formato de projeto não reconhecido.');
 return validate(obj.project);
}
export const fields={...missionLabels,...urbanLabels,cityMap:'Mapa urbano',kind:'Modelo',title:'Nome',skin:'Cor do jogador',weather:'Clima',rewards:'Bônus',hero:'Protagonista',premise:'Premissa',ending:'Desfecho',summary:'Apresentação',theme:'Tema',notes:'Anotações',goal:'Cristais',duration:'Duração',difficulty:'Dificuldade',stages:'Fases',seed:'Semente',lives:'Vidas',speed:'Velocidade',quality:'Qualidade',size:'Dimensão',items:'Conteúdo',cta:'Botão',contact:'Contato',photos:'Fotos',chapters:'Fases personalizadas',rules:'Regras',logic:'Lógica de eventos'};
export const changes=(prev,next)=>Object.keys(fields).filter(k=>JSON.stringify(prev[k])!==JSON.stringify(next[k])).map(k=>fields[k]);
