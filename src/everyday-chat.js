import {lastMeaningfulTurn} from './social-dialogue.js';
import {hazard,repairChat} from './house-repairs.js';
import {homeProject} from './home-project.js';
import {kitchen} from './kitchen-chat.js';
const normalize=input=>input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ')
 .replace(/^(?:(?:oi|ola|bom dia|boa tarde|boa noite|jarvis|jarves|por favor|pfv)[,!. ]+){1,4}/,'')
 .replace(/[.!?]+$/,'').replace(/,? (?:por favor|pfv)$/,'');
const help='Como posso ajudar';
const files='Converter arquivos';
function fileHelp(q){
 const match=q.match(/^(?:(?:como |quero |preciso |pode |voce pode |vc pode )?(?:converter|transformar|converte|converta|passar) |e )?(?:de |um |uma |o |a |essa |esse )?(pdf|docx|word|excel|xlsx|csv|json|png|jpg|jpeg|webp|foto|imagem|txt) (para|pra|em|ou|vs) (pdf|docx|word|excel|xlsx|csv|json|png|jpg|jpeg|webp|html|txt)$/);
 if(!match)return null;
 const canonical=s=>({word:'docx',excel:'xlsx',jpg:'jpeg'})[s]||s;
 const src=canonical(match[1]),dst=canonical(match[3]);
 const pictures=['jpeg','webp','png','foto','imagem'];
 if(['ou','vs'].includes(match[2])){
  if(!pictures.includes(src)||!pictures.includes(dst))return null;
  return {topic:files,text:'PNG preserva detalhes e transparência, uma boa escolha para logotipos e capturas de tela. JPEG é útil para fotos sem transparência. WebP aceita transparência e costuma reduzir o tamanho. Para o site, compare nitidez e tamanho antes de substituir o original.'};
 }
 let detail;
 if(pictures.includes(src)&&dst==='pdf')detail='A foto vai para uma página A4 com fundo branco, sem corte. O texto da foto não vira texto editável.';
 else if(pictures.includes(src)&&pictures.includes(dst)&&!['foto','imagem'].includes(dst))detail='Será gerada uma imagem estática. Animação e metadados podem se perder. JPEG não preserva transparência.';
 else if(['docx','pdf','txt'].includes(src)&&['txt','docx','pdf','html'].includes(dst))detail='O conversor aproveita o texto, sem garantir a formatação. Se o PDF for uma digitalização sem texto, a conversão direta pode falhar.';
 else if(['csv','json'].includes(src)&&dst==='html')detail='Você receberá uma página com a tabela formatada. Textos serão exibidos como dados.';
 else if(src==='csv'&&['json','xlsx'].includes(dst)||['json','xlsx'].includes(src)&&dst==='csv')detail='Confira o separador CSV. Para JSON, use uma lista de objetos simples. De um XLSX será usada a primeira aba.';
 else return {topic:files,text:'Não encontrei essa conversão direta. Anexe o arquivo pelo clipe para ver os formatos sugeridos.'};
 return {topic:files,text:'Use o clipe para anexar o arquivo e escreva “para '+dst.toUpperCase()+'”. Revise o plano, toque em “Executar plano aprovado” e depois em “Baixar”.\n\n'+detail};
}
export function everydayChat(input,turns=[]){
 if(typeof input!=='string'||input.length>450||/[\n\r;<>]/.test(input))return null;
 const q=normalize(input);
 if(!q||/^(?:aprenda|ensine que|fato|regra|se |projeto|tarefa|plano|resuma|leia|gerar resposta|responder com|busca neural|pesquisar conversas|buscar aula|memorize|lembre|registre|publique|execute|salve|apague|envie)\b/.test(q))return null;
 if(/^(?:(?:em |com )?(?:oq|o q|o que|que|como|no que|em que) (?:tudo )?(?:(?:vc|voce|voces|tu) )?(?:consegue|pode|sabe|conseguem|podem)(?: me)?(?: ajudar| fazer| ajudar a fazer| fazer por mim| fazer pra mim| fazer para mim| fazer aqui| me ajudar a fazer)|quais (?:sao )?(?:as )?suas (?:funcoes|habilidades|capacidades)|menu de ajuda|ajuda)$/.test(q))
  return {topic:help,text:'Posso ajudar com tarefas do dia a dia e projetos. Experimente uma destas perguntas.\n\n• Construção — “Quero construir uma casa em um terreno de 10 x 20 m.”\n• Consertos — “Minha torneira está pingando.”\n• Cozinha — “Tenho banana e aveia. O que posso fazer?”\n• Arquivos — “Converta esta foto para PDF.” Use o clipe para anexar.\n\nTambém faço contas, converto medidas, resumo textos e ajudo com sites, programação e jogos. Para procurar uma aula, diga “explorar português” ou “explorar jogos”. Peça “me faça uma pergunta” para praticar ou “simulado” para responder cinco questões com nota. Para começar do zero, diga “trilha de programação”, “trilha de sites”, “trilha de jogos” ou “trilha de IA”.'};
 const file=fileHelp(q);
 if(file)return file;
 if(/^(?:(?:vc |voce )?(?:pode|poderia|consegue|quero|preciso) )?(?:converte|converter|converta|transformar|transforme) (?:(?:a|o|essa|esse|esta|este|minha|meu) )?(?:foto|imagem|documento|planilha|arquivo)$/.test(q))
  return {topic:files,text:'Para qual formato você quer converter? Use o clipe para anexar o arquivo e escolha um dos formatos disponíveis. Para uma foto, por exemplo, você pode pedir PDF, PNG, JPEG ou WebP.'};
 if(/^(?:conversoes(?: de arquivos)?|converter arquivos?|conversao de arquivos?)$/.test(q)||
  /\b(?:converter|converta|converte|transforma|transformar|transforme|passar|passe|mudar|conversao)\b/.test(q)&&/\b(?:arquivos?|documentos?|imagens|imagem|fotos?|planilhas?|formatos?|webp|jpe?g|png|pdf|word|docx|xlsx|excel|csv|txt|json|html|wav)\b/.test(q)&&!/\b(?:codigo|javascript|python|site|programar|funcao|biblioteca)\b/.test(q))
  return {topic:files,text:'Use o clipe para anexar um arquivo de até 32 MiB e escreva o formato desejado, por exemplo “para PDF”. Revise o plano, toque em “Executar plano aprovado” e depois em “Baixar”.\n\n• Fotos e imagens → PDF, WebP, PNG ou JPEG\n• PDF com texto, Word (.docx) e texto → TXT, DOCX, HTML ou PDF\n• CSV ↔ Excel (.xlsx) e CSV ↔ JSON tabular. CSV e JSON também viram tabelas HTML\n• Áudio compatível → WAV\n\nA conversão de documentos trabalha com o texto e pode perder o layout. Alguns formatos precisam carregar bibliotecas na primeira utilização. O original é preservado.'};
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
