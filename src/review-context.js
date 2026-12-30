import {questionFrame,equivalentReplies,exactReply,formatReviewedMatch} from './chat-replies.js';
import {lastMeaningfulTurn} from './social-dialogue.js';

const followups=[
 [/^(?:como (?:eu )?(?:uso|aplico|usar|aplicar|utilizar) (?:isso|isto)(?: na pr[aá]tica)?|na pr[aá]tica)$/i,'Como usar '],
 [/^(?:um exemplo|exemplo|me (?:d[aá]|d[eê]|mostra|mostre) um exemplo)(?: disso)?$/i,'Me dê um exemplo de '],
 [/^(?:quais (?:s[aã]o )?)?(?:os )?riscos(?: disso)?$/i,'Quais os riscos de '],
 [/^(?:quais (?:s[aã]o )?)?(?:os )?limites(?: disso)?$/i,'Quais os limites de '],
 [/^(?:quais (?:s[aã]o )?)?(?:as )?fontes(?: disso)?$/i,'Quais as fontes de '],
 [/^(?:pra|para) que (?:isso serve|serve isso)$/i,'Para que serve ']
];
export function followupPrefix(input){
 if(typeof input!=='string'||input.length>100||/[\r\n;]/.test(input))return null;
 const q=input.trim().replace(/^(?:jarvis[, ]+)?(?:e )?/i,'').replace(/[?!.]+$/,'').trim();
 return followups.find(([re])=>re.test(q))?.[1]||null;
}
const norm=s=>s.normalize('NFC').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');

// A chain of pronouns must lead to an explicit question on the same subject.
export function contextualQuestion(input,turns){
 const prefix=followupPrefix(input);
 if(!prefix)return null;
 let history=turns.slice(-30),subject;
 while(history.length){
  const turn=lastMeaningfulTurn(history);
  if(!turn?.topic||turn.sequence)return null;
  if(subject&&norm(subject)!==norm(turn.topic))return null;
  subject=turn.topic;
  if(followupPrefix(turn.input)){history=history.slice(0,history.lastIndexOf(turn));continue;}
  const frame=questionFrame(turn.input);
  if(!frame||frame.subject!==norm(subject))return null;
  const canonical=prefix+subject+'?';
  return questionFrame(canonical)?canonical:null;
 }
 return null;
}
export function correctionTurn(turns){
 const last=turns.at(-1);
 if(!last||!followupPrefix(last.input))return last;
 const question=contextualQuestion(last.input,turns.slice(0,-1));
 return question?{...last,input:question}:null;
}
export function reviewedContext(rows,input,turns){
 const contextual=!!followupPrefix(input);
 const question=contextual?contextualQuestion(input,turns):input;
 const frame=question&&questionFrame(question);
 if(!frame)return null;
 const matches=equivalentReplies(rows,question);
 if(!matches.length)return null;
 // Never treat reconstructed wording as an exact choice by the user.
 const direct=contextual?null:exactReply(matches,question);
 const choices=direct?[direct]:matches;
 const answers=new Set(choices.map(r=>r.answer.normalize('NFC').trim()));
 const subject=frame.subject;
 if(answers.size>1)return {subject,question,conflict:true,text:'Há respostas revisadas diferentes para “'+question+'”. Compare as versões e suas fontes. Nenhuma foi aplicada.'};
 const record=choices[0],previous=lastMeaningfulTurn(turns);
 const repeated=previous?.answer?.includes('Resposta revisada: '+record.answer+'\nFonte declarada: '+record.source+' | '+record.at.slice(0,10))&&norm(previous.topic||'')===subject;
 const sources=[...new Set(choices.map(r=>r.source))];
 const text=repeated?'A resposta revisada é a mesma da mensagem anterior. Fonte declarada: '+record.source:
  formatReviewedMatch({kind:direct?'exact':'equivalent-question',mode:frame.mode,record})+
  (sources.length>1?'\nOutras fontes declaradas: '+sources.slice(1,5).join(' · '):'');
 return {subject,question,text,repeated:!!repeated};
}

// Draft only. Reuse the editable, version-checked confirmation panel.
export function teachingDraft(input,turns=[]){
 if(typeof input!=='string')return null;
 const prefix=input.trim().match(/^(?:jarvis[, ]+)?(ensinar resposta|aprenda a responder|corrigir (?:a )?(?:[úu]ltima )?resposta|a resposta correta [eé])\s*:\s*/i);
 if(!prefix)return null;
 const hint='Use “Ensinar resposta: O que é LOD? => explicação” ou diga “Corrigir resposta: nova explicação” logo após uma pergunta com assunto explícito.';
 if(input.length>2200||/[\n\r\0]/.test(input))return {error:hint};
 const parts=input.trim().slice(prefix[0].length).split('=>').map(x=>x.trim());
 const inline=/^(?:ensinar|aprenda)/i.test(prefix[1]);
 if(parts.length!==(inline?2:1))return {error:hint};
 const question=inline?parts[0]:correctionTurn(turns)?.input;
 const answer=parts.at(-1);
 if(!questionFrame(question)||!answer||answer.length>1600)return {error:hint};
 return {question,answer};
}
