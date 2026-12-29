// Match symptom descriptions to local exercises. Suggestions are read-only.
import {quickSearch} from './study-service.js';
import {safeQuestion,compareTopics} from './semantic-search.js';
import {searchLessons} from './lesson-search.js';

const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim()
 .replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'').trim();
const exact=title=>{
 const hits=searchLessons(title).filter(x=>x.exact);
 return hits.length===1?hits[0].lesson:null;
};
const fieldModes=[
 ['test',/^(?:como (?:eu )?(?:testo|testar|verifico|validar|valido|confiro)(?: isso| se funcionou| se deu certo)?|como (?:eu )?(?:sei|saber) se (?:deu certo|funcionou|melhorou)|(?:me )?(?:mostra|mostre|da) um teste)$/],
 ['fix',/^(?:como (?:eu |posso )?(?:resolvo|resolver|corrijo|corrigir|conserto|consertar|aplico|aplicar|implementar|implemento)(?: isso| esse problema)?|qual (?:e )?a solucao|como fazer na pratica)$/],
 ['example',/^(?:(?:me )?(?:mostra|mostre|da|de|manda) )?(?:um )?exemplo(?: de codigo| pratico| disso)?$/],
 ['risk',/^(?:quais (?:sao )?(?:os )?(?:cuidados|riscos|erros comuns)|o que (?:pode dar errado|devo evitar))$/]
];
export function relatedQuestion(input,last){
 if(typeof input!=='string'||input.length>155||/[\n\r;:]/.test(input)||last?.sequence)return null;
 const q=clean(input).replace(/^e /,'').replace(/^qual e a diferenca /,'qual a diferenca ');
 if(/^(?:qual (?:e )?(?:a )?diferenca entre|compare|comparar) /.test(q)){
  const result=compareTopics(q,last);
  if(result?.options?.length===2){
   const [left,right]=result.options.map(exact);
   if(left&&right){
    return {topic:'Comparação de aulas',text:[left,right].map((r,i)=>(i+1)+'. '+r.title+'\n'+r.explanation+'\n\nNa prática\n'+r.practice).join('\n\n'),options:result.options};
   }
  }
 }
 if(!last?.topic)return null;
 if(last.topic==='Comparação de aulas'){
  const pick=q.match(/^(?:(?:me )?(?:explica|explique|detalhe|quero|mostre) )?(?:(?:o|a) )?(primeir[oa]|segund[oa]|1|2)(?: assunto| tema| opcao)?$/);
  if(!pick)return null;
  const prior=compareTopics(clean(last.input).replace(/^e /,'').replace(/^qual e a diferenca /,'qual a diferenca '),null);
  const index=/^(?:2|segund)/.test(pick[1])?1:0;
  const r=prior?.options?.[index]&&exact(prior.options[index]);
  return r?{topic:r.title,text:r.title+'\n\n'+r.explanation+'\n\n'+r.practice+'\n\n'+r.reference}:null;
 }
 const mode=fieldModes.find(([,re])=>re.test(q))?.[0];
 if(!mode)return null;
 // Preserve the usual example and tutoring paths for ordinary lessons.
 if(mode==='example'&&!/^(?:Hipótese|Como testar|Como aplicar|Exemplo|Cuidados) · /.test(last.answer))return null;
 const r=exact(last.topic.replace(/^(?:o|a|um|uma) /i,''));
 if(!r)return null;
 const demo=r.title==='Colisão contínua por varredura'?
  '\n\nExemplo em JavaScript para um ponto que se desloca à direita até uma parede vertical\nfunction contato(inicio, fim, parede) {\n  if (fim <= inicio || parede < inicio || parede > fim) return null;\n  return (parede - inicio) / (fim - inicio);\n}\ncontato(2, 12, 8) // 0.6, ou 60% do trajeto':'';
 const [label,body]={
  test:['Como testar',r.example+'\n\n'+r.exercise+'\n\nResultado esperado\n'+r.expected],
  fix:['Como aplicar',r.practice+'\n\nAtenção\n'+r.pitfalls],
  example:['Exemplo',r.example+demo+'\n\n'+r.pitfalls],
  risk:['Cuidados',r.pitfalls+'\n\n'+r.exercise]
 }[mode];
 return {topic:r.title,text:label+' · '+r.title+'\n\n'+body+'\n\n'+r.reference};
}

