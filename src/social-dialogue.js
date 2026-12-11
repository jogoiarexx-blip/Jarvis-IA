// CP55: bounded social dialogue, no implied consent, no new stored data.
import {greetingPrefix} from './basic-conversation.js';
import {profile} from './personality.js';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[, ]+(?:jarvis|jarves)[.!?]*$/,'').replace(/[.!?]+$/,'').trim().replace(/[ \t]+/g,' ');
export function socialIntent(input){
 if(typeof input!=='string'||!input.trim()||input.length>160||/[\r\n;:]/.test(input))return null;
 const {greeted,rest}=greetingPrefix(input);const s=greeted?rest:norm(input);
 if(greeted&&!s)return 'greeting';
 if(/^(?:obrigad[oa](?: mesmo)?|muito obrigad[oa]|valeu(?: mesmo)?|vlw|agradeco|brigad[oa])$/.test(s))return 'thanks';
 if(/^(?:beleza|blz|entendi|entendido|certo|ok|okay|ta bom|tranquilo|show|perfeito|legal|boa|otimo|excelente|bacana)$/.test(s))return 'ack';
 if(/^(?:tudo bem|tudo certo|como (?:voce esta|vc ta|voce ta|vai voce|vai)|e ai|eae|fala jarvis|esta ai|ta ai|voce esta ai|vc ta ai)$/.test(s))return 'presence';
 if(/^(?:ate logo|ate mais|ate amanha|tchau|falou|vou nessa)$/.test(s))return 'bye';
 if(/^(?:desculpa|desculpe|foi mal|me desculpe)$/.test(s))return 'apology';
 if(/^(?:nao entendi|nao ficou claro|ficou confuso|nao gostei da resposta|isso esta errado|essa resposta esta errada|voce errou|vc errou)$/.test(s))return 'repair';
 if(/^(?:repita (?:a |sua )?(?:ultima )?resposta|repete (?:a |sua )?(?:ultima )?resposta|pode repetir|repita o que disse)$/.test(s))return 'repeat';
 if(/^(?:continue|continua|proxima|proximo|pode continuar|pode prosseguir|vamos continuar)$/.test(s))return 'ambiguous';
 return null;
}
// Static variants per mode; previous identical social reply is avoided when possible.
const lines={
 greeting:['Olá! Como posso ajudar você hoje?','Oi! Estou aqui. O que vamos fazer?','Olá! Pronto para ajudar.'],
 thanks:['De nada.','Por nada.','À disposição.'],
 ack:['Entendido. Nenhuma ação foi executada.','Certo. Nenhuma ação foi autorizada.'],
 presence:['Tudo certo por aqui! Como posso ajudar?','Estou pronto para conversar. E você, tudo bem?'],
 bye:['Até mais.','Até a próxima.'],
 apology:['Tudo bem. Podemos continuar.','Sem problema. Como posso ajudar?'],
 repair:['Posso tentar esclarecer. Qual parte ficou confusa ou incorreta?','Indique o trecho que precisa de revisão. Não vou assumir que está correto.'],
 ambiguous:['Qual assunto ou tarefa você quer continuar? Se houver um plano, revise e autorize no controle correspondente.','Informe a próxima etapa. Esta mensagem não autoriza executar ou publicar tarefas.']
};
const preferred={formal:0,technical:0,friendly:1,jarvis:2,concise:0};
export function socialReply(kind,p={},turns=[]){
 if(kind==='repeat'){const last=turns.at(-1);return last?.answer?{text:'Última resposta (repetição, sem executar novamente):\n'+String(last.answer).slice(0,3900),bridge:false}:{text:'Ainda não há resposta para repetir.',bridge:false};}
 const choices=lines[kind];if(!choices)return null;
 const previous=turns.at(-1)?.answer||'',base=preferred[profile(p).tone]??0;let i=Math.min(base,choices.length-1);
 if(choices[i]===previous)i=(i+1)%choices.length;
 return {text:choices[i],bridge:kind==='thanks'||kind==='ack'};
}
// Only skip exact replies produced by the social layer. An attachment, error or
// command with similar user wording must not become a bridge to stale context.
export function lastMeaningfulTurn(turns){
 if(!Array.isArray(turns))return null;
 for(let i=turns.length-1,skipped=0;i>=0&&skipped<=3;i--){
 const t=turns[i],kind=socialIntent(t?.input);
 if((kind==='thanks'||kind==='ack')&&lines[kind].includes(t.answer)){skipped++;continue;}
 return t||null;
 }return null;
}
