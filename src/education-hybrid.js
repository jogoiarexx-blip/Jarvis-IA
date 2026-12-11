import {reasoningReply} from './education-reasoning.js';
import {educationReply} from './education-library.js';
import {classifyEducation,predictStoredEducation} from './education-neural.js';
import {mapEducationIntent} from './education-supervised.js';
// Neural evidence is advisory; symbolic routes retain priority.
export async function hybridEducationReply(input,{previous=null,storage,load,model,classify=classifyEducation}={}){
 let solved;try{solved=reasoningReply(input);}catch(e){return {text:'Não foi possível validar os valores do cálculo.',goal:input};}if(solved)return solved;
 const result=await educationReply(input,{previous,...(load?{load}:{})});
 if(!result)return null;
 let prediction=null;
 try{if(model)prediction=classify(model,input);else if(storage)prediction=predictStoredEducation(storage,input);}catch{}
 const trusted=prediction&&prediction.score>=.85&&prediction.margin>=.25&&['knowledge','code'].includes(prediction.label);
 if(result.text.startsWith('Sugestões educacionais relacionadas')){
 // Explicit educational queries may request suggestions; no approximate factual assertion.
 if(!/^\s*(?:jarvis[, ]+)?educa[cç][aã]o\s*:/i.test(input)||!trusted)return null;
 return {...result,neural:prediction};
 }
 return {...result,neural:trusted?prediction:null};
}
