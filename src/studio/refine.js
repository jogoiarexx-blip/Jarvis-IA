import {urbanChange} from './urban.js';
import {lastMeaningfulTurn} from '../social-dialogue.js';
import {fields,fold,isCanvas,isGame,kinds,palettes,serialize,validate} from './model.js';
import {makeDocument,propose,stagePlan} from './documents.js';

const base='proposta do estúdio',edit='ajuste do estúdio',doc='GDD do estúdio';
export function proposalTopic(mode){
 return ({proposal:base,document:doc,refine:edit})[mode]||null;
}
const number='(?:[0-9]{1,6}|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)';
const amount=new RegExp('^(?:(?:adicione|adicionar|some|mais|retire|remova|menos|coloque|defina|quero) )?'+number+' (?:fases?|vidas?|cristais|segundos?)$');
function command(raw){
 if(typeof raw!=='string'||raw.length>600||/[;\n\r?]/.test(raw))return null;
 const text=raw.trim().replace(/^(?:jarvis[, ]+)?(?:agora |e )?/i,'').replace(/[.!]+$/,'');
 const q=fold(text);
 if(/\b(nao|nunca|sem|nem|ou|executar|execute|publique|publicar|apague|exclua|salve|salvar)\b/.test(q))return null;
 if(/^(?:desfazer ajuste|desfaca o ultimo ajuste|desfazer ultimo ajuste)$/.test(q))return {undo:true};
 if(/^(?:mostrar|mostre|ver|gere) (?:o |a )?(?:gdd|briefing|proposta)$/.test(q))return {show:true};
 if(/^(?:slogan|resumo|botao|contato|titulo)\s*:\s*\S/.test(q)||/^(?:adicione|inclua) (?:um )?(?:item|cartao|produto)\s*:? .+\|.+/.test(q))return {literal:text};
 const phase=q.match(/^(?:na )?fase (\d{1,2})[:,]? (.+)$/);
 const parts=(phase?phase[2]:q).split(/\s*,\s*| e /);
 if(parts.length>6||!parts.every(p=>urbanChange(p)||amount.test(p)||/^(?:(?:mude|troque|altere|coloque) (?:o )?)?tema (?:para )?(?:neon|aurora|glacial|floresta|litoral|praia|selva|noturno)$/.test(p)||
 /^(?:velocidade|dificuldade|semente|pressao|meta) (?:para )?\d{1,7}%?$/.test(p)||
 /^(?:mais rapido|mais lento|facil|dificil|modo economico|chuva|neve|ceu limpo|(?:carro|jogador|personagem) (?:azul|verde|vermelho|roxo|amarelo|branco|laranja|rosa))$/.test(p)))return null;
 return {parts,rawParts:text.split(/\s*,\s*| e /i),level:phase?Number(phase[1]):null};
}
function update(s,c){
 if(c.literal){
  if(isGame(s)&&!/^(titulo|resumo)\s*:/.test(fold(c.literal)))throw Error('Esse campo pertence a um site.');
  if(!isGame(s)&&/^(adicione|inclua)/.test(fold(c.literal))){
   const item=c.literal.replace(/^(?:adicione|inclua) (?:um )?(?:cart[aã]o|item|produto)\s*:?\s+/i,'');
   return validate({...s,items:s.items+'\n'+item});
  }
  const key={titulo:'title',resumo:'summary',slogan:'summary',botao:'cta',contato:'contact'}[fold(c.literal.split(':')[0])];
  return validate({...s,[key]:c.literal.slice(c.literal.indexOf(':')+1).trim()});
 }
 const local=c.level!==null;
 if(local&&(!isCanvas(s)||c.level<1||c.level>s.stages))throw Error('Escolha uma fase existente de um jogo 2D.');
 const row={...s.chapters[c.level]};
 const used=new Set();
 for(const p of c.parts){
  const change=urbanChange(p);
  if(change&&s.kind!=='cidade'&&!['paint','skin'].includes(change[0]))throw Error('Esse ajuste exige o modelo Cidade 3D.');
  const urban=s.kind==='cidade'&&!local&&change;
  if(urban){
   const [k,value]=urban;
   if(used.has(k))throw Error('Informe só um valor por ajuste.');
   used.add(k);
   s=['mechanic','tech'].includes(k)?propose(c.rawParts[c.parts.indexOf(p)],s):validate({...s,[k]:value});continue;
  }
  const key=/\btema /.test(p)?'theme':/fases?$/.test(p)?'stages':/vidas?$/.test(p)?'lives':/cristais$/.test(p)?'goal':/segundos?$/.test(p)?'duration':
   /^semente/.test(p)?'seed':/^meta/.test(p)?'target':/^pressao/.test(p)?'pressure':/^(velocidade|mais rapido|mais lento)/.test(p)?'speed':
   /^(facil|dificil|dificuldade)/.test(p)?'difficulty':/^(chuva|neve|ceu limpo)/.test(p)?'weather':p==='modo economico'?'quality':'skin';
  if(used.has(key))throw Error('Informe só um valor para cada ajuste por mensagem.');
  used.add(key);
  if(local){
   if(!['theme','seed','target','pressure'].includes(key))throw Error('Por fase, use tema, meta, pressão ou semente.');
   if(key==='target'&&row.layout&&s.kind==='coleta')throw Error('Edite os cristais no mapa personalizado.');
   row[key]=key==='theme'?propose(p,s).theme:Number(p.match(/\d+/)[0]);
   continue;
  }
  if(['target','pressure'].includes(key)||(!isGame(s)&&key!=='theme')||
   (!isCanvas(s)&&!['theme','goal','seed','quality'].includes(key))||
   (key==='goal'&&!['plataforma','coleta','labirinto','cidade'].includes(s.kind))||
   (key==='duration'&&!['corrida','sobrevivencia'].includes(s.kind)))throw Error('Esse ajuste não se aplica ao modelo. Para uma meta específica, indique a fase.');
  const next=propose(p,s);
  s=validate({...s,[key]:next[key],chapters:next.chapters});
 }
 return local?validate({...s,chapters:{...s.chapters,[c.level]:row}}):s;
}
function diff(a,b){
 const rows=[];
 for(const [k,label] of Object.entries(fields)){
  if(JSON.stringify(a[k])===JSON.stringify(b[k]))continue;
  const value=s=>k==='theme'?palettes[s.theme][0]:k==='items'?s.items.split('\n').length+' itens':String(s[k]||'—');
  if(k!=='chapters'){rows.push(label+' · '+value(a)+' → '+value(b));continue;}
  const before=stagePlan(a),after=stagePlan(b);
  for(const level of new Set([...Object.keys(a.chapters),...Object.keys(b.chapters)])){
   if(JSON.stringify(a.chapters[level])===JSON.stringify(b.chapters[level]))continue;
   const describe=t=>t?palettes[t.theme][0]+', meta '+t.target+', pressão '+t.pressure+', semente '+t.seed:'fora da campanha';
   rows.push('Fase '+level+' · '+describe(before[level-1])+' → '+describe(after[level-1]));
  }
 }
 return rows.join('\n');
}
// Replay only explicit Studio turns in this conversation. Never read saved projects.
export function refine(input,turns){
 const cmd=command(input);
 if(!cmd)return null;
 const history=turns.slice(-30),steps=[];
 let root;
 while(history.length){
  const t=lastMeaningfulTurn(history);
  if(!t)return null;
  if(t.topic===base||t.topic===doc){root=t;break;}
  if(t.topic!==edit)return null;
  steps.unshift(t.input);history.length=history.lastIndexOf(t);
 }
 if(!root)return null;
 const stack=[];
 try{stack.push(propose(root.input));}catch{return null;}
 function apply(c){
  const current=stack.at(-1);
  if(c.show)return;
  if(c.undo){
   if(stack.length===1)throw Error('Não há outro ajuste para desfazer.');
   stack.pop();return;
  }
  const next=update(current,c);
  if(!Object.keys(fields).some(k=>JSON.stringify(current[k])!==JSON.stringify(next[k])))throw Error('Nenhuma alteração reconhecida.');
  stack.push(next);
 }
 for(const raw of steps){
  const c=command(raw);
  if(!c)return null;
  try{apply(c);}catch{ /* Rejected adjustments leave the previous proposal intact. */ }
 }
 const prev=stack.at(-1);
 let message;
 try{apply(cmd);message=cmd.show?makeDocument(prev):diff(prev,stack.at(-1));}
 catch(e){message='Proposta preservada. '+e.message;}
 const s=stack.at(-1);
 return {mode:'refine',idea:serialize(s),document:cmd.show||root.topic===doc,
  text:'Proposta · '+s.title+' · '+kinds[s.kind]+'\n'+message+'\nRevise no Estúdio antes de salvar ou executar.',
  label:'Revisar proposta'};
}
