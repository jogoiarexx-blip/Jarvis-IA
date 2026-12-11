import {lastMeaningfulTurn} from './social-dialogue.js';
import {normalize} from './core.js';
import {interpret,respond} from './language.js';
export class Conversation{
 constructor(){this.clear();}
 resolve(input){
 const t=normalize(input).replace(/[.!?]+$/u,'').trim();
 if(/^(qual (é|e) o assunto|sobre o que estamos falando)$/u.test(t))return {kind:'topic'};
 if(/^(por qu[eê]|porque|como sabe disso|isso (é|e) verdade|e isso|o que falta|explique isso|repita a pergunta)$/u.test(t))return this.topic?{kind:'query',goal:this.topic,contextual:true}:{kind:'clarify'};
 if(/^(ele|ela|isso|aquilo|eles|elas)\b/u.test(t))return {kind:'clarify'};
 return interpret(input);
 }
 remember(input,intent,answer,accepted=true){
 if(accepted){if(intent.kind==='knowledge')this.topic=intent.goal;else if(intent.kind==='query')this.topic=intent.goal;else if(intent.kind==='fact')this.topic=intent.fact;else if(intent.kind==='rule')this.topic=intent.conclusion;else if(intent.kind==='unknown'||intent.kind==='clarify')this.topic=null;}
 const turn={input:String(input).slice(0,2000),answer:String(answer).slice(0,4000)};
 if(accepted&&intent.kind==='knowledge')turn.topic=intent.goal;
 const previous=lastMeaningfulTurn(this.turns);
 const sequence=intent.sequence||(turn.topic&&previous?.topic===turn.topic?previous.sequence:null);
 if(accepted&&sequence)turn.sequence=sequence;
 this.transcript.push(turn);
 this.turns.push(turn);
 if(this.turns.length>30)this.turns.shift();
 }
 answer(data,intent){
 if(intent.kind==='topic')return this.topic?'Assunto atual: '+this.topic:'Ainda não há assunto definido.';
 if(intent.kind==='clarify')return 'A qual conceito você se refere? Informe o assunto explicitamente.';
 return (intent.contextual?'Sobre '+intent.goal+':\n':'')+respond(data,intent);
 }
 restore({turns,topic}){this.transcript=turns.slice();this.turns=turns.slice(-30);this.topic=topic;}
 clear(){this.restore({turns:[],topic:null});}
}
