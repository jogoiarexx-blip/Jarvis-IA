import {localPhrase} from './local-language.js';
import {practicalMemory} from './practical-memory.js';
import {budgetChat,budgetTopic} from './local-budget.js';
import {hazard,repairChat} from './house-repairs.js';
import {homeProject} from './home-project.js';
import {kitchen} from './kitchen-chat.js';
const help='Como posso ajudar';
const files='Converter arquivos';
function fileHelp(q){
 const match=q.match(/^(?:(?:como |como posso |quero |preciso |pode |consegue |voce consegue |vc consegue |voce pode |vc pode )?(?:converter|transformar|converte|converta|passar) |e )?(?:de |um |uma |o |a |essa |esse )?(pdf|docx|word|excel|xlsx|csv|json|png|jpg|jpeg|webp|foto|imagem|txt) (para|pra|em|ou|vs) (pdf|docx|word|excel|xlsx|csv|json|png|jpg|jpeg|webp|html|txt)$/);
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
 let q=localPhrase(input);
 if(!q||/^(?:aprenda|ensine que|fato|regra|se |projeto|tarefa|plano|resuma|leia|gerar resposta|responder com|busca neural|pesquisar conversas|buscar aula|memorize|lembre|registre|publique|execute|salve|apague|envie)\b/.test(q))return null;
 const danger=hazard(q);
 if(danger)return danger;
 if(/^(?:oq|o que|o q) (?:ce|vc|voce|tu) (?:faz|fazem)(?: por mim| pra mim| para mim| aqui)?$/.test(q))q='ajuda';
 if(/^(?:(?:em |com )?(?:oq|o q|o que|que|como|no que|em que) (?:tudo )?(?:(?:vc|voce|voces|tu) )?(?:consegue|pode|sabe|conseguem|podem)(?: me)?(?: ajudar| fazer| ajudar a fazer| fazer por mim| fazer pra mim| fazer para mim| fazer aqui| me ajudar a fazer)|quais (?:sao )?(?:as )?suas (?:funcoes|habilidades|capacidades)|menu de ajuda|ajuda)$/.test(q))
  return {topic:help,text:'Posso ajudar com tarefas do dia a dia e projetos. Experimente uma destas perguntas.\n\n• Compras — “Montar orçamento de compras de 500 reais”. Adicione itens e baixe a planilha em CSV.\n• Construção — “Quero construir uma casa em um terreno de 10 x 20 m.”\n• Consertos — “Minha torneira está pingando.”\n• Cozinha — “Tenho banana e aveia. O que posso fazer?”\n• Arquivos — “Converta esta foto para PDF.” Use o clipe para anexar.\n\nPara resolver por etapas, diga “planejar viagem”, “planejar compra” ou “quero estudar 150 páginas em 6 dias”. Use “o que falta?” e “confira sua resposta” durante o cálculo.\n\nTambém faço contas, converto medidas, resumo textos e ajudo com sites, programação e jogos. Para procurar uma aula, diga “explorar português” ou “explorar jogos”. Peça “me faça uma pergunta” para praticar ou “simulado” para responder cinco questões com nota. Para começar do zero, diga “trilha de programação”, “trilha de sites”, “trilha de jogos” ou “trilha de IA”.'};
 const file=fileHelp(q.replace(/,? (?:pra mim|para mim)$/,''));
 if(/\b(?:converter?|converta|transform\w*|passar|export\w*)\b/.test(q)&&/\b(?:arquivo|pdf|foto|imagem|docx|csv|planilha|json|word|anexo)\b/.test(q)){
  if(/\b(?:nao|naum|n|nn|nunca|nem|sem)\b/.test(q))return {text:'Não preparei nenhum plano de conversão. O arquivo permanece intacto.'};
  if(/\b(?:envie|enviar|email|e-mail|mande|publique|apague|apagar)\b/.test(q))return {text:'Não faço envio por e-mail nem altero o original. Quer preparar apenas a conversão local? Informe o formato de origem e o de destino.'};
 }
 if(file)return file;
 if(/^(?:(?:vc |voce )?(?:pode|poderia|consegue|quero|preciso) )?(?:converte|converter|converta|transformar|transforme) (?:(?:a|o|essa|esse|esta|este|minha|meu) )?(?:foto|imagem|documento|planilha|arquivo)(?: ai)?$/.test(q))
  return {topic:files,text:'Para qual formato você quer converter? Use o clipe para anexar o arquivo e escolha um dos formatos disponíveis. Para uma foto, por exemplo, você pode pedir PDF, PNG, JPEG ou WebP.'};
 if(/^(?:conversoes(?: de arquivos)?|converter arquivos?|conversao de arquivos?)$/.test(q)||
  /\b(?:converter|converta|converte|transforma|transformar|transforme|passar|passe|mudar|conversao)\b/.test(q)&&/\b(?:arquivos?|documentos?|imagens|imagem|fotos?|planilhas?|formatos?|webp|jpe?g|png|pdf|word|docx|xlsx|excel|csv|txt|json|html|wav)\b/.test(q)&&!/\b(?:codigo|javascript|python|site|programar|funcao|biblioteca)\b/.test(q))
  return {topic:files,text:'Use o clipe para anexar um arquivo de até 32 MiB e escreva o formato desejado, por exemplo “para PDF”. Revise o plano, toque em “Executar plano aprovado” e depois em “Baixar”.\n\n• Fotos e imagens → PDF, WebP, PNG ou JPEG\n• PDF com texto, Word (.docx) e texto → TXT, DOCX, HTML ou PDF\n• CSV ↔ Excel (.xlsx) e CSV ↔ JSON tabular. CSV e JSON também viram tabelas HTML\n• Áudio compatível → WAV\n\nA conversão de documentos trabalha com o texto e pode perder o layout. Alguns formatos precisam carregar bibliotecas na primeira utilização. O original é preservado.'};

 const {history,requested}=practicalMemory(q,turns);
 const last=history.at(-1);
 if(requested){
  if(!last)return {text:'Não encontrei esse assunto no histórico desta conversa. Diga os dados de novo para começar.'};
  if(requested===budgetTopic)q='retomar compras';
  else if(requested==='Receita · ')q='modo de preparo';
  else if(requested==='Conserto · '){
   // Rebuild the last observation using the original topic, never replay an action.
   const detail=repairChat(last.q,{topic:last.topic,q:''});
   if(detail?.topic===last.topic)return detail;
   q='proximo passo';
  }
  else q='resumo do projeto';
 }
 return budgetChat(q,history)||homeProject(q,history)||repairChat(q,last)||kitchen(q,history);
}
