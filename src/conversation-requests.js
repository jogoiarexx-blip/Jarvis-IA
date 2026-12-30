// Closed read-only branches. Never send a fragment to a command or tool router.
import {conversationMath} from './conversation-math.js';
import {schoolMath} from './school-math.js';
import {hazard} from './home-safety.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ').replace(/[?!\.]+$/,'');
export function safetyNotice(input){
 if(input.length>1500||/^\s*(?:aprenda|ensine|memorize|fato|regra|resuma|gerar resposta)\b/i.test(input))return null;
 return hazard(fold(input));
}
const math=s=>conversationMath(s)||schoolMath(s);
export async function conversationRequest(input){
 if(input.length>300||/[\n\r;<>]/.test(input))return null;
 const q=fold(input).replace(/^(?:jarvis|por favor)[, ]+/,'');
 if(/^(?:gerenciar memorias?|minhas memorias|(?:como|onde) (?:eu )?(?:posso )?(?:ver|vejo|consultar|editar|corrigir|apagar|excluir|apago|edito)\b.*\b(?:memorias?|anotacoes|lembra de mim))$/.test(q))
  return {memory:true,text:'As anotações ficam neste navegador. Abra “Gerenciar memórias” para consultar uma nota, tocar em Editar e revisar a correção ou usar Excluir e confirmar.\n\nO histórico das conversas é separado. Em “Histórico e privacidade”, escolha se quer salvá-lo. Para rever o que ensinou ao Jarvis, abra “Ensinar e corrigir respostas”.'};
 if(/\b(?:preco|cotacao|quanto custa|valor)\b/.test(q)&&/\b(?:hoje|atual|agora|minha (?:rua|cidade|regiao)|meu bairro|perto de mim)\b/.test(q)&&!/\b(?:r\$|reais|cada|meu orcamento)\b/.test(q))
  return {text:'Não consulto preços locais em tempo real. Informe uma cotação com unidade, quantidade e frete para calcular o custo. Para comparar lojas, envie as duas cotações.'};
 const parts=q.split(/,? e (?=quanto (?:e|da) )/);
 if(parts.length===2&&parts.every(p=>/^(?:quanto (?:e|da) |calcule )?\d/.test(p))){
  const answers=parts.map(math);
  if(answers.every(Boolean))return {text:answers.map((r,i)=>(i+1)+'. '+r.text).join('\n')};
 }
 const correction=q.match(/^(?:nao|n|nn|naum) (?:quero|preciso|crie|faca|gere|execute|publique|envie|converta|apague|abra|mostre|inicie|salve|monte|prepare|use|calcule)\b[^,]*, (?:mas )?(?:so |apenas )?(?:quero saber )?((?:quanto (?:e|da)|explique|explica|o que e) .+)$/);
 if(correction){
  const positive=correction[1];
  if(/^quanto /.test(positive))return math(positive)||{text:'Qual é a conta que você quer calcular?'};
  const {explainLesson}=await import('./learning-chat.js');
  return await explainLesson(positive)||{text:'Qual conceito quer que eu explique? Não iniciei nenhuma ação.'};
 }
 if(/^(?:nao|n|nn|naum|nunca) (?:quero |preciso |gostaria de )?(?:que (?:voce |vc )?)?(?:me )?(?:ajude|ajudar|planejar|planeje|construir|construa|crie|criar|faca|fazer|gere|gerar|publique|publicar|execute|executar|envie|enviar|apague|apagar|analise|analisar|salve|salvar|(?:uma )?receita)\b/.test(q))
  return {text:'Não iniciei essa tarefa. Se quiser ajuda com outra coisa, diga o que precisa.'};
 return null;
}