function normalizeSymptom(q){
 if(/\b(?:personagem|boneco|jogador|tiro|bala|projetil|inimigo)\b/.test(q)&&
    /\b(?:atravessa|atravessou|atravessando|passa por dentro d[ao]) (?:a |uma )?parede\b/.test(q)&&
    !/\b(?:nao|nunca|evitar|impedir)\b/.test(q))return 'atravessa parede';
 const repeated=/\b(?:iguais|identic[oa]s|repetid[ao]s)\b/.test(q);
 if(repeated&&/\b(?:arvores|postes|malhas|predios|objetos)\b/.test(q)&&/\b(?:mapa|jogo|fps|desenhar|cena|renderizar|muitos|muitas|centenas)\b/.test(q))return 'desenhar centenas de arvores iguais em lote';
 if(/\b(?:fps|\d+ ?hz|monitor|quadros por segundo)\b/.test(q)&&/\b(?:acelera|velocidade muda|mais rapido|mais devagar|mais lento|muda de velocidade)\b/.test(q)&&/\b(?:jogo|personagem|boneco|fisica|movimento)\b/.test(q))return 'velocidade muda com os fps';
 return q.replace(/\b(?:atravessando|atravessam|atravessou)\b/g,'atravessa')
  .replace(/\b(?:piscam|pisca|cintila)\b/g,'piscando')
  .replace(/\b(?:jitter|treme|tremendo|tremendo muito)\b/g,'treme')
  .replace(/\b(?:tenho|estou|esta|estao|anda|sempre|fica|ficam|toda hora|jogando|parece|demais|muito|me ajuda|acontece|preciso|porque|sera|consigo|resolver|resolvo|pq|meu|minha)\b/g,' ')
  .replace(/\s+/g,' ').trim();
}
export function diagnoseStudy(input){
 if(!safeQuestion(input))return null;
 const q=clean(input);
 if(/^(?:ensine|aprenda|se |verifique se|registre|lembre|crie|quero criar|quero fazer|qual (?:e )?a capital|memoria|regra|resuma|o que e |oq e |quem )/.test(q))return null;
 if(!/\b(?:jogo|game|personagem|boneco|jogador|mapa|atravessa\w*|carreg\w*|camera|funciona|tela|inimigos?|textura\w*|modelo|rede|treino|treinamento|dados|site|pagina|botao|layout|imagens|velocidade|fps|estou|fica|demora|erro|problema|quebra|parede|treme|trav\w+|pisc\w+|falha|exemplos|perco|perde|tutorial|controle|pulo|aparece|clique|sprites?|teclado|servidor|carrega|codigo|duas vezes)\b/.test(q))return null;
 const query=normalizeSymptom(q);
 const list=quickSearch(query);
 const [top,next]=list;
 if(!top||top.identifierOnly||top.exact||top.personal)return null;
 if(top.anchors<2||top.coverage<.55||top.score<10)return null;
 if(next&&next.score>=top.score*.78&&next.anchors>=2){
  const options=list.filter(x=>x.anchors>=2&&x.score>=top.score*.78).map(x=>x.lesson.title);
  return {options,text:'Qual destas situações se parece mais com o que acontece?\n\n'+options.map((t,i)=>(i+1)+'. '+t).join('\n')};
 }
 const r=top.lesson;
 if(top.anchors<3&&top.coverage<.7)return null;
 return {topic:r.title,text:'Hipótese · '+r.title+'\n\n'+r.explanation+'\n\nPrimeiro teste\n'+r.practice+'\n\n'+r.reference};
}
