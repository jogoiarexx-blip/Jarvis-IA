// Ideias do Open Ultron e do Strata, sem instalar nenhum dos dois.
import {validateTechnicalNotes} from './technical-library.js';
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const stop=new Set('a o as os um uma de do da das dos e em no na nos nas sobre para pra por que qual quais como serve funciona significado me voce vc sabe explique explicacao conceito conceitos tecnica tecnicas melhorar meu nosso projeto jogo'.split(' '));
const distinct=s=>[...new Set(normalize(s).split(' ').filter(x=>x&&!stop.has(x)))];
export const BORROWED_NOTES=validateTechnicalNotes([
 {id:'open-ultron',category:'IA e redes neurais',title:'Open Ultron',aliases:['open ultron','ultron','palavra de ativação','confirmação antes de agir','ocultar segredo'],
  definition:'Assistente de voz de código aberto, licença Apache 2.0, feito sobre o OpenJarvis de Stanford. A palavra para chamar e a conversão da fala em texto rodam no computador. Um pedido simples, como abrir um programa, pode seguir sem consultar um modelo. Enviar, desligar ou outra ação de risco espera um sim. Chave, código de uso único e número de cartão são escondidos antes de um texto ir para um modelo na nuvem. Sem rede, a resposta passa para um modelo local.',
  practice:'No Jarvis, separe o pedido curto da pergunta livre, peça confirmação antes de mexer em arquivo ou enviar algo, e esconda chave e cartão no texto. Use a regra. Não instale o Ultron para isso.',
  limit:'Esta nota não liga microfone, não reconhece a sua voz e não vê a tela. Velocidade citada em vídeos de terceiros não foi medida aqui.',
  reference:'https://github.com/codeWithNitish01/OpenUltron'},
 {id:'strata-local',category:'IA e redes neurais',title:'Strata',aliases:['strata','inferência local','motor no computador'],
  definition:'Programa de código aberto, licença MIT, que roda um modelo de linguagem no próprio computador, pelo aplicativo ou pelo terminal. Outros programas falam com ele só nesta máquina, num formato de conversa já comum. No Windows o instalador não traz o motor: a primeira abertura baixa o motor da placa de vídeo. Cada modelo tem a licença de quem o criou.',
  practice:'O Jarvis guarda a regra e não o programa. Resposta de modelo é sugestão, não ação feita. Não troque o que o Jarvis já sabe por um endereço de fora. Meça velocidade só no seu aparelho, anotando modelo, placa e versão.',
  limit:'Esta nota não baixa o Strata nem liga modelo nenhum. Não promete quantidade de palavras por segundo. Uma página https não conversa com um programa local em http.',
  reference:'https://github.com/Niko1221/Strata'}
]);
let index;
function getIndex(){return index||=BORROWED_NOTES.map(r=>({r,terms:[...new Set([r.title,...r.aliases].map(normalize))]}));}
export function searchBorrowed(query,{limit=2}={}){
 if(typeof query!=='string'||!query.trim()||query.length>500||!Number.isInteger(limit)||limit<1||limit>10)return [];
 const q=normalize(query),tokens=distinct(q);if(!tokens.length)return [];
 const padded=' '+q+' ',rows=[];
 for(const {r,terms} of getIndex()){let score=0,matched='';
  for(const t of terms){const words=distinct(t);if(!words.length)continue;
   const rank=q===t?100+words.length:padded.includes(' '+t+' ')?40+words.length*3:0;
   if(rank>score){score=rank;matched=t;}}
  if(score)rows.push({note:{...r,aliases:[...r.aliases]},score,matched});}
 return rows.sort((a,b)=>b.score-a.score||a.note.id.localeCompare(b.note.id)).slice(0,limit);
}
