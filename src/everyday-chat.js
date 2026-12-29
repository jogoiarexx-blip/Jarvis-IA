import {lastMeaningfulTurn} from './social-dialogue.js';
import {hazard,repairChat} from './house-repairs.js';
import {homeProject} from './home-project.js';
import {kitchen} from './kitchen-chat.js';
const normalize=input=>input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ')
 .replace(/^(?:(?:oi|ola|bom dia|boa tarde|boa noite|jarvis|jarves|por favor|pfv)[,!. ]+){1,4}/,'')
 .replace(/[.!?]+$/,'').replace(/,? (?:por favor|pfv)$/,'');
const help='Como posso ajudar';
const files='Converter arquivos';
export function everydayChat(input,turns=[]){
 if(typeof input!=='string'||input.length>450||/[\n\r;<>]/.test(input))return null;
 const q=normalize(input);
 if(!q||/^(?:aprenda|ensine que|fato|regra|se |projeto|tarefa|plano|resuma|leia|gerar resposta|responder com|busca neural|pesquisar conversas|buscar aula|memorize|lembre|registre|publique|execute|salve|apague|envie)\b/.test(q))return null;
 if(/^(?:(?:em |com )?(?:oq|o q|o que|que|como|no que|em que) (?:tudo )?(?:(?:vc|voce|voces|tu) )?(?:consegue|pode|sabe|conseguem|podem)(?: me)?(?: ajudar| fazer| ajudar a fazer| fazer por mim| fazer pra mim| fazer para mim| fazer aqui| me ajudar a fazer)|quais (?:sao )?(?:as )?suas (?:funcoes|habilidades|capacidades)|menu de ajuda|ajuda)$/.test(q))
  return {topic:help,text:'Posso ajudar com tarefas do dia a dia e projetos. Experimente uma destas perguntas.\n\n• Construção — “Quero construir uma casa em um terreno de 10 x 20 m.”\n• Consertos — “Minha torneira está pingando.”\n• Cozinha — “Tenho banana e aveia. O que posso fazer?”\n• Arquivos — “Converta esta foto para PDF.” Use o clipe para anexar.\n\nTambém faço contas, converto medidas, resumo textos e ajudo com sites, programação e jogos. O que você quer resolver primeiro?'};
 if(/^(?:(?:vc |voce )?(?:pode|poderia|consegue|quero|preciso) )?(?:converte|converter|converta|transformar|transforme) (?:(?:a|o|essa|esse|esta|este|minha|meu) )?(?:foto|imagem|documento|planilha|arquivo)$/.test(q))
  return {topic:files,text:'Para qual formato você quer converter? Use o clipe para anexar o arquivo e escolha um dos formatos disponíveis. Para uma foto, por exemplo, você pode pedir PDF, PNG, JPEG ou WebP.'};
 if(/^(?:conversoes(?: de arquivos)?|converter arquivos?|conversao de arquivos?)$/.test(q)||
  /\b(?:converter|converta|converte|transforma|transformar|transforme|passar|passe|mudar|conversao)\b/.test(q)&&/\b(?:arquivos?|documentos?|imagens|imagem|fotos?|planilhas?|formatos?|webp|jpe?g|png|pdf|word|docx|xlsx|excel|csv|txt|json|html|wav)\b/.test(q)&&!/\b(?:codigo|javascript|python|site|programar|funcao|biblioteca)\b/.test(q))
  return {topic:files,text:'Use o clipe para anexar um arquivo de até 32 MiB e escreva o formato desejado, por exemplo “para PDF”. Revise o plano, toque em “Executar plano aprovado” e depois em “Baixar”.\n\n• Fotos e imagens → PDF, WebP, PNG ou JPEG\n• PDF com texto, Word (.docx) e texto → TXT, DOCX, HTML ou PDF\n• CSV ↔ Excel (.xlsx) e CSV ↔ JSON tabular\n• Áudio compatível → WAV\n\nA conversão de documentos trabalha com o texto e pode perder o layout. Alguns formatos precisam carregar bibliotecas na primeira utilização. O original é preservado.'};
 const safety=hazard(q);
 if(safety)return safety;
 const history=[];
 // Only follow the current subject. Ignore genuine acknowledgements.
 let end=turns.length;
 while(end>0&&history.length<12){
  const t=lastMeaningfulTurn(turns.slice(0,end));
  if(!t||!t.topic||!/^(?:Receita|Conserto|Planejar a casa|Calcular piso|Calcular tinta)/.test(t.topic))break;
  history.unshift({...t,q:normalize(t.input)});
  end=turns.lastIndexOf(t,end-1);
 }
 return homeProject(q,history)||repairChat(q,history.at(-1))||kitchen(q,history);
}
