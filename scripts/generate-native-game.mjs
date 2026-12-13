import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {planNativeGame,generateNativeGame} from '../src/native-game-generator.js';
const e=process.env,genre=e.JARVIS_GENRE||'coleta',num=(v,f)=>v==null||v===''?f:/^\d+$/.test(v)?Number(v):NaN;
const s={title:e.JARVIS_TITLE||'Aurora Native',genre,goal:num(e.JARVIS_GOAL,genre==='coleta'?8:20),difficulty:num(e.JARVIS_DIFFICULTY,2),seed:num(e.JARVIS_SEED,42)};
const r=generateNativeGame(s,planNativeGame(s),true),root='generated-native-game';
if(existsSync(root))throw Error('Saída já existe');
for(const [p,t] of Object.entries(r.files)){const f=join(root,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,t);}
console.log('NATIVE_SPEC '+JSON.stringify(r.plan.spec));
