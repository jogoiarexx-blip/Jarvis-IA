const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const validItem=text=>typeof text==='string'&&text.length<=80&&/^[\p{L}\p{N}][\p{L}\p{N} ._+&/-]*$/u.test(text);
const ordinals=['primeir','segund','terceir','quart','quint','sext'];
const counts={duas:2,dois:2,tres:3,quatro:4,cinco:5,seis:6};

export function validateSequence(value){
 if(!value||!['study','project'].includes(value.mode)||!Array.isArray(value.items)||value.items.length<2||value.items.length>6||
    !Array.from(value.items).every(validItem)||new Set(value.items.map(fold)).size!==value.items.length||
    !Number.isInteger(value.index)||value.index<(value.mode==='study'?0:-1)||value.index>=value.items.length){
  throw Error('Sequência de conversa inválida');
 }
 return {mode:value.mode,index:value.index,items:value.items.slice()};
}

function parseItems(text){
 const items=text.split(/\s*[,]\s*/);
 const last=items.pop();
 const conjunction=last.toLowerCase().lastIndexOf(' e ');
 if(/^e\s/i.test(last))items.push(last.replace(/^e\s+/i,''));
 else if(conjunction>=0)items.push(last.slice(0,conjunction),last.slice(conjunction+3));
 else items.push(last);
 return items.map(item=>item.trim());
}

function newSequence(text){
 const study=text.match(/^(?:vamos|quero) estudar(?: uma sequência de| uma sequencia de)?(?: (?:dois|tr[eê]s|quatro|cinco|seis))?(?: (?:temas|assuntos|tópicos|topicos))?[: ]+(.+?)(?:[.!]\s*(?:(?:comece|começa) pelo primeiro|comece do início))?$/i);
 const projects=text.match(/^(?:tenho|estou entre) (?:(duas|dois|tr[eê]s|quatro|cinco|seis) )?projetos?[:, ]+(.+)$/i);
 if(!study&&!projects)return null;
 const items=parseItems(study?.[1]??projects[2]);
 if(items.length<2)return null;
 let count=projects?.[1];
 if(study)count=fold(text.slice(0,text.indexOf(study[1]))).match(/\b(dois|tres|quatro|cinco|seis)\b/)?.[1];
 if(count&&items.length!==counts[fold(count)])return null;
 try{return validateSequence({mode:study?'study':'project',items,index:study?0:-1});}
 catch{return null;}
}

function selection(text){
 const ordinal=text.match(/^(?:nao,? )?(?:(?:quero|escolho|vamos (?:para|pro|pra)|pule (?:para|pro|pra)) )?(?:o |a )?(primeir|segund|terceir|quart|quint|sext)[oa](?: (?:tema|projeto|opcao))?$/);
 if(ordinal)return ordinals.indexOf(ordinal[1]);
 const numeric=text.match(/^(?:(?:opcao|tema|projeto|numero) )?([1-9])$/);
 return numeric?Number(numeric[1])-1:null;
}

function numbered(items){return items.map((item,index)=>`${index+1}. ${item}`).join('\n');}

const studyBasics=new Map([
 ['texturas','Texturas dão cor e outros detalhes à superfície dos objetos. Em jogos, use mipmaps, compressão e reaproveitamento para reduzir o custo de memória.'],
 ['iluminacao','A iluminação ajuda a distinguir formas e dá profundidade à cena. Use luzes e sombras em pontos importantes e meça o custo delas no desempenho.']
]);

async function studyAnswer(sequence){
 const {items,index}=sequence,topic=items[index];
 const {searchTechnical}=await import('./technical-library.js');
 const [match]=searchTechnical(topic,{limit:1});
 const explanation=studyBasics.get(fold(topic))||(match?.score>=100?match.note.definition:'Ainda não tenho uma explicação local para esse tema.');
 return {sequence,topic,text:`Tema ${index+1} de ${items.length} — ${topic}\n${explanation}`};
}

export async function dialogueSequence(input,prior){
 if(typeof input!=='string'||input.length>500||/[;\r\n]/.test(input))return null;
 const raw=input.trim().replace(/^(?:jarvis|jarves)[, ]+/i,'').replace(/[.!?]+$/,'').trim();
 const text=fold(raw).replace(/\s+/g,' ');
 if(!/[?]/.test(input)&&!/[!?]/.test(raw)){
  const started=newSequence(raw);
  if(started?.mode==='study')return studyAnswer(started);
  if(started)return {sequence:started,text:'Qual projeto você quer desenvolver agora?\n'+numbered(started.items)};
 }

 const requested=selection(text);
 const next=/^(?:prox|proxima|proximo|procima|seguinte|continue|continua|pode continuar|pode prosseguir|vamos continuar)(?: (?:tema|etapa))?$/.test(text);
 const previous=/^(?:anterior|volta|volte|tema anterior|voltar um tema)$/.test(text);
 const recap=/^(?:onde paramos|em (?:qual|que) tema estamos|qual (?:e )?o tema atual)$/.test(text);
 if(!prior){
  if(requested!==null&&!/^\d$/.test(text))return {text:'A qual lista você se refere? Envie as opções para eu identificar a escolha.'};
  if(recap)return {text:'Qual sequência de estudo você quer retomar?'};
  return null;
 }

 const {items,mode,index}=prior;
 if(mode==='project'){
  const named=items.findIndex(item=>fold(item)===text);
  const chosen=requested??named;
  if(chosen===-1)return null;
  if(chosen>=items.length)return {sequence:prior,text:'Essa posição não está na lista. Escolha uma destas opções:\n'+numbered(items)};
  return {sequence:{...prior,index:chosen},text:`Você escolheu ${items[chosen]}. Qual melhoria quer priorizar nesse projeto?`};
 }

 if(requested===null&&!next&&!previous&&!recap)return null;
 const destination=requested??index+Number(next)-Number(previous);
 if(destination<0)return {sequence:prior,topic:items[index],text:'Já estamos no primeiro tema: '+items[0]+'.'};
 if(destination>=items.length){
  const text=next?`Você chegou ao último tema da sequência: ${items[index]}. Diga “anterior” para rever ou envie uma nova lista.`:'Essa posição não está na sequência.\n'+numbered(items);
  return {sequence:prior,topic:items[index],text};
 }
 return studyAnswer({...prior,index:destination});
}
