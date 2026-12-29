// Read-only, extractive answers. Resolve the source again from the user's
// message so an imported answer can never supply new commands or evidence.
import {sentences,summaryRequest,summarizeInput} from './conversation-text.js';
import {lastMeaningfulTurn} from './social-dialogue.js';

const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const read=/^\s*(?:jarvis[, ]+)?(?:leia|ler|considere|use como contexto|analise o texto)(?: (?:o |este |esse |o seguinte )?(?:texto|aviso|comunicado|documento))?\s*:\s*([\s\S]*)$/i;
const topic='Leitura do texto';
const inReading=t=>[topic,'Resumo de texto'].includes(t?.topic);
const ignore=new Set('a as o os de do da das dos e em na no nos nas para por um uma que se e ao aos com pelo pela isso ele ela vai foi sera ser esta estao sao era fica ficou tem ter ha pode devo como quando onde qual quais quem quanto quantos quantas quanta texto desse deste neste nesse aqui la acima diz fala esse este essa esta meu minha me informe diga mostre segundo sobre preciso quero saber gente acontece acontecer realizada realizado acontecerá acontecera mesmo tambem ainda'.split(' '));
const synonyms=new Map([
 'inscricao inscricoes inscrever cadastro cadastrar matricula matriculas',
 'prazo limite encerra encerramento termina terminam fim final encerram expira',
 'custo custa custam preco valor taxa pagar pagamento cobra',
 'horario hora horas hrs',
 'responsavel responsaveis organiza organizador organizacao coordena coordenador coordenacao',
 'telefone telefones fone celular whatsapp',
 'documento documentos documentacao comprovantes',
 'reuniao reunioes encontro encontros',
 'entrega entregar entregue entregas'
].flatMap(line=>line.split(' ').map(w=>[w,line.split(' ')[0]])));
function words(q){
 return new Set((q.match(/[a-z0-9]+/g)||[]).filter(w=>!ignore.has(w)).map(w=>synonyms.get(w)||(w.length>4?w.replace(/s$/,''):w)));
}
const hints=[
 [/\b(?:horas?|horario|hrs)\b/,/\b\d{1,2}(?:h(?:\d{1,2})?|:\d\d| horas?)\b|\b(?:meio.dia|meia.noite|manha|tarde|noite)\b/],
 [/\b(?:quando|data|dia|datas|dias)\b/,/\b(?:\d{1,2}[./-]\d{1,2}|\d{1,2} de [a-z]+|hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo|prazo|\d+ dias?)\b/],
 [/\b(?:prazo|limite|encerra|termina|encerramento)\b/,/\b(?:prazo|limite|ate|encerr\w*|termin\w*|expira|vence|vencimento|entrega)\b/],
 [/\b(?:custa|valor|preco|taxa|custo|quanto pagar)\b/,/r\$\s*\d|\b(?:reais|real|gratis|gratuit[ao]|sem custo|isento|isenta)\b/],
 [/\b(?:onde|local|endereco)\b/,/\b(?:local|endereco|rua|avenida|sala|sede|teatro|auditorio|escola|online|presencial|praca|centro|predio|biblioteca|parque|ginasio|salao|https?)\b/],
 [/\b(?:telefone|fone|whatsapp|celular)\b/,/\b(?:telefone|fone|celular|whatsapp)\b|\d{4,5}[- ]\d{4}\b/],
 [/\b(?:email|e-mail)\b/,/\S+@\S+/],
 [/\b(?:quantos|quantas|quantidade)\b/,/\d|\b(?:um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)\b/]
];
function source(turns){
 let rows=turns.slice(-30);
 while(rows.length){
  const t=lastMeaningfulTurn(rows);
  if(!inReading(t))return null;
  const m=t.input.match(read)||t.input.match(summaryRequest);
  if(m)return m[1].trim();
  rows=rows.slice(0,rows.lastIndexOf(t));
 }
 return null;
}
const quote=r=>'Trecho '+(r.i+1)+'\n“'+r.text+'”';
function findPassages(text,q){
 const features=hints.filter(([trigger])=>trigger.test(q)).map(([,test])=>test);
 const frequency=new Map();
 const terms=words(q),rows=sentences(text).map((text,i)=>{
  const s=fold(text),tokens=words(s);
  const matches=[...terms].filter(t=>tokens.has(t));
  const detail=features.filter(test=>test.test(s)).length;
  for(const token of matches)frequency.set(token,(frequency.get(token)||0)+1);
  return {i,text,matches,detail};
 });
 // Exclude request words that describe a requested field, not an entity.
 const field=new Set(['dia','data','prazo','custo','horario','telefone','endereco','local','email','mail','quantidade']);
 const anchors=[...terms].filter(w=>!field.has(w));
 const matching=rows.filter(r=>{
  if(!r.text||r.text.length>1600)return false;
  if(features.length&&!r.detail)return false;
  if(!features.length&&!r.matches.length)return false;
  if(anchors.length&&!r.matches.some(w=>anchors.includes(w)))return false;
  return true;
 });
 for(const r of matching){
  r.score=r.detail*4;
  for(const t of r.matches){
   r.score+=1+Math.log(rows.length/frequency.get(t));
  }
 }
 matching.sort((a,b)=>b.score-a.score||a.i-b.i);
 const picks=matching.filter(r=>r.score>=matching[0].score*.86);
 if(!picks.length)return 'Não encontrei essa informação no texto. Pode indicar uma palavra ou colar o trecho que falta?';
 const label=picks.length>2?'Encontrei várias passagens. Estas são as duas mais próximas.\n\n':'';
 return label+picks.slice(0,2).sort((a,b)=>a.i-b.i).map(quote).join('\n\n');
}
export function readingChat(input,turns=[]){
 if(typeof input!=='string'||input.length>8000)return null;
 const m=input.match(read);
 if(m){
  const text=m[1].trim();
  if(!text)return {text:'Cole o conteúdo depois de “Leia este texto:” para fazer perguntas sobre ele.'};
  const count=sentences(text).length;
  return {topic,text:'Li o texto. Separei '+count+(count===1?' trecho':' trechos')+' para consulta. Pergunte algo sobre ele ou peça um resumo.'};
 }
 if(input.length>280||/[\n\r;:]/.test(input)||!inReading(lastMeaningfulTurn(turns)))return null;
 const q=fold(input).replace(/^(?:jarvis[, ]+)?(?:e |agora )?/,'').replace(/[.?!]+$/,'');
 if(/^(?:sair da leitura|encerrar leitura|mudar de assunto|outro assunto)$/.test(q))return {text:'Leitura encerrada. Qual é o próximo assunto?'};
 if(/^(?:resuma|resume|resumir|faca um resumo|faz um resumo)(?: (?:o|esse|este|do|desse|deste))?(?: texto| aviso| comunicado| documento)?$/.test(q)||
    /^(?:mais curto|resuma mais|em uma frase|so uma frase|mais detalhes|em topicos)$/.test(q)){
  const text=source(turns);
  if(!text)return null;
  const synthetic='Resuma: '+text;
  const last={input:synthetic,topic:'Resumo de texto'};
  const result=summarizeInput(/^(?:mais curto|resuma mais|em uma frase|so uma frase|mais detalhes|em topicos)$/.test(q)?input:synthetic,last);
  return result&&{...result,topic};
 }
 const explicit=/^(?:no texto|segundo (?:o )?texto|de acordo com o texto|sobre (?:o|esse|este) texto)[, ]+/.test(q);
 if(!explicit&&!/^(?:quem|onde|aonde|quando|que (?:dia|horas?|documentos)|qual|quais|quanto|quantas|quantos|(?:o |a )?(?:prazo|horario|local|valor|preco|custo|taxa|telefone|whatsapp|e-mail|email|endereco|data|responsavel|documentos)|o que (?:diz|fala|consta))\b/.test(q))return null;
 if(/\b(?:meu nome|seu nome|capital|voce|vc|de hoje|hoje e|agora|me chamo|horas sao|dia e hoje|nossa conversa|meu projeto|meu jogo|publique|execute|baixe|apague|envie|instale|crie|salve)\b/.test(q)||/\d\s*[+*/%]\s*\d/.test(q))return null;
 const text=source(turns);
 if(!text)return null;
 const search=q.replace(/^(?:no texto|segundo (?:o )?texto|de acordo com o texto|sobre (?:o|esse|este) texto)[, ]+/,'');
 const role=/\b(?:responsaveis|responsavel|palestrante|organizador|organiza|coordenador|coordena|autor|autora|assinou|assinatura|contato|participantes)\b/.test(search);
 if(!explicit&&!role&&!hints.some(([re])=>re.test(q))){
  const terms=words(fold(text));
  if(![...words(search)].some(t=>terms.has(t)))return null;
 }
 return {topic,text:findPassages(text,search)};
}
