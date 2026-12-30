import {isGame,fold,kinds} from './model.js';
import {propose,detectKind,makeDocument,mobileQualityWording} from './documents.js';
import {gameConversation} from '../gdd-chat.js';
export const TRANSFER='jarvis.studio.transfer.1';

export function studioIntent(input,prior){
 if(typeof input!=='string'||input.length>8000)return null;
 const q=fold(mobileQualityWording(input)||input).replace(/\s+/g,' ').replace(/^jarvis[, ]+/,'').replace(/[.!?]+$/,'');
 if(/\b(nao|nunca|deletar|apague|publique|publicar|execute|executar|automaticamente|sem|ou)\b/.test(q))return null;
 if(/\b(n|nem|exceto|apagar|excluir|enviar|instalar|salvar)\b/.test(q))return null;
 const flexible=/\b(?:(?:crie|cria|criasse|monte|montasse|fizesse|faca|gere|desenvolva|criar|montar|fazer|desenvolver|gerar)\b.{0,80}?|(?:gostaria de|queria|quero|preciso de|bora) (?:um |outro |novo |mais um ){0,2})\b(jogo|game|gdd)\b/.exec(q);
 if(/[\r\n;]/.test(input)&&!flexible)return null;
 if(/^(?:abrir |abra )?(?:o )?estudio(?: de criacao| de jogos| jarvis)?$/.test(q))return {mode:'open'};
 if(/^(?:continuar|continue|retomar|editar|melhorar|reabrir|abrir) (?:a |o |um |meu |nosso |ultimo )?(?:jogo|game|site|projeto salvo)(?: salvo)?$/.test(q))return {mode:'resume'};
 const edit=resumeCommand(input);
 if(edit)return {mode:'edit',idea:input};
 if(gameConversation(input))return {mode:'new'};
 const create=/^(?:(?:quero|vamos|pode) )?(?:crie|criar|gere|gerar|faca|fazer|monte|montar|desenvolva|desenvolver|quero) (?:pra mim |para mim )?(?:(?:um|uma|o|a|meu|minha) )?(gdd|jogo|game|site|website|portfolio|landing page|cardapio|pagina de vendas)\b/.exec(q);
 const continuation=prior?.topic==='criação de jogo'&&/^(?:(?:um |de |quero |jogo |game |com )*)(?:corrida|coleta|plataforma|sobrevivencia|exploracao|labirinto|cidade|3d)/.test(q);
 if(!create&&!continuation&&(!flexible||/^(?:como |explique|me ensine|quero aprender|quero saber)|\b(?:analise|audite|corrija|otimize|melhore|melhorar|otimizar|continuar|editar|retomar|importar|zip|aula|ensinar|aprender|ensine)\b/.test(q)))return null;
 if(/\b(?:em java|em c\+\+|em python|em rust|em c#|modular|pelo gdd|a partir do gdd|gdd anexado)\b/.test(q))return null;
 const kind=detectKind(q);
 if(!kind)return {mode:'new',idea:input};
 if(/\b3d\b/.test(q)&&!['labirinto','cidade'].includes(kind))return {mode:'new',idea:input,unsupported:true};
 return {mode:(create||flexible)?.[1]==='gdd'?'document':'proposal',idea:input};
}

export function resumeCommand(input){
 if(typeof input!=='string'||input.length>500||/[;\r\n]/.test(input))return null;
 const raw=input.trim().replace(/^jarvis[, ]+/i,'').replace(/[.!?]+$/,'');
 if(/\b(nao|nunca|deletar|apague|publique|publicar|execute|executar|automaticamente|sem|ou)\b/.test(fold(raw)))return null;
 const match=raw.match(/^(?:continuar|continue|retomar|editar|melhorar|reabrir|abrir) (?:o |meu |nosso )?(jogo|game|site|projeto) (?:chamad[oa] )?(?:"([^"]{1,64})"|“([^”]{1,64})”|([^,:]{1,64}?))(?:(?:\s+e\s+(?=adicion|alter|mud|troqu|aument|remov|diminu|coloq|deix)|\s*[:,]\s*)(.{1,260}))?$/i);
 if(!match)return null;
 const title=(match[2]||match[3]||match[4]).trim();
 if(!title||/^(?:em|do|da|no|na|de|pelo|a partir de) /i.test(title))return null;
 const noun=fold(match[1]);
 return {title,domain:noun==='projeto'?'any':noun==='site'?'site':'game',change:match[5]||''};
}
export function matchProject(shelf,command){
 return shelf.filter(entry=>{
  const s=entry.history.at(-1).project;
  return (command.domain==='any'||isGame(s)===(command.domain==='game'))&&fold(s.title)===fold(command.title);
 });
}
export function describeStudio(intent){
 const result={...intent,label:'Abrir Estúdio',text:'O Estúdio reúne jogos, GDD, sites, código e versões locais.'};
 if(intent.mode==='edit'){
  const edit=resumeCommand(intent.idea);
  return {...result,text:'Vou procurar “'+edit.title+'” entre os projetos locais do Estúdio. '+(edit.change?'Confira a proposta antes de salvar uma nova versão.':'Escolha o projeto para retomar a edição.'),label:'Localizar no Estúdio'};
 }
 if(intent.mode==='resume')return {...result,text:'Abra os projetos salvos neste navegador ou importe o arquivo projeto.json. Você pode restaurar versões sem substituir o original.',label:'Continuar projeto'};
 if(intent.mode==='new'){
  result.text=intent.unsupported?'Os modelos 3D disponíveis são cidade e labirinto. A corrida e a plataforma são 2D. Escolha o modelo para começar.':
   'Vamos criar um jogo! Você já tem um GDD? Anexe o arquivo TXT ou Markdown ou descreva a ideia. Experimente “corrida com 4 fases, 5 vidas e tema neon”. O Estúdio também cria sites e guarda versões.';
  result.label='Escolher modelo';
 }
 if(intent.mode==='document'||intent.mode==='proposal'){
  try{
   const s=propose(intent.idea);
   result.text=intent.mode==='document'&&isGame(s)?makeDocument(s):'Preparei “'+s.title+'” no modelo '+kinds[s.kind]+'. '+s.summary+
    (isGame(s)?'\n'+s.stages+' fase(s) · semente '+s.seed:'\nRevise o conteúdo de demonstração.')+
    '\nConfira a proposta no Estúdio. O pedido original fica nas anotações. A execução depende do botão Executar.';
   if(mobileQualityWording(intent.idea)&&isGame(s))result.text+='\nModo econômico selecionado. A meta visual fica nas anotações; a aparência e o desempenho precisam ser avaliados no aparelho alvo.';
   result.text+=isGame(s)?'\nAjuste por aqui com “tema neon” ou “mostre o GDD”.':'\nExperimente “Slogan: Novas ideias” ou “mostre o briefing”.';
   if(isGame(s)&&s.chapters?.[1]&&intent.mode==='proposal')result.text+='\nCampanha gerada · '+Object.entries(s.chapters).map(([i,c])=>'Fase '+i+' — '+c.theme+', pressão '+c.pressure).join(' · ');
   result.label=intent.mode==='document'?'Editar documento':'Revisar projeto';
  }catch(err){result.mode='new';result.text=err.message+' Ajuste o pedido no Estúdio.';}
 }
 return result;
}

// The idea is passed once to a new same-origin tab, never through its URL.
export function openStudio(request){
 const tab=window.open('about:blank','_blank');
 if(!tab)throw Error('O navegador bloqueou a nova aba. Abra Estúdio pelo menu lateral.');
 try{
  tab.opener=null;
  tab.sessionStorage.setItem(TRANSFER,JSON.stringify({mode:request.mode,idea:request.idea||'',document:request.document===true}));
  tab.location.replace(new URL('./studio.html',document.baseURI).href);
 }catch(e){tab.close();throw Error('Não foi possível transferir o pedido. Abra Estúdio pelo menu lateral.');}
}
