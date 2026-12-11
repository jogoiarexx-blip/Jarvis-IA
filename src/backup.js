import {REPLY_KEY,validateReplies} from './chat-replies.js';
import {PATCH_FEEDBACK_KEY,validateFeedback} from './patch-feedback.js';
import {PLAN_KEY,validatePlan} from './dynamic-plan.js';
import {REVIEW_KEY,validateReviews} from './knowledge-review.js';
import {LESSON_KEY,validateLessons} from './lessons.js';
import {LINKS_KEY,validateLinks} from './knowledge-links.js';
import {MEMORY_KEY,validateLongMemory} from './long-memory.js';
import {DEEP_KEY,validateDeepBundle} from './intent-deep.js';
import {V2_KEY,validateBundle} from './intent-v2.js';
import {PROJECT_KEY,validateProjects} from './project-memory.js';
import {INTENT_KEY,validateIntentState} from './intent-neural.js';
import {MULTIMODAL_KEY,validateMultimodal} from './multimodal-memory.js';
import {TOOL_HISTORY,validateToolHistory} from './tool-router.js';
import {HISTORY_KEY,validateConversionHistory} from './converters.js';
import {SPEECH_KEY,validateSpeech} from './speech-learning.js';
import {validate} from './memory.js';
import {validateLibrary} from './documents.js';
import {associations} from './semantic.js';
import {validateSkills} from './skills.js';
import {compileProgram} from './program.js';
import {NeuralNetwork} from './neural.js';
import {Agent} from './reinforcement.js';
import {profile} from './personality.js';
const history=(v,n)=>{if(!Array.isArray(v)||v.length>n||v.some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw Error('Histórico inválido');return v;};
const validators=new Map([
 [REPLY_KEY,validateReplies],
 [PATCH_FEEDBACK_KEY,validateFeedback],
 [PLAN_KEY,validatePlan],
 [REVIEW_KEY,validateReviews],
 [LESSON_KEY,validateLessons],
 [LINKS_KEY,validateLinks],
 [MEMORY_KEY,validateLongMemory],
 [DEEP_KEY,validateDeepBundle],
 [V2_KEY,validateBundle],
 [PROJECT_KEY,validateProjects],
 [INTENT_KEY,validateIntentState],
 [MULTIMODAL_KEY,validateMultimodal],
 [TOOL_HISTORY,validateToolHistory],
 [HISTORY_KEY,validateConversionHistory],
 [SPEECH_KEY,validateSpeech],
 ['jarvis-memory-v1',validate],['jarvis-documents-v1',validateLibrary],['jarvis-associations-v1',v=>{associations(v);return v;}],['jarvis-skills-v1',validateSkills],['jarvis-program-v1',v=>{compileProgram(v);return v;}],['jarvis-neural-v1',v=>NeuralNetwork.restore(v).snapshot()],['jarvis-supervised-v1',v=>NeuralNetwork.restore(v).snapshot()],['jarvis-q-v1',v=>Agent.restore(v).snapshot()],['jarvis-profile-v1',profile],['jarvis-experience-v1',v=>history(v,200)],['jarvis-skill-history-v1',v=>history(v,100)],['jarvis-corrections-v1',v=>history(v,100)],['jarvis-github-history-v1',v=>history(v,100)]
]);
export function checkBackup(b){if(!b||b.format!=='jarvis-backup'||![1,2].includes(b.version)||!b.data||typeof b.data!=='object'||Array.isArray(b.data))throw Error('Backup incompatível');const data={};for(const [k,v] of Object.entries(b.data)){if(!validators.has(k)||typeof v!=='string')throw Error('Chave inválida');const clean=validators.get(k)(k==='jarvis-program-v1'?v:JSON.parse(v));data[k]=k==='jarvis-program-v1'?clean:JSON.stringify(clean);}if(JSON.stringify(data).length>4000000)throw Error('Backup excede limite');return data;}
export function exportBackup(storage){const data={};for(const k of validators.keys()){const v=storage.getItem(k);if(v!==null)data[k]=v;}const b={format:'jarvis-backup',version:2,data};checkBackup(b);return b;}
export function restoreBackup(storage,b,approved){if(approved!==true)throw Error('Autorização necessária');const data=checkBackup(b),old=new Map([...validators.keys()].map(k=>[k,storage.getItem(k)]));try{for(const k of validators.keys()){if(Object.hasOwn(data,k))storage.setItem(k,data[k]);else if(b.version===2||![REPLY_KEY,PATCH_FEEDBACK_KEY].includes(k))storage.removeItem(k);}}catch(e){try{for(const [k,v] of old){if(v===null)storage.removeItem(k);else storage.setItem(k,v);}}catch{throw Error('Falha de restauração e reversão; preserve o backup original.');}throw e;}}
